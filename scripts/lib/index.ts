import { attributes } from './html.ts';

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
export const decode = (s: string): string => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex: string | undefined, dec: string | undefined, name: string | undefined) =>
  hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : entities[name ?? ''] ?? all);

/** Words of a piece of our own HTML. Drawings, hidden hashes and buttons say nothing new, so they are left out. */
export const words = (html: string): string => decode(html.replace(/<(svg|script|style|button|noscript)\b[\s\S]*?<\/\1>/g, ' ').replace(/<code class="hash">[^<]*<\/code>/g, ' ').replace(/<\/?(?:a|strong|em|mark|b|span class="group-id")\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([.,;:!?])/g, '$1').trim();

export const mainOf = (html: string): string => /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';

/** Each section of a page. Sections never contain other sections; the build stops if one does. */
export function sectionsOf(main: string): { id: string; title: string; html: string }[] {
  return [...main.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(([html]) => {
    if (html.indexOf('<section', 1) > 0) throw new Error('a section inside a section');
    const heading = /<h2\b[^>]*>([\s\S]*?)<\/h2>/.exec(html)?.[1] ?? '';
    return { id: attributes(html, 'section', 'id')[0] ?? '', title: words(heading), html: html.replace(/<h2\b[^>]*>[\s\S]*?<\/h2>/, '') };
  });
}

/** Search entries of one page: the page itself with its summary, then each section (NAV-1). */
export function entriesOf(path: string, html: string): [string, string, string, string][] {
  const main = mainOf(html);
  const title = words(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(main)?.[1] ?? '');
  const summary = words(/<p class="summary">([\s\S]*?)<\/p>/.exec(main)?.[1] ?? '');
  return [[path, title, '', summary], ...sectionsOf(main).map((s): [string, string, string, string] => [`${path}#${s.id}`, title, s.title, words(s.html)])];
}
