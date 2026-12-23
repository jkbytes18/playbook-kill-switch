/** One section of the site: address, page title, section title and text. */
export type Entry = [address: string, page: string, section: string, text: string];
export interface Hit {
  entry: Entry;
  score: number;
}

/** Lower case without accents, always the same length as the original, so that positions match. */
export const fold = (s: string): string => [...s].map((c) => {
  const plain = c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return plain.length === c.length ? plain : c;
}).join('');

/** At most eight different words from the first 80 characters, so that no input can slow the page. */
export const terms = (query: string): string[] => [...new Set(fold(query.slice(0, 80)).split(/[^\p{L}\p{N}+]+/u).filter(Boolean))].slice(0, 8);

/** Sections with every word, the ones with the words in a title first (NAV-1). */
export function find(entries: readonly { entry: Entry; folded: readonly string[] }[], query: string): Hit[] {
  const words = terms(query);
  if (words.length === 0) return [];
  const hits: Hit[] = [];
  for (const { entry, folded } of entries) {
    let score = 0;
    for (const w of words) {
      // Page title, section title, then text. A word that starts there counts more than one in the middle of another.
      const best = Math.max(...folded.map((f, i) => {
        const weight = [9, 6, 2][i] ?? 1;
        const start = new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/\+/g, '\\+')}`, 'u').test(f);
        return start ? weight : f.includes(w) ? weight / 3 : 0;
      }));
      if (best === 0) { score = 0; break; }
      score += best;
    }
    if (score > 0) hits.push({ entry, score });
  }
  return hits.sort((a, b) => b.score - a.score);
}

/** A short piece of text around the first word found, split into plain and highlighted parts. */
export function snippet(text: string, query: string, size = 160): { text: string; hit: boolean }[] {
  const words = terms(query).sort((a, b) => b.length - a.length);
  const folded = fold(text);
  const first = Math.min(...words.map((w) => folded.indexOf(w)).filter((i) => i >= 0), text.length);
  let from = first === text.length ? 0 : Math.max(0, first - 50);
  if (from > 0) from = text.indexOf(' ', from) + 1;
  let to = Math.min(text.length, from + size);
  if (to < text.length) to = Math.max(text.lastIndexOf(' ', to), from + 1);
  const parts: { text: string; hit: boolean }[] = from > 0 ? [{ text: '… ', hit: false }] : [];
  let plain = from;
  for (let i = from; i < to;) {
    const w = words.find((x) => folded.startsWith(x, i));
    if (!w) { i++; continue; }
    if (i > plain) parts.push({ text: text.slice(plain, i), hit: false });
    parts.push({ text: text.slice(i, i + w.length), hit: true });
    i += w.length;
    plain = i;
  }
  if (plain < to) parts.push({ text: text.slice(plain, to), hit: false });
  if (to < text.length) parts.push({ text: ' …', hit: false });
  return parts;
}
