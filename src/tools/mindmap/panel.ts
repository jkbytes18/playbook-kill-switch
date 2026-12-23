import { descriptionOf, mindmaps, pageAddress, pathTo, siblingsOf, type Item, type Lang, type MapLink } from './data.ts';
import { make, statusBadge } from './dom.ts';
import { colourOf } from './layout.ts';
import type { MapWords } from './words.ts';

export const day = (iso: string, lang: Lang): string => new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
  // Months take a capital letter in the spelling used here (LANG-4).
  .replace(/ de (\p{Ll})/u, (_, c: string) => ` de ${c.toUpperCase()}`);
const levelName = (item: Item, w: MapWords): string => `${w.level} ${item.level}: ${w.levels[item.level - 1] ?? ''}`;

/** Outside links open in a new tab, name their destination and say if it is official (MAP-47, MAP-49). */
function linkRow(link: MapLink, lang: Lang, w: MapWords): HTMLElement {
  const row = make('li'), a = make('a', '', link.label[lang]), url = new URL(link.url);
  a.href = url.href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.append(make('span', 'sr', ` (${w.newTab})`));
  const about = make('span', 'mm-dest');
  about.append(make('span', link.official ? 'mm-official' : 'mm-unofficial', link.official ? w.official : w.unofficial), make('span', '', url.hostname));
  row.append(a, about);
  return row;
}

export interface PanelActions { go: (item: Item, keyboard: boolean) => void; toggle: (item: Item) => void; search: (item: Item) => void }

/** Everything known about one node (MAP-18). Built from the data as plain text. */
export function fillPanel(body: HTMLElement, item: Item, expanded: boolean, lang: Lang, w: MapWords, actions: PanelActions): HTMLElement {
  const { node } = item;
  const title = make('h2', 'mm-title', node.label[lang]);
  title.id = 'mm-title';
  title.tabIndex = -1;
  const level = make('p', 'mm-level'), dot = make('span', `mm-dot mm-l${item.level}`);
  dot.dataset['colour'] = colourOf(item.level);
  level.append(dot, make('span', '', levelName(item, w)));
  const parts: HTMLElement[] = [level, title];

  const path = make('p', 'mm-crumbs', pathTo(item).map((i) => i.node.label[lang]).join(' › '));
  parts.push(path);
  if (node.status) {
    const line = make('p', 'mm-state');
    line.append(statusBadge(node.status, mindmaps.statuses[node.status][lang]));
    parts.push(line);
  }
  const about = descriptionOf(item);
  if (about) {
    const p = make('p', 'mm-text');
    if (about.from !== item) p.append(make('strong', '', `${w.fromParent} ${about.from.node.label[lang]}: `));
    p.append(about.text[lang]);
    parts.push(p);
  }
  if (node.lastChecked) parts.push(make('p', 'mm-checked', `${w.checked} ${day(node.lastChecked, lang)}`));

  const buttons = make('p', 'mm-actions'), page = node.page ? pageAddress(node.page, lang) : null;
  if (page) { const a = make('a', 'button primary', w.more); a.href = page; a.append(make('span', 'sr', `: ${node.label[lang]}`)); buttons.append(a); }
  if (item.children.length > 0) { const b = make('button', 'button', expanded ? w.collapse : w.expand); b.type = 'button'; b.dataset['act'] = 'toggle'; b.addEventListener('click', () => { actions.toggle(item); }); buttons.append(b); }
  const find = make('button', 'button', w.search);
  find.type = 'button';
  find.addEventListener('click', () => { actions.search(item); });
  buttons.append(find);
  parts.push(buttons);

  if (node.links?.length) {
    const list = make('ul', 'mm-sources');
    list.append(...node.links.map((l) => linkRow(l, lang, w)));
    parts.push(make('h3', '', w.links), make('p', 'mm-checked', w.needNet), list);
  }
  for (const [name, items] of [[w.childrenTitle, item.children], [w.parent, item.parent ? [item.parent] : []], [w.siblings, siblingsOf(item)]] as const) {
    if (items.length === 0) continue;
    const list = make('ul', 'mm-near');
    list.append(...items.map((i) => {
      const li = make('li'), b = make('button', 'mm-go');
      b.type = 'button';
      b.append(make('span', `mm-dot mm-l${i.level}`), make('span', '', i.node.label[lang]));
      // A click made with the keyboard has no pointer position.
      b.addEventListener('click', (e) => { actions.go(i, e.detail === 0); });
      li.append(b);
      return li;
    }));
    parts.push(make('h3', '', name), list);
  }
  body.replaceChildren(...parts);
  body.scrollTop = 0;
  return title;
}

/** One sentence for screen readers: name, status and number of children (MAP-53). */
export function announcement(item: Item, lang: Lang, w: MapWords): string {
  const n = item.children.length;
  const status = item.node.status ? `${mindmaps.statuses[item.node.status][lang]}, ` : '';
  return `${item.node.label[lang]}, ${status}${n === 0 ? w.noChildren : n === 1 ? w.oneChild : `${n} ${w.children}`}`;
}
