// Runs after every build: safe HTML, working links, matching languages, no leaks.
import { existsSync, readFileSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import { downloads } from '../src/data/downloads.ts';
import { emptyWhatsApp, externalDomains } from '../src/data/external-domains.ts';
import { existingPages } from '../src/data/pages.ts';
import playbook from '../src/data/playbook.json' with { type: 'json' };
import { routes } from '../src/data/routes.ts';
import { notShared, whatsAppShare } from '../src/data/share.ts';
import { site } from '../src/data/site.ts';
import { sha256 } from '../src/tools/package.ts';
import { bookFingerprint } from './lib/book.ts';
import { pageText, strayDeadlines } from './lib/deadlines.ts';
import { listFiles, report, root } from './lib/files.ts';
import { alertPolicyTag, allIds, attributes, htmlProblems, sectionIds } from './lib/html.ts';
import { decode, entriesOf } from './lib/index.ts';
import { cachedPaths, fileOf } from './lib/offline.ts';

const dist = join(root, 'dist');
const files = listFiles(dist);
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const problems: string[] = [];

const fileFor = (path: string) => fileOf(path, files);
/** The one WhatsApp address each page may contain: its own title and public address (NAV-3, REP-4). */
function ownShare(html: string): string | null {
  const title = /<meta property="og:title" content="([^"]*)">/.exec(html)?.[1];
  const address = /<link rel="canonical" href="([^"]*)">/.exec(html)?.[1];
  return title && address?.startsWith(`${site.origin}/`) ? whatsAppShare(decode(title), address) : null;
}

// Links, including links to a section
const pages = files.filter((f) => f.endsWith('.html'));
let links = 0;
for (const file of pages) {
  const html = read(file);
  const isAlert = file === fileFor(routes.shareAlert.pt) || file === fileFor(routes.shareAlert.en);
  // The policy must come before anything that loads.
  if (isAlert && !/^<!doctype html><html [^>]*><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy"/i.test(html)) problems.push(`${file}: its own policy is not first`);
  for (const p of htmlProblems(isAlert ? html.replace(alertPolicyTag, '') : html)) problems.push(`${file}: ${p}`);
  const ids = allIds(html);
  const share = ownShare(html);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`${file}: id used twice: ${id}`);
  for (const href of [...attributes(html, 'a', 'href'), ...attributes(html, 'link', 'href'), ...attributes(html, 'script', 'src'), ...attributes(html, 'img', 'src')]) {
    links++;
    if (isAlert && (Object.values(emptyWhatsApp) as string[]).includes(href)) continue;
    if (!isAlert && share !== null && href === share) continue;
    const base = `${site.origin}/${file.replace(/(index)?\.html$/, '')}`;
    const url = new URL(href, base);
    if (url.origin !== site.origin) {
      if (url.protocol !== 'https:' || !externalDomains.includes(url.hostname)) problems.push(`${file}: outside address not allowed: ${href}`);
      continue;
    }
    const target = href.startsWith('#') ? file : fileFor(url.pathname);
    if (!target) problems.push(`${file}: broken link: ${href}`);
    else if (url.hash && !allIds(read(target)).includes(url.hash.slice(1))) problems.push(`${file}: no such section: ${href}`);
  }
}

// The alert tool and the search page offer no page sharing
for (const id of notShared) for (const lang of ['pt', 'en'] as const) if (read(fileFor(routes[id][lang]) ?? '404.html').includes('id="page-tools"')) problems.push(`${routes[id][lang]}: must not have the sharing buttons`);

// Languages (LANG-2, LANG-3, LANG-6)
for (const { id, ...paths } of existingPages) {
  const html = { pt: '', en: '' };
  for (const lang of ['pt', 'en'] as const) {
    const file = fileFor(paths[lang]);
    if (!file) {
      problems.push(`page not built: ${paths[lang]}`);
      continue;
    }
    html[lang] = read(file);
    if (!html[lang].includes(`<html lang="${lang === 'pt' ? 'pt-MZ' : 'en'}"`)) problems.push(`${file}: wrong lang`);
    for (const [code, path] of [['pt-MZ', paths.pt], ['en', paths.en], ['x-default', paths.pt]] as const) {
      if (!html[lang].includes(`hreflang="${code}" href="${site.origin}${path}"`)) problems.push(`${file}: missing hreflang ${code}`);
    }
  }
  if (sectionIds(html.pt).join() !== sectionIds(html.en).join()) problems.push(`${id}: sections differ between the languages`);
}

// Downloads: every file exists, nothing else does, and its hash is on the templates page (SEC-1, REG-7, PB-6)
for (const { file, lang } of downloads) {
  const page = fileFor(routes.templates[lang]);
  const path = `downloads/${file}`;
  if (!files.includes(path)) problems.push(`download missing: ${path}`);
  else if (!page || !read(page).includes(sha256(readFileSync(join(dist, path))))) problems.push(`${path}: hash on the page is missing or wrong`);
}
// The full playbook as a PDF (NAV-4, TEC-5). It is printed separately, so it must still match the pages.
for (const lang of ['pt', 'en'] as const) {
  const { file, bytes, sha256: hash, source } = playbook[lang];
  const path = `downloads/${file}`;
  if (!files.includes(path)) { problems.push(`${path} is missing: run "npm run pdf", then build again`); continue; }
  const pdf = readFileSync(join(dist, path));
  const page = fileFor(routes.resources[lang]);
  if (pdf.length !== bytes || sha256(pdf) !== hash) problems.push(`${path}: is not the file on record`);
  if (!page || !read(page).includes(hash)) problems.push(`${path}: hash on the page is missing or wrong`);
  if (bookFingerprint(lang) !== source) problems.push(`${path} is out of date: run "npm run pdf", then build again`);
}
for (const f of files.filter((x) => x.startsWith('downloads/'))) {
  if (![...downloads, playbook.pt, playbook.en].some((d) => `downloads/${d.file}` === f)) problems.push(`unexpected download: ${f}`);
}

// Search: every page and section is in the index of its own language, and nothing else is (NAV-1)
for (const lang of ['pt', 'en'] as const) {
  const expected = existingPages.filter((p) => p.id !== 'search').flatMap((p) => entriesOf(p[lang], read(fileFor(p[lang]) ?? '404.html')));
  const file = `search/${lang}.json`;
  if (!files.includes(file) || read(file) !== JSON.stringify(expected)) problems.push(`${file}: does not match the pages`);
}

// Offline copy: the worker keeps exactly the published files, or removes itself when switched off (NAV-6, SEC-4)
const worker = files.includes('sw.js') ? read('sw.js') : '';
const kept = JSON.parse(/^const FILES = (\[.*\]);$/m.exec(worker)?.[1] ?? '[]') as string[];
if (site.offline && kept.join() !== cachedPaths(files).join()) problems.push('sw.js: the list of files does not match the build');
if (site.offline) for (const p of existingPages) for (const lang of ['pt', 'en'] as const) if (!kept.some((k) => fileFor(k) === fileFor(p[lang]))) problems.push(`sw.js: ${p[lang]} is not kept`);
if (!site.offline && (kept.length > 0 || !worker.includes('unregister'))) problems.push('sw.js: must remove itself when offline use is off');

// Link previews (NAV-5)
for (const lang of ['pt', 'en'] as const) if (!files.includes(`og/${lang}.png`)) problems.push(`og/${lang}.png is missing`);

// Deadlines: every page gives only the ones in src/data/deadlines.ts
for (const file of pages) for (const p of strayDeadlines(pageText(read(file)))) problems.push(`${file}: ${p}`);

// Leaks (SEC-7)
// Build computers use general account names, which are also ordinary words.
const general = ['root', 'vercel', 'runner', 'node', 'user', 'ubuntu'];
const local = [`${homedir()}/`, root.replace(/\/$/, ''), ...[userInfo().username].filter((n) => !general.includes(n))].map((s) => s.toLowerCase());
for (const file of files) {
  if (file.endsWith('.map')) problems.push(`source map: ${file}`);
  const text = read(file).toLowerCase();
  if (local.some((s) => text.includes(s) || file.toLowerCase().includes(s))) problems.push(`${file}: contains a local path or user name`);
  if (text.includes('sourcemappingurl')) problems.push(`${file}: refers to a source map`);
}
if (!existsSync(join(dist, '404.html'))) problems.push('404.html is missing');

report('Build output', problems, `${pages.length} pages, ${links} links`);
