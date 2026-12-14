const CACHE = 'ruick-v19';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/e28e7117a53e.jpg',
  './assets/1c7f4d130882.jpg',
  './assets/1cac6e1e2334.jpg',
  './assets/2c67bb518025.jpg',
  './assets/8b2518613b33.jpg',
  './assets/9e468790fdc8.jpg',
  './assets/b629452103c5.jpg',
  './assets/cd8cdf22d2cb.jpg',
  './assets/dffe7319a45c.jpg',
  './assets/ece02c8c9f01.jpg',
  './assets/3b57dd592c2a.mp4',
  './assets/c7b9c39d1345.mp3'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const isPage = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/sw.js');
  if (isPage) {
    // Network-first para la página: nunca servir HTML viejo si hay conexión.
    // Antes era cache-first y cada visita mostraba la versión anterior.
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(e.request).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
