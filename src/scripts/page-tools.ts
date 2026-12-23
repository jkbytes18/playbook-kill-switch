// Copy, share and print the public address of this page or of one section (NAV-3). Without this script only the WhatsApp link shows.
const tools = document.querySelector<HTMLElement>('#page-tools');
const toast = document.querySelector('#toast');
const icon = document.querySelector('#share-icon svg');
// The published address, never the one in the address bar, which may carry someone else's text.
const address = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
let timer = 0;

function say(text: string): void {
  if (!toast) return;
  toast.textContent = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => { toast.textContent = ''; }, 4000);
}
function copy(url: string): void {
  navigator.clipboard.writeText(url).then(() => { say(tools?.dataset['done'] ?? ''); }, () => { say(tools?.dataset['failed'] ?? ''); });
}
/** Phones open their share menu. Elsewhere, or if that fails, the address is copied. */
function share(title: string, url: string): void {
  if (!matchMedia('(pointer: coarse)').matches || !('share' in navigator)) { copy(url); return; }
  navigator.share({ title, url }).catch((e: unknown) => { if (!(e instanceof DOMException && e.name === 'AbortError')) copy(url); });
}

if (tools && address) {
  for (const button of tools.querySelectorAll<HTMLButtonElement>('button')) {
    button.hidden = false;
    button.addEventListener('click', () => { if (button.dataset['tool'] === 'print') print(); else copy(address); });
  }
  for (const section of document.querySelectorAll<HTMLElement>('main section[id]')) {
    const heading = section.querySelector('h2');
    if (!heading || !icon) continue;
    const title = heading.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'section-share';
    button.setAttribute('aria-label', `${tools.dataset['section'] ?? ''}: ${title}`);
    button.append(icon.cloneNode(true));
    button.addEventListener('click', () => { share(title, `${address}#${section.id}`); });
    heading.after(button);
    section.classList.add('shareable');
  }
}
