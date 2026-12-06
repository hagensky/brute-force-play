// Offline-Speicher der Web-App. Version und Dateiliste setzt web/build.py ein.
// Online: immer die neueste Fassung laden (und merken). Offline: die gemerkte Fassung nehmen.
const CACHE = 'bruteforce-3944e2f-20261206194955';
const FILES = ["./", "index.html", "manifest.webmanifest", "js/core.js", "js/datenschutz.js", "js/director.js", "js/episode2.js", "js/extra.js", "js/game.js", "js/levels.js", "js/main.js", "js/render.js", "js/touch.js", "js/tutorial.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('bruteforce-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./'))));
});
