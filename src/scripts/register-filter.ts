// Search and filters for a register (REG-6). Works only on the rows already on the page:
// nothing typed here is sent, stored, logged or placed in the address.
const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const box = document.querySelector<HTMLElement>('#filters');
const search = document.querySelector<HTMLInputElement>('#f-search');
const selects = [...document.querySelectorAll<HTMLSelectElement>('#filters select')];
const count = document.querySelector('#f-count');
const none = document.querySelector<HTMLElement>('#f-none');
const rows = [...document.querySelectorAll<HTMLElement>('.register tbody')].map((element) => ({ element, words: fold(element.dataset['words'] ?? '') }));
const sections = [...document.querySelectorAll<HTMLElement>('main section:has(.register)')];

function apply(): void {
  const terms = fold(search?.value ?? '').split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const { element, words } of rows) {
    const match = terms.every((term) => words.includes(term))
      && selects.every((s) => !s.value || element.dataset[s.dataset['filter'] ?? ''] === s.value);
    element.hidden = !match;
    if (match) shown++;
  }
  for (const s of sections) s.hidden = !s.querySelector('tbody:not([hidden])');
  if (count) count.textContent = String(shown);
  if (none) none.hidden = shown > 0;
}

function clear(): void {
  if (search) search.value = '';
  for (const s of selects) s.value = '';
  apply();
}

/** A link to an entry must work even when a filter hides it. */
function reveal(): void {
  const target = rows.find((r) => r.element.id === location.hash.slice(1))?.element;
  if (!target) return;
  if (target.hidden) clear();
  target.scrollIntoView();
}

if (box) {
  box.hidden = false;
  search?.addEventListener('input', apply);
  for (const s of selects) s.addEventListener('change', apply);
  document.querySelector('#f-clear')?.addEventListener('click', () => {
    clear();
    search?.focus();
  });
  addEventListener('hashchange', reveal);
  // Browsers may put old values back when the reader returns to the page.
  addEventListener('pageshow', () => {
    clear();
    reveal();
  });
}
