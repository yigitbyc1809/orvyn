const CACHE_NAME = 'orvyn-v3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/style.css',
  './javascript/app.js',
  './javascript/store.js',
  './javascript/theme.js',
  './javascript/audio.js',
  './javascript/planner.js',
  './javascript/timer.js',
  './javascript/stats.js',
  './javascript/charts.js',
  './javascript/export.js',
  './components/navbar.js',
  './components/timerCircle.js',
  './components/modal.js',
  './components/toast.js',
  './components/taskCard.js',
  './pages/home.js',
  './pages/focus.js',
  './pages/pomodoro.js',
  './pages/calendar.js',
  './pages/statistics.js',
  './pages/progress.js',
  './pages/settings.js',
  './manifest.json',
  './profile_avatar.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Clearing Old Cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Use a network-first strategy for development or fallback to cache
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});
