// Service worker (SEC-4). The build adds CACHE and FILES at the top.
// It answers only for the fixed list of published files. Nothing is added to the copy after installation,
// so no address, form text, image or answer from the network can ever enter it (REP-8).
const PREFIX = 'ks-copy-';
const known = new Set(FILES);

/** The listed file behind a request, or undefined. Addresses with a query, other sites and other methods never match. */
function listed(request) {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search) return undefined;
  const path = url.pathname.length > 1 && url.pathname !== '/en/' ? url.pathname.replace(/\/$/, '') : url.pathname;
  return known.has(path) ? path : undefined;
}

async function install() {
  const cache = await caches.open(CACHE);
  const queue = [...FILES];
  const next = async () => {
    for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
      const answer = await fetch(path, { cache: 'reload', credentials: 'omit', redirect: 'error' });
      if (answer.status !== 200 || answer.type !== 'basic') throw new Error('incomplete copy');
      await cache.put(path, answer);
    }
  };
  // A few at a time, to leave room on a slow connection.
  await Promise.all(Array.from({ length: 6 }, next));
  await self.skipWaiting();
}

async function activate() {
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
}

/** The network first, so that a reader with a connection always gets the current guidance. */
async function answer(event, path) {
  const copy = async () => (await caches.open(CACHE)).match(path);
  // Files with a hash in the name never change.
  if (path.startsWith('/_astro/')) return (await copy()) ?? fetch(event.request);
  const network = fetch(event.request);
  network.catch(() => undefined);
  const slow = new Promise((done) => { setTimeout(done, 4000); });
  try {
    const first = await Promise.race([network, slow]);
    // Every listed file exists. Any other answer means that the host is blocked, paused or failing.
    if (first && first.ok) return first;
  } catch {
    // No connection: use the copy.
  }
  return (await copy()) ?? network;
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('fetch', (event) => {
  const path = listed(event.request);
  if (path) event.respondWith(answer(event, path));
});
