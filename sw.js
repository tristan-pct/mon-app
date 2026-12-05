const CACHE_NAME = 'passeport-altitude-v75';
const ASSETS = ['./', './index.html', './manifest.json', './favicon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './calc.js', './style.css', './app.js', './fit.js', './vendor/chart.umd-4.4.4.min.js', './assets/grain.png', './assets/rock.webp', './assets/stars.webp', './assets/heroes/cycling.png', './assets/heroes/running.png', './assets/branding/logo-embleme.svg', './assets/branding/logo-complet.svg'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const cacheable = response && response.ok &&
          (response.type === 'basic' || response.type === 'cors');
        if (cacheable) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
