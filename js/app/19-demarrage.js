// Démarrage de l'app et retour depuis les jeux.

// Clash écrit tes calculs dans la même sauvegarde : on la relit quand on revient sur l'app
function refresh() {
  load();
  renderOpSw();
  const on = document.querySelector('.screen.on');
  if (on && ['home', 'train', 'stats'].includes(on.id)) go(on.id);
}
addEventListener('pageshow', e => {
  if (e.persisted) refresh();
});
addEventListener('storage', e => {
  if (e.key === KEY) refresh();
});

// ================= Démarrage =================
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('home').classList.contains('on')) {
    renderHome();
    autoWrap(); // l'app restée ouverte en arrière-plan depuis la semaine dernière
  }
});
renderOpSw();
renderHome(true);
if (location.hash === '#jeux') {
  history.replaceState(null, '', location.pathname + location.search);
  go('games');
}
// la première fois : 4 écrans (pseudo, ce que tu veux travailler, ton temps par jour, le test de départ)
if (!S.name || S.onb) {
  startOnb();
  if (token)
    api('/api/me')
      .then(m => {
        me = m;
        if ($('obName') && !$('obName').value) $('obName').value = m.pseudo;
      })
      .catch(() => {});
} // ancien compte : on propose son pseudo
// pour revoir l'éclosion : #oeuf (ton canard, sans rien changer) ou #oeuf-hasard (un canard au hasard)
if (S.onb) {
  // le premier lancement reprend : l'œuf attend qu'il soit fini
} else if (/^#oeuf/.test(location.hash) && S.name) {
  const rnd = location.hash === '#oeuf-hasard';
  history.replaceState(null, '', location.pathname + location.search);
  startEgg(true, rnd ? { c: 'nat', d: Duck.random().d } : { c: 'nat', d: Duck.skin().d });
} else {
  // un joueur d'avant la version 91 n'a pas encore son canard unique : son œuf l'attend aussi
  if (S.name && !S.hatch) {
    S.egg = 1;
    save();
  }
  if (S.egg) go('home'); // l'œuf s'ouvre (ou reprend, si l'app a été fermée pendant l'éclosion)
}
// retour d'un jeu de la séance (« Étape suivante », lien-app.js) : l'étape d'après se lance tout de suite ;
// sinon, le lundi : le bilan de la semaine passée s'ouvre au premier plan (une fois, et « Passer » le ferme)
if (location.hash === '#suite') {
  history.replaceState(null, '', location.pathname + location.search);
  if (S.name && !S.onb && !S.egg) progSuite();
} else autoWrap();
