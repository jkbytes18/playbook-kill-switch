import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cards } from '../../src/data/cards.ts';
import { existingPages } from '../../src/data/pages.ts';
import type { PageId } from '../../src/data/routes.ts';
import { site } from '../../src/data/site.ts';
import { cardPath, formatDate, htmlLang, strings, type Lang } from '../../src/i18n/index.ts';
import { listFiles, root } from './files.ts';
import { mainOf } from './index.ts';
import { fileOf } from './offline.ts';

/** Pages in reading order. The home page, search and the alert tool make no sense on paper. */
const order: (PageId | 'cards')[] = [
  'emergency', 'aiThreats', 'killSwitch', 'levels', 'decision', 'sequence', 'registers', 'registerExternal', 'registerInternal', 'cards', 'reduceTime', 'protect', 'restore', 'examples',
  'response', 'preparation', 'detectionAnalysis', 'containment', 'postIncident', 'roles', 'notifications', 'clientCommunication', 'templates', 'exercises', 'implement', 'resources',
];
const cover = {
  pt: { contents: 'Índice', cards: 'Fichas de isolamento', note: 'Os prazos legais podem mudar depois da data de revisão. Confirme-os antes de os usar. As equipas jurídica e de conformidade devem validar o conteúdo.', address: 'Versão na Internet' },
  en: { contents: 'Contents', cards: 'Isolation cards', note: 'Legal deadlines may change after the review date. Check them before use. The legal and compliance teams must validate the content. The Portuguese version prevails.', address: 'Online version' },
};

const element = (name: string, cls: string): RegExp => new RegExp(`<${name}\\b[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>[\\s\\S]*?</${name}>`, 'g');
const escape = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** The whole playbook in one document, made from the built pages, so that it can never say anything else (NAV-4). */
export function bookOf(lang: Lang, dist = join(root, 'dist')): string {
  const files = listFiles(dist);
  const read = (path: string) => readFileSync(join(dist, fileOf(path, files) ?? ''), 'utf8');
  const chapters = order.flatMap((id) => (id === 'cards'
    ? cards.map((c) => ({ path: cardPath(c.id, lang), id: `c-${c.id}`, name: c.title[lang], card: true }))
    : existingPages.filter((p) => p.id === id).map((p) => ({ path: p[lang], id: `p-${id}`, name: strings(lang).pages[id], card: false }))));
  const byPath = new Map(chapters.map((c) => [c.path, c.id]));
  const w = cover[lang];
  const body = chapters.map((c) => {
    let html = mainOf(read(c.path));
    // Only for the screen: sharing, navigation, scripts, the PDF link itself and copies of what is already on the page.
    for (const [name, cls] of [['nav', 'toc'], ['nav', 'breadcrumbs'], ['nav', 'around'], ['nav', 'emergency-bar'], ['div', 'page-tools'], ['p', 'toast'], ['p', 'copy-row']] as const) html = html.replace(element(name, cls), '');
    html = html.replace(/<section id="pdf"[\s\S]*?<\/section>/, '').replace(/<(script|noscript|button)\b[\s\S]*?<\/\1>/g, '');
    // One document cannot use an id twice, and links must lead to the chapter in this file.
    html = html.replace(/ (id|for|aria-labelledby|aria-describedby)="([^"]+)"/g, (_, name: string, value: string) => ` ${name}="${value.split(' ').map((v) => `${c.id}-${v}`).join(' ')}"`);
    html = html.replace(/ name="([^"]+)"/g, (_, value: string) => ` name="${c.id}-${value}"`);
    html = html.replace(/ href="([^"]*)"/g, (all, href: string) => {
      if (!/^[/#]/.test(href)) return all;
      const [path = '', section] = href.split('#');
      const chapter = path === '' ? c.id : byPath.get(path);
      return ` href="${chapter ? `#${chapter}${section ? `-${section}` : ''}` : `${site.origin}${href}`}"`;
    });
    return `<article class="chapter${c.card ? ' chapter-card' : ''}" id="${c.id}">${html}</article>`;
  }).join('\n');
  const t = strings(lang);
  const contents = chapters.map((c) => `<li${c.card ? ' class="sub"' : ''}><a href="#${c.id}">${escape(c.name)}</a></li>`).join('');
  return `<!doctype html><html lang="${htmlLang[lang]}"><head><meta charset="utf-8"><title>${escape(t.fullTitle)}</title></head><body class="book"><header class="cover"><p>${t.siteName}</p><h1>${escape(t.fullTitle)}</h1><p>${t.version} ${site.version}. ${t.reviewed} ${formatDate(site.reviewed, lang)}.</p><p>${escape(t.independence)}</p><p>${w.note}</p><p>${t.licence} CC BY 4.0.</p></header><nav class="contents"><h2>${w.contents}</h2><ol>${contents}</ol></nav>${body}</body></html>`;
}

/** The stylesheet of the site, then the rules of the book. */
export function bookStyles(dist = join(root, 'dist')): string {
  const css = listFiles(dist).filter((f) => /^_astro\/.*\.css$/.test(f)).sort().map((f) => readFileSync(join(dist, f), 'utf8')).join('\n');
  return `${css}\n${readFileSync(join(root, 'src/pdf/book.css'), 'utf8')}`;
}
/** Changes when anything printed in the PDF changes. File names with a hash in them do not count. */
export const bookFingerprint = (lang: Lang, dist?: string): string =>
  createHash('sha256').update(bookOf(lang, dist)).update(readFileSync(join(root, 'src/styles/tokens.css'))).update(readFileSync(join(root, 'src/styles/global.css'))).update(readFileSync(join(root, 'src/pdf/book.css'))).digest('hex');
