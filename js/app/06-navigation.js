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
// Toucher : opération suivante. Appui long : un sélecteur s'ouvre au-dessus, on glisse le doigt, on relâche pour choisir.
// Au clavier (Entrée, Espace) : opération suivante.
const opPress = { t: 0, on: false, open: false, hv: null };
function opChoose(op) {
  sfx('op', op);
  const b = $('opSw');
  b.classList.remove('spin');
  void b.offsetWidth;
  b.classList.add('spin');
  setOp(op);
}
function opSlPaint() {
  $('opSl')
    .querySelectorAll('[data-op]')
    .forEach(s => {
      s.classList.toggle('cur', s.dataset.op === OP());
      s.classList.toggle('hv', s.dataset.op === opPress.hv);
    });
  $('opSlName').textContent = OPNAME[opPress.hv || OP()];
}
function opSlShow(on) {
  opPress.open = on;
  opPress.hv = on ? OP() : null;
  $('opSl').classList.toggle('on', on);
  $('opSw').setAttribute('aria-expanded', on);
  if (on) {
    opSlPaint();
    sfx('opOpen');
    buzz(10);
  }
}
$('opSw').addEventListener('pointerdown', e => {
  if (e.button) return;
  try {
    $('opSw').setPointerCapture(e.pointerId);
  } catch (_) {}
  clearTimeout(opPress.t);
  opPress.on = true;
  $('opSw').classList.add('press');
  opPress.t = setTimeout(() => opSlShow(true), 320);
});
$('opSw').addEventListener('pointermove', e => {
  if (!opPress.open) return;
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('#opSl [data-op]');
  if (el && el.dataset.op !== opPress.hv) {
    opPress.hv = el.dataset.op;
    opSlPaint();
    sfx('opHover', opPress.hv);
    buzz(6);
  }
});
$('opSw').addEventListener('pointerup', () => {
  clearTimeout(opPress.t);
  $('opSw').classList.remove('press');
  if (!opPress.on) return;
  opPress.on = false;
  if (opPress.open) {
    const o = opPress.hv;
    opSlShow(false);
    if (o && o !== OP()) opChoose(o);
  } else opChoose(opNext(OP()));
});
$('opSw').addEventListener('pointercancel', () => {
  clearTimeout(opPress.t);
  $('opSw').classList.remove('press');
  opPress.on = false;
  opSlShow(false);
});
$('opSw').addEventListener('click', e => {
  if (e.detail === 0) opChoose(opNext(OP())); // le doigt et la souris sont gérés au relâcher
});
$('opSw').addEventListener('contextmenu', e => e.preventDefault());
// l'onglet Jeux : La Pêche ne sert que pour la multiplication
function renderGames() {
  const x = isX();
  document.querySelectorAll('#games .xonly').forEach(g => (g.hidden = !x));
  $('gBub').classList.toggle('wide', !x); // sans La Pêche, Bulles prend toute la ligne
  $('gamesNote').textContent = `Ils suivent ton choix : ${OPNAME[OP()].toLowerCase()}`;
}
