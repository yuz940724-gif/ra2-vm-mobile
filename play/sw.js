/* RA2 VM Mobile, 2026-12-18. Each Pages project owns exactly one cache namespace.
 * Only the relative runtime shell is cached. Never intercept game files, unrelated
 * projects, external links, byte-range requests or links with arbitrary queries. */
const scope = self.registration.scope;
const prefix = 'ra2vm-mobile:' + scope + ':';
const version = prefix + 'runtime-ef0c8f09724a330e';
const shell = new URL('index.html', scope).href;
const isRuntimeFile = (path) =>
  /^(?:assets\/[a-zA-Z0-9_.-]+\.(?:js|css|wasm|bin)|icons\/[a-z0-9]+\.svg|(?:favicon-[\w-]+|apple-touch-icon)\.png|manifest\.webmanifest)$/.test(path);

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(prefix) && name !== version);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope) || req.headers.has('range')) return;
  const url = new URL(req.url);
  const path = url.pathname.slice(new URL(scope).pathname.length);
  const nav = req.mode === 'navigate' && (path === '' || path === 'index.html');
  if (!nav && (url.search || !isRuntimeFile(path))) return;
  event.respondWith((async () => {
    const cache = await caches.open(version).catch(() => null);
    const key = nav ? shell : req;
    const cached = cache && await cache.match(key).catch(() => null);
    if (cached && path.startsWith('assets/')) return cached;
    let response;
    try {
      response = await fetch(req);
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
    if (cache && response.status === 200 && response.type === 'basic' && !response.redirected) {
      await cache.put(key, response.clone()).catch(() => {});
    }
    return response;
  })());
});
