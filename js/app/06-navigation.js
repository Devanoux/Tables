// Navigation entre les écrans et fenêtres de confirmation.

function go(id) {
  clearInterval(clockT);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.querySelectorAll('.tabs button[data-go]').forEach(b => {
    b.classList.toggle('on', b.dataset.go === id);
    if (b.dataset.go === id) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('tabs').classList.toggle('hide', !['home', 'train', 'games', 'stats'].includes(id));
  if (id === 'settings') showName();
  document.body.classList.toggle('fit', ['quiz', 'race'].includes(id));
  renderSnd();
  if (id === 'home') renderHome();
  if (id === 'duck') renderWard();
  if (id === 'settings') $('setDuck').innerHTML = Duck.icon(Duck.skin(), { cls: 'sd' });
  if (id === 'train') renderTrain();
  if (id === 'stats') renderStats();
  if (id === 'raceHome') renderRaceHome();
  if (id === 'games') renderGames();
  window.scrollTo(0, 0);
}
let setFrom = 'home';
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) {
    go(g.dataset.go);
    return;
  }
  if (e.target.closest('[data-set]')) {
    setFrom = document.querySelector('.screen.on')?.id || 'home';
    sfx('tap');
    go('settings');
    return;
  }
  if (e.target.closest('[data-close]') || e.target.classList.contains('sheet'))
    document.querySelectorAll('.sheet').forEach(s => {
      if (!(s.id === 'nameSheet' && !S.name)) s.classList.remove('on');
    });
});
function confirmBox(t, x, ok) {
  $('cfTitle').textContent = t;
  $('cfText').textContent = x;
  $('cfOk').onclick = () => {
    $('confirmSheet').classList.remove('on');
    ok();
  };
  $('confirmSheet').classList.add('on');
}

// ================= Le bouton du milieu : multiplication → addition → soustraction =================
const OPSHORT = { x: 'Fois', '+': 'Plus', '-': 'Moins' };
function renderOpSw() {
  const op = OP();
  $('opSym').textContent = OPSYM[op];
  $('opName').textContent = OPSHORT[op];
  $('opSw').dataset.op = op;
  $('opSw').setAttribute(
    'aria-label',
    `${OPSYM[op]} ${OPSHORT[op]} : ${OPNAME[op].toLowerCase()}. Touche pour changer d'opération`
  );
  document.body.dataset.op = op;
}
function setOp(op) {
  S.op = op;
  L = buildL(op);
  save();
  renderOpSw();
  const on = document.querySelector('.screen.on')?.id || 'home';
  go(['home', 'train', 'games', 'stats'].includes(on) ? on : 'home');
  const t = $('ctoast');
  t.innerHTML = `<b class="opt">${OPSYM[op]}</b><span>${OPNAME[op]}</span>`;
  t.classList.add('on');
  clearTimeout(ctT);
  ctT = setTimeout(() => t.classList.remove('on'), 1600);
}
$('opSw').onclick = () => {
  sfx('open');
  const b = $('opSw');
  b.classList.remove('spin');
  void b.offsetWidth;
  b.classList.add('spin');
  setOp(opNext(OP()));
};
// l'onglet Jeux : La Pêche ne sert que pour la multiplication
function renderGames() {
  const x = isX();
  document.querySelectorAll('#games .xonly').forEach(g => (g.hidden = !x));
  $('gamesNote').textContent = x
    ? 'Chaque calcul joué compte : tes erreurs reviennent dans ton entraînement.'
    : `Les jeux suivent ton choix : ${OPNAME[OP()].toLowerCase()}. Chaque calcul joué compte pour ton entraînement.`;
}
