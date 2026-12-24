// The list closes after a choice, and marks the section on screen. Without this script the links still work.
const list = document.querySelector<HTMLElement>('#toc-list');
const links = new Map([...document.querySelectorAll<HTMLAnchorElement>('#toc-list a')].map((a) => [a.hash.slice(1), a]));

list?.addEventListener('click', (e) => {
  if (e.target instanceof Element && e.target.closest('a') && 'hidePopover' in list && list.matches(':popover-open')) list.hidePopover();
});

const seen = new Set<string>();
const watch = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) if (isIntersecting) seen.add(target.id); else seen.delete(target.id);
  const here = [...links.keys()].find((id) => seen.has(id));
  // Between two sections the last one stays marked. Above the first one, nothing is.
  const first = links.keys().next().value;
  if (here === undefined && first && (document.getElementById(first)?.getBoundingClientRect().top ?? 0) <= 0) return;
  for (const [id, a] of links) if (id === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
}, { rootMargin: '-15% 0px -60% 0px' });
for (const id of links.keys()) { const section = document.getElementById(id); if (section) watch.observe(section); }
