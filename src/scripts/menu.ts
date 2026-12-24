// The menu opens without this script. With it, the page behind stays still, focus stays inside, and Escape closes it.
const menu = document.querySelector<HTMLDetailsElement>('#menu');
const summary = menu?.querySelector('summary');

if (menu && summary) {
  const close = (): void => { menu.open = false; };
  menu.addEventListener('toggle', () => { document.documentElement.classList.toggle('menu-locked', menu.open); });
  menu.addEventListener('click', (e) => { if (e.target instanceof Element && e.target.closest('a')) close(); });
  document.addEventListener('click', (e) => { if (menu.open && e.target instanceof Node && !menu.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => {
    if (!menu.open) return;
    if (e.key === 'Escape') { close(); summary.focus(); return; }
    if (e.key !== 'Tab') return;
    const links = [...menu.querySelectorAll<HTMLElement>('summary, nav a')].filter((x) => x.checkVisibility());
    const end = e.shiftKey ? links[0] : links.at(-1);
    const other = e.shiftKey ? links.at(-1) : links[0];
    if (document.activeElement === end) { e.preventDefault(); other?.focus(); }
  });
  // Coming back with the browser's button must not show an open menu.
  addEventListener('pagehide', close);
}

// Over the hero the bar is clear. After scrolling it is solid.
if (document.body.classList.contains('has-hero')) {
  const bar = document.querySelector('#site-header');
  const update = (): void => { bar?.classList.toggle('is-clear', scrollY < 8 && !menu?.open); };
  addEventListener('scroll', update, { passive: true });
  menu?.addEventListener('toggle', update);
  update();
}
