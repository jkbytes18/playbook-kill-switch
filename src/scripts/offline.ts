// Keeps a copy of the site for use without a connection (NAV-6), and says so when the page may be out of date.
// The service worker keeps published files only. Nothing about the reader is stored or sent.
interface ScriptPolicies {
  createPolicy: (name: string, rules: { createScriptURL: () => string }) => { createScriptURL: (input: string) => string };
}
const note = document.querySelector<HTMLElement>('#offline-note');
const show = (which: string | null): void => {
  for (const p of note?.querySelectorAll<HTMLElement>('[data-note]') ?? []) p.hidden = p.dataset['note'] !== which;
};

/** The version file is never kept, so an answer always comes from the site itself. */
async function check(): Promise<void> {
  try {
    const answer = await fetch('/version.json', { cache: 'no-store', credentials: 'omit' });
    if (!answer.ok) throw new Error('no version');
    const { build } = (await answer.json()) as { build?: unknown };
    show(typeof build === 'string' && build !== note?.dataset['build'] ? 'old' : null);
  } catch {
    show('copy');
  }
}

async function keepCopy(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    // The only Trusted Types policy on the site. It accepts one fixed address and ignores its input.
    const policy = (window as { trustedTypes?: ScriptPolicies }).trustedTypes?.createPolicy('ks-sw', { createScriptURL: () => '/sw.js' });
    await navigator.serviceWorker.register(policy ? policy.createScriptURL('') : '/sw.js', { scope: '/', updateViaCache: 'none' });
  } catch {
    // Private windows and some settings do not allow it. The site works without the copy.
  }
}

if (note) {
  document.querySelector('#offline-reload')?.addEventListener('click', () => { location.reload(); });
  addEventListener('online', () => void check());
  addEventListener('offline', () => { show('copy'); });
  void check();
  // After the page has loaded, so that the copy never slows down the first visit.
  if (document.readyState === 'complete') void keepCopy();
  else addEventListener('load', () => void keepCopy());
}

export {};
