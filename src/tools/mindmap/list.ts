import type { Item, Lang } from './data.ts';
import { announcement } from './panel.ts';
import { isExpanded, type MapState } from './state.ts';
import type { MapWords } from './words.ts';

export interface ListActions { focus: (item: Item, keyboard: boolean) => void; toggle: (item: Item) => void; search: (item: Item) => void; hover: (item: Item | null) => void }

/**
 * Turns the list that is already in the page into an accessible tree (MAP-30).
 * Without JavaScript it stays a plain nested list with every description and link (MAP-42).
 */
export class ListView {
  private readonly roots = new Map<string, HTMLElement>();
  private readonly rows = new Map<string, HTMLElement>();
  private state: MapState | null = null;
  private current: Item | null = null;
  private readonly actions: ListActions;

  constructor(box: HTMLElement, items: readonly Item[], lang: Lang, w: MapWords, actions: ListActions) {
    this.actions = actions;
    const byId = new Map(items.map((i) => [i.id, i]));
    for (const section of box.querySelectorAll<HTMLElement>('section[data-map]')) this.roots.set(section.dataset['map'] ?? '', section);
    for (const row of box.querySelectorAll<HTMLElement>('li[data-node]')) {
      const item = byId.get(row.dataset['node'] ?? '');
      if (!item) continue;
      this.rows.set(item.id, row);
      row.setAttribute('role', 'treeitem');
      row.setAttribute('aria-level', String(item.level));
      row.setAttribute('aria-label', announcement(item, lang, w));
      const text = row.querySelector(':scope > .mm-desc');
      if (text) row.setAttribute('aria-describedby', text.id);
      row.tabIndex = -1;
      row.querySelector(':scope > ul.mm-branch')?.setAttribute('role', 'group');
    }
    for (const tree of box.querySelectorAll<HTMLElement>('ul.mm-tree')) {
      tree.setAttribute('role', 'tree');
      tree.setAttribute('aria-labelledby', tree.dataset['name'] ?? '');
      tree.addEventListener('click', (e) => {
        const target = e.target as Element, item = byId.get(target.closest<HTMLElement>('li[data-node]')?.dataset['node'] ?? '');
        if (!item) return;
        if (target.closest('.mm-twist')) this.actions.toggle(item); else this.actions.focus(item, false);
        this.move(item);
      });
      tree.addEventListener('keydown', this.key);
      tree.addEventListener('focusin', (e) => { const item = byId.get((e.target as HTMLElement).dataset['node'] ?? ''); if (item) { this.current = item; this.actions.hover(item); } });
      tree.addEventListener('focusout', () => { this.actions.hover(null); });
    }
  }

  show(state: MapState): void {
    this.state = state;
    for (const [id, section] of this.roots) section.hidden = id !== state.index.map.id;
    if (!this.current || state.index.byId.get(this.current.id) !== this.current || !this.shown(this.current)) this.current = null;
    this.current = state.focus ?? this.current ?? state.index.root;
    for (const item of state.index.items) {
      const row = this.rows.get(item.id);
      if (!row) continue;
      if (item.children.length > 0) row.setAttribute('aria-expanded', String(isExpanded(state, item)));
      row.setAttribute('aria-selected', String(state.focus === item));
      row.tabIndex = item === this.current ? 0 : -1;
    }
  }
  /** Puts the keyboard on the selected node. */
  enter(): void { const row = this.current && this.rows.get(this.current.id); row?.focus(); }
  reveal(): void { const row = this.state?.focus && this.rows.get(this.state.focus.id); row?.querySelector('.mm-row')?.scrollIntoView({ block: 'nearest' }); }

  private shown(item: Item): boolean {
    for (let i = item.parent; i; i = i.parent) if (this.state && !isExpanded(this.state, i)) return false;
    return true;
  }
  private move(item: Item | undefined | null): void {
    if (!item) return;
    if (this.current) { const old = this.rows.get(this.current.id); if (old) old.tabIndex = -1; }
    this.current = item;
    const row = this.rows.get(item.id);
    if (row) { row.tabIndex = 0; row.focus(); }
  }

  private readonly key = (e: KeyboardEvent): void => {
    const { state, current } = this;
    if (!state || !current || e.ctrlKey || e.metaKey || e.altKey) return;
    const shown = state.index.items.filter((i) => this.shown(i)), at = shown.indexOf(current), open = isExpanded(state, current);
    const keys: Record<string, () => void> = {
      ArrowDown: () => { this.move(shown[at + 1]); },
      ArrowUp: () => { this.move(shown[at - 1]); },
      Home: () => { this.move(shown[0]); },
      End: () => { this.move(shown.at(-1)); },
      ArrowRight: () => { if (current.children.length === 0) return; if (open) this.move(current.children[0]); else this.actions.toggle(current); },
      ArrowLeft: () => { if (open) { this.actions.toggle(current); this.move(current); } else this.move(current.parent); },
      Enter: () => { this.actions.focus(current, true); },
      ' ': () => { this.actions.toggle(current); this.move(current); },
      s: () => { this.actions.search(current); },
      S: () => { this.actions.search(current); },
    };
    const act = keys[e.key];
    if (!act) return;
    e.preventDefault();
    e.stopPropagation();
    act();
  };
}
