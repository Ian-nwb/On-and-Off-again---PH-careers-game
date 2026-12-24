/* Off & On Again, without a connection. The page says which files it is made of, this keeps them. */
const CACHE = 'off-and-on-again';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('message', (event) => {
  const keep = event.data && event.data.keep;
  if (!Array.isArray(keep)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search));
      await Promise.all(
        keep.filter((path) => path === '/' || !have.has(path)).map(async (path) => {
          const res = await fetch(path, { cache: path === '/' ? 'no-cache' : 'default' });
          if (res.ok) await cache.put(path, res);
        }),
      );
      // Files of older versions go once the new one is complete.
      const wanted = new Set(keep);
      for (const path of have) if (!wanted.has(path)) await cache.delete(path);
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    // Newest version when there is a connection, the saved one when there is not, or when it takes too long.
    event.respondWith(
      (async () => {
        const saved = await caches.match('/');
        try {
          const live = fetch(request);
          return saved ? await Promise.race([live, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]) : await live;
        } catch {
          return saved ?? Response.error();
        }
      })(),
    );
    return;
  }
  event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
});
