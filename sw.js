// Offline helper: saves the app's own files on the phone so it opens with no internet.
// It never sends or receives the user's data.
// Core files and the small folder thumbnails are saved at install. A full background is downloaded
// the first time it's picked or previewed, then kept, so it works offline after that.
// Full-size wallpaper copies (full-*.jpg) are never stored in the app.
const CACHE = 'inventory-5.0.3';
const BG_CACHE = 'inventory-backgrounds';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'icon-maskable-512.png', 'bg-brass.jpg', 'thumb-556.jpg', 'thumb-9mm.jpg', 'thumb-ardennes.jpg', 'thumb-b17.jpg', 'thumb-barn.jpg', 'thumb-brass.jpg', 'thumb-cowboy.jpg', 'thumb-dday.jpg', 'thumb-downtown.jpg', 'thumb-fire.jpg', 'thumb-flagtower.jpg', 'thumb-goldtower.jpg', 'thumb-lotsky.jpg', 'thumb-p51.jpg', 'thumb-pearl.jpg', 'thumb-revolution.jpg', 'thumb-river.jpg', 'thumb-ruins.jpg', 'thumb-sky.jpg', 'thumb-towerglow.jpg', 'thumb-vietnam.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== BG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.pathname.includes('/full-')) return;            // wallpaper downloads go straight to the internet
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => {
    if (hit) return hit;
    return fetch(e.request).then(res => {
      if (res.ok && url.origin === location.origin && /\/bg-[^/]+\.jpg$/.test(url.pathname)) {
        const copy = res.clone(); caches.open(BG_CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    });
  }));
});
