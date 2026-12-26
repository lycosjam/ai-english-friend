const CACHE_NAME = 'math-bank-hub-v104';
const FETCH_TIMEOUT_MS = 6000;
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './css/scratchpad.css',
  './vendor/perfect-freehand.js',
  './js/core/scratchpad.js'
];

function fetchWithTimeout(req, timeoutMs) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('SW fetch timeout'));
    }, timeoutMs);

    fetch(req).then((res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(res);
    }).catch((err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
  });
}

function fetchAndCache(req) {
  return fetchWithTimeout(req, FETCH_TIMEOUT_MS).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
    }
    return res;
  });
}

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
          .filter((k) => k.startsWith('math-bank-hub-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isVersionedAsset =
    req.mode !== 'navigate' &&
    url.searchParams.has('v') &&
    !url.searchParams.has('_retry') &&
    !url.pathname.endsWith('/manifest.json');

  // ?v= 쿼리가 붙은 정적 JS/CSS 에셋은 캐시 우선 제공 (수십 개 학년 스크립트 즉시 응답)
  if (isVersionedAsset) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetchAndCache(req).catch(() =>
          caches.match(req, { ignoreSearch: true }).then((fallback) =>
            fallback || new Response('', { status: 503, statusText: 'Offline' })
          )
        );
      })
    );
    return;
  }

  // HTML 문서 및 manifest.json 등은 타임아웃이 있는 네트워크 우선 + 캐시 폴백
  event.respondWith(
    fetchAndCache(req).catch(() =>
      caches.match(req).then((hit) => {
        if (hit) return hit;
        if (req.mode === 'navigate') {
          return caches.match('./index.html').then((fallback) =>
            fallback || new Response('Offline', { status: 503, statusText: 'Offline' })
          );
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      })
    )
  );
});
