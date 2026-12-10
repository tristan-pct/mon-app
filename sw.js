const CACHE_NAME = 'passeport-altitude-v130';
// v5 : icônes 3D additionnelles (map, bar-chart-3, arrow-left-right, gauge, calendar, users, pill, user, utensils)
const ASSETS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './calc.min.js', './style.min.css', './app.min.js', './fit.min.js', './vendor/chart.umd-4.4.4.min.js', './assets/mascot-3d.png', './assets/hero-3d.jpg', './assets/badge-flame-3d.png', './assets/icons3d/user-check.png', './assets/icons3d/sliders-horizontal.png', './assets/icons3d/mountain.png', './assets/icons3d/droplet.png', './assets/icons3d/pen-line.png', './assets/icons3d/badge-check.png', './assets/icons3d/circle-check.png', './assets/icons3d/watch.png', './assets/icons3d/activity.png', './assets/icons3d/heart-pulse.png', './assets/icons3d/flag.png', './assets/icons3d/trending-up.png', './assets/icons3d/zap.png', './assets/icons3d/trophy.png', './assets/icons3d/map.png', './assets/icons3d/bar-chart-3.png', './assets/icons3d/arrow-left-right.png', './assets/icons3d/gauge.png', './assets/icons3d/calendar.png', './assets/icons3d/users.png', './assets/icons3d/pill.png', './assets/icons3d/user.png', './assets/icons3d/utensils.png', './assets/avatars3d/sommet.png', './assets/avatars3d/cycliste.png', './assets/avatars3d/coureur.png', './assets/avatars3d/nageur.png', './assets/avatars3d/coeur.png', './assets/avatars3d/flocon.png', './assets/avatars3d/boussole.png', './assets/avatars3d/nuit.png', './assets/heroes3d/cyclisme-h.png', './assets/heroes3d/cyclisme-f.png', './assets/heroes3d/course-h.png', './assets/heroes3d/course-f.png', './assets/grain.png', './assets/rock.webp', './assets/stars.webp', ];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(ASSETS.map(url => cache.add(url)));
  })());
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
    fetch(event.request, { cache: 'no-cache' })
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

