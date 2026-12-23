// Keeps the reader's place when they change language (LANG-2). Section ids are the same in both languages.
// Only the id of a section that exists on this page is used, never raw text from the address (SEC-1).
const link = document.querySelector<HTMLAnchorElement>('#lang-switch');

function update(): void {
  if (!link) return;
  const wanted = location.hash.slice(1);
  const section = [...document.querySelectorAll('main section[id], main tbody[id]')].find((s) => s.id === wanted);
  link.hash = section ? section.id : '';
}

addEventListener('hashchange', update);
update();
