import { indexMap, pathTo, siblingsOf, type Item, type MapIndex, type MindMap } from './data.ts';

export type ViewName = '3d' | '2d' | 'list';

/** What is shown and selected. Every view reads the same state (MAP-29 to MAP-32). */
export interface MapState {
  index: MapIndex;
  focus: Item | null;
  /** Nodes whose children are shown because the reader, or the starting state, opened them. */
  open: Set<string>;
  /** Nodes opened only because of the focus. They close again when it moves away (MAP-27). */
  auto: Set<string>;
}

const startOpen = (index: MapIndex): Set<string> => new Set(index.items.filter((i) => i.level <= 2 && i.children.length > 0).map((i) => i.id));

export function startState(map: MindMap): MapState {
  const index = indexMap(map);
  return { index, focus: null, open: startOpen(index), auto: new Set() };
}

export const isExpanded = (s: MapState, item: Item): boolean => item.children.length > 0 && (s.open.has(item.id) || s.auto.has(item.id));

export function setFocus(s: MapState, item: Item | null): void {
  s.focus = item;
  s.auto = new Set(item ? pathTo(item).filter((i) => i.children.length > 0).map((i) => i.id) : []);
}

/** Opens or closes one branch. Closing also closes everything below it. */
export function toggle(s: MapState, item: Item): void {
  if (item.children.length === 0) return;
  if (!isExpanded(s, item)) { s.open.add(item.id); return; }
  const close = (i: Item): void => { s.open.delete(i.id); s.auto.delete(i.id); i.children.forEach(close); };
  close(item);
  // A node inside a closed branch cannot stay selected.
  if (s.focus && s.focus !== item && pathTo(s.focus).includes(item)) { s.focus = item; s.auto = new Set(pathTo(item).slice(0, -1).map((i) => i.id)); }
}

export function expandAll(s: MapState): void {
  s.open = new Set(s.index.items.filter((i) => i.children.length > 0).map((i) => i.id));
}
/** Only the root and its branches stay on show. */
export function collapseAll(s: MapState): void {
  s.open = new Set([s.index.root.id]);
  s.auto = new Set();
  if (s.focus && s.focus.level > 2) s.focus = pathTo(s.focus)[1] ?? null;
}
export function resetView(s: MapState): void {
  s.open = startOpen(s.index);
  setFocus(s, null);
}

export function visibleItems(s: MapState): Item[] {
  const shown: Item[] = [];
  const walk = (item: Item): void => { shown.push(item); if (isExpanded(s, item)) item.children.forEach(walk); };
  walk(s.index.root);
  return shown;
}

/** From the root to the focused node. */
export const pathOfFocus = (s: MapState): Item[] => (s.focus ? pathTo(s.focus) : []);

/** One level up: the parent, then the overview (section 6). */
export const above = (s: MapState): Item | null => s.focus?.parent ?? null;

/** How a node relates to the focus. It sets brightness and which label wins (MAP-11, MAP-22). */
export type Role = 'focus' | 'ancestor' | 'child' | 'sibling' | 'other';
export function rolesOf(s: MapState): (item: Item) => Role {
  const { focus } = s;
  if (!focus) return () => 'other';
  const ancestors = new Set(pathTo(focus).slice(0, -1)), children = new Set(focus.children), siblings = new Set(siblingsOf(focus));
  return (item) => (item === focus ? 'focus' : ancestors.has(item) ? 'ancestor' : children.has(item) ? 'child' : siblings.has(item) ? 'sibling' : 'other');
}
export const faded = 0.12;
export const brightness: Record<Role, number> = { focus: 1, ancestor: 0.95, child: 1, sibling: 0.62, other: faded };
