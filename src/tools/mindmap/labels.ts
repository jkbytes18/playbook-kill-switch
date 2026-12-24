import type { Item } from './data.ts';
import { colourOf, haloScale } from './layout.ts';
import { draw, fontFamily, twoLines, widthOf } from './dom.ts';
import { statusPaths } from './status.ts';
import type { Role } from './state.ts';

export interface Spot { item: Item; x: number; y: number; /** Halo radius on screen. */ r: number; depth: number; role: Role; hovered: boolean; near: boolean; light: number }
export interface Box { x: number; y: number; width: number; height: number }
export const overlap = (a: Box, b: Box, gap = 3): boolean => a.x < b.x + b.width + gap && b.x < a.x + a.width + gap && a.y < b.y + b.height + gap && b.y < a.y + a.height + gap;

/** Order in which labels get their place: focused, hovered, ancestor, child, other (MAP-11). */
export function rank(s: Pick<Spot, 'role' | 'hovered' | 'near' | 'item' | 'depth'>): number {
  const order = s.role === 'focus' ? 0 : s.hovered ? 1 : s.role === 'ancestor' ? 2 : s.role === 'child' ? 3 : s.near ? 4 : s.role === 'sibling' ? 5 : 6;
  return order * 1e6 + s.item.level * 1e5 + clampDepth(s.depth);
}
const clampDepth = (d: number): number => Math.min(9e4, Math.max(0, d));

/** Finds a free place for each label, best first. A label that finds none is left out. */
export function placeLabels<T extends { width: number; height: number; x: number; y: number; r: number; /** Place to keep, measured from the node. */ stay?: { x: number; y: number } | undefined }>(wanted: readonly T[], blocked: readonly Box[], area: Box, nodes: readonly { x: number; y: number; r: number; weight?: number }[] = []): { of: T; box: Box }[] {
  const taken: Box[] = [...blocked], placed: { of: T; box: Box }[] = [];
  for (const w of wanted) {
    const left = w.x - w.width / 2, gap = 5;
    const tries: [number, number][] = [
      [left, w.y - w.r - gap - w.height], [left, w.y + w.r + gap],
      [w.x + w.r + gap, w.y - w.height / 2], [w.x - w.r - gap - w.width, w.y - w.height / 2],
      [left + w.width * 0.35, w.y - w.r - gap - w.height], [left - w.width * 0.35, w.y - w.r - gap - w.height],
      [left + w.width * 0.35, w.y + w.r + gap], [left - w.width * 0.35, w.y + w.r + gap],
      [left, w.y - w.r * 1.4 - gap * 3 - w.height], [left, w.y + w.r * 1.4 + gap * 3],
    ];
    // The usual place is above. Another one wins only if it covers fewer nodes.
    const cost = (b: Box, i: number): number => i * 0.22 + nodes.filter((n) => n.x > b.x - n.r * 0.5 && n.x < b.x + b.width + n.r * 0.5 && n.y > b.y - n.r * 0.5 && n.y < b.y + b.height + n.r * 0.5).reduce((sum, n) => sum + (n.weight ?? 1), 0);
    if (w.stay) tries.unshift([w.x + w.stay.x, w.y + w.stay.y]);
    const box = tries.map(([x, y]) => ({ x, y, width: w.width, height: w.height }))
      .map((b, i) => ({ b, cost: w.stay && i === 0 ? -1 : cost(b, i) })).sort((a, b) => a.cost - b.cost).map(({ b }) => b)
      .find((b) => b.x >= area.x && b.y >= area.y && b.x + b.width <= area.x + area.width && b.y + b.height <= area.y + area.height && !taken.some((t) => overlap(b, t)));
    if (!box) continue;
    taken.push(box);
    placed.push({ of: w, box });
  }
  return placed;
}

interface Made { key: string; group: SVGGElement; width: number; height: number }

/** Labels as SVG over the scene: sharp at any zoom, and always facing the reader. */
export class Labels {
  readonly svg = draw('svg', { class: 'mm-labels', 'aria-hidden': 'true' });
  private readonly made = new Map<string, Made>();
  private readonly hold = draw('circle', { class: 'mm-hold', r: 30, fill: 'none', pathLength: 100 });
  private boxes: { item: Item; box: Box; from: { x: number; y: number } }[] = [];
  private readonly statusText: (item: Item) => string;
  private readonly lang: 'pt' | 'en';

  constructor(lang: 'pt' | 'en', statusText: (item: Item) => string) {
    this.lang = lang;
    this.statusText = statusText;
    const defs = draw('defs');
    for (let level = 1; level <= 6; level++) {
      const gradient = draw('linearGradient', { id: `mm-g${level}`, x1: 0, y1: 0, x2: 1, y2: 1 });
      gradient.append(draw('stop', { offset: 0, 'stop-color': colourOf(level) }), draw('stop', { offset: 0.5, 'stop-color': 'var(--map-text)', 'stop-opacity': 0.75 }), draw('stop', { offset: 1, 'stop-color': colourOf(level) }));
      defs.append(gradient);
    }
    this.hold.setAttribute('visibility', 'hidden');
    this.svg.append(defs, this.hold);
  }

  private build(spot: Spot): Made {
    const { item } = spot;
    const big = spot.role === 'focus';
    const size = big ? 18 : item.level === 1 ? 16 : 14;
    const status = this.statusText(item);
    const key = `${size}`;
    const old = this.made.get(item.id);
    if (old?.key === key) return old;
    old?.group.remove();
    const { lines, width: text } = twoLines(item.node.label[this.lang], size, 650, big ? 260 : 170);
    const line = Math.round(size * 1.25);
    const statusWidth = status ? widthOf(status, 13, 500) + 19 : 0;
    const width = Math.ceil(Math.max(text, statusWidth)) + 22, height = lines.length * line + (status ? 18 : 0) + 12;
    const group = draw('g', { class: 'mm-label', 'data-id': item.id });
    group.append(draw('rect', { width, height, rx: 9, fill: 'var(--map-node)', 'fill-opacity': 0.88, stroke: `url(#mm-g${Math.min(6, item.level)})`, 'stroke-width': big ? 2 : 1.25 }));
    lines.forEach((words, i) => {
      const t = draw('text', { x: width / 2, y: 6 + line * i + size * 0.98, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 600, 'font-family': fontFamily, fill: 'var(--map-text)' });
      t.textContent = words;
      group.append(t);
    });
    if (status && item.node.status) {
      const x = (width - statusWidth) / 2, y = 6 + line * lines.length + 1;
      const icon = draw('path', { d: statusPaths[item.node.status], transform: `translate(${x} ${y + 1}) scale(.875)`, fill: 'none', stroke: 'var(--map-text-soft)', 'stroke-width': 1.6 });
      const t = draw('text', { x: x + 19, y: y + 12, 'font-size': 13, 'font-weight': 500, 'font-family': fontFamily, fill: 'var(--map-text-soft)' });
      t.textContent = status;
      group.append(icon, t);
    }
    const made = { key, group, width, height };
    this.made.set(item.id, made);
    return made;
  }

  update(spots: Spot[], nodes: ReadonlyMap<string, { x: number; y: number; r: number; weight: number }>, width: number, height: number, inset: { left: number; right: number; top: number; bottom: number }): void {
    const wanted = spots.sort((a, b) => rank(a) - rank(b)).map((s) => ({
      // A label must not move away from the pointer that is on it.
      ...s, ...this.pick(this.build(s)), stay: s.hovered ? this.boxes.find((b) => b.item === s.item)?.from : undefined,
    }));
    // The spheres of the focused node and its children stay uncovered.
    const blocked = spots.filter((s) => s.role === 'focus').map((s) => { const r = (s.r / haloScale) * 1.1; return { x: s.x - r, y: s.y - r, width: 2 * r, height: 2 * r }; });
    const placed = placeLabels(wanted, blocked, { x: inset.left + 4, y: inset.top + 4, width: width - inset.left - inset.right - 8, height: height - inset.top - inset.bottom - 8 }, [...nodes.values()]);
    const keep = new Set<Element>();
    for (const { of, box } of placed) {
      of.group.setAttribute('transform', `translate(${Math.round(box.x)} ${Math.round(box.y)})`);
      of.group.setAttribute('opacity', of.light.toFixed(2));
      if (!of.group.isConnected) this.svg.append(of.group);
      keep.add(of.group);
    }
    for (const m of this.made.values()) if (m.group.isConnected && !keep.has(m.group)) m.group.remove();
    this.boxes = placed.map(({ of, box }) => ({ item: of.item, box, from: { x: box.x - of.x, y: box.y - of.y } }));
  }
  private pick({ group, width, height }: Made): { group: SVGGElement; width: number; height: number } { return { group, width, height }; }

  /** The label under a point, if any: labels can be clicked like their nodes. */
  at(x: number, y: number): Item | null {
    return this.boxes.find(({ box: b }) => x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height)?.item ?? null;
  }
  /** Progress ring around a node while it is held. */
  holding(at: { x: number; y: number; r: number } | null, share: number): void {
    this.hold.setAttribute('visibility', at ? 'visible' : 'hidden');
    if (!at) return;
    for (const [k, v] of Object.entries({ cx: at.x, cy: at.y, r: Math.max(22, at.r + 8), 'stroke-dasharray': `${Math.round(share * 100)} 100`, transform: `rotate(-90 ${at.x} ${at.y})` })) this.hold.setAttribute(k, String(v));
  }
}
