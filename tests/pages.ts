import { existingPages } from '../src/data/pages.ts';

/** Every page that exists, in both languages. */
export const builtPages = existingPages.flatMap(({ id, pt, en }) => [{ id, lang: 'pt', path: pt }, { id, lang: 'en', path: en }] as const);
