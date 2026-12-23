// Runs after Astro: writes the search index (NAV-1) and the service worker with its fixed list of files (NAV-6, SEC-4).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { existingPages } from '../src/data/pages.ts';
import { site } from '../src/data/site.ts';
import { listFiles, root } from './lib/files.ts';
import { entriesOf } from './lib/index.ts';
import { cachedPaths, fileOf, workerSource } from './lib/offline.ts';

const dist = join(root, 'dist');
mkdirSync(join(dist, 'search'), { recursive: true });
for (const lang of ['pt', 'en'] as const) {
  const files = listFiles(dist);
  const entries = existingPages.filter((p) => p.id !== 'search').flatMap((p) => entriesOf(p[lang], readFileSync(join(dist, fileOf(p[lang], files) ?? ''), 'utf8')));
  writeFileSync(join(dist, `search/${lang}.json`), JSON.stringify(entries));
}
const files = listFiles(dist);
const paths = cachedPaths(files);
const hash = createHash('sha256');
for (const p of paths) hash.update(p).update(readFileSync(join(dist, fileOf(p, files) ?? '')));
writeFileSync(join(dist, 'sw.js'), workerSource(site.offline, `ks-copy-${hash.digest('hex').slice(0, 16)}`, paths));
