// Vrai ou faux express (lot D, D5) : un calcul s'affiche avec un résultat, juste ou faux. Vrai ou Faux ?
// Les faux résultats sont des pièges plausibles, ceux que l'on fait vraiment (memType, memoire.js) :
//  - la table voisine (7 × 8 = 63, c'est 7 × 9), les chiffres inversés (65), une autre opération (7 + 8 = 15) ;
//  - en + et − : à 1 près, une dizaine oubliée ou en trop (retenue), l'autre opération.
// Une ancienne erreur de ta mémoire sur ce calcul passe avant tout : c'est le piège qui t'a déjà eu.
// Dire « vrai » à un piège compte comme l'avoir répondu (63 pour 7 × 8) : l'erreur est classée comme dans l'app.
// Une barre de temps par carte : répondre juste avant qu'elle soit vide, c'est un éclair. Rien ne presse pour autant.
// 12 cartes par partie, dans les quatre opérations. Le programme du jour peut confier ses calculs au jeu (« ?prog »).

const N_CARD = 12,
  FAIR = 9; // les bonnes réponses qu'il faut pour gagner des pièces (pas au hasard)
const MIS = appMission('vf');
let OPR = appOp(); // l'opération de la partie : celle choisie dans l'app

// ---------- sauvegarde du jeu : cartes jouées, pièges repérés ----------
const SK = 'vf-v1';
let ST = { tot: 0, trap: 0 };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};

// ---------- sons ----------
const SFX = {
  ok: hi => {
    const f = hi ? NT.E5 : NT.C5;
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  card: () => sWhoosh(),
  win: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
    sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
  }
};
const sfx = (n, ...a) => {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n](...a);
  } catch (e) {}
};

// ---------- les calculs de la partie ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// un calcul que le jeu sait montrer : { op, a, b } sans reste ni trou (le nombre caché devient une division)
function plain(it) {
  if (!it || it.rest) return null;
  const o = { op: it.op, a: it.a, b: it.b };
  if (o.op === 'x' && !(o.a >= 2 && o.b >= 2 && o.a <= 12 && o.b <= 12)) return null;
  if (o.op === ':' && !(o.b >= 2 && o.a % o.b === 0)) return null;
  if (o.op === '-' && o.a - o.b < 0) return null;
  return o;
}
// × : les tables vues (ou de 2 à 5 au début) ; ÷, + et − : un calcul à ton niveau (opPick, operations.js)
function oneItem(S, used) {
  const F = S.facts || {};
  if (OPR === 'x') {
    const tabs = seenTabs(S).filter(t => t >= 2 && t <= 12); // les tables vues (operations.js)
    const ks = [];
    for (const t of tabs)
      for (let n = 2; n <= 10; n++) if (!used.has(ck(t, n)) && !ks.includes(ck(t, n))) ks.push(ck(t, n));
    if (!ks.length) return null;
    return plain(opItem(wpick(ks, k => weight(F[k]))));
  }
  for (let i = 0; i < 12; i++) {
    const it = plain(opPick(S, OPR));
    if (it && !used.has(`${it.a}${it.op}${it.b}`)) return it;
  }
  return null;
}
function pickItems() {
  const S = appLoad(),
    out = [],
    used = new Set(),
    add = it => {
      if (!it) return;
      out.push(it);
      used.add(it.op === 'x' ? ck(it.a, it.b) : `${it.a}${it.op}${it.b}`);
    };
  if (MIS) {
    const ks = MIS.keys.filter(k => plain(opItem(k)));
    for (let i = 0; ks.length && out.length < N_CARD && i < ks.length * 2; i++)
      add(plain(opItem(ks[i % ks.length])));
  }
  for (let n = 0; out.length < N_CARD && n < 60; n++) add(oneItem(S, used));
  // rien à ton niveau dans cette opération (cas rare) : les tables de 2 à 5, en × ou en ÷
  for (let n = 0; out.length < 4 && n < 40; n++) {
    const b = ri(2, 5),
      h = ri(2, 9);
    add(OPR === ':' ? { op: ':', a: b * h, b } : { op: 'x', a: b, b: h });
  }
  for (let i = 0, m = out.length; out.length < N_CARD; i++) add(out[i % m]); // peu de calculs : on en reprend
  return sansSuite(shuffle(out).slice(0, N_CARD));
}
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- les pièges ----------
// les faux résultats possibles pour un calcul : [{ g, ty }], tous classés comme memType les classerait
function traps(it) {
  const { op, a, b } = it,
    v = opCalc(op, a, b),
    l = [],
    add = (g, ty) => {
      if (g > 0 && g !== v && !l.some(t => t.g === g) && memType(op, a, b, g, null, -1) === ty)
        l.push({ g, ty });
    };
  if (op === 'x') {
    for (const g of [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b])
      if (memOther(a, b, g)) add(g, 'voisine');
    add(memRev(v), 'inverse');
    add(a + b, 'signe');
  } else if (op === ':') {
    add(v + 1, 'voisine');
    add(v - 1, 'voisine');
    add(memRev(v), 'inverse');
  } else {
    add(v + 1, 'unpres');
    add(v - 1, 'unpres');
    if (v >= 10 || op === '-') add(v + 10, 'retenue');
    add(v - 10, 'retenue');
    add(memRev(v), 'inverse');
    add(op === '+' ? Math.abs(a - b) : a + b, 'signe');
  }
  return l;
}
// le piège d'une carte : d'abord la réponse fausse que tu as déjà donnée à ce calcul, sinon un piège plausible,
// plus souvent du type d'erreur que tu fais en ce moment
function pickTrap(it, S) {
  const q = `${it.a} ${OPSYM[it.op]} ${it.b}`,
    v = opCalc(it.op, it.a, it.b),
    mine = (S.errs || [])
      .filter(e => e.q === q && e.g != null && e.g !== v && e.g > 0 && e.ty !== 'reste')
      .pop();
  if (mine && Math.random() < 0.7) return { g: mine.g, ty: mine.ty, mine: true };
  const l = traps(it);
  if (!l.length) return null;
  const ty = Object.fromEntries(memTypes(S, T0, 14, k => keyOp(k) === it.op));
  return wpick(l, t => (t.ty === 'voisine' || t.ty === 'unpres' ? 3 : 1.5) + (ty[t.ty] || 0) * 2);
}
// pourquoi ce résultat est faux, en une phrase tirée du piège
function why(it, g, ty) {
  const { op, a, b } = it,
    v = opCalc(op, a, b);
  const o = op === 'x' && memOther(a, b, g);
  if (o) return `${g}, c’est ${opLabel(o)}${ty === 'voisine' ? ' : la table voisine' : ''}.`;
  if (ty === 'voisine' && op === ':') return `${g} × ${b} = ${g * b}, pas ${a}.`;
  if (ty === 'inverse') return `${g} : les deux chiffres sont échangés.`;
  if (ty === 'signe') {
    if (g === a + b) return `${g}, c’est ${a} + ${b} : une addition.`;
    if (g === Math.abs(a - b)) return `${g}, c’est ${Math.max(a, b)} − ${Math.min(a, b)} : une soustraction.`;
  }
  if (ty === 'unpres') return g > v ? `${g}, c’est 1 de trop.` : `${g}, c’est 1 de moins.`;
  if (ty === 'retenue') return g > v ? `${g} : il y a une dizaine de trop.` : `${g} : il manque une dizaine.`;
  return `${g} n’est pas le bon résultat.`;
}
// une carte : le calcul, le résultat montré (juste ou piège), le temps pour un éclair
function makeCards() {
  const S = appLoad(),
    items = pickItems(),
    nFalse = Math.round(items.length * (0.42 + Math.random() * 0.16)), // 5 à 7 pièges sur 12
    idx = shuffle(items.map((_, i) => i)),
    cards = items.map(it => ({ it, v: opCalc(it.op, it.a, it.b), q: `${it.a} ${OPSYM[it.op]} ${it.b}` }));
  let n = 0;
  for (const i of idx) {
    if (n >= nFalse) break;
    const t = pickTrap(cards[i].it, S);
    if (!t) continue;
    Object.assign(cards[i], { trap: t });
    n++;
  }
  for (const c of cards) {
    c.shown = c.trap ? c.trap.g : c.v;
    c.lim = c.v > 20 || c.shown > 20 ? (c.it.op === 'x' ? 5000 : 7000) : 4500;
  }
  return cards;
}

// ---------- menu ----------
const HOW = {
  x: [
    'Un calcul s’affiche avec un résultat : 7&nbsp;×&nbsp;8&nbsp;=&nbsp;63',
    'Juste ou pas ? Touche Vrai ou Faux',
    'Les faux résultats ressemblent au vrai : 63, c’est 7&nbsp;×&nbsp;9'
  ],
  ':': [
    'Un calcul s’affiche avec un résultat : 56&nbsp;÷&nbsp;8&nbsp;=&nbsp;6',
    'Juste ou pas ? Touche Vrai ou Faux',
    'Pour vérifier : 6&nbsp;×&nbsp;8&nbsp;=&nbsp;48, pas 56. C’est faux'
  ],
  '+': [
    'Un calcul s’affiche avec un résultat : 8&nbsp;+&nbsp;7&nbsp;=&nbsp;14',
    'Juste ou pas ? Touche Vrai ou Faux',
    'Les faux résultats ressemblent au vrai : à 1 près, une dizaine oubliée…'
  ],
  '-': [
    'Un calcul s’affiche avec un résultat : 15&nbsp;−&nbsp;8&nbsp;=&nbsp;6',
    'Juste ou pas ? Touche Vrai ou Faux',
    'Les faux résultats ressemblent au vrai : à 1 près, une dizaine oubliée…'
  ]
};
// la bannière : une carte juste (tamponnée Vrai) et une carte piège (tamponnée Faux), ton canard entre les deux
function drawArt() {
  const ex = { x: ['7 × 8', 56, 63], ':': ['56 ÷ 8', 7, 6], '+': ['8 + 7', 15, 14], '-': ['15 − 8', 7, 6] }[
      OPR
    ],
    card = (x, r, v, ok) =>
      `<g transform="translate(${x} 30) rotate(${r})"><rect class="cd" x="-58" y="0" width="116" height="78" rx="14"/>` +
      `<text class="cq" x="0" y="30">${ex[0]}</text><text class="cv" x="0" y="62">= ${v}</text>` +
      `<g class="st ${ok ? 'ok' : 'no'}" transform="translate(40 2) rotate(-14)"><circle r="17"/>` +
      `<path d="${ok ? 'M-7 0l5 5 9-10' : 'M-6-6l12 12M6-6l-12 12'}"/></g></g>`;
  $('art').innerHTML =
    Duck.DEFS +
    card(96, -5, ex[1], true) +
    card(262, 5, ex[2], false) +
    `<g transform="translate(179 130) scale(1.25)">${Duck.body(Duck.skin())}</g>`;
}
function renderMenu() {
  prefs();
  OPR = appOp();
  document.documentElement.dataset.op = OPR;
  ['how1', 'how2', 'how3'].forEach((id, i) => ($(id).innerHTML = HOW[OPR][i]));
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.vf || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'cartes jouées' : 'carte jouée';
  $('stPerf').textContent = ST.trap;
  $('stPerfT').textContent = ST.trap > 1 ? 'pièges repérés' : 'piège repéré';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
function sndBtn() {
  const on = !appLoad().muted;
  $('snd').setAttribute('aria-pressed', on);
  $('snd').setAttribute('aria-label', on ? 'Son activé' : 'Son coupé');
}
$('snd').onclick = () => {
  const S = appLoad();
  S.muted = !S.muted;
  appSave(S);
  prefs();
  sndBtn();
};
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  themeBar();
};
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#2a141d'
      : '#fde4ec';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  G = { cards: makeCards(), n: 0, ok: 0, err: 0, flash: 0, traps: 0, lock: true, missed: new Map() };
  $('over').classList.remove('on');
  $('duck').innerHTML = Duck.icon(Duck.skin());
  $('nFlash').textContent = 0;
  show('game');
  nextCard();
}
const cur = () => G.cards[G.n];
function nextCard() {
  const c = cur(),
    cd = $('card'),
    bar = $('bar');
  $('cnt').textContent = `Carte ${G.n + 1} sur ${G.cards.length}`;
  dots();
  $('cq').textContent = c.q;
  $('cr').textContent = c.shown;
  $('fix').textContent = '';
  $('stamp').className = 'stamp';
  $('say').textContent = '';
  $('duck').className = 'duck';
  cd.className = 'card';
  void cd.offsetWidth;
  cd.classList.add('in');
  sfx('card');
  // la barre du temps : pleine, puis elle se vide ; un éclair si tu réponds juste avant qu'elle soit vide
  bar.style.transition = 'none';
  bar.style.transform = 'scaleX(1)';
  void bar.offsetWidth;
  bar.style.transition = `transform ${c.lim}ms linear`;
  bar.style.transform = 'scaleX(0)';
  c.t0 = performance.now();
  G.lock = false;
  btns(true);
}
const btns = on => ['bNo', 'bYes'].forEach(id => ($(id).disabled = !on));
// yes : la personne dit « vrai »
function answer(yes) {
  if (!G || G.lock || G.n >= G.cards.length) return;
  G.lock = true;
  btns(false);
  const c = cur(),
    ms = performance.now() - c.t0,
    truth = !c.trap,
    ok = yes === truth,
    { op, a, b } = c.it,
    bar = $('bar');
  bar.style.transition = 'none';
  bar.style.transform = getComputedStyle(bar).transform; // la barre s'arrête où elle en est
  // dans ta mémoire : dire « vrai » à un piège, c'est comme répondre ce résultat ; dire « faux » à un calcul juste,
  // c'est ne pas le reconnaître
  appRec(op, a, b, ok, ms, 'Vrai ou faux express', ok || !yes ? null : c.shown, { nopay: true });
  c.ok = ok;
  const fl = ok && ms <= c.lim;
  if (ok) {
    G.ok++;
    if (fl) $('nFlash').textContent = ++G.flash;
    if (!truth) G.traps++;
    sfx('ok', !truth);
    vibrate(12, PREF.noVibe);
  } else {
    G.err++;
    G.missed.set(c.q, `${c.q} = ${c.v}`);
    sfx('bad');
    vibrate([60, 40, 60], PREF.noVibe);
  }
  // le tampon sur la carte (ce qu'elle est vraiment), et le bon résultat à côté du piège
  $('stamp').className = `stamp ${truth ? 'ok' : 'no'}`;
  $('stamp').textContent = truth ? 'Vrai' : 'Faux';
  $('card').classList.add(ok ? 'good' : 'bad');
  if (!truth) $('fix').textContent = c.v;
  $('duck').className = `duck ${ok ? 'yes' : 'no'}`;
  const T = c.trap,
    mine = T && T.mine ? ' Ce piège t’a déjà eu une fois.' : '';
  let say, wait;
  if (ok && truth) [say, wait] = [`<b>${fl ? 'Éclair ! ' : ''}Oui, ${c.q} = ${c.v}.</b>`, 750];
  else if (ok) [say, wait] = [`<b>Bien vu : ${c.q} = ${c.v}.</b> ${why(c.it, T.g, T.ty)}${mine}`, 2300];
  else if (truth) [say, wait] = [`<b>C’était juste : ${c.q} = ${c.v}.</b>`, 2000];
  else [say, wait] = [`<b>Piège : ${c.q} = ${c.v}, pas ${T.g}.</b> ${why(c.it, T.g, T.ty)}${mine}`, 2900];
  $('say').innerHTML = say;
  G.n++;
  dots();
  gLater(() => (G.n >= G.cards.length ? finish() : nextCard()), wait);
}
function dots() {
  $('dots').innerHTML = G.cards
    .map((c, i) => `<i class="${i < G.n ? (c.ok ? 'ok' : 'ok bad') : i === G.n ? 'cur' : ''}"></i>`)
    .join('');
}
function finish() {
  const stars = G.err === 0 ? 3 : G.err <= 2 ? 2 : 1,
    nt = G.cards.filter(c => c.trap).length;
  ST.tot += G.cards.length;
  ST.trap += G.traps;
  saveST();
  appDay('vf');
  if (MIS) appMissionDone(MIS);
  // pièces : ses calculs, et 2 pour un jeu différent du jour (rien pour la vitesse ni les éclairs, audit v93). Au
  // hasard, on a une chance sur deux à chaque carte : les pièces ne viennent qu'avec FAIR bonnes réponses sur 12
  // (au hasard : 7 parties sur 100), payées à la fin de la partie.
  const fair = G.ok >= FAIR;
  if (fair) appPayOk(G.cards.filter(c => c.ok).map(c => c.it));
  const coins = appCoins('vf', fair),
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.err ? 'Bien joué !' : 'Aucun piège ne t’a eu !';
  $('resR').textContent =
    `${G.traps} piège${G.traps > 1 ? 's' : ''} repéré${G.traps > 1 ? 's' : ''} sur ${nt}.`;
  $('stOk').textContent = G.ok;
  $('stOkT').textContent = G.ok > 1 ? 'réponses justes' : 'réponse juste';
  $('stFl').textContent = G.flash;
  $('stFlT').textContent = G.flash > 1 ? 'éclairs' : 'éclair';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Toutes tes réponses étaient justes. Bravo.</p>`;
  appShowLesson(les, $('rev'));
  $('resC').innerHTML = coins
    ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
    : fair
      ? ''
      : `Pas de pièces : il faut ${FAIR} bonnes réponses sur ${G.cards.length}. Prends le temps de lire chaque carte.`;
  $('over').classList.add('on');
}
function toMenu() {
  G = null;
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').onclick = start;
$('again').onclick = start;
$('toMenu').onclick = toMenu;
$('quit').onclick = toMenu;

// ---------- les deux boutons, et le clavier (← ou F : faux, → ou V : vrai) ----------
for (const id of ['bNo', 'bYes'])
  $(id).addEventListener('pointerdown', e => {
    e.preventDefault();
    audioOn();
    answer(e.currentTarget.dataset.a === '1');
  });
for (const id of ['bNo', 'bYes']) $(id).onclick = e => e.detail === 0 && answer(id === 'bYes'); // Entrée, lecteur d'écran
addEventListener('keydown', e => {
  if (!G || !$('game').classList.contains('on')) return;
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'f') answer(false);
  else if (k === 'arrowright' || k === 'v') answer(true);
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu();
});
renderMenu();
themeBar();
appMissionUI(MIS, { after: document.querySelector('#menu .ac-ban'), back: $('toMenu') });
