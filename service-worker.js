const VERSION = 'nw-sw-v11';
const CACHE = `${VERSION}-pages`;
const SHELL = ['/', '/css/main.css', '/css/loading.css', '/js/loading.js'];

async function fetchAndCache(request, event) {
  const response = await fetch(request);
  if (response.ok && response.type !== 'opaque' && !response.redirected) {
    const copy = response.clone();
    const storing = caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
    if (event) event.waitUntil(storing);
    else await storing;
  }
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil(
    Promise.allSettled(SHELL.map(url => fetchAndCache(new Request(new URL(url, self.location.origin)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith('nw-sw-') && key !== CACHE).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const documentRequest = request.mode === 'navigate' || request.destination === 'document';
  const staticRequest = ['script', 'style', 'image', 'font'].includes(request.destination);
  if (!documentRequest && !staticRequest) return;
  const immutable = /\/assets\/suijpic\/|\/assets\/fontawesome-free-6\.7\.2\/|\/js\/vendor\/waline-3\.16\.3\.js$/.test(url.pathname);
  const cached = caches.open(CACHE).then(cache => cache.match(request));
  const refresh = cached.then(response => {
    if (response && immutable) return response;
    return fetchAndCache(request, event);
  });
  event.waitUntil(refresh.catch(() => {}));
  event.respondWith(cached.then(response => response || refresh).catch(() => Response.error()));
});
