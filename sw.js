// Brassic service worker: makes the app load instantly and work offline.
// Bump VERSION whenever you change any file so phones pick up the update.
const VERSION = 'brassic-1.30.0';
const FILES = ['./', './index.html', './app.html', './manifest.json', './privacy.html', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './pdf/pdf.min.mjs', './pdf/pdf.worker.min.mjs'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Network first for the page (so updates arrive), cache fallback when offline.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./app.html'))));
    return;
  }
  // Everything else: cache first, and keep a copy of anything fetched so it works offline next time.
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return res; })));
});
