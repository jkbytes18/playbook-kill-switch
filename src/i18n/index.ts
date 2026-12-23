import { routes, type PageId } from '../data/routes.ts';
import { en } from './en.ts';
import { pt, type Strings } from './pt.ts';

export type Lang = 'pt' | 'en';
export const htmlLang = { pt: 'pt-MZ', en: 'en' } as const satisfies Record<Lang, string>;

export const strings = (lang: Lang): Strings => (lang === 'pt' ? pt : en);
export const otherLang = (lang: Lang): Lang => (lang === 'pt' ? 'en' : 'pt');
export const pathOf = (page: PageId, lang: Lang): string => routes[page][lang];
export const cardPath = (id: string, lang: Lang): string => (lang === 'pt' ? `/kill-switch/fichas/${id}` : `/en/kill-switch/cards/${id}`);
export const isAvailable = (page: PageId): boolean => (routes[page].status as string) !== 'planned';

export const formatDate = (iso: string, lang: Lang): string =>
  new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
    // Months take a capital letter in the spelling used here (LANG-4).
    .replace(/ de (\p{Ll})/u, (_, c: string) => ` de ${c.toUpperCase()}`);
