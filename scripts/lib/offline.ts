import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './files.ts';

/** The file the host serves for a path, with cleanUrls on. */
export function fileOf(path: string, files: readonly string[]): string | undefined {
  const p = path.replace(/^\/|\/$/g, '');
  return (p === '' ? ['index.html'] : [p, `${p}.html`, `${p}/index.html`]).find((f) => files.includes(f));
}

/** Everything kept on the device: pages, their scripts and styles, search and Office files. The PDF is left out for its size. */
export const cachedPaths = (files: readonly string[]): string[] =>
  files.filter((f) => /\.(?:html|css|js|docx|xlsx|svg|woff2)$/.test(f) || /^search\/(?:pt|en)\.json$/.test(f)).filter((f) => f !== 'sw.js' && f !== '404.html')
    .map((f) => `/${f.replace(/(?:(^|\/)index)?\.html$/, '$1')}`);

/** The finished service worker, or the one that removes everything when offline use is off. */
export function workerSource(on: boolean, cache: string, paths: readonly string[]): string {
  const code = readFileSync(join(root, 'src/offline', on ? 'sw.js' : 'off.js'), 'utf8').replace(/^\s*(?:\/\/|\/\*\*).*\n/gm, '');
  return on ? `const CACHE = ${JSON.stringify(cache)};\nconst FILES = ${JSON.stringify(paths)};\n${code}` : code;
}
