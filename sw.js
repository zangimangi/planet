const CACHE = 'planet-v37';
const ASSETS = [
  './',
  './index.html?v=36',
  './style.css?v=36',
  './app.js?v=36',
  './icon.svg?v=36',
  './manifest.webmanifest?v=36'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isNavigation(request, url) {
  return request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const sameOrigin = url.origin === self.location.origin;

  // 画面（HTML）はネットワーク優先。古い版がキャッシュから残り続けないようにし、
  // オフライン時だけキャッシュへフォールバックする。
  if (sameOrigin && isNavigation(event.request, url)) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html?v=36', copy));
        }
        return res;
      }).catch(() =>
        caches.match('./index.html?v=36').then((cached) =>
          cached || caches.match('./').then((root) => root || new Response('', { status: 504 })))
      )
    );
    return;
  }

  // 版数付き資産などはキャッシュ優先＋裏で更新（stale-while-revalidate）。
  event.respondWith(
    caches.match(event.request, { ignoreSearch: false }).then((cached) => {
      const network = fetch(event.request).then((res) => {
        if (res && res.ok && sameOrigin) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return res;
      }).catch(() => cached || new Response('', { status: 504 }));
      return cached || network;
    })
  );
});
