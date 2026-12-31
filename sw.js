// Offline support. Network first, so edits you deploy show up straight away;
// the cached copy is used whenever the phone is offline. GitHub Pages lets
// browsers reuse files for 10 minutes without asking, which can hold back an
// update, so every request here checks with the server first.
const CACHE = 'steady-v8';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'data/seed.js', 'data/motivation.js', 'data/faith.js', 'data/media.js', 'data/look.js',
  'js/app.js', 'js/core.js', 'js/store.js', 'js/logic.js', 'js/score.js', 'js/share.js', 'js/faith.js', 'js/roadmap.js', 'js/plant.js', 'js/garden.js', 'js/cheer.js', 'js/fx.js', 'js/ics.js',
  'js/ui-today.js', 'js/ui-workout.js', 'js/ui-progress.js', 'js/ui-plan.js', 'js/ui-settings.js',
  'media/exercises/bodyweight-box-squat.webp',
  'media/exercises/dumbbell-curl.webp',
  'media/exercises/dumbbell-lateral-raise.webp',
  'media/exercises/dumbbell-pullover.webp',
  'media/exercises/dumbbell-seated-overhead-tricep-extension.webp',
  'media/exercises/kettlebell-goblet-curl.webp',
  'media/exercises/kettlebell-goblet-squat.webp',
  'media/exercises/kettlebell-halo.webp',
  'media/exercises/kettlebell-row.webp',
  'media/exercises/kettlebell-swing.webp',
  'media/exercises/push-up.webp',
  'media/exercises/upright-stationary-bike.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html'))),
  );
});
