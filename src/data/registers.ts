import { external } from './endpoints/external.ts';
import { internal } from './endpoints/internal.ts';
import { levels } from './levels.ts';
import type { Endpoint, EndpointInput } from './types.ts';

/** Adds `neededBy`, worked out from everyone else's `needs`, and `authorises`, set by the level (KS-2). */
export const linkUp = (items: readonly EndpointInput[]): Endpoint[] =>
  items.map((e) => ({ ...e, authorises: levels[e.level].authority, neededBy: items.filter((o) => o.needs.includes(e.id)).map((o) => o.id) }));

/** The single source of truth for registers, cards and sequence (REG-3). */
export const endpoints: Endpoint[] = linkUp([...external, ...internal]);

/** Section ids on the register pages, the same in both languages. */
export const zoneAnchors: Record<Endpoint['zone'], string> = { internet: 'internet', client: 'clientes', partner: 'parceiros', internal: 'internos' };

export const byGroup = (group: string): Endpoint[] => endpoints.filter((e) => e.group === group);
