// Search (NAV-1). The index is a file of this site and the search runs here:
// what is typed is not sent, stored, logged or placed in the address. Results are written as text only.
import { find, fold, snippet, type Entry } from './search-match.ts';

const box = document.querySelector<HTMLElement>('#site-search');
const input = document.querySelector<HTMLInputElement>('#q');
const state = document.querySelector('#q-state');
const list = document.querySelector('#q-results');
const most = 30;
let index: { entry: Entry; folded: string[] }[] | null = null;

const say = (key: string, extra = ''): void => { if (state) state.textContent = `${box?.dataset[key] ?? ''}${extra}`; };
const make = (tag: string, text: string): HTMLElement => Object.assign(document.createElement(tag), { textContent: text });

function show(): void {
  if (!index || !input || !list) return;
  const query = input.value;
  if (!query.trim()) { list.replaceChildren(); if (state) state.textContent = ''; return; }
  const hits = find(index, query);
  list.replaceChildren(...hits.slice(0, most).map(({ entry: [address, page, section, text] }) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    // The index is ours, but only a path on this site is ever accepted.
    link.href = /^\/(?!\/)[a-z0-9/-]*(?:#[a-z0-9-]+)?$/.test(address) ? address : '/';
    link.append(make('span', page));
    if (section) link.append(make('span', section));
    const words = document.createElement('p');
    words.append(...snippet(text, query).map((part) => (part.hit ? make('mark', part.text) : document.createTextNode(part.text))));
    item.append(link, words);
    return item;
  }));
  if (hits.length === 0) say('none');
  else say('found', ` ${hits.length}.${hits.length > most ? ` ${box?.dataset['more'] ?? ''}` : ''}`);
}

/** The maps open this page with the id of a node. Only an id that exists is used, and the words come from the data, not the address. */
async function fromMap(): Promise<string> {
  const id = /^#mapa=([a-z0-9-]{1,40})$/.exec(location.hash)?.[1];
  if (!id) return '';
  const { indexMap, maps } = await import('../tools/mindmap/data.ts');
  const lang = document.documentElement.lang === 'en' ? 'en' : 'pt';
  return maps.map((m) => indexMap(m).byId.get(id)).find(Boolean)?.node.label[lang] ?? '';
}

async function load(): Promise<void> {
  say('loading');
  try {
    const answer = await fetch(box?.dataset['index'] ?? '', { credentials: 'omit' });
    if (!answer.ok) throw new Error('no index');
    index = ((await answer.json()) as Entry[]).map((entry) => ({ entry, folded: entry.slice(1).map(fold) }));
    say('');
    show();
  } catch {
    say('failed');
  }
}

if (box && input) {
  box.classList.remove('waiting');
  input.addEventListener('input', show);
  // Browsers may put the old words back when the reader returns to the page.
  addEventListener('pageshow', () => { input.value = ''; show(); void fromMap().then((words) => { if (words && !input.value) { input.value = words; show(); } }); });
  addEventListener('online', () => { if (!index) void load(); });
  void load();
}
