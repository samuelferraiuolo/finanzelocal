const CACHE_NAME = 'finanze-app-v1';
const urlsToCache = [
  './index.html',
  './app.js',
  './manifest.json'
];

// Installazione del Service Worker e caching dei file
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Intercetta le richieste di rete e serve i file dalla cache se si è offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});