// Validates src/data/ (TEC-4) and the source list. Says so plainly when there is nothing to check yet.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pageIds, routes } from '../src/data/routes.ts';
import { report, root } from './lib/files.ts';

const problems: string[] = [];
const seen = new Set<string>();
for (const id of pageIds) {
  const { pt, en } = routes[id];
  if (!/^\/[a-z0-9/-]*$/.test(pt) || pt.startsWith('/en/')) problems.push(`${id}: bad Portuguese path ${pt}`);
  if (!/^\/en\/[a-z0-9/-]*$/.test(en)) problems.push(`${id}: bad English path ${en}`);
  for (const p of [pt, en]) {
    if (seen.has(p)) problems.push(`path used twice: ${p}`);
    seen.add(p);
  }
}
report('Routes', problems, `${pageIds.length} pages`);

// These files arrive in later milestones. A file that exists but has no check here must not pass unnoticed.
const later = { endpoints: 2, sequence: 2, sources: 2, cards: 3, glossary: 6 };
for (const [name, milestone] of Object.entries(later)) {
  if (existsSync(join(root, 'src/data', `${name}.ts`))) report(name, [`src/data/${name}.ts exists but has no check yet`]);
  else console.log(`${name}: nothing to check until milestone ${milestone}`);
}
