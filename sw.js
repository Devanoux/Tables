// Service worker : met l'app en cache pour qu'elle marche sans réseau.
// Change VERSION à chaque mise à jour de index.html pour forcer le rafraîchissement.
const VERSION = 'tables-v41';
// Tous les fichiers de l'app, gardés en cache pour qu'elle marche hors ligne.
// À compléter si on ajoute un fichier.
const FILES = [
  './',
  './index.html',
  './clash.html',
  './bulles.html',
  './peche.html',
  './mosaique.html',
  './phare.html',
  './radeau.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './img/clash-1.webp',
  './img/clash-2.webp',
  './img/clash-3.webp',
  './img/clash-4.webp',
  './css/police.css',
  './fonts/nunito-latin.woff2',
  './fonts/nunito-latin-ext.woff2',
  './css/app.css',
  './css/clash.css',
  './css/bulles.css',
  './css/peche.css',
  './css/mosaique.css',
  './css/phare.css',
  './css/radeau.css',
  './js/duck.js',
  './js/commun/outils.js',
  './js/commun/operations.js',
  './js/commun/son.js',
  './js/commun/lien-app.js',
  './js/commun/semaine.js',
  './js/app/01-donnees.js',
  './js/app/02-outils.js',
  './js/app/03-sauvegarde.js',
  './js/app/04-sons.js',
  './js/app/05-calculs.js',
  './js/app/06-navigation.js',
  './js/app/07-parcours.js',
  './js/app/08-entrainement.js',
  './js/app/09-progres.js',
  './js/app/10-apprendre.js',
  './js/app/11-quiz.js',
  './js/app/12-course-reglages.js',
  './js/app/13-canards.js',
  './js/app/14-pseudo-serveur.js',
  './js/app/15-course-menu.js',
  './js/app/16-course.js',
  './js/app/17-programme.js',
  './js/app/18-bilan.js',
  './js/app/19-demarrage.js',
  './js/clash/01-reglages.js',
  './js/clash/02-sauvegarde.js',
  './js/clash/03-etat.js',
  './js/clash/04-troupes.js',
  './js/clash/05-histoire.js',
  './js/clash/06-simulation.js',
  './js/clash/07-bot.js',
  './js/clash/08-effets-son.js',
  './js/clash/09-dessin-outils.js',
  './js/clash/10-decor.js',
  './js/clash/11-arene-pirates.js',
  './js/clash/12-arene-glacier.js',
  './js/clash/13-arene-bonbons.js',
  './js/clash/14-arene-nuages.js',
  './js/clash/15-rendu.js',
  './js/clash/16-interface.js',
  './js/clash/17-ecrans.js',
  './js/clash/18-carte.js',
  './js/clash/19-tuto.js',
  './js/clash/20-en-ligne.js',
  './js/clash/21-boucle.js',
  './js/radeau/01-sauvegarde.js',
  './js/radeau/02-calculs.js',
  './js/radeau/03-sons.js',
  './js/radeau/04-dessins.js',
  './js/radeau/05-rivieres.js',
  './js/radeau/06-etat.js',
  './js/radeau/07-bot.js',
  './js/radeau/08-scene.js',
  './js/radeau/09-boucle.js',
  './js/radeau/10-reponses.js',
  './js/radeau/11-panneau.js',
  './js/radeau/12-trophees.js',
  './js/radeau/13-ecrans.js',
  './js/radeau/14-en-ligne.js',
  './js/radeau/15-depart.js',
  './js/bulles.js',
  './js/peche.js',
  './js/mosaique.js',
  './js/phare.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(VERSION)
      // « reload » : on prend les fichiers sur le serveur, jamais dans le cache du navigateur
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour récupérer les mises à jour), cache si hors-ligne.
// « no-cache » : le navigateur redemande toujours au serveur si le fichier a changé ; sinon, juste après
// une mise à jour, il pouvait mélanger une page neuve avec un vieux CSS gardé en mémoire quelques minutes.
self.addEventListener('fetch', e => {
  // On ne gère que les fichiers de l'app : Supabase et le CDN passent directement par le réseau
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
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
