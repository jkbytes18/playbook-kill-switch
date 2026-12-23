// Runs after every build: safe HTML, working links, matching languages, no leaks.
import { existsSync, readFileSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import { downloads } from '../src/data/downloads.ts';
import { emptyWhatsApp, externalDomains } from '../src/data/external-domains.ts';
import { existingPages } from '../src/data/pages.ts';
import { routes } from '../src/data/routes.ts';
import { site } from '../src/data/site.ts';
import { sha256 } from '../src/tools/package.ts';
import { pageText, strayDeadlines } from './lib/deadlines.ts';
import { listFiles, report, root } from './lib/files.ts';
import { alertPolicyTag, allIds, attributes, htmlProblems, sectionIds } from './lib/html.ts';

const dist = join(root, 'dist');
const files = listFiles(dist);
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const problems: string[] = [];

/** The file the host serves for a path, with cleanUrls on. */
function fileFor(path: string): string | undefined {
  const p = path.replace(/^\/|\/$/g, '');
  return (p === '' ? ['index.html'] : [p, `${p}.html`, `${p}/index.html`]).find((f) => files.includes(f));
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
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`${file}: id used twice: ${id}`);
  for (const href of [...attributes(html, 'a', 'href'), ...attributes(html, 'link', 'href'), ...attributes(html, 'script', 'src'), ...attributes(html, 'img', 'src')]) {
    links++;
    if (isAlert && (Object.values(emptyWhatsApp) as string[]).includes(href)) continue;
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
for (const f of files.filter((x) => x.startsWith('downloads/'))) {
  if (!downloads.some((d) => `downloads/${d.file}` === f)) problems.push(`unexpected download: ${f}`);
}

// Deadlines: every page gives only the ones in src/data/deadlines.ts
for (const file of pages) for (const p of strayDeadlines(pageText(read(file)))) problems.push(`${file}: ${p}`);

// Leaks (SEC-7)
const local = [homedir(), root.replace(/\/$/, ''), userInfo().username].map((s) => s.toLowerCase());
for (const file of files) {
  if (file.endsWith('.map')) problems.push(`source map: ${file}`);
  const text = read(file).toLowerCase();
  if (local.some((s) => text.includes(s) || file.toLowerCase().includes(s))) problems.push(`${file}: contains a local path or user name`);
  if (text.includes('sourcemappingurl')) problems.push(`${file}: refers to a source map`);
}
if (!existsSync(join(dist, '404.html'))) problems.push('404.html is missing');

report('Build output', problems, `${pages.length} pages, ${links} links`);
