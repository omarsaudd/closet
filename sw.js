// Offline support. Pages are fetched fresh from the internet whenever there's a connection,
// and the copy saved on the phone is used only when offline, so updates show up on the next open.
// VERSION is set by bump.sh together with the version in index.html and version.json.
const VERSION = 'closet-v11';
const ML_CACHE = 'closet-ml-1';   // the smart cut-out model: kept across app updates, so it downloads only once
const SHELL = ['./', './index.html', './manifest.webmanifest', './vendor/anthropic.mjs',
  './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  // cache:'reload' skips the browser's own HTTP cache so the saved copy is the newest one
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== ML_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonts) return;   // never touch Claude API calls
  if (url.pathname.endsWith('/version.json')) return;     // always straight from the internet

  // Smart cut-out model and its runtime (~60 MB): download once, keep on the phone.
  if (url.pathname.includes('/ml/')) {
    e.respondWith(caches.open(ML_CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // Fonts, icons and the bundled Claude library rarely change: phone copy first.
  if (fonts || url.pathname.includes('/icons/') || url.pathname.includes('/vendor/')) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // The app itself: internet first (fresh, skipping the browser cache), phone copy if offline or slow.
  e.respondWith(caches.open(VERSION).then(async c => {
    try {
      const res = await timeout(fetch(req, { cache: 'no-cache' }), 5000);
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      return (await c.match(req, { ignoreSearch: true })) || (await c.match('./index.html')) || Response.error();
    }
  }));
});
