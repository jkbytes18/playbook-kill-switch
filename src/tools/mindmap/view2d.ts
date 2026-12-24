import { isOpen, type Item } from './data.ts';
import { draw, fontFamily, twoLines, widthOf } from './dom.ts';
import { overlap, type Box } from './labels.ts';
import { colourOf, layout2d, radiusOf, type Flat } from './layout.ts';
import { rolesOf, visibleItems, type MapState } from './state.ts';
import { statusPaths } from './status.ts';
import { clamp, type Drawing, type DrawingOptions, type Moment } from './view.ts';

interface Place { x: number; y: number; scale: number }
interface Drawn { group: SVGGElement; box: Box; item: Item }
/** Letters stay at 13 px or more: 16 px letters are never drawn smaller than this (MAP-11). */
const smallest = 0.82;

/** The map as a flat tree. Also used for printing, and wherever 3D cannot run (MAP-29). */
export class View2d implements Drawing {
  readonly svg = draw('svg', { class: 'mm-flat', 'aria-hidden': 'true' });
  private readonly world = draw('g');
  private readonly links = draw('g', { fill: 'none', 'stroke-width': 1.6 });
  private readonly nodes = draw('g');
  private readonly hold = draw('circle', { class: 'mm-hold', r: 30, fill: 'none', pathLength: 100, visibility: 'hidden' });
  private readonly o: DrawingOptions;
  private drawn = new Map<string, Drawn>();
  private place: Place = { x: 0, y: 0, scale: 1 };
  private state: MapState | null = null;
  private marked = 0;
  private hover: Item | null = null;
  private frameId = 0;
  private exploring = true;
  frames = 0;

  constructor(o: DrawingOptions) {
    this.o = o;
    this.world.append(this.links, this.nodes);
    this.svg.append(this.world, this.hold);
    o.host.append(this.svg);
    this.svg.addEventListener('wheel', this.wheel, { passive: false });
    this.explore(!matchMedia('(pointer: coarse)').matches);
  }
  private get tall(): boolean { const { width, height } = this.size; return !this.paper && height > width; }
  /** On paper the map keeps both sides. */
  paper = false;
  private get size(): { width: number; height: number } { return { width: this.o.host.clientWidth, height: this.o.host.clientHeight }; }

  private readonly wheel = (e: WheelEvent): void => {
    const next = clamp(this.place.scale * Math.exp(-e.deltaY * 0.0014), this.least, 2.4);
    // At the end of the zoom range the wheel scrolls the page again (MAP-20).
    if (Math.abs(next - this.place.scale) < 0.001) return;
    e.preventDefault();
    const { left, top } = this.svg.getBoundingClientRect();
    this.scaleAt(next, e.clientX - left, e.clientY - top);
    this.o.moved();
  };
  private least = 0.4;

  show(state: MapState, { move = true, instant = false }: { move?: boolean; instant?: boolean } = {}): void {
    const first = this.state?.index !== state.index;
    this.state = state;
    this.render();
    if (move || first) this.goTo(this.wanted(), first || instant || this.o.still);
    else this.apply();
  }

  private render(): void {
    const { state } = this;
    if (!state) return;
    const items = visibleItems(state), at = layout2d(state.index, new Set(items.map((i) => i.id)), state.index.items.some((i) => i.node.status) ? 62 : 48, this.tall), role = rolesOf(state);
    this.drawn = new Map(items.map((item) => [item.id, this.box(item, at.get(item.id) ?? { x: 0, y: 0, side: 1 })]));
    const light = (item: Item): number => {
      if (this.marked) return item.level === this.marked ? 1 : 0.25;
      return state.focus && role(item) === 'other' && item !== this.hover && item.parent !== this.hover ? 0.3 : 1;
    };
    this.links.replaceChildren(...items.filter((i) => i.parent).map((item) => {
      const a = this.drawn.get(item.parent?.id ?? '')?.box, b = this.drawn.get(item.id)?.box, side = at.get(item.id)?.side ?? 1;
      if (!a || !b) return draw('path');
      const x0 = side > 0 ? a.x + a.width : a.x, y0 = a.y + a.height / 2, x1 = side > 0 ? b.x : b.x + b.width, y1 = b.y + b.height / 2, bend = (x1 - x0) * 0.5;
      const path = role(item) === 'focus' || role(item) === 'ancestor';
      const elbow = `M${a.x + 12} ${a.y + a.height}V${y1 - 8}q0 8 8 8H${b.x}`;
      return draw('path', { d: this.tall ? elbow : `M${x0} ${y0}C${x0 + bend} ${y0} ${x1 - bend} ${y1} ${x1} ${y1}`, stroke: colourOf(item.level), 'stroke-width': path ? 3.2 : 1.6, opacity: light(item) });
    }));
    this.nodes.replaceChildren(...[...this.drawn.values()].map((d) => { d.group.setAttribute('opacity', String(light(d.item))); return d.group; }));
  }

  private box(item: Item, { x, y, side }: Flat): Drawn {
    const focus = this.state?.focus === item, size = item.level === 1 ? 18 : 16, dot = radiusOf(item.level) * 0.62;
    const status = this.o.statusText(item);
    const { lines, width: text } = twoLines(item.node.label[this.o.lang], size, 600, 158);
    const statusWidth = status ? widthOf(status, 13, 500) + 19 : 0, line = size * 1.12;
    const inner = Math.max(text, statusWidth), width = inner + dot * 2 + 30, height = lines.length * line + (status ? 16 : 0) + 8;
    const left = this.tall ? x : item.level === 1 ? x - width / 2 : side > 0 ? x : x - width, top = y - height / 2;
    const group = draw('g', { class: 'mm-node', 'data-id': item.id });
    group.append(draw('rect', { x: left, y: top, width, height, rx: 10, fill: focus ? 'var(--map-node-focus)' : 'var(--map-node)', stroke: colourOf(item.level), 'stroke-width': focus ? 3.5 : 2, ...(isOpen(item.node.status) ? { 'stroke-dasharray': '7 5' } : {}) }),
      draw('circle', { cx: left + 11 + dot, cy: y, r: dot + 3, fill: colourOf(item.level), opacity: 0.35 }), draw('circle', { cx: left + 11 + dot, cy: y, r: dot, fill: colourOf(item.level) }));
    const from = left + dot * 2 + 21;
    lines.forEach((words, i) => { const t = draw('text', { x: from, y: top + 4 + line * i + size * 0.88, 'font-size': size, 'font-weight': 600, 'font-family': fontFamily, fill: 'var(--map-text)' }); t.textContent = words; group.append(t); });
    if (status && item.node.status) {
      const base = top + 4 + line * lines.length;
      const t = draw('text', { x: from + 18, y: base + 12, 'font-size': 13, 'font-family': fontFamily, fill: 'var(--map-text-soft)' });
      t.textContent = status;
      group.append(draw('path', { d: statusPaths[item.node.status], transform: `translate(${from} ${base + 1}) scale(.82)`, fill: 'none', stroke: 'var(--map-text-soft)', 'stroke-width': 1.6 }), t);
    }
    return { group, item, box: { x: left, y: top, width, height } };
  }

  /** Every node on show, in the units of the drawing. */
  extent(): Box {
    const boxes = [...this.drawn.values()].map((d) => d.box);
    const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
    return { x, y, width: Math.max(...boxes.map((b) => b.x + b.width)) - x, height: Math.max(...boxes.map((b) => b.y + b.height)) - y };
  }
  private wanted(): Place {
    const { width, height } = this.size, inset = this.o.inset(), w = width - inset.left - inset.right, h = height - inset.top - inset.bottom;
    const middle = { x: inset.left + w / 2, y: inset.top + h / 2 }, all = this.extent();
    const whole = Math.min((w - 24) / all.width, (h - 24) / all.height);
    this.least = Math.min(smallest, whole);
    const focus = this.state?.focus ? this.drawn.get(this.state.focus.id)?.box : undefined;
    if (focus) { const scale = this.tall ? clamp(this.place.scale, smallest, 1.1) : clamp(this.place.scale, 1, 1.4); return { scale, x: this.tall ? inset.left + 12 - all.x * scale : middle.x - (focus.x + focus.width / 2) * scale, y: middle.y - (focus.y + focus.height / 2) * scale }; }
    if (this.tall) { const scale = clamp((w - 24) / all.width, smallest, 1.1); return { scale, x: inset.left + 12 - all.x * scale, y: inset.top + 12 - all.y * scale }; }
    const scale = clamp(whole, smallest, 1.25);
    const centre = whole >= smallest ? { x: all.x + all.width / 2, y: all.y + all.height / 2 } : { x: 0, y: 0 };
    return { scale, x: middle.x - centre.x * scale, y: middle.y - centre.y * scale };
  }

  private goTo(to: Place, now: boolean): void {
    cancelAnimationFrame(this.frameId);
    if (now) { this.place = to; this.apply(); this.o.host.dataset['moving'] = 'false'; return; }
    const from = { ...this.place }, start = performance.now();
    this.o.host.dataset['moving'] = 'true';
    const step = (time: number): void => {
      const t = clamp((time - start) / 900, 0, 1), k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      this.place = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, scale: from.scale + (to.scale - from.scale) * k };
      this.apply();
      if (t < 1) this.frameId = requestAnimationFrame(step); else this.o.host.dataset['moving'] = 'false';
    };
    this.frameId = requestAnimationFrame(step);
  }
  stop(): void { cancelAnimationFrame(this.frameId); this.o.host.dataset['moving'] = 'false'; }
  private apply(): void {
    const { x, y, scale } = this.place;
    this.world.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(4)})`);
    this.o.host.dataset['frames'] = String(++this.frames);
  }
  private scaleAt(next: number, x: number, y: number): void {
    this.stop();
    const k = next / this.place.scale;
    this.place = { x: x - (x - this.place.x) * k, y: y - (y - this.place.y) * k, scale: next };
    this.apply();
  }

  moment(m: Moment): void {
    if (m.hover !== this.hover) { this.hover = m.hover; this.render(); }
    const spot = m.hold ? this.spot(m.hold.item.id) : undefined;
    this.hold.setAttribute('visibility', spot ? 'visible' : 'hidden');
    if (spot && m.hold) for (const [k, v] of Object.entries({ cx: spot.x, cy: spot.y, 'stroke-dasharray': `${Math.round(m.hold.share * 100)} 100`, transform: `rotate(-90 ${spot.x} ${spot.y})` })) this.hold.setAttribute(k, String(v));
  }
  mark(level: number): void { this.marked = level; this.render(); }
  spot(id: string): { x: number; y: number; r: number } | undefined {
    const box = this.drawn.get(id)?.box, { x, y, scale } = this.place;
    return box && { x: x + (box.x + box.width / 2) * scale, y: y + (box.y + box.height / 2) * scale, r: (box.height / 2) * scale };
  }
  pick(x: number, y: number, reach: number): Item | null {
    const { place } = this, extra = Math.max(0, reach - 14) / place.scale;
    const point = { x: (x - place.x) / place.scale, y: (y - place.y) / place.scale, width: 0, height: 0 };
    return [...this.drawn.values()].find((d) => overlap(point, d.box, extra))?.item ?? null;
  }
  zoom(factor: number): void { const { width, height } = this.size; this.scaleAt(clamp(this.place.scale * factor, this.least, 2.4), width / 2, height / 2); }
  orbit(dx: number, dy: number): void { this.pan(-dx * 260, dy * 260); }
  pan(dx: number, dy: number): void { this.stop(); this.place = { ...this.place, x: this.place.x + dx, y: this.place.y + dy }; this.apply(); }
  resize(): void { if (this.state) { this.goTo(this.wanted(), true); } }
  explore(on: boolean): void { this.exploring = on; this.svg.classList.toggle('is-free', on); }
  get draggable(): boolean { return this.exploring; }
  /** Fits the picture around the whole map, for paper. */
  frame(): void {
    const b = this.extent();
    this.world.removeAttribute('transform');
    this.svg.setAttribute('viewBox', `${b.x - 8} ${b.y - 8} ${b.width + 16} ${b.height + 16}`);
  }
  rotate(): void { /* A flat map does not turn. */ }
  dispose(): void { cancelAnimationFrame(this.frameId); this.svg.remove(); }
}
