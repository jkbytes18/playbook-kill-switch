import type { Item, MapIndex } from './data.ts';

export interface Vec { x: number; y: number; z: number }
/** Relative node size for each level (MAP-7). The sphere's radius is half of it. */
export const levelSizes = [30, 25, 20, 15, 15, 13] as const;
export const levelColours = ['#1E40AF', '#3B82D6', '#D9962F', '#5FA58A', '#B9588F', '#7A35A0'] as const;
export const haloScale = 1.9;
export const ringScale = 2.5;
export const radiusOf = (level: number): number => (levelSizes[level - 1] ?? 13) / 2;
export const colourOf = (level: number): string => levelColours[level - 1] ?? '#7A35A0';
/** Space a node takes up. No two nodes may be closer than the sum of theirs. */
export const spaceOf = (level: number): number => radiusOf(level) * haloScale;

export const add = (a: Vec, b: Vec, k = 1): Vec => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
export const sub = (a: Vec, b: Vec): Vec => add(a, b, -1);
export const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec, b: Vec): Vec => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const length = (a: Vec): number => Math.hypot(a.x, a.y, a.z);
export const unit = (a: Vec): Vec => { const l = length(a); return l > 1e-9 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 1, z: 0 }; };

const golden = Math.PI * (3 - Math.sqrt(5));
/** Evenly spread directions. cover 1 is the whole sphere, 0.5 half of it, around +y. */
function spread(count: number, cover: number, turn: number): Vec[] {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - 2 * cover * ((i + 0.5) / count);
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    return { x: Math.cos(golden * i + turn) * r, y, z: Math.sin(golden * i + turn) * r };
  });
}
/** Turns a direction given around +y so that it is around the axis instead. */
function around(axis: Vec, v: Vec): Vec {
  const side = unit(cross(Math.abs(axis.y) > 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }, axis));
  const up = cross(axis, side);
  return add(add({ x: axis.x * v.y, y: axis.y * v.y, z: axis.z * v.y }, side, v.x), up, v.z);
}

const countOf = (item: Item): number => 1 + item.children.reduce((n, c) => n + countOf(c), 0);
/** Branches around the root like spokes, each with room for its subtree, and in turn nearer and farther away. */
function wheel(items: readonly Item[], tall: boolean): Vec[] {
  const room = items.map((i) => Math.sqrt(countOf(i)) + 0.9), all = room.reduce((a, b) => a + b, 0);
  let used = 0;
  return items.map((_, i) => {
    const angle = Math.PI * 0.75 - ((used + (room[i] ?? 0) / 2) / all) * Math.PI * 2;
    used += room[i] ?? 0;
    const depth = (i % 2 === 0 ? 0.42 : -0.42) * (items.length > 3 ? 1 : 0.5);
    return { x: Math.cos(angle) * (tall ? 0.72 : 1.42), y: Math.sin(angle) * (tall ? 1.42 : 0.8), z: depth };
  });
}

/** Ideal distance from a parent to its children, by number of children. */
const reach = (level: number, children: number): number => {
  const own = spaceOf(level) + spaceOf(level + 1);
  return Math.max(own * (level === 1 ? 2.6 : 1.55), spaceOf(level + 1) * (level === 1 ? 2.1 : 1.35) * Math.sqrt(children) + spaceOf(level));
};

/**
 * A balanced 3D radial layout, the same on every visit (MAP-36). Branches are spread around the root and each subtree
 * grows outwards from its parent. Then links pull and close nodes push until nothing overlaps.
 * tall suits a phone: the same map, stretched upwards instead of sideways.
 */
export function layout3d(index: MapIndex, tall = false): Map<string, Vec> {
  const at = new Map<string, Vec>([[index.root.id, { x: 0, y: 0, z: 0 }]]);
  const place = (item: Item, axis: Vec): void => {
    const from = at.get(item.id) ?? { x: 0, y: 0, z: 0 };
    const n = item.children.length;
    const directions = item.level === 1
      ? wheel(item.children, tall)
      : spread(n, n === 1 ? 0.02 : n < 4 ? 0.28 : 0.46, item.index).map((v) => around(axis, v));
    item.children.forEach((child, i) => {
      const direction = directions[i] ?? axis;
      at.set(child.id, add(from, direction, reach(item.level, n)));
      place(child, unit(item.level === 1 ? { ...direction, z: direction.z * 0.6 } : direction));
    });
  };
  place(index.root, { x: 0, y: 1, z: 0 });

  const { items } = index;
  const p = items.map((i) => at.get(i.id) ?? { x: 0, y: 0, z: 0 });
  const space = items.map((i) => spaceOf(i.level));
  const gap = 4;
  for (let round = 0; round < 600; round++) {
    const pull = round < 260 ? 0.06 : round < 420 ? 0.015 : 0;
    let touching = false;
    for (let i = 0; i < items.length; i++) {
      const a = p[i], item = items[i];
      if (!a || !item) continue;
      if (pull > 0 && item.parent) {
        const b = p[item.parent.index];
        if (b) {
          const d = sub(a, b);
          // Branches keep the place the wheel gave them; only their subtrees are pulled in.
          const off = item.level === 2 ? 0 : (length(d) - reach(item.parent.level, item.parent.children.length)) * pull;
          p[i] = add(a, unit(d), -off);
        }
      }
      for (let j = i + 1; j < items.length; j++) {
        const c = p[i], b = p[j];
        if (!c || !b) continue;
        const d = sub(c, b);
        const short = (space[i] ?? 0) + (space[j] ?? 0) + gap - length(d);
        if (short <= 0) continue;
        touching = true;
        // Two nodes in the same place part along a direction that depends only on their order.
        const away = length(d) > 1e-6 ? unit(d) : unit({ x: Math.cos(i * golden + j), y: 0.3, z: Math.sin(i * golden + j) });
        // The root stays in the middle; every other pair shares the move.
        if (i > 0) p[i] = add(c, away, short * 0.52);
        p[j] = add(b, away, i > 0 ? -short * 0.52 : -short);
      }
    }
    if (!touching && pull === 0) break;
  }
  return new Map(items.map((item, i) => [item.id, p[i] ?? { x: 0, y: 0, z: 0 }]));
}

export const indent = 26;
export interface Flat { x: number; y: number; side: -1 | 1 }
export const column = [0, 230, 250, 240, 220, 220] as const;
/** The 2D view: a tree that grows to both sides of the root, only for the nodes on show. row is the height of a line. */
export function layout2d(index: MapIndex, visible: ReadonlySet<string>, row: number, tall = false): Map<string, Flat> {
  const at = new Map<string, Flat>();
  const shown = (item: Item): Item[] => item.children.filter((c) => visible.has(c.id));
  if (tall) {
    // A phone gets one column, each level a little further in.
    let line = 0;
    const down = (item: Item): void => { at.set(item.id, { x: (item.level - 1) * indent, y: line++ * row, side: 1 }); shown(item).forEach(down); };
    down(index.root);
    return at;
  }
  const rows = (item: Item): number => Math.max(1, shown(item).reduce((n, c) => n + rows(c), 0));
  const branches = shown(index.root);
  const total = branches.reduce((n, b) => n + rows(b), 0);
  // The first half of the rows goes to the right, the rest to the left.
  const sides: [Item[], Item[]] = [[], []];
  let used = 0;
  for (const b of branches) { sides[used + rows(b) / 2 <= total / 2 ? 0 : 1].push(b); used += rows(b); }
  const place = (item: Item, side: -1 | 1, top: number, x: number): number => {
    const height = rows(item);
    let y = top;
    for (const c of shown(item)) y = place(c, side, y, x + side * (column[item.level] ?? 220));
    const kids = shown(item).map((c) => at.get(c.id)?.y ?? 0);
    const middle = kids.length ? ((kids[0] ?? 0) + (kids.at(-1) ?? 0)) / 2 : (top + (height - 1) / 2) * row;
    at.set(item.id, { x, y: middle, side });
    return top + height;
  };
  sides.forEach((list, s) => {
    const side = s === 0 ? 1 : -1;
    let top = -list.reduce((n, b) => n + rows(b), 0) / 2 + 0.5;
    for (const b of list) top = place(b, side, top, side * column[1]);
  });
  at.set(index.root.id, { x: 0, y: 0, side: 1 });
  return at;
}
