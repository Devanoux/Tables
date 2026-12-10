// Démarrage de la page.

$('dkDefs').innerHTML = Duck.DEFS;
renderMenu();
requestAnimationFrame(loop);
if (window.top !== window) $('back').hidden = true;
const j = new URLSearchParams(location.search).get('join');
if (j && /^[A-Z]{4}$/.test(j.toUpperCase())) {
  history.replaceState(null, '', location.pathname);
  openNet(j.toUpperCase());
}
