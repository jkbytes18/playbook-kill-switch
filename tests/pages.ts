import { pageIds, routes } from '../src/data/routes.ts';

/** Every page that exists, in both languages. */
export const builtPages = pageIds
  .filter((id) => (routes[id].status as string) !== 'planned')
  .flatMap((id) => [{ id, lang: 'pt', path: routes[id].pt }, { id, lang: 'en', path: routes[id].en }] as const);
