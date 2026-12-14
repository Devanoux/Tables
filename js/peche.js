// La Pêche : un nombre s'affiche (24), tape vite deux nombres qui le forment (8 × 3) sur le pavé.
// On révise les divisions : après le 8, il faut trouver 24 ÷ 8 = 3.

const DUR = 60,
  BONUS = 2, // secondes gagnées toutes les 5 bonnes réponses d'affilée
  FREEZE = 1,
  TSEL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  TMAX = 15;
// « Toutes » : les nombres faciles (2, 10, 11) reviennent moins souvent, comme dans Bulles
const W = {
  2: 0.5,
  3: 1,
  4: 1,
  5: 0.8,
  6: 1.2,
  7: 1.3,
  8: 1.3,
  9: 1.2,
  10: 0.3,
  11: 0.4,
  12: 0.9,
  13: 0.7,
  14: 0.7,
  15: 0.6
};

// ---------- lien avec l'app Tables : mêmes niveaux de calculs, même série de jours, erreurs dans l'entraînement ----------
function appRecord(a, b, ok, ms) {
  if (!(a >= 1 && b >= 1 && a <= TMAX && b <= TMAX)) return;
  const S = appLoad(),
    T = dkey();
  S.facts = S.facts || {};
  wkLog(S, a, b, ok, ms); // pour le bilan de la semaine
  const f = S.facts[ck(a, b)] || (S.facts[ck(a, b)] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    if (f.up !== T) {
      const lv = ms > 6000 ? Math.max(f.box ?? 0, 1) : Math.min(5, (f.box ?? 0) + 1);
      f.box = lv;
      f.up = T;
      f.next = dkey(IV[lv]);
    }
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = T;
    f.src = 'La Pêche';
    f.eday = T;
  }
  appSave(S);
}

// ---------- réglages du jeu ----------
const SK = 'peche-v1';
let ST = { tables: [], best: {} };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// tables 1 à 10 toujours ; après 10, seulement celles vues dans le parcours, sauf si « Tables pas encore vues » est activé
function seenMax() {
  const S = appLoad();
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (S.path && S.path[`t${t}-d`] && S.path[`t${t}-d`].done) m = t;
  return m;
}
const gameMax = () => (appLoad().beyond ? TMAX : seenMax());
const okTabs = () => {
  const mx = gameMax();
  return ST.tables.filter(n => n <= mx);
};
const recKey = () => (ST.tables.length ? [...ST.tables].sort((a, b) => a - b).join('-') : 'all');

// ---------- sons ----------
// Le moteur (AudioContext, tone, bell, noise) est dans js/commun/son.js ; ici, les sons de la Pêche.
let PREF = { muted: false, noVibe: false };
const up = k => Math.pow(2, Math.min(k, 12) / 12);
const SFX = {
  // les touches montent un peu, comme une petite gamme
  key: k => tone(620 * up(k * 2), 0.05, 'sine', 0.06, 0),
  del: () => tone(520, 0.06, 'sine', 0.05, 380),
  x: () => bell(1047, 0.14, 0.06),
  // bonne réponse : un « plouf » et des clochettes qui montent avec la série
  ok: k => {
    noise(0.14, 0.06, 1500);
    bell(988 * up(k), 0.22, 0.09);
    bell(1480 * up(k), 0.3, 0.08, 0.06);
  },
  bad: () => {
    tone(220, 0.22, 'sine', 0.13, 120);
    tone(165, 0.2, 'triangle', 0.05, 90, 0.04);
  },
  soft: () => tone(520, 0.12, 'sine', 0.06, 380),
  series: () => arp([880, 1175, 1760], 0.07, 0.3, 0.08),
  beep: () => bell(784, 0.16, 0.08),
  go: () => {
    noise(0.35, 0.08, 1200);
    bell(1568, 0.4, 0.1);
  },
  tick: () => tone(1200, 0.04, 'square', 0.035),
  win: () => {
    arp([523, 659, 784, 1047], 0.11, 0.3, 0.1);
    [1047, 1319, 1568].forEach(f => bell(f, 0.7, 0.06, 0.48));
  },
  perfect: () => {
    arp([523, 659, 784, 1047], 0.1, 0.3, 0.1);
    arp([1568, 1976, 2637], 0.06, 0.35, 0.07, 0.46);
  }
};
function sfx(n, ...a) {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n]?.(...a);
  } catch (e) {}
}
function buzz(ms) {
  vibrate(ms, PREF.noVibe);
}

// ---------- dessins ----------
// un poisson (pour le logo)
function fishSVG(c, d) {
  return `<svg viewBox="0 0 100 62" aria-hidden="true">
    <path d="M18 31L1 12q5 19 0 38z" fill="${d}"/>
    <path d="M36 11q14-14 30-1z" fill="${d}"/><path d="M46 51q8 11 17 1z" fill="${d}"/>
    <ellipse cx="51" cy="31" rx="37" ry="23" fill="${c}"/>
    <ellipse cx="55" cy="41" rx="22" ry="7" fill="#fff" opacity=".2"/>
    <path d="M30 18q-4 13 0 26" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <circle cx="77" cy="24" r="5" fill="#fff"/><circle cx="78.2" cy="24" r="2.8" fill="#1F2430"/><circle cx="79" cy="23" r=".9" fill="#fff"/>
    <path d="M86 35q-3 3-7 1" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
// ta barque, avec ton canard (le même que dans l'app) et sa canne à pêche
function boatSVG() {
  const k = window.Duck ? Duck.skin() : null;
  return `<svg viewBox="0 0 100 86" aria-hidden="true">${window.Duck ? Duck.DEFS : ''}
    <path d="M2 74q12-5 24 0t24 0 24 0 24 0" fill="none" stroke="#9FD8CD" stroke-width="3" stroke-linecap="round"/>
    <g class="rock">
      <path d="M62 42Q80 14 97 8" fill="none" stroke="#8A5A2B" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M97 8v58" stroke="#5F6878" stroke-width="1" opacity=".7"/>
      ${k ? `<g transform="translate(46 60) scale(1.3)">${Duck.body(k)}</g>` : ''}
      <path d="M8 56h80l-9 18H18z" fill="#C98F52" stroke="#7A5228" stroke-width="2" stroke-linejoin="round"/>
      <path d="M12 62h72" stroke="#7A5228" stroke-width="1.6" opacity=".6"/>
    </g>
  </svg>`;
}
const LOGO = `<circle cx="40" cy="40" r="36" fill="#8FD3C8" stroke="#fff" stroke-width="3"/>
  <path d="M5 44q9-5 18 0t18 0 18 0 17-1v2a35 35 0 0 1-70 0z" fill="#3FA6A8"/>
  <path d="M50 10Q60 18 60 34" fill="none" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/><path d="M60 34v10" stroke="#fff" stroke-width="1.6"/>
  <g transform="translate(14 40) scale(.5)">${fishSVG('#FF9F43', '#E07B1F').replace(/<\/?svg[^>]*>/g, '')}</g>
  <circle cx="38" cy="55.5" r="8.5" fill="#fff"/><text x="38" y="60" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#1F2430">7</text>`;
$('logo').innerHTML = LOGO;

// décor : ronds dans l'eau et nénuphars
if (!reduce) {
  for (let i = 0; i < 7; i++) {
    const r = document.createElement('i'),
      d = rand(40, 110);
    r.className = 'rip';
    r.style.cssText = `left:${rand(0, 92)}%;top:${rand(30, 95)}%;width:${d}px;height:${d * 0.4}px;animation-duration:${rand(3, 6)}s;animation-delay:${-rand(0, 6)}s`;
    $('lake').append(r);
  }
}
for (let i = 0; i < 4; i++) {
  const p = document.createElement('div'),
    d = rand(38, 64);
  p.className = 'lily';
  p.style.cssText = `left:${[3, 78, 10, 84][i]}%;top:${[36, 52, 82, 90][i]}%;width:${d}px;height:${d}px;animation-duration:${rand(5, 9)}s`;
  p.innerHTML = `<svg viewBox="0 0 40 40"><path d="M20 20L36 12A18 18 0 1 1 30 5z" fill="#5DB57A"/><path d="M20 20L28 7" stroke="#3E9160" stroke-width="1.4"/>${i % 2 ? '<circle cx="12" cy="14" r="5" fill="#F7B6D2"/><circle cx="12" cy="14" r="2" fill="#FFE08A"/>' : ''}</svg>`;
  $('lake').append(p);
}

// ---------- menu ----------
function renderMenu() {
  ST.tables = okTabs();
  const on = new Set(ST.tables),
    mx = gameMax(),
    sm = seenMax(),
    S = appLoad();
  $('tsel').innerHTML =
    TSEL.map(n =>
      n > mx
        ? `<button class="new" disabled aria-label="Table de ${n}, pas encore vue">${n}</button>`
        : `<button data-tb="${n}" class="${on.has(n) ? 'on' : ''}" aria-pressed="${on.has(n)}">${n}</button>`
    ).join('') +
    `<button data-tb="all" class="${on.size ? '' : 'on'}" aria-pressed="${!on.size}">Toutes</button>`;
  const bt = $('beyond');
  bt.hidden = sm >= TMAX;
  bt.setAttribute('aria-pressed', !!S.beyond);
  bt.classList.toggle('on', !!S.beyond);
  $('beyondTxt').textContent =
    sm + 1 === TMAX
      ? `Ajouter la table de ${TMAX} (pas encore vue)`
      : `Ajouter les tables ${sm + 1} à ${TMAX} (pas encore vues)`;
  const r = ST.best[recKey()];
  $('rec').innerHTML = r
    ? `Ton record ici : <b>${r} filet${r > 1 ? 's' : ''}</b>`
    : 'Pas encore de record avec ces tables.';
}
$('tsel').addEventListener('click', e => {
  const b = e.target.closest('[data-tb]');
  if (!b) return;
  const v = b.dataset.tb;
  if (v === 'all') ST.tables = [];
  else {
    const n = +v;
    ST.tables = ST.tables.includes(n) ? ST.tables.filter(x => x !== n) : [...ST.tables, n];
  }
  saveST();
  renderMenu();
});
$('beyond').addEventListener('click', () => {
  const S = appLoad();
  S.beyond = !S.beyond;
  appSave(S);
  renderMenu();
});
const show = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));

// ---------- les nombres ----------
// FACTS : les calculs a × b qui peuvent remplir le filet ; DIG : les numéros des poissons (2 à la plus grande table permise).
let FACTS = [],
  DIG = [];
function buildFacts() {
  const mx = gameMax(),
    T = okTabs(),
    app = appLoad().facts || {},
    m = new Map();
  DIG = [];
  for (let n = 2; n <= mx; n++) DIG.push(n);
  const add = (a, b, base) => {
    const k = ck(a, b);
    if (m.has(k)) return;
    const f = app[k];
    // les calculs que tu rates souvent reviennent plus
    const weak = f
      ? (f.box == null ? 0.3 : Math.max(0, 3 - f.box) * 0.25) + Math.min(f.w || 0, 6) * 0.15
      : 0.3;
    m.set(k, { a, b, v: a * b, k, w: base * (1 + weak) });
  };
  if (T.length) {
    for (const t of T) for (const b of DIG) add(t, b, b === 10 ? 0.3 : 1);
  } else for (const a of DIG) for (const b of DIG) if (a <= b) add(a, b, W[a] * W[b]);
  FACTS = [...m.values()];
}
// d est un bon premier poisson pour N si N ÷ d tombe juste ET que le résultat est aussi un poisson
const isPair = (N, d) => N % d === 0 && DIG.includes(d) && DIG.includes(N / d);
const pairsOf = N => DIG.filter(d => isPair(N, d));

// ---------- partie ----------
let G = null,
  raf = 0,
  last = 0;
const game = $('game');

// le pavé : 1 à 9, puis effacer, 0 et la touche ×
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="x" data-k="x" aria-label="Fois">×</button>';
// pointerdown plutôt que click : la touche réagit tout de suite, même quand on tape vite
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  key(b.dataset.k);
});
// sur ordinateur : les chiffres du clavier, « x » ou « * » pour ×, Retour arrière pour effacer
addEventListener('keydown', e => {
  if (!G || !G.playing) return;
  const k = /^[0-9]$/.test(e.key)
    ? e.key
    : e.key === 'x' || e.key === 'X' || e.key === '*' || e.key === 'Enter'
      ? 'x'
      : e.key === 'Backspace'
        ? 'del'
        : null;
  if (!k) return;
  e.preventDefault();
  const b = $('pad').querySelector(`[data-k="${k}"]`);
  if (b) {
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 90);
  }
  key(k);
});

// le premier nombre peut-il encore grandir ? (« 1 » peut devenir 12 ; « 8 » non) : sinon le × se met tout seul
const canGrow = a => DIG.some(d => String(d).length > a.length && String(d).startsWith(a));

function renderEq() {
  const s = G.stage;
  $('eq').innerHTML =
    s === 0
      ? `<b class="${G.a ? 'got' : 'want'}">${G.a || '?'}</b> × <b class="want">?</b>`
      : `<b>${G.a}</b> × <b class="${G.b ? 'got' : 'want'}">${G.b || '?'}</b>`;
}
function tip(txt) {
  $('mid').innerHTML = txt ? `<div class="tip">${txt}</div>` : '';
}
function key(k) {
  if (!G || !G.playing || G.frozen > 0 || G.wait) return;
  if (k === 'del') {
    if (G.stage === 1 && G.b) G.b = G.b.slice(0, -1);
    else if (G.stage === 1) G.stage = 0;
    else G.a = G.a.slice(0, -1);
    sfx('del');
    return renderEq();
  }
  if (k === 'x') {
    if (G.stage === 0 && G.a) closeA();
    return;
  }
  if (G.stage === 0) {
    if (!G.a && k === '0') return;
    G.a += k;
    sfx('key', G.a.length);
    renderEq();
    if (!canGrow(G.a)) closeA();
  } else {
    if (!G.b && k === '0') return;
    G.b += k;
    sfx('key', 2 + G.b.length);
    renderEq();
    const q = String(G.N / +G.a);
    if (G.b === q) good();
    else if (!q.startsWith(G.b)) bad(+G.a, G.N / +G.a);
  }
}
// le premier nombre est fini : il doit aller dans le nombre affiché
function closeA() {
  const a = +G.a,
    N = G.N;
  if (isPair(N, a)) {
    G.stage = 1;
    sfx('x');
    tip('');
    return renderEq();
  }
  if (N % a === 0) {
    // c'est bien un diviseur, mais l'autre nombre sort des tables : une explication, pas une erreur
    sfx('soft');
    tip(
      N / a === 1 || a === 1
        ? `Il faut deux nombres plus grands que 1 !`
        : !DIG.includes(a)
          ? `${a} : trop grand pour tes tables. Essaie un autre nombre !`
          : `${N} ÷ ${a} = ${N / a} : trop grand pour tes tables. Essaie un autre nombre !`
    );
    G.a = '';
    return renderEq();
  }
  bad(G.f.a, G.f.b);
}

function newTarget() {
  G.n++;
  let f = null;
  const mi = G.miss.findIndex(m => m.due <= G.n); // un nombre raté revient 3 nombres plus tard
  if (mi >= 0) {
    f = G.miss[mi].f;
    G.miss.splice(mi, 1);
  } else {
    let c = FACTS.filter(x => !G.recent.includes(x.v));
    if (!c.length) c = FACTS;
    f = wpick(c, x => x.w);
  }
  G.recent.push(f.v);
  if (G.recent.length > 4) G.recent.shift();
  G.f = f;
  G.N = f.v;
  G.a = '';
  G.b = '';
  G.stage = 0;
  G.erred = false;
  G.t0 = performance.now();
  $('q').className = 'q';
  $('fix').textContent = '';
  $('pen').style.transition = 'none';
  $('pen').style.width = '0';
  $('pad').classList.remove('lock');
  const op = $('op');
  op.textContent = G.N;
  op.classList.remove('in');
  void op.offsetWidth;
  op.classList.add('in');
  renderEq();
}

function setStreak() {
  const k = G.streak % 5,
    full = G.streak > 0 && k === 0;
  [...$('streak').children].forEach((d, i) => d.classList.toggle('on', full || i < k));
}
function floatText(txt) {
  if (reduce) return;
  const f = document.createElement('div'),
    r = $('q').getBoundingClientRect(),
    g = game.getBoundingClientRect();
  f.className = 'float';
  f.textContent = txt;
  f.style.left = r.left - g.left + r.width / 2 + 'px';
  f.style.top = r.bottom - g.top + 6 + 'px';
  game.append(f);
  f.animate(
    [
      { transform: 'translate(-50%,-50%)', opacity: 1 },
      { transform: 'translate(-50%,-160%)', opacity: 0 }
    ],
    { duration: 900, easing: 'ease-out' }
  ).onfinish = () => f.remove();
}

function good() {
  const a = +G.a,
    b = +G.b;
  G.score++;
  G.streak++;
  G.bestS = Math.max(G.bestS, G.streak);
  if (!G.erred) G.ok++;
  appRecord(a, b, true, performance.now() - G.t0);
  sfx('ok', G.streak);
  buzz(15);
  $('q').className = 'q good';
  $('eq').innerHTML = `<b>${a}</b> × <b class="got">${b}</b>`;
  tip('');
  $('pts').textContent = G.score;
  const sc = $('score');
  sc.classList.remove('bump');
  void sc.offsetWidth;
  sc.classList.add('bump');
  if (G.streak % 5 === 0) {
    G.left += BONUS;
    setTimeout(() => sfx('series'), 150);
    floatText(`+${BONUS} s`);
  }
  setStreak();
  G.wait = true;
  setTimeout(() => {
    if (!G || !G.playing) return;
    G.wait = false;
    newTarget();
  }, 260);
}
// erreur : la bonne réponse s'affiche, on est bloqué un instant, puis on passe au nombre suivant
function bad(a, b) {
  G.bad++;
  G.streak = 0;
  setStreak();
  if (!G.erred) {
    G.erred = true;
    appRecord(a, b, false, 0);
    G.missed.set(ck(a, b), { a: Math.min(a, b), b: Math.max(a, b), v: a * b });
    G.miss.push({ f: G.f, due: G.n + 3 });
  }
  sfx('bad');
  buzz([60, 40, 60]);
  $('q').className = 'q bad';
  $('fix').textContent = `${G.N} = ${a} × ${b}`;
  tip('');
  $('pad').classList.add('lock');
  const p = $('pen');
  p.style.transition = 'none';
  p.style.width = '100%';
  requestAnimationFrame(() => {
    p.style.transition = `width ${FREEZE}s linear`;
    p.style.width = '0';
  });
  G.frozen = FREEZE;
  G.after = newTarget;
}

function loop(t) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!G || !G.playing) return;
  G.left -= dt;
  if (G.frozen > 0) {
    G.frozen -= dt;
    if (G.frozen <= 0) {
      G.frozen = 0;
      const f = G.after;
      G.after = null;
      f && f();
    }
  }
  const s = Math.max(0, Math.ceil(G.left));
  if (s !== G.shown) {
    G.shown = s;
    $('secs').textContent = s;
    if (s <= 5 && s > 0) sfx('tick');
  }
  $('bar').style.transform = `scaleX(${Math.max(0, Math.min(1, G.left / DUR))})`;
  $('clock').classList.toggle('low', G.left < 10);
  if (G.left <= 0) finish();
}

function prefs() {
  const A = appLoad(); // son et vibrations : les réglages de l'app
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
}
function start() {
  buildFacts();
  prefs();
  game.querySelectorAll('.cd,.float').forEach(e => e.remove());
  G = {
    left: DUR,
    score: 0,
    ok: 0,
    bad: 0,
    streak: 0,
    bestS: 0,
    n: 0,
    miss: [],
    missed: new Map(),
    recent: [],
    N: 0,
    f: null,
    a: '',
    b: '',
    stage: 0,
    playing: false,
    frozen: 0,
    wait: false,
    shown: -1
  };
  $('over').classList.remove('on');
  show('game');
  $('boat').innerHTML = boatSVG();
  $('pts').textContent = '0';
  $('secs').textContent = DUR;
  $('bar').style.transform = '';
  $('clock').classList.remove('low');
  $('q').className = 'q';
  $('op').textContent = 'Prêt ?';
  $('eq').innerHTML = '';
  $('fix').textContent = '';
  $('pad').classList.add('lock');
  tip('');
  setStreak();
  countdown();
}
function countdown() {
  const cd = document.createElement('div');
  cd.className = 'cd';
  game.append(cd);
  let n = 3;
  const gen = G;
  const tickc = () => {
    if (G !== gen) {
      cd.remove();
      return;
    }
    if (n > 0) {
      cd.className = 'cd';
      cd.innerHTML = `<b>${n}</b>`;
      sfx('beep');
      n--;
      setTimeout(tickc, 700);
    } else {
      cd.className = 'cd small';
      cd.innerHTML = "<b>C'est parti !</b>";
      sfx('go');
      G.playing = true;
      newTarget();
      setTimeout(() => cd.remove(), 650);
    }
  };
  tickc();
}
function finish() {
  G.playing = false;
  G.left = 0;
  $('pad').classList.add('lock');
  $('q').className = 'q';
  $('op').textContent = 'Fini !';
  $('eq').innerHTML = '';
  $('fix').textContent = '';
  tip('');
  const k = recKey(),
    old = ST.best[k] || 0,
    isRec = G.score > old;
  if (isRec) ST.best[k] = G.score;
  saveST();
  if (G.score) appDay('peche');
  // pièces pour ton canard : 1 pour 2 justes, +3 pour un record (comme Bulles)
  const coins = window.Duck ? Duck.earn(Math.round(G.ok / 2) + (isRec && G.score >= 5 ? 3 : 0)) : 0;
  sfx(isRec && old ? 'perfect' : 'win');
  setTimeout(() => {
    $('resN').textContent = G.score;
    $('resU').textContent = G.score > 1 ? 'poissons' : 'poisson';
    const r = $('resR');
    r.className = 'nrec' + (isRec ? ' new' : '');
    r.textContent = isRec
      ? old
        ? `Nouveau record ! L'ancien était ${old}.`
        : 'Premier record avec ces tables !'
      : `Ton record : ${old} poisson${old > 1 ? 's' : ''}.`;
    $('resC').innerHTML = coins
      ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
      : '';
    $('stOk').textContent = G.ok;
    $('stBad').textContent = G.bad;
    $('stSer').textContent = G.bestS;
    const ms = [...G.missed.values()];
    $('rev').innerHTML = ms.length
      ? `<h3>À revoir</h3><p>Ces calculs reviendront dans ton entraînement.</p><div class="chips">${ms.map(f => `<span>${f.v} = ${f.a} × ${f.b}</span>`).join('')}</div>`
      : `<h3>Aucune erreur !</h3><p>Toutes tes réponses étaient justes. Bravo.</p>`;
    $('over').classList.add('on');
  }, 900);
}
function toMenu() {
  G = null;
  game.querySelectorAll('.cd,.float').forEach(e => e.remove());
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').addEventListener('click', start);
$('again').addEventListener('click', start);
$('toMenu').addEventListener('click', toMenu);
$('quit').addEventListener('click', toMenu);
prefs();
addEventListener('pageshow', prefs);
renderMenu();
raf = requestAnimationFrame(t => {
  last = t;
  loop(t);
});
