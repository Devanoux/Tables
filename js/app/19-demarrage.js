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
if (!S.name) {
  startOnb();
  if (token)
    api('/api/me')
      .then(m => {
        me = m;
        if ($('obName') && !$('obName').value) $('obName').value = m.pseudo;
      })
      .catch(() => {});
} // ancien compte : on propose son pseudo
// le lundi : le bilan de la semaine passée s'ouvre au premier plan (une fois, et « Passer » le ferme)
autoWrap();
