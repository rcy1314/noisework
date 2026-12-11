const VERSION = 'nw-sw-v9';
const STATIC_CACHE = `${VERSION}-static`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/home.html',
  '/css/main.css',
  '/css/terminal.css',
  '/css/fira_code.css',
  '/js/jquery.min.js',
  '/js/loading.js',
  '/css/loading.css',
  '/css/expand-card.css',
  '/css/waline.css',
  '/js/sound.js',
  '/js/AD.js',
  '/js/rss.js',
  '/js/parallax.min.js',
  '/js/main.js',
  '/js/lowmain.js',
  '/e/bili/index.html',
  '/e/bili/assets/data/bilibili-favorites.js'
];

const RUNTIME_ASSETS = [
  '/assets/fontawesome-free-6.7.2/css/all.min.css',
  '/js/suiji-picture.js',
  '/js/flotext.js',
  '/js/Right.js',
  '/css/flotext.css',
  '/css/Right.css',
  '/css/tab.css',
  '/css/AD.css',
  '/css/rss.css',
  '/css/friendlink.css',
  '/css/hotindex.css',
  '/js/tab.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => caches.open(RUNTIME_CACHE))
      .then((cache) => cache.addAll(RUNTIME_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isHtml(request) {
  return request.destination === 'document' || (request.headers && request.headers.get('accept') || '').includes('text/html');
}

function isStatic(request) {
  return ['script','style','image','font'].includes(request.destination);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (isHtml(request)) {
    // Return the cached shell immediately, then refresh it for the next visit.
    event.respondWith(
      caches.match(request).then((cached) => {
        const refresh = fetch(request).then((resp) => {
          const copy = resp.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return resp;
        }).catch(() => cached);
        return cached || refresh;
      })
    );
    return;
  }

  if (isStatic(request)) {
    // Cache-first with stale-while-revalidate for static resources
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request).then((resp) => {
          const copy = resp.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return resp;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }
});
