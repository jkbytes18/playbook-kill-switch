// Fails the build if a page, content file or interface text exists in only one language (LANG-3).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pageIds, routes } from '../src/data/routes.ts';
import { en } from '../src/i18n/en.ts';
import { pt } from '../src/i18n/pt.ts';
import { words } from '../src/tools/reportar/words.ts';
import { mapWords } from '../src/tools/mindmap/words.ts';
import { listFiles, report, root } from './lib/files.ts';
import { compareLists, compareStrings } from './lib/parity.ts';

const problems = [...compareStrings(pt, en), ...compareStrings(words.pt, words.en), ...compareStrings(mapWords.pt, mapWords.en)];
const content = (lang: string) => listFiles(join(root, 'src/content', lang)).filter((f) => f.endsWith('.mdx'));
problems.push(...compareLists('content file', content('pt'), content('en')));

const source = (path: string) => join(root, 'src/pages', `${path.endsWith('/') ? `${path}index` : path}.astro`);
for (const id of pageIds) {
  for (const lang of ['pt', 'en'] as const) {
    const exists = existsSync(source(routes[id][lang]));
    const expected = (routes[id].status as string) !== 'planned';
    if (expected && !exists) problems.push(`page missing: ${routes[id][lang]}`);
    if (!expected && exists) problems.push(`page exists but is still marked as planned: ${routes[id][lang]}`);
  }
}
report('Language parity', problems, `${content('pt').length} content files in each language`);
