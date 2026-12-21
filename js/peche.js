// La Pêche : un nombre s'affiche (? × ? = 36) ; des poissons nagent avec un numéro, touche les deux qui le forment
// (4 et 9, ou 6 et 6). On révise les divisions : 36, c'est 4 fois combien ?

const DUR = 60,
  BONUS = 2, // secondes gagnées toutes les 5 bonnes réponses d'affilée
  FREEZE = 1.2, // secondes bloquées après une erreur, le temps de voir la bonne paire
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
// une division de la mission (56 ÷ 8 se joue en 7 × 8) est notée aussi, sinon elle restait à revoir (version 119)
function appRecord(a, b, ok, ms, g) {
  appRec('x', a, b, ok, ms, 'La Pêche', g); // js/commun/lien-app.js
  if (!MIS) return;
  const v = a * b;
  for (const d of new Set([a, b])) if (MIS.keys.includes(`${v}:${d}`)) appRec(':', v, d, ok, ms, 'La Pêche');
}
// une partie confiée par le programme du jour : les calculs choisis pour toi, et l'étape cochée à la fin
const MIS = appMission('peche');

// ---------- réglages du jeu ----------
// tables = tables choisies ; rec = records avec les poissons, par tables (best : les records de l'ancien jeu au pavé,
// gardés mais plus affichés) ; serie = meilleure série de bonnes réponses d'affilée
const SK = 'peche-v1';
let ST = { tables: [], best: {}, rec: {} };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// tables 1 à 10 toujours ; après 10, seulement celles vues dans le parcours, sauf si « Tables après 10 » est activé
function seenMax() {
  const S = appLoad();
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (S.path && S.path[`t${t}-d`] && S.path[`t${t}-d`].done) m = t;
  return m;
}
const gameMax = () => (appLoad().beyond ? TMAX : seenMax());
// les tables vues dans le parcours (seenTabs, operations.js) : les seules qu'on peut choisir ou qui sortent
const okTabs = () => {
  const ok = seenTabs(appLoad());
  return ST.tables.filter(n => ok.includes(n));
};
const recKey = () => (ST.tables.length ? [...ST.tables].sort((a, b) => a - b).join('-') : 'all');

// ---------- sons ----------
// Le moteur (AudioContext, tone, bell, noise) est dans js/commun/son.js ; ici, les sons de la Pêche.
let PREF = { muted: false, noVibe: false };
const up = k => Math.pow(2, Math.min(k, 12) / 12);
const SFX = {
  // un poisson touché : une petite cloche ; relâché : un petit glissé
  pick: () => bell(NT.C5, 0.14, 0.05),
  drop: () => sDrop(520, 0.04),
  // bonne réponse : un « plouf » et deux lames qui montent avec la série
  ok: k => {
    noise(0.12, 0.045, 1500);
    bell(NT.C5 * up(Math.min(k, 7)), 0.22, 0.085);
    bell(NT.G5 * up(Math.min(k, 7)), 0.32, 0.075, 0.07);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  soft: () => sDrop(380, 0.05),
  series: () => arp([NT.C5, NT.E5, NT.G5], 0.07, 0.3, 0.07),
  beep: () => bell(NT.G4, 0.18, 0.08),
  go: () => {
    sWhoosh(0.3, 0.04, 500, 1800);
    bell(NT.C5, 0.5, 0.09);
  },
  tick: () => sTick(1000, 0.05),
  win: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
    sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
  },
  perfect: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.09, 0.4, 0.075);
    arp([NT.E6, NT.G6], 0.07, 0.4, 0.035, 0.42);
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
// un poisson qui regarde à droite (viewBox 0 0 100 62) : f1 = le corps, f2 = la queue et les nageoires
const FISH = `<svg viewBox="0 0 100 62" aria-hidden="true">
  <path class="f2" d="M18 31L1 12q5 19 0 38z"/><path class="f2" d="M36 11q14-14 30-1z"/><path class="f2" d="M46 51q8 11 17 1z"/>
  <ellipse class="f1" cx="51" cy="31" rx="37" ry="23"/>
  <circle cx="80" cy="24" r="4.6" fill="#fff"/><circle cx="81" cy="24" r="2.6" fill="#1F2430"/></svg>`;
const FCOL = [
  ['#ff9f43', '#e07b1f'],
  ['#ff7a6b', '#d9534a'],
  ['#ffc933', '#e0a800']
];

// la bannière du menu : le nombre à former en haut, des poissons avec leur numéro ; 4 et 9, touchés, le forment
function drawArt() {
  const fish = (x, y, k, dir, c, n, on) => {
    const [f1, f2] = FCOL[c],
      body = FISH.replace(/<\/?svg[^>]*>/g, '')
        .replace(/class="f1"/g, `fill="${f1}"`)
        .replace(/class="f2"/g, `fill="${f2}"`),
      cx = x + 51 * k,
      cy = y + 31 * k,
      r = 20 * k;
    return (
      `<g transform="translate(${dir > 0 ? x : x + 100 * k} ${y}) scale(${dir * k} ${k})">${body}</g>` +
      (on ? `<circle class="halo" cx="${cx}" cy="${cy}" r="${r + 5}"/>` : '') +
      `<circle class="${on ? 'on' : 'nb'}" cx="${cx}" cy="${cy}" r="${r}"/>` +
      `<text x="${cx}" y="${cy + r * 0.36}" font-size="${r}">${n}</text>`
    );
  };
  $('art').innerHTML =
    `<path class="w1" d="M0 64q22-9 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z"/>` +
    `<path class="w2" d="M0 92q22-8 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z"/>` +
    `<path class="line" d="M318 0V36q0 8-7 7"/>` +
    `<circle class="tgt" cx="179" cy="32" r="25"/><text x="179" y="41" font-size="24">36</text>` +
    fish(14, 54, 0.78, 1, 0, 4, 1) +
    fish(214, 70, 0.72, -1, 1, 9, 1) +
    fish(270, 4, 0.5, -1, 2, 7) +
    fish(104, 96, 0.42, 1, 2, 6);
}
drawArt();

// décor : des ronds dans l'eau
if (!reduce)
  for (let i = 0; i < 7; i++) {
    const r = document.createElement('i'),
      d = rand(60, 140);
    r.className = 'rip';
    r.style.cssText = `left:${rand(0, 90)}%;top:${rand(25, 95)}%;width:${d}px;height:${d * 0.4}px;animation-duration:${rand(4, 7)}s;animation-delay:${-rand(0, 7)}s`;
    $('lake').append(r);
  }

// ---------- menu ----------
function renderMenu() {
  ST.tables = okTabs();
  const on = new Set(ST.tables),
    S = appLoad(),
    seen = seenTabs(S);
  $('tsel').innerHTML =
    TSEL.map(n =>
      !seen.includes(n)
        ? `<button class="new" disabled aria-label="Table de ${n}, pas encore vue">${n}</button>`
        : `<button data-tb="${n}" class="${on.has(n) ? 'on' : ''}" aria-pressed="${on.has(n)}">${n}</button>`
    ).join('') +
    `<button data-tb="all" class="${on.size ? '' : 'on'}" aria-pressed="${!on.size}">Toutes</button>`;
  const bt = $('beyond');
  bt.hidden = !S.beyond && seen.length >= TMAX;
  bt.setAttribute('aria-pressed', !!S.beyond);
  bt.classList.toggle('on', !!S.beyond);
  $('beyondTxt').textContent = 'Ajouter les tables pas encore vues';
  $('tabsTxt').textContent = on.size ? [...on].sort((a, b) => a - b).join(', ') : 'toutes';
  // les chiffres : record avec ces tables, parties de la semaine (bilan de l'app), meilleure série
  const r = ST.rec[recKey()] || 0,
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.peche || 0;
  $('stRec').textContent = r || '–';
  $('stRecT').textContent = on.size ? 'record avec ces tables' : 'record';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  $('stBest').textContent = ST.serie || '–';
  sndBtn();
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
// le son : le même réglage que dans l'app
function sndBtn() {
  const on = !appLoad().muted;
  $('snd').setAttribute('aria-pressed', on);
  $('snd').setAttribute('aria-label', on ? 'Son activé' : 'Son coupé');
}
$('snd').addEventListener('click', () => {
  const S = appLoad();
  S.muted = !S.muted;
  appSave(S);
  prefs();
  sndBtn();
});
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  themeBar();
};
// la barre du navigateur : blanche (ou noire) sur le menu, couleur de l'eau pendant la partie
function themeBar() {
  const m = $('menu').classList.contains('on');
  document.querySelector('meta[name="theme-color"]').content = themeDark()
    ? m
      ? '#000000'
      : '#2b1810'
    : m
      ? '#ffffff'
      : '#fff3ea';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- les nombres ----------
// FACTS : les calculs a × b dont le résultat peut être demandé ; DIG : les numéros des poissons (2 à la plus grande table permise).
let FACTS = [],
  DIG = [];
// les calculs d'une mission : 7 × 8 tel quel ; une division des tables (56 ÷ 8) devient sa multiplication (7 × 8)
const misKeys = () =>
  MIS.keys
    .map(k =>
      /^\d+x\d+$/.test(k) ? k : /^\d+:\d+$/.test(k) ? ck(...(([a, b]) => [b, a / b])(opSplit(k))) : null
    )
    .filter(Boolean);
function buildFacts() {
  const mx = MIS ? Math.max(gameMax(), ...misKeys().flatMap(k => k.split('x').map(Number))) : gameMax(),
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
  if (MIS) {
    // programme du jour : seulement les calculs choisis (sans les × 1, qui n'ont pas de poisson)
    for (const k of misKeys()) {
      const [a, b] = k.split('x').map(Number);
      if (a >= 2 && b >= 2) add(a, b, 1);
    }
    if (m.size < 4) for (const a of DIG) for (const b of DIG) if (a <= b && a <= 10) add(a, b, 1);
  } else if (T.length) {
    for (const t of T) for (const b of DIG) add(t, b, b === 10 ? 0.3 : 1);
  } else {
    // « Toutes » : seulement les tables vues dans le parcours
    const seen = seenTabs(appLoad());
    for (const a of DIG) for (const b of DIG) if (a <= b && tabOk(seen, a, b)) add(a, b, W[a] * W[b]);
  }
  FACTS = [...m.values()];
}
// les paires de poissons qui forment N : [4, 9], [6, 6]… (les deux numéros sont des poissons possibles)
const pairsOf = N => DIG.filter(d => N % d === 0 && d * d <= N && DIG.includes(N / d)).map(d => [d, N / d]);
// les numéros qui manquent dans l'étang (vals) pour avoir la paire [a, b]
function missing(vals, [a, b]) {
  const left = [...vals],
    need = [];
  for (const v of [a, b]) {
    const i = left.indexOf(v);
    if (i >= 0) left.splice(i, 1);
    else need.push(v);
  }
  return need;
}
// deux poissons (parmi ceux de la liste) qui forment N, ou null
function pairIn(list, N) {
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) if (list[i].v * list[j].v === N) return [list[i], list[j]];
  return null;
}

// ---------- l'étang : des lignes d'eau, deux poissons par ligne, qui nagent d'un bord à l'autre ----------
let G = null,
  raf = 0,
  last = 0,
  uid = 0;
const game = $('game'),
  pond = $('pond');
let FS = [], // les poissons : { el, lane, x, v }
  LANES = [], // les lignes : { y, dir, sz, sp }
  FW = 108; // largeur d'un poisson
function layoutPond() {
  const w = pond.clientWidth,
    h = pond.clientHeight;
  FW = Math.round(Math.min(116, Math.max(84, w * 0.27)));
  const fh = FW * 0.62,
    n = Math.max(3, Math.min(5, Math.floor(h / (fh + 26)))),
    gap = (h - n * fh) / (n + 1);
  // gros poissons lents, petits poissons rapides (audit v93) : une taille par ligne
  for (let i = 0; i < n; i++) {
    const sz = SIZES[i % SIZES.length],
      L = LANES[i] || (LANES[i] = { dir: i % 2 ? -1 : 1, sz, sp: Math.pow(1 / sz, 1.5) * rand(0.95, 1.05) });
    L.y = gap + i * (fh + gap) + (fh * (1 - L.sz)) / 2;
  }
  LANES.length = n;
  pond.style.setProperty('--fw', FW + 'px');
}
const SIZES = [1.15, 0.85, 1, 0.85, 1.15];
addEventListener('resize', () => {
  if (!G) return;
  layoutPond();
  for (const f of FS)
    if (f.lane >= LANES.length) {
      f.lane = f.lane % LANES.length;
      f.el.style.setProperty('--sz', LANES[f.lane].sz);
    }
});
// la boucle d'une ligne : un poisson sort d'un côté et revient de l'autre
const loopLen = () => pond.clientWidth + FW * 1.5;
function place(f) {
  f.el.style.transform = `translate(${f.x.toFixed(1)}px,${LANES[f.lane].y.toFixed(1)}px)`;
}
function makeFish(lane, x) {
  const el = document.createElement('button'),
    L = LANES[lane];
  el.className = `fish ${L.dir > 0 ? 'r' : 'l'} c${ri(0, 2)}`;
  el.style.setProperty('--sz', L.sz);
  el.innerHTML = `<span class="bob" style="--bd:${rand(2.2, 3.6).toFixed(2)}s;--bdl:${-rand(0, 3).toFixed(2)}s"><span class="in">${FISH}<span class="n"></span></span></span>`;
  const f = { id: ++uid, el, lane, x, v: 0 };
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    tap(f);
  });
  pond.append(el);
  place(f);
  return f;
}
function buildPond() {
  pond.innerHTML = '';
  layoutPond();
  const Lp = loopLen();
  FS = [];
  LANES.forEach((L, i) => {
    const x0 = rand(-FW, pond.clientWidth);
    for (let k = 0; k < 2; k++) FS.push(makeFish(i, x0 - k * (Lp / 2) * L.dir));
  });
  // les poissons placés hors de la boucle y reviennent
  for (const f of FS) wrap(f);
}
function wrap(f) {
  const Lp = loopLen(),
    lo = -FW * 1.25,
    hi = lo + Lp;
  while (f.x > hi) f.x -= Lp;
  while (f.x < lo) f.x += Lp;
}
// La vitesse (audit v93 : les poissons allaient trop lentement, et on attendait qu'ils reviennent) : de 43 à 94 px/s
// sur un écran de 390 px, et plus vite sur un écran plus large. G.L (0 à 1) monte à chaque bonne réponse, plus vite
// quand elle est rapide, et baisse après une erreur ; la partie suivante repart à 60 % (ST.lv).
const V0 = 43,
  VMAX = 94;
function speed() {
  const w = pond.clientWidth || 390;
  return (V0 + (VMAX - V0) * (G ? G.L : 0)) * Math.min(1.8, Math.max(0.85, w / 390)) * (reduce ? 0.6 : 1);
}
function swim(dt) {
  const v = speed();
  for (const f of FS) {
    const L = LANES[f.lane];
    f.x += L.dir * L.sp * v * dt;
    wrap(f);
    place(f);
  }
}
// un poisson reçoit un numéro ; fresh : il saute dans l'eau (un rond dans l'eau, il grandit)
function setV(f, v, fresh) {
  f.v = v;
  f.el.querySelector('.n').textContent = v;
  f.el.setAttribute('aria-label', `Poisson ${v}`);
  f.el.style.visibility = '';
  f.el.classList.remove('sel', 'no', 'hint', 'new');
  if (!fresh || reduce) return;
  void f.el.offsetWidth;
  f.el.classList.add('new');
  const sp = document.createElement('i');
  sp.className = 'splash';
  sp.style.left = f.x + FW / 2 + 'px';
  sp.style.top = LANES[f.lane].y + FW * 0.31 + 'px';
  pond.append(sp);
  sp.animate(
    [
      { transform: 'scale(.3)', opacity: 0.8 },
      { transform: 'scale(1.4)', opacity: 0 }
    ],
    { duration: 500, easing: 'ease-out' }
  ).onfinish = () => sp.remove();
}
// Les deux bons poissons toujours à l'écran (audit v93 : une fois sur quatre, l'un d'eux était caché) : un poisson
// qu'on voit en entier et qui y restera encore un moment, le temps de le toucher.
function onScreen(f, sec = 1.5) {
  if (f.el.style.visibility === 'hidden') return false;
  const w = pond.clientWidth,
    L = LANES[f.lane],
    fw = FW * L.sz,
    go = speed() * L.sp * sec;
  if (f.x < -fw * 0.1 || f.x > w - fw * 0.9) return false;
  return L.dir > 0 ? f.x + go <= w - fw * 0.6 : f.x - go >= -fw * 0.4;
}
// s'il n'y a pas de bonne paire à l'écran, des poissons à l'écran la prennent (un plouf : ils changent de numéro)
function ensurePair() {
  if (!G || !G.N || G.over || G.frozen > 0 || G.wait) return;
  const on = FS.filter(f => onScreen(f));
  let need, keep;
  if (G.pick) {
    // un premier poisson touché : il faut son partenaire
    const b = G.N / G.pick.v;
    if (!pairsOf(G.N).some(p => p.includes(G.pick.v)) || on.some(f => f !== G.pick && f.v === b)) return;
    [need, keep] = [[b], [G.pick]];
  } else {
    if (pairIn(on, G.N)) return;
    const vals = on.map(f => f.v),
      p = pairsOf(G.N)
        .map(p => [p, missing(vals, p)])
        .sort((a, b) => a[1].length - b[1].length)[0];
    if (!p) return;
    need = p[1];
    // les poissons qui portent déjà un numéro de la paire gardent le leur
    const rest = [...vals];
    keep = [];
    for (const v of p[0].filter(v => !need.includes(v) || p[0][0] === p[0][1])) {
      const f = on.find(x => x.v === v && !keep.includes(x));
      if (f && rest.includes(v)) keep.push(f);
    }
  }
  const free = on.filter(f => !keep.includes(f)).sort(() => Math.random() - 0.5);
  if (free.length < need.length) return; // pas assez de poissons à l'écran : on réessaie un peu plus tard
  need.forEach((v, i) => setV(free[i], v, G.playing));
}
// un numéro pour remplir : un nombre des tables, souvent un piège (un voisin d'un bon numéro)
function filler(N) {
  const pr = pairsOf(N).flat();
  if (pr.length && Math.random() < 0.4) {
    const c = pr.flatMap(d => [d - 1, d + 1]).filter(d => DIG.includes(d) && !pr.includes(d));
    if (c.length) return pickOne(c);
  }
  return wpick(DIG, d => W[d] || 0.5);
}

// ---------- un nouveau nombre à former ----------
// free : les poissons qui peuvent changer de numéro (ceux qu'on vient d'attraper, ou les deux d'une erreur).
// Le nombre choisi a toujours une paire dans l'étang : si elle manque, les poissons libres la portent.
function newTarget(free, quiet) {
  G.n++;
  const fixed = FS.filter(f => !free.includes(f)),
    vals = fixed.map(f => f.v);
  let f = null;
  const mi = G.miss.findIndex(m => m.due <= G.n); // un nombre raté revient 3 nombres plus tard
  if (mi >= 0) {
    f = G.miss[mi].f;
    G.miss.splice(mi, 1);
  } else {
    let c = FACTS.filter(x => !G.recent.includes(x.v));
    // peu de nombres : au moins pas le même que juste avant (version 118)
    if (!c.length) c = FACTS.filter(x => x.v !== G.recent[G.recent.length - 1]);
    if (!c.length) c = FACTS;
    f = wpick(c, x => x.w);
  }
  G.recent.push(f.v);
  if (G.recent.length > 4) G.recent.shift();
  const N = f.v;
  // la paire la plus facile à compléter avec les poissons déjà là
  let need = [];
  if (!pairIn(fixed, N)) {
    const opts = pairsOf(N)
      .map(p => missing(vals, p))
      .sort((a, b) => a.length - b.length);
    need = opts.filter(o => o.length === opts[0].length);
    need = pickOne(need);
  }
  const fr = [...free].sort(() => Math.random() - 0.5);
  fr.forEach((x, i) => setV(x, i < need.length ? need[i] : filler(N), !quiet));
  G.f = f;
  G.N = N;
  G.pick = null;
  G.erred = false;
  G.t0 = performance.now();
  $('q').className = 'q';
  $('fix').textContent = '';
  if (!quiet) renderEq(true);
  ensurePair();
}
function renderEq(fresh) {
  const a = G.pick;
  $('eq').classList.toggle('long', G.N > 99);
  $('eq').innerHTML =
    `<b class="s ${a ? 'got' : ''}">${a ? a.v : '?'}</b><span class="x">×</span><b class="s">?</b>` +
    `<span class="x">=</span><b>${G.N}</b>`;
  if (fresh) {
    const e = $('eq');
    e.classList.remove('in');
    void e.offsetWidth;
    e.classList.add('in');
  }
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
// un poisson attrapé file vers la carte du nombre (une copie s'envole, le vrai poisson attend son nouveau numéro)
function fly(f) {
  const r = f.el.getBoundingClientRect(),
    q = $('q').getBoundingClientRect();
  f.el.style.visibility = 'hidden';
  if (reduce) return;
  const g = f.el.cloneNode(true);
  g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;transform:none;z-index:3;pointer-events:none`;
  document.body.append(g);
  const dx = q.left + q.width / 2 - (r.left + r.width / 2),
    dy = q.top + q.height / 2 - (r.top + r.height / 2);
  g.animate(
    [
      { transform: 'translate(0,0) scale(1.1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 }
    ],
    { duration: 380, easing: 'cubic-bezier(.4,0,.6,1)' }
  ).onfinish = () => g.remove();
}

// ---------- toucher un poisson ----------
function tap(f) {
  if (!G || !G.playing || G.frozen > 0 || G.wait || f.el.style.visibility === 'hidden') return;
  // le même poisson une deuxième fois : on le relâche
  if (G.pick === f) {
    f.el.classList.remove('sel');
    G.pick = null;
    sfx('drop');
    return renderEq();
  }
  if (!G.pick) {
    G.pick = f;
    f.el.classList.add('sel');
    sfx('pick');
    return renderEq();
  }
  const a = G.pick;
  f.el.classList.add('sel');
  $('eq').innerHTML =
    `<b class="s got">${a.v}</b><span class="x">×</span><b class="s got">${f.v}</b>` +
    `<span class="x">=</span><b>${G.N}</b>`;
  if (a.v * f.v === G.N) good(a, f);
  else bad(a, f);
}
function good(a, b) {
  G.score++;
  G.streak++;
  G.bestS = Math.max(G.bestS, G.streak);
  if (!G.erred) G.ok++;
  appRecord(a.v, b.v, true, performance.now() - G.t0);
  sfx('ok', G.streak);
  buzz(15);
  $('q').className = 'q good';
  fly(a);
  fly(b);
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
  // les poissons nagent plus vite, surtout après une réponse rapide
  G.L = Math.min(1, G.L + (performance.now() - G.t0 < 3000 ? 0.08 : 0.03));
  setStreak();
  G.wait = true;
  setTimeout(() => {
    if (!G || !G.playing) return;
    G.wait = false;
    newTarget([a, b]);
  }, 300);
}
// erreur : les deux poissons passent en rouge, une bonne paire s'allume, la correction s'affiche ; puis on continue
function bad(a, b) {
  G.bad++;
  G.streak = 0;
  G.L = Math.max(0, G.L - 0.1); // une erreur : les poissons ralentissent
  setStreak();
  const N = G.N,
    hp =
      pairIn(
        FS.filter(x => x !== a && x !== b),
        N
      ) || pairIn(FS, N),
    [x, y] = hp ? [hp[0].v, hp[1].v].sort((m, n) => m - n) : [G.f.a, G.f.b];
  if (!G.erred) {
    G.erred = true;
    appRecord(x, y, false, 0);
    G.missed.set(ck(x, y), { a: x, b: y, v: N });
    G.miss.push({ f: G.f, due: G.n + 3 });
  }
  sfx('bad');
  buzz([60, 40, 60]);
  $('q').className = 'q bad';
  $('fix').textContent = `${N} = ${x} × ${y}`;
  for (const f of [a, b]) {
    f.el.classList.remove('sel');
    f.el.classList.add('no');
  }
  if (hp) for (const f of hp) f.el.classList.replace('no', 'hint') || f.el.classList.add('hint');
  pond.classList.add('frz');
  G.frozen = FREEZE;
  G.after = () => {
    pond.classList.remove('frz');
    for (const f of FS) f.el.classList.remove('no', 'hint', 'sel');
    newTarget([a, b]);
  };
}

// ---------- la partie ----------
function loop(t) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!G || G.over) return;
  swim(dt); // les poissons nagent déjà pendant le compte à rebours
  G.chk = (G.chk || 0) + dt;
  if (G.chk > 0.25) {
    G.chk = 0;
    ensurePair();
  }
  if (!G.playing) return;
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
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  game.querySelectorAll('.cd,.float').forEach(e => e.remove());
  G = {
    left: DUR,
    score: 0,
    ok: 0,
    bad: 0,
    streak: 0,
    bestS: 0,
    n: 0,
    L: Math.min(1, (ST.lv || 0) * 0.6), // la partie d'avant : on repart à 60 % de sa vitesse
    miss: [],
    missed: new Map(),
    recent: [],
    N: 0,
    f: null,
    pick: null,
    playing: false,
    over: false,
    frozen: 0,
    wait: false,
    shown: -1
  };
  $('over').classList.remove('on');
  show('game');
  $('pts').textContent = '0';
  $('secs').textContent = DUR;
  $('bar').style.transform = '';
  $('clock').classList.remove('low');
  $('q').className = 'q';
  $('fix').textContent = '';
  $('eq').innerHTML = '<span class="msg">Prêt ?</span>';
  pond.classList.remove('frz');
  buildPond();
  newTarget(FS, true); // les numéros sont là dès le départ ; le nombre s'affiche au top départ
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
      G.t0 = performance.now();
      renderEq(true);
      setTimeout(() => cd.remove(), 650);
    }
  };
  tickc();
}
function finish() {
  G.playing = false;
  G.over = true;
  G.left = 0;
  $('q').className = 'q';
  $('eq').innerHTML = '<span class="msg">Temps écoulé !</span>';
  $('fix').textContent = '';
  pond.classList.add('frz');
  for (const f of FS) f.el.classList.remove('sel', 'no', 'hint');
  const k = recKey(),
    old = ST.rec[k] || 0,
    isRec = !MIS && G.score > old; // une partie du programme (calculs choisis) ne compte pas pour le record
  if (isRec) ST.rec[k] = G.score;
  ST.lv = G.L; // la vitesse atteinte : la partie suivante repart à 60 %
  ST.serie = Math.max(ST.serie || 0, G.bestS);
  saveST();
  if (G.score) appDay('peche');
  if (MIS) appMissionDone(MIS); // une partie jouée jusqu'au bout compte, quel que soit le score
  // pièces pour ton canard : 1 pour 2 justes, +3 pour un record (comme Bulles)
  const coins = appCoins('peche'); // pièces : ses calculs, et 2 pour un jeu différent du jour
  sfx(isRec && old ? 'perfect' : 'win');
  const les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  setTimeout(() => {
    if (!G || !G.over) return;
    $('resN').textContent = G.score;
    $('resTag').hidden = !isRec;
    const nb = `nombre${G.score > 1 ? 's' : ''} trouvé${G.score > 1 ? 's' : ''}`;
    $('resR').textContent = isRec
      ? old
        ? `${nb} · ancien record ${old}`
        : `${nb} · premier record avec ces tables`
      : old
        ? `${nb} · ton record : ${old}`
        : `${nb} · pas encore de record ici`;
    $('resC').innerHTML = coins
      ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
      : '';
    $('stOk').textContent = G.ok;
    $('stBad').textContent = G.bad;
    $('stOkT').textContent = G.ok > 1 ? 'justes' : 'juste';
    $('stBadT').textContent = G.bad > 1 ? 'erreurs' : 'erreur';
    $('stSer').textContent = G.bestS;
    const ms = [...G.missed.values()];
    $('rev').innerHTML = ms.length
      ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(f => `<span>${f.v} = ${f.a} × ${f.b}</span>`).join('')}</div>`
      : `<h3>Aucune erreur !</h3><p>Toutes tes réponses étaient justes. Bravo.</p>`;
    appShowLesson(les, $('rev'));
    $('over').classList.add('on');
  }, 900);
}
function toMenu() {
  G = null;
  game.querySelectorAll('.cd,.float').forEach(e => e.remove());
  pond.innerHTML = '';
  FS = [];
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').addEventListener('click', start);
$('again').addEventListener('click', start);
$('toMenu').addEventListener('click', toMenu);
$('quit').addEventListener('click', toMenu);
prefs();
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu(); // retour depuis l'app : son, parties
});
renderMenu();
appMissionUI(MIS, {
  after: document.querySelector('#menu .ac-ban'),
  hide: [$('tabsBox')],
  back: $('toMenu')
});
themeBar();
raf = requestAnimationFrame(t => {
  last = t;
  loop(t);
});
