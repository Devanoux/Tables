// Service worker : met l'app en cache pour qu'elle marche sans réseau.
// Change VERSION à chaque mise à jour de index.html pour forcer le rafraîchissement.
const VERSION = 'tables-v26';
const FILES = ['./', './index.html', './clash.html', './bulles.html', './radeau.html', './duck.js', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './img/clash-1.webp', './img/clash-2.webp', './img/clash-3.webp', './img/clash-4.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour récupérer les mises à jour), cache si hors-ligne.
self.addEventListener('fetch', e => {
  // On ne gère que les fichiers de l'app : Supabase et le CDN passent directement par le réseau
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
