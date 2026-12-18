// La chasse au nombre (lot D, D10) : un nombre s'affiche (24) ; trouve toutes les multiplications des tables qui
// le donnent (3 × 8, 4 × 6). Un même résultat a plusieurs chemins : ça prépare la division.
//  - On compose a × b en touchant deux nombres ; juste, son rectangle de 24 cases se dessine.
//  - Un compteur dit combien il en reste (« 1 sur 2 trouvée ») ; les cases vides attendent les autres.
//  - 6 × 4 après 4 × 6 : c'est le miroir (le même rectangle, tourné), un petit bonus.
//  - Une multiplication fausse (4 × 7 pour 24) est notée dans ta mémoire comme cette réponse : « 4 × 7 = 24 ».
//  - Bloqué ? « Un indice » dit la table à essayer, puis, la 2e fois, donne la multiplication.
// 6 nombres par partie : d'abord des nombres à un seul chemin (21, 35), puis des nombres riches (12, 24, 36).
// Les jeux libres ne posent que les tables vues (seenTabs) : chaque chemin du nombre en fait partie.

const N_ROUND = 6;
let OPA = appOp(); // l'opération choisie dans l'app (le jeu se joue en multiplication)

// ---------- sauvegarde du jeu : nombres chassés, multiplications trouvées, miroirs ----------
const SK = 'chasse-v1';
let ST = { tot: 0, found: 0, mir: 0 };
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
  tap: () => bell(NT.G5, 0.12, 0.05),
  del: () => sErase(),
  ok: k => {
    const f = [NT.C5, NT.E5, NT.G5, NT.C6][Math.min(k || 0, 3)];
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  mir: () => sWhoosh(0.5, 0.03, 500, 1600),
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  done: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.07, 0.3, 0.07),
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

// ---------- les nombres de la partie ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// les facteurs du jeu : de 2 à 10 (à 12 quand les tables de 11 et 12 sont vues, ou « Toutes les tables »)
let MAX = 10;
// les chemins de n : [a, b] avec a ≤ b, deux tables de MAX au plus
function ways(n) {
  const l = [];
  for (let a = 2; a * a <= n; a++) if (n % a === 0 && n / a <= MAX) l.push([a, n / a]);
  return l;
}
// les 6 nombres : chacun de ses chemins fait partie des tables vues (tabOk, operations.js) ; d'abord deux nombres à
// un seul chemin, puis des nombres riches ; les calculs fragiles font sortir leur nombre plus souvent
function pickNumbers() {
  const S = appLoad(),
    F = S.facts || {},
    T = seenTabs(S).filter(t => t >= 2);
  MAX = T.includes(11) || T.includes(12) ? 12 : 10;
  const all = [];
  for (let n = 4; n <= MAX * MAX; n++) {
    const w = ways(n);
    if (w.length && w.every(([a, b]) => tabOk(T, a, b))) all.push({ n, w });
  }
  const wt = o => o.w.reduce((s, [a, b]) => s + weight(F[ck(a, b)]), 0) / o.w.length,
    take = (list, k) => {
      const out = [];
      list = list.filter(o => !used.has(o.n));
      while (out.length < k && list.length) {
        const o = wpick(list, wt);
        list.splice(list.indexOf(o), 1);
        out.push(o);
        used.add(o.n);
      }
      return out;
    },
    used = new Set();
  const one = take(
      all.filter(o => o.w.length === 1 && o.n >= 10),
      2
    ),
    rich = take(
      all.filter(o => o.w.length >= 2),
      N_ROUND - one.length
    ),
    more = take(all, N_ROUND - one.length - rich.length); // peu de tables vues : ce qu'il y a
  return one.concat(rich, more).slice(0, N_ROUND);
}

// ---------- le dessin : le nombre, et un rectangle par chemin ----------
// un rectangle de a rangées de b cases, dans une petite carte (« 4 × 6 ») ; vide : « ? × ? » en pointillés
function rectCard(w, st) {
  if (!st) return `<div class="rc wait"><span class="rq">? × ?</span></div>`;
  const [a, b] = st.turn ? [w[1], w[0]] : w,
    c = 7,
    g = 1.6,
    W = b * (c + g) - g,
    H = a * (c + g) - g;
  let o = '';
  for (let r = 0; r < a; r++)
    for (let k = 0; k < b; k++)
      o += `<rect x="${(k * (c + g)).toFixed(1)}" y="${(r * (c + g)).toFixed(1)}" width="${c}" height="${c}" rx="1.6"/>`;
  return (
    `<div class="rc ${st.given ? 'given' : 'got'}${st.isNew ? ' pop' : ''}">` +
    `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" aria-hidden="true">${o}</svg>` +
    `<span class="rq">${a} × ${b}${st.mir ? ' <i class="mir" title="Le miroir">⇄</i>' : ''}</span></div>`
  );
}
function drawRound() {
  const R = cur(),
    got = R.st.filter(Boolean).length;
  $('num').textContent = R.n;
  $('rects').innerHTML = R.w.map((w, i) => rectCard(w, R.st[i])).join('');
  R.st.forEach(s => s && (s.isNew = false));
  $('left').textContent = `${got} sur ${R.w.length} trouvée${got > 1 ? 's' : ''}`;
  $('rects').setAttribute(
    'aria-label',
    `${R.n} : ${got} multiplication${got > 1 ? 's' : ''} trouvée${got > 1 ? 's' : ''} sur ${R.w.length}.`
  );
}

// ---------- menu ----------
function drawArt() {
  const cells = (x0, y0, rows, cols, cls) => {
    let o = '';
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++)
        o += `<rect class="${cls}" x="${x0 + k * 11}" y="${y0 + r * 11}" width="9" height="9" rx="2.4"/>`;
    return o;
  };
  $('art').innerHTML =
    Duck.DEFS +
    `<circle class="tg" cx="70" cy="66" r="40"/><circle class="tg2" cx="70" cy="66" r="31"/>` +
    `<text class="tn" x="70" y="78">24</text>` +
    cells(136, 40, 3, 8, 'a1') +
    `<text class="tl" x="179" y="32">3 × 8</text>` +
    cells(240, 34, 4, 6, 'a2') +
    `<text class="tl" x="272" y="26">4 × 6</text>` +
    `<g transform="translate(316 128) scale(.95)">${Duck.body(Duck.skin())}</g>`;
}
function renderMenu() {
  prefs();
  OPA = appOp();
  document.documentElement.dataset.op = OPA === ':' ? ':' : 'x';
  $('opNote').hidden = OPA === 'x' || OPA === ':';
  $('opNote').textContent =
    'La chasse au nombre cherche les multiplications des tables : cette partie sera en multiplication.';
  $('how3').innerHTML =
    OPA === ':'
      ? '24&nbsp;=&nbsp;4&nbsp;×&nbsp;6, donc 24&nbsp;÷&nbsp;4&nbsp;=&nbsp;6 : chaque chemin donne deux divisions'
      : '6&nbsp;×&nbsp;4 après 4&nbsp;×&nbsp;6 : c’est le miroir, un petit bonus';
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.chasse || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'nombres chassés' : 'nombre chassé';
  $('stPerf').textContent = ST.found;
  $('stPerfT').textContent = ST.found > 1 ? 'chemins trouvés' : 'chemin trouvé';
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
      ? '#241d10'
      : '#fff3d6';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  G = {
    rounds: pickNumbers().map(o => ({ n: o.n, w: o.w, st: o.w.map(() => null), hint: {}, bad: 0 })),
    n: 0,
    pick: [],
    found: 0,
    given: 0,
    mir: 0,
    err: 0,
    lock: true,
    missed: new Map()
  };
  $('over').classList.remove('on');
  show('game');
  pad();
  nextRound();
}
const cur = () => G.rounds[G.n];
function nextRound() {
  const R = cur();
  G.pick = [];
  G.t0 = performance.now();
  $('cnt').textContent = `Nombre ${G.n + 1} sur ${G.rounds.length}`;
  dots();
  drawRound();
  $('target').classList.remove('in', 'done');
  void $('target').offsetWidth;
  $('target').classList.add('in');
  $('say').innerHTML =
    R.w.length > 1
      ? `Trouve les <b>${R.w.length} multiplications</b> qui font ${R.n}.`
      : `Trouve <b>la multiplication</b> qui fait ${R.n}.`;
  compose();
  G.lock = false;
}
// le calcul en train d'être composé : [a] × [b]
function compose(cls = '') {
  const [a, b] = G.pick;
  $('comp').className = `comp ${cls}`;
  $('comp').innerHTML =
    `<span class="slot${a ? '' : ' cur'}">${a || ''}</span><span class="x">×</span>` +
    `<span class="slot${a && !b ? ' cur' : ''}">${b || ''}</span><span class="eq">= ${cur().n}</span>`;
}
// les touches : les facteurs de 2 à MAX, et Effacer
function pad() {
  const k = [];
  for (let n = 2; n <= MAX; n++) k.push(`<button data-k="${n}">${n}</button>`);
  $('pad').className = `pad${MAX > 10 ? ' p12' : ''}`;
  $('pad').innerHTML = k.join('') + '<button class="del" data-k="del" aria-label="Effacer">⌫</button>';
}
function key(k) {
  if (!G || G.lock) return;
  if (k === 'del') {
    if (G.pick.length) sfx('del');
    G.pick.pop();
    return compose();
  }
  if (G.pick.length >= 2) return;
  sfx('tap');
  G.pick.push(+k);
  compose();
  if (G.pick.length === 2) check();
}
function check() {
  const R = cur(),
    [a, b] = G.pick,
    ms = performance.now() - G.t0,
    i = R.w.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)),
    st = i >= 0 ? R.st[i] : null;
  G.lock = true;
  G.t0 = performance.now();
  // le miroir : 4 × 6 déjà trouvé, voici 6 × 4 (le même rectangle, tourné)
  if (st && !st.given && !st.mir && a !== b && (st.a !== a || st.b !== b)) {
    st.mir = true;
    st.turn = true;
    st.isNew = true;
    G.mir++;
    appRec('x', a, b, true, ms, 'La chasse au nombre');
    sfx('mir');
    vibrate(12, PREF.noVibe);
    drawRound();
    compose('good');
    $('say').innerHTML = `<b>Le miroir !</b> ${a} × ${b}, c’est ${b} × ${a} tourné : le même rectangle.`;
    return gLater(after, 1400);
  }
  if (st) {
    compose('same');
    $('say').innerHTML = st.given
      ? `<b>${a} × ${b} = ${R.n}</b>, celle-là t’a été donnée. Cherche une autre.`
      : `<b>${a} × ${b}</b> est déjà trouvée${a === b ? '' : ` (et ${b} × ${a} aussi, c’est le miroir)`}. Cherche une autre.`;
    return gLater(after, 1400);
  }
  if (i >= 0) {
    R.st[i] = { a, b, isNew: true };
    G.found++;
    appRec('x', a, b, true, ms, 'La chasse au nombre');
    const got = R.st.filter(Boolean).length;
    sfx('ok', got - 1);
    vibrate(12, PREF.noVibe);
    drawRound();
    compose('good');
    const rest = R.w.length - got;
    $('say').innerHTML =
      `<b>Oui : ${a} × ${b} = ${R.n}.</b> ` +
      (rest ? `Encore ${rest}.` : R.w.length > 1 ? 'Tu les as toutes !' : 'Trouvée !');
    return gLater(after, rest ? 900 : 1500);
  }
  // faux : ce produit-là n'est pas le nombre ; noté comme la réponse donnée (« 4 × 7 = 24 »)
  R.bad++;
  G.err++;
  if (a >= 2 && b >= 2) {
    appRec('x', a, b, false, ms, 'La chasse au nombre', R.n);
    G.missed.set(ck(a, b), `${a} × ${b} = ${a * b}`);
  }
  sfx('bad');
  vibrate([60, 40, 60], PREF.noVibe);
  compose('bad');
  $('say').innerHTML =
    `<b>${a} × ${b} = ${a * b}</b>, pas ${R.n}.` +
    (R.bad >= 2 && !Object.keys(R.hint).length ? ' Touche « Un indice » si tu bloques.' : '');
  gLater(after, 1900);
}
// après une réponse : la suite, ou le nombre suivant quand tous ses chemins sont trouvés
function after() {
  const R = cur();
  G.pick = [];
  if (R.st.every(Boolean)) return roundDone();
  compose();
  G.lock = false;
}
// un indice : la table à essayer, puis (2e fois pour le même chemin) la multiplication, donnée
function hint() {
  if (!G || G.lock) return;
  const R = cur(),
    i = R.st.findIndex(s => !s);
  if (i < 0) return;
  const [a, b] = R.w[i];
  if (!R.hint[i]) {
    R.hint[i] = 1;
    $('say').innerHTML = `<b>Indice :</b> essaie la table de ${a}.`;
    return;
  }
  R.st[i] = { a, b, given: true, isNew: true };
  G.given++;
  G.missed.set(ck(a, b), `${a} × ${b} = ${R.n}`);
  drawRound();
  $('say').innerHTML = `<b>${a} × ${b} = ${R.n}.</b> Compte de ${b} en ${b} : ${countTo(b, R.n)}.`;
  G.lock = true;
  gLater(after, 2200);
}
// « 8, 16, 24 » : compter de n en n jusqu'à v
function countTo(n, v) {
  const l = [];
  for (let x = n; x <= v; x += n) l.push(x);
  return l.length <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[l.length - 1]}`;
}
function roundDone() {
  const R = cur();
  G.lock = true;
  $('target').classList.add('done');
  sfx('done');
  const ws = R.w.map(([a, b]) => `${a} × ${b}`);
  $('say').innerHTML =
    R.w.length > 1
      ? `<b>${R.n} = ${ws.join(' = ')}</b> : ${R.w.length} chemins pour le même nombre.`
      : `<b>${R.n} = ${ws[0]}</b> : un seul chemin dans les tables.`;
  G.n++;
  dots();
  gLater(() => (G.n >= G.rounds.length ? finish() : nextRound()), 2000);
}
function dots() {
  $('dots').innerHTML = G.rounds
    .map(
      (R, i) =>
        `<i class="${i < G.n ? (R.bad || R.st.some(s => s && s.given) ? 'ok bad' : 'ok') : i === G.n ? 'cur' : ''}"></i>`
    )
    .join('');
}
function finish() {
  const stars = !G.err && !G.given ? 3 : G.err + G.given * 2 <= 3 ? 2 : 1,
    tot = G.rounds.reduce((s, R) => s + R.w.length, 0);
  ST.tot += G.rounds.length;
  ST.found += G.found;
  ST.mir += G.mir;
  saveST();
  appDay('chasse');
  const coins = appCoins('chasse'), // pièces : ses calculs, et 2 pour un jeu différent du jour
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.given ? 'Belle chasse !' : 'Tous les chemins trouvés !';
  $('resR').textContent =
    `${G.found} multiplication${G.found > 1 ? 's' : ''} trouvée${G.found > 1 ? 's' : ''} sur ${tot}.`;
  $('stFound').textContent = G.found;
  $('stFoundT').textContent = G.found > 1 ? 'trouvées' : 'trouvée';
  $('stMir').textContent = G.mir;
  $('stMirT').textContent = G.mir > 1 ? 'miroirs' : 'miroir';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Tu as trouvé chaque chemin sans te tromper. Bravo.</p>`;
  appShowLesson(les, $('rev'));
  $('resC').innerHTML = coins
    ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
    : '';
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
$('hint').onclick = () => {
  audioOn();
  hint();
};

// ---------- les touches, le clavier ----------
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  audioOn();
  key(b.dataset.k);
});
$('pad').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (b && e.detail === 0) key(b.dataset.k); // Entrée, lecteur d'écran
});
// au clavier : 2 à 9, 0 pour 10 ; Retour efface
addEventListener('keydown', e => {
  if (!G || !$('game').classList.contains('on')) return;
  if (/^[2-9]$/.test(e.key)) key(e.key);
  else if (e.key === '0') key('10');
  else if (e.key === 'Backspace') key('del');
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu();
});
renderMenu();
themeBar();
