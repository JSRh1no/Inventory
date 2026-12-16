// Offline helper: saves the app's own files on the phone so it opens with no internet.
// It never sends or receives the user's data.
const CACHE = 'inventory-3.8';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'bg-556.jpg', 'bg-9mm.jpg', 'bg-barn.jpg', 'bg-brass.jpg', 'bg-downtown.jpg', 'bg-fire.jpg', 'bg-flag.jpg', 'bg-flagtower.jpg', 'bg-goldtower.jpg', 'bg-lotsky.jpg', 'bg-river.jpg', 'bg-sky.jpg', 'bg-towerglow.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Always answer from the phone's saved copy first; only use the internet if something is missing.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request))
  );
});
