import { pathOf, strings, type Lang } from '../i18n/index.ts';
import { duties } from './duties.ts';
import { approvalNames, ratingNames, testNames, zoneNames } from './fields.ts';
import { groups } from './groups.ts';
import { endpoints } from './registers.ts';
import { threats } from './threats.ts';
import type { Endpoint } from './types.ts';

export interface Part {
  text: string;
  href?: string;
}
export const endpointHref = (e: Endpoint, lang: Lang): string =>
  `${pathOf(e.register === 'external' ? 'registerExternal' : 'registerInternal', lang)}#${e.id.toLowerCase()}`;

/** The value of one register field, ready to show. Several parts become a list. */
export function display(e: Endpoint, key: keyof Endpoint, lang: Lang): Part[] {
  const t = strings(lang);
  const one = (text: string | number): Part[] => [{ text: String(text) }];
  const list = (items: Part[]) => (items.length ? items : one(t.register.noneListed));
  switch (key) {
    case 'group': return one(groups[e.group]?.[lang] ?? e.group);
    case 'zone': return one(zoneNames[e.zone][lang]);
    case 'dataSensitivity':
    case 'criticality': return one(ratingNames[e[key]][lang]);
    case 'approval': return one(approvalNames[e.approval][lang]);
    case 'testResult': return one(testNames[e.testResult][lang]);
    case 'aiAttacks': return list(e.aiAttacks.map((id) => ({ text: threats[id]?.name[lang] ?? id })));
    case 'reportingDuties': return list(e.reportingDuties.map((id) => ({ text: duties[id]?.name[lang] ?? id })));
    case 'needs':
    case 'neededBy':
      return list(endpoints.filter((o) => e[key].includes(o.id)).map((o) => ({ text: `${o.id} ${o.name[lang]}`, href: endpointHref(o, lang) })));
    case 'vendor': return one(e.vendor?.[lang] ?? t.register.noVendor);
    case 'lastTest':
    case 'measuredMinutes': return one(e[key] ?? t.register.never);
    default: {
      const value = e[key];
      return one(typeof value === 'object' && value !== null && 'pt' in value ? value[lang] : String(value));
    }
  }
}
