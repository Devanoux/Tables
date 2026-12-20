// Navigation entre les écrans et fenêtres de confirmation.

// l'étape de la séance du jour en cours (17-programme.js : runStep, progSuite), oubliée en revenant à l'accueil
let progRun = null;

function go(id) {
  // juste après le premier lancement (et le test de départ) : l'œuf éclot avant d'entrer dans l'app (17d-oeuf.js)
  if (id === 'home' && S.egg && !eggHold) return startEgg();
  clearInterval(clockT);
  const from = document.querySelector('.screen.on')?.id;
  if (id === 'duck' && from && from !== 'duck') duckFrom = from;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.querySelectorAll('.tabs button[data-go]').forEach(b => {
    b.classList.toggle('on', b.dataset.go === id);
    if (b.dataset.go === id) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('tabs').classList.toggle('hide', !['home', 'train', 'games', 'stats'].includes(id));
  if (id === 'settings') {
    showName();
    showVersion();
    renderPrefRows();
  }
  document.body.classList.toggle('fit', ['quiz', 'race'].includes(id));
  histSync(id);
  renderSnd();
  if (id === 'home') {
    progRun = null; // revenu à l'accueil : la séance ne s'enchaîne plus toute seule
    renderHome();
  }
  if (id === 'duck') renderWard();
  if (id === 'settings') $('setDuck').innerHTML = Duck.icon(Duck.skin(), { cls: 'sd' });
  if (['train', 'games', 'stats'].includes(id)) {
    renderCoins();
    renderStreak();
  }
  if (id === 'train') renderTrain();
  if (id === 'stats') renderStats();
  if (id === 'raceHome') renderRaceHome();
  if (id === 'raceHome' || id === 'lobby') raceArt($(id === 'lobby' ? 'raceArt3' : 'raceArt2'));
  if (id === 'games') renderGames();
  window.scrollTo(0, 0);
}
// le numéro de version vient du cache du service worker (tables-v63 → version 63)
function showVersion() {
  if (!self.caches) return;
  caches
    .keys()
    .then(ks => {
      const v = ks.map(k => /^tables-v(\d+)$/.exec(k)).find(Boolean);
      $('appVer').textContent = 'Tables du jour' + (v ? ' · version ' + v[1] : '');
    })
    .catch(() => {});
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
// Le bouton retour du navigateur (ou le geste de retour) : hors de l'accueil, il y ramène au lieu de quitter l'app ;
// pendant une leçon ou une course, il demande d'abord, comme la croix (audit v93 : on sortait d'une leçon sans
// question). Une entrée d'historique est ajoutée tant qu'on n'est pas sur l'accueil.
const HIST_OFF = ['home', 'onb', 'egg']; // l'accueil, le premier lancement et l'éclosion : rien à intercepter
let histSkip = false;
// l'app rechargée sur une de ses entrées (pendant une leçon, par exemple) : elle repart de l'accueil, sans entrée
if (history.state && history.state.app) history.replaceState(null, '');
let histWant = false; // un écran ouvert pendant ce retour en arrière : son entrée est ajoutée juste après
function histSync(id) {
  const away = !HIST_OFF.includes(id);
  if (histSkip) return (histWant = away); // history.back() pas encore fait : on attend
  const mine = !!(history.state && history.state.app);
  if (away && !mine) history.pushState({ app: 1 }, '');
  else if (id === 'home' && mine) {
    histSkip = true;
    history.back();
  }
}
addEventListener('popstate', () => {
  if (histSkip) {
    histSkip = false;
    if (histWant) history.pushState({ app: 1 }, '');
    histWant = false;
    return;
  }
  const on = document.querySelector('.screen.on')?.id;
  if (!on || HIST_OFF.includes(on)) return;
  if (on === 'quiz' || on === 'race') {
    history.pushState({ app: 1 }, '');
    return $(on === 'quiz' ? 'quitQuiz' : 'raceQuit').click();
  }
  if (document.querySelector('.sheet.on')) {
    history.pushState({ app: 1 }, '');
    return document.querySelectorAll('.sheet.on').forEach(x => x.classList.remove('on'));
  }
  if (on === 'lobby' || on === 'podium') return $(on === 'lobby' ? 'lobbyQuit' : 'podQuit').click();
  go('home');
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

// ================= Le bouton du milieu : ×, +, −, ÷ ou ALL IN =================
// ALL IN (clé « all ») n'est pas une opération : S.all = true, S.op garde l'opération de la leçon en cours.
// Il ne passe que par les opérations que tu as choisies (myOps) ; ALL IN seulement s'il y en a plusieurs.
// Une seule : le bouton la montre, et un toucher rappelle qu'on change ça dans Réglages.
const OPSHORT = { x: 'Fois', '+': 'Plus', '-': 'Moins', ':': 'Divisé', all: 'All in' };
const OPSEL = () => (myOps().length > 1 ? [...myOps(), 'all'] : myOps());
const OPSELNAME = o => (o === 'all' ? 'All in · tout mélangé' : OPNAME[o]);
const opSel = () => (ALL() ? 'all' : OP()); // le choix du bouton du milieu
// tes choix ont changé (Réglages) : le bouton revient sur une opération à toi
function fitOpSel() {
  // en ALL IN aussi, S.op (l'opération de la leçon en cours, celle des jeux sans mission) doit rester une des tiennes
  if (OPSEL().includes(opSel()) && isMine(S.op)) return;
  if (ALL() && myOps().length > 1) {
    S.op = myOps()[0];
    L = buildL(S.op);
    return save();
  }
  S.all = false;
  S.op = myOps()[0];
  L = buildL(S.op);
  save();
}
function renderOpSw() {
  fitOpSel();
  const o = opSel();
  $('opSw').classList.toggle('solo', OPSEL().length < 2);
  $('opSl')
    .querySelectorAll('[data-op]')
    .forEach(s => (s.hidden = !OPSEL().includes(s.dataset.op)));
  $('opSym').innerHTML = o === 'all' ? '<i>ALL<br />IN</i>' : OPSYM[o];
  $('opName').textContent = OPSHORT[o];
  $('opSw').dataset.op = o;
  $('opSw').setAttribute(
    'aria-label',
    `${o === 'all' ? 'All in : tes opérations mélangées' : `${OPSYM[o]} ${OPSHORT[o]} : ${OPNAME[o].toLowerCase()}`}. Touche pour choisir l'opération`
  );
  document.body.dataset.op = o;
}
function setOp(o) {
  S.all = o === 'all';
  if (S[PK()]) delete S[PK()].sop; // tu as choisi une autre opération : la séance la suit (stepOp)
  if (o !== 'all') {
    S.op = o;
    L = buildL(o);
  }
  save();
  renderOpSw();
  const on = document.querySelector('.screen.on')?.id || 'home';
  go(['home', 'train', 'games', 'stats'].includes(on) ? on : 'home');
  const t = $('ctoast');
  t.innerHTML = `<b class="opt">${o === 'all' ? '<i>ALL<br />IN</i>' : OPSYM[o]}</b><span>${OPSELNAME(o)}</span>`;
  t.classList.add('on');
  clearTimeout(ctT);
  ctT = setTimeout(() => t.classList.remove('on'), 1600);
}
// Le bouton du milieu (audit v93 : il changeait d'opération sans demander, et son × ressemblait à « Fermer ») : un
// toucher ouvre la liste des opérations au-dessus, on touche celle qu'on veut (ailleurs : la liste se ferme). Appui
// long : la liste s'ouvre, on glisse le doigt, on relâche pour choisir. Au clavier : Entrée ouvre, Échap ferme.
const opPress = { t: 0, on: false, open: false, stay: false, shut: false, hv: null };
function opChoose(op) {
  if (op === opSel()) {
    // une seule opération choisie : rien à changer ici
    const t = $('ctoast');
    t.innerHTML = `<b class="opt">${OPSYM[op] || ''}</b><span>Ajoute des opérations dans Réglages</span>`;
    t.classList.add('on');
    clearTimeout(ctT);
    ctT = setTimeout(() => t.classList.remove('on'), 2200);
    return;
  }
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
      s.classList.toggle('cur', s.dataset.op === opSel());
      s.classList.toggle('hv', s.dataset.op === opPress.hv);
      s.setAttribute('aria-pressed', s.dataset.op === opSel());
    });
  $('opSlName').textContent = OPSELNAME(opPress.hv || opSel());
}
// stay : ouverte d'un toucher (elle reste ouverte jusqu'au choix)
function opSlShow(on, stay = false) {
  opPress.open = on;
  opPress.stay = on && stay;
  opPress.hv = on && !stay ? opSel() : null;
  $('opSl').classList.toggle('on', on);
  $('opSl').setAttribute('aria-hidden', !on);
  $('opSw').setAttribute('aria-expanded', on);
  if (on) {
    opSlPaint();
    sfx('opOpen');
    buzz(10);
  }
}
// un toucher sur le bouton : la liste s'ouvre (une seule opération : on dit où en ajouter)
function opOpen(kb) {
  if (OPSEL().length < 2) return opChoose(opSel());
  opSlShow(true, true);
  if (kb) $('opSl').querySelector('.cur:not([hidden])')?.focus();
}
$('opSw').addEventListener('pointerdown', e => {
  if (e.button) return;
  clearTimeout(opPress.t);
  // déjà ouverte d'un toucher : toucher le bouton la referme
  opPress.shut = opPress.open && opPress.stay;
  if (opPress.shut) return;
  try {
    $('opSw').setPointerCapture(e.pointerId);
  } catch (_) {}
  opPress.on = true;
  $('opSw').classList.add('press');
  if (OPSEL().length > 1) opPress.t = setTimeout(() => opSlShow(true), 320);
});
$('opSw').addEventListener('pointermove', e => {
  if (!opPress.open || opPress.stay) return;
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
  if (opPress.shut) {
    opPress.shut = false;
    return opSlShow(false);
  }
  if (!opPress.on) return;
  opPress.on = false;
  if (opPress.open) {
    // appui long : on choisit en relâchant le doigt
    const o = opPress.hv;
    opSlShow(false);
    if (o && o !== opSel()) opChoose(o);
  } else opOpen(false);
});
$('opSw').addEventListener('pointercancel', () => {
  clearTimeout(opPress.t);
  $('opSw').classList.remove('press');
  opPress.on = false;
  if (!opPress.stay) opSlShow(false);
});
$('opSw').addEventListener('click', e => {
  if (e.detail !== 0) return; // le doigt et la souris sont gérés au relâcher
  if (opPress.open) opSlShow(false);
  else opOpen(true);
});
// la liste ouverte d'un toucher : on touche une opération
$('opSl').addEventListener('click', e => {
  const b = e.target.closest('[data-op]');
  if (!b || !opPress.stay) return;
  opSlShow(false);
  if (b.dataset.op !== opSel()) opChoose(b.dataset.op);
  $('opSw').focus({ preventScroll: true });
});
// toucher ailleurs, ou Échap : la liste se ferme
document.addEventListener('pointerdown', e => {
  if (opPress.stay && !e.target.closest('#opSl, #opSw')) opSlShow(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && opPress.open) {
    opSlShow(false);
    $('opSw').focus({ preventScroll: true });
  }
});
$('opSw').addEventListener('contextmenu', e => e.preventDefault());
// l'onglet Jeux : La Pêche (? × ? = 36), Rectangles, Le mur et La chasse au nombre servent pour la multiplication et la division ;
// si les tuiles montrées sont en nombre impair, la dernière prend toute la largeur (pas de trou dans la grille)
// Seuls les jeux de tes opérations sont montrés (Clash joue les quatre : il est toujours là).
function renderGames() {
  const x = ALL() ? isMine('x') || isMine(':') : isX() || OP() === ':';
  document.querySelectorAll('#games .xonly').forEach(g => (g.hidden = !x));
  const shown = [...document.querySelectorAll('#games .gtiles > .gtile')].filter(g => !g.hidden);
  shown.forEach((g, i) => g.classList.toggle('wide', shown.length % 2 === 1 && i === shown.length - 1));
  // lot D, D1 : le jeu qui aide pour ce qui coince en ce moment (memDiag, memoire.js), avec une pastille « Pour toi »
  const d = memDiag(S, TODAY(), POOL(), g => !(calm() && (g === 'peche' || g === 'race'))); // sans chrono : ni course ni Pêche
  document.querySelectorAll('#games .tag.pour').forEach(t => t.remove());
  const tile = d && document.querySelector(`#games [data-g="${d.g}"]`);
  if (tile) tile.insertAdjacentHTML('beforeend', '<span class="tag pour">Pour toi</span>');
  // « Nouveau » sur Le Phare et les jeux du lot D, jusqu'à la première partie (et pas en même temps que « Pour toi »)
  for (const [id, g, k] of [
    ['phareNew', 'phare', 'phare-v1'],
    ['rectNew', 'rect', 'rect-v1'],
    ['cacheNew', 'cache', 'cache-v1'],
    ['vfNew', 'vf', 'vf-v1'],
    ['murNew', 'mur', 'mur-v1'],
    ['qopNew', 'qop', 'qop-v1'],
    ['chasseNew', 'chasse', 'chasse-v1']
  ])
    $(id).hidden = localStorage.getItem(k) != null || !!(tile && d.g === g);
  raceArt($('raceArt'));
}
// ALL IN : un jeu qui sait jouer des calculs choisis (JEUX[g].mis, memoire.js) reçoit ceux de tes quatre
// opérations, comme une mission du programme du jour (S.mis, lien-app.js), mais sans étape à cocher.
// Le jeu garde ceux qu'il sait jouer (La Pêche, Rectangles, Le mur : × et ÷).
function allKeys(g, n = 24) {
  const ops = (g ? JEUX[g].ops : OPLIST).filter(isMine),
    seen = trainPool('*').filter(k => ops.includes(keyOp(k)));
  return byForget(seen).slice(0, n);
}
$('games').addEventListener('click', e => {
  const a = e.target.closest('a.gtile[data-g]');
  if (!a || !ALL()) return;
  const g = a.dataset.g,
    keys = JEUX[g] && JEUX[g].mis ? allKeys(g) : [];
  if (keys.length < 4) return; // pas encore assez de calculs vus : le jeu s'ouvre comme d'habitude
  e.preventDefault();
  S.mis = { d: TODAY(), pk: 'allin', i: -1, g, op: '*', keys, t: 'All in', all: true };
  save();
  location.href = a.getAttribute('href') + '?prog';
});
// le dessin de Canard Race (tuile de l'onglet Jeux, accueil de la course, salon) : trois couloirs, la ligne d'arrivée, ton canard en tête devant deux bots
function raceArt(el) {
  const dk = (k, x, y) => Duck.icon(k).replace('<svg ', `<svg x="${x}" y="${y}" width="46" height="58" `);
  let flag = '';
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 2; c++)
      flag += `<rect x="${262 + c * 10}" y="${r * 17}" width="10" height="17" class="rf${(r + c) % 2 ? ' k' : ''}"/>`;
  el.innerHTML = `<path d="M0 45H358M0 90H358" class="rl"/>${flag}<path d="M150 30h-34M146 40h-22M200 74h-40M194 84h-28M106 118h-26" class="rs"/>${dk({ c: 'bleu' }, 150, -14)}${dk(Duck.skin(), 200, 30)}${dk({ c: 'rose' }, 104, 74)}`;
}
