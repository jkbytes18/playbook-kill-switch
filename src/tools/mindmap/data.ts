import source from '../../data/mindmaps.json' with { type: 'json' };
import { routes, type PageId } from '../../data/routes.ts';

export type Lang = 'pt' | 'en';
export interface Text { pt: string; en: string }
export const statusIds = ['in-force', 'active', 'being-created', 'pending', 'to-confirm'] as const;
export type Status = (typeof statusIds)[number];
export interface MapLink { label: Text; url: string; official: boolean }
export interface MapNode {
  id: string;
  label: Text;
  /** Required on levels 1 to 3. */
  description?: Text;
  status?: Status;
  /** Portuguese path of a page of this site. */
  page?: string;
  links?: MapLink[];
  /** ISO date. */
  lastChecked?: string;
  children: MapNode[];
}
export interface MindMap { id: string; slug: Text; order: number; button: Text; root: MapNode }
export interface MindMaps { version: string; lastChecked: string; statuses: Record<Status, Text>; maps: MindMap[] }

/** scripts/check-data.ts validates the file on every build, so this shape can be relied on. */
export const mindmaps = source as unknown as MindMaps;
export const maps: readonly MindMap[] = [...mindmaps.maps].sort((a, b) => a.order - b.order);

/** A node with its place in the tree. */
export interface Item {
  id: string;
  node: MapNode;
  /** 1 for the root. */
  level: number;
  parent: Item | null;
  children: Item[];
  /** Position in reading order. */
  index: number;
}
export interface MapIndex { map: MindMap; root: Item; items: Item[]; byId: Map<string, Item> }

export function indexMap(map: MindMap): MapIndex {
  const items: Item[] = [];
  const add = (node: MapNode, parent: Item | null): Item => {
    const item: Item = { id: node.id, node, level: (parent?.level ?? 0) + 1, parent, children: [], index: items.length };
    items.push(item);
    item.children = node.children.map((c) => add(c, item));
    return item;
  };
  const root = add(map.root, null);
  return { map, root, items, byId: new Map(items.map((i) => [i.id, i])) };
}

/** From the root down to the item itself. */
export function pathTo(item: Item): Item[] {
  const path: Item[] = [];
  for (let i: Item | null = item; i; i = i.parent) path.unshift(i);
  return path;
}
export const siblingsOf = (item: Item): Item[] => item.parent?.children.filter((c) => c !== item) ?? [];

/** Its own text, or that of the closest item above that has one (MAP-18). */
export function descriptionOf(item: Item): { text: Text; from: Item } | null {
  for (let i: Item | null = item; i; i = i.parent) if (i.node.description) return { text: i.node.description, from: i };
  return null;
}

/** Statuses that are not settled yet, drawn with a dashed ring (MAP-9). */
export const isOpen = (status: Status | undefined): boolean => status === 'pending' || status === 'being-created' || status === 'to-confirm';

/** Address in the page's language, or null while the page does not exist (MAP-35). */
export function pageAddress(path: string, lang: Lang): string | null {
  const id = (Object.keys(routes) as PageId[]).find((k) => routes[k].pt === path);
  return id && (routes[id].status as string) !== 'planned' ? routes[id][lang] : null;
}

/** Address after # for a map, or for one of its nodes (MAP-3). */
export const hashOf = (map: MindMap, lang: Lang, id: string | null): string => `#${map.slug[lang]}${id ? `/${id}` : ''}`;

/**
 * Reads the part after #. Only values that exist in the data are ever returned, and they are returned from the data:
 * nothing from the address goes any further. Either language is accepted, so that changing language keeps the place.
 */
export function readHash(hash: string): { map: MindMap; id: string | null } | null {
  const [slug, id, extra] = hash.slice(0, 120).replace(/^#/, '').split('/');
  const map = maps.find((m) => m.slug.pt === slug || m.slug.en === slug);
  if (!map || extra !== undefined) return null;
  if (id === undefined || id === '') return { map, id: null };
  return { map, id: indexMap(map).byId.get(id)?.id ?? null };
}
