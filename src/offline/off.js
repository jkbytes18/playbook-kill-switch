// Replaces the service worker when offline use is switched off (SEC-4): deletes the copy and removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('ks-copy-')) await caches.delete(name);
  await self.registration.unregister();
})()));
