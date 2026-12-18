const DEPRECATED_CACHES = ['quran-data-v2', 'local-audio-v3'];

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys(),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }),
    ]).then(([keys, clients]) => {
      // Old tabs can still read these caches through their previous service worker.
      if (clients.length > 0) return;
      return Promise.all(
        keys
          .filter((key) => DEPRECATED_CACHES.includes(key))
          .map((key) => caches.delete(key)),
      );
    }),
  );
});

// Intercept offline non-navigation fetches before Workbox attempts a network request
// so missing Cache Storage resources return a controlled response without net::ERR_FAILED.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.mode === 'navigate' || req.headers.has('range')) return;
  if (typeof self.navigator !== 'undefined' && self.navigator.onLine === false) {
    event.respondWith(
      caches.match(req.url, { ignoreSearch: true, ignoreVary: true }).then((cached) => {
        if (cached) return cached;
        const url = req.url || '';
        if (url.endsWith('/registerSW.js')) {
          return new Response('', {
            status: 200,
            headers: { 'Content-Type': 'application/javascript' },
          });
        }
        if (url.endsWith('.json') || url.includes('/data/')) {
          return new Response(JSON.stringify({ offline: true }), {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(null, { status: 503, statusText: 'Offline' });
      }),
    );
  }
});
