const CACHE_NAME = 'kostickets-cache-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/booking.html',
  '/booking-confirmation.html',
  '/verify.html',
  '/offline.html',
  '/schedule.css',
  '/booking.js',
  '/dark-mode.js',
  '/language-switcher.js',
  '/manifest.json',
  '/favicon.svg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(err => console.warn('SW: cache addAll failed', err))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const request = event.request;
  const url = new URL(request.url);

  // For navigation requests, try network first then fallback to cached offline page
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((res) => {
        // Update cache with fresh page
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return res;
      }).catch(() => caches.match('/offline.html'))
    );
    return;
  }

  // For other requests: try cache first, then network, then fallback to offline
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((res) => {
          // Cache same-origin responses for future
          if (res && res.ok && url.origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => {
          // If image request failed, optionally return a placeholder
          if (request.destination === 'image') {
            return caches.match('/favicon.svg');
          }
          return caches.match('/offline.html');
        });
    })
  );
});

// Optional: listen for skipWaiting messages from page
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});