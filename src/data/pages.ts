import { cardPath } from '../i18n/index.ts';
import { cards } from './cards.ts';
import { pageIds, routes } from './routes.ts';

/** Every page that exists, in both languages, shutdown cards included. */
export const existingPages: { id: string; pt: string; en: string }[] = [
  ...pageIds.filter((id) => (routes[id].status as string) !== 'planned').map((id) => ({ id, pt: routes[id].pt, en: routes[id].en })),
  ...cards.map((c) => ({ id: `card ${c.id}`, pt: cardPath(c.id, 'pt'), en: cardPath(c.id, 'en') })),
];
