const CACHE_NAME = 'word-pwa-v1';
const APP_SHELL = [
  './word.html',
  './word.webmanifest',
  './icons/word-icon-192.png',
  './icons/word-icon-512.png',
  './icons/word-icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('word-pwa-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isWordPage = url.pathname.endsWith('/word.html');
  const isWordAsset =
    url.pathname.endsWith('/word.webmanifest') ||
    url.pathname.includes('/icons/word-');

  if (!isWordPage && !isWordAsset) return;

  // Network-first so deployed updates appear immediately while keeping offline fallback.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./word.html')))
  );
});
