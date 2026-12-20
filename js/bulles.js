// Bulles : éclate la bulle qui porte la bonne réponse avant la fin du chrono.

const DUR = 60,
  BONUS = 2,
  FREEZE = 1.1,
  START_N = 9,
  MAX_N = 12;
const B = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15],
  W = {
    2: 0.5,
    3: 1,
    4: 1,
    5: 0.8,
    6: 1.2,
    7: 1.3,
    8: 1.3,
    9: 1.2,
    11: 0.4,
    12: 0.9,
    13: 0.7,
    14: 0.7,
    15: 0.6
  },
  TSEL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  TMAX = 15;

// ---------- lien avec l'app Tables : mêmes niveaux de calculs, même streak, erreurs dans l'entraînement ----------

// op : x, +, - ou : (l'opération choisie dans l'app, avec le bouton du milieu de la barre d'onglets)
let OPB = 'x';
// une partie confiée par le programme du jour (lien-app.js) : les calculs choisis pour toi, et l'étape cochée à la fin
const MIS = appMission('bulles');
// q : le calcul montré (son opération : une partie du programme peut mélanger les opérations)
const appRecord = (q, ok, ms, g) => appRec(q.op || OPB, q.a, q.b, ok, ms, 'Bulles', g, q);

// ---------- réglages du jeu ----------
const SK = 'bulles-v1';
let ST = { tables: [], best: {} };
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
const recKey = () =>
  OPB !== 'x' ? 'op' + OPB : ST.tables.length ? [...ST.tables].sort((a, b) => a - b).join('-') : 'all';

// ---------- sons (les mêmes que dans l'app) ----------
// Le moteur (AudioContext, tone) est dans js/commun/son.js ; ici, les sons de Bulles.
let PREF = { muted: false, noVibe: false };
const SFX = {
  // la bonne bulle éclate : un « bloup » qui monte avec la série (dans la gamme de do)
  pop: k => {
    const f = [NT.G4, NT.A4, NT.C5, NT.D5, NT.E5, NT.G5, NT.A5, NT.C6][Math.min(k, 7)];
    sDrop(f * 0.6, 0.09);
    bell(f, 0.18, 0.06, 0.03);
  },
  soft: () => sDrop(380, 0.05),
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  series: () => arp([NT.C5, NT.E5, NT.G5], 0.07, 0.3, 0.07),
  beep: () => bell(NT.G4, 0.18, 0.08),
  go: () => {
    bell(NT.C5, 0.5, 0.09);
    bell(NT.G5, 0.5, 0.05);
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

// ---------- dessin de la page d'accueil et décor ----------
// la bannière : des bulles qui portent des réponses ; la pleine porte celle du calcul d'exemple (7 × 8 → 56)
const EX = {
  x: ['7 × 8', [48, 54, 56, 63, 42]],
  '+': ['27 + 8', [34, 45, 35, 36, 53]],
  '-': ['42 − 7', [36, 45, 35, 25, 34]],
  ':': ['56 ÷ 8', [6, 9, 7, 8, 5]]
};
function drawArt() {
  const n = EX[OPB][1],
    B = [
      [57, 48, 34, n[0]],
      [143, 30, 26, n[1]],
      [222, 56, 40, n[2], 1],
      [308, 32, 28, n[3]],
      [294, 98, 22, n[4]],
      [107, 96, 16],
      [186, 12, 8],
      [24, 12, 8]
    ];
  $('art').innerHTML = B.map(
    ([x, y, r, v, on]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" class="${on ? 'b1' : 'b0'}"/>` +
      `<path d="M${x - r * 0.55} ${y - r * 0.25}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.4}-${r * 0.35}" class="${on ? 'h1' : 'h0'}"/>` +
      (v
        ? `<text x="${x}" y="${y + r * 0.34}" font-size="${r * 0.9}" class="${on ? 't1' : 't0'}">${v}</text>`
        : '')
  ).join('');
}
if (!reduce)
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('i'),
      d = rand(6, 18);
    s.className = 'amb';
    s.style.cssText = `left:${rand(2, 96)}%;width:${d}px;height:${d}px;--dx:${rand(-30, 30)}px;animation-duration:${rand(9, 18)}s;animation-delay:${-rand(0, 18)}s`;
    $('sea').append(s);
  }

// ---------- menu ----------
function renderMenu() {
  OPB = appOp();
  document.documentElement.dataset.op = OPB; // le menu prend la couleur de l'opération
  $('tabsBox').hidden = OPB !== 'x' || !!MIS; // addition, soustraction : les calculs suivent ton parcours
  $('sub').textContent =
    OPB === 'x'
      ? 'Trouve la bonne bulle, le plus vite possible.'
      : `${OPNAME[OPB]} : trouve la bonne bulle, vite !`;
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
  $('how1').innerHTML = `Un calcul s'affiche en haut : ${EX[OPB][0].replace(/ /g, '&nbsp;')}`;
  drawArt();
  // les chiffres : record avec ces tables, parties de la semaine (bilan de l'app), meilleure série
  const r = ST.best[recKey()] || 0,
    W = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = W.bulles || 0;
  $('stRec').textContent = r || '–';
  $('stRecT').textContent = OPB === 'x' && on.size ? 'record avec ces tables' : 'record';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  $('stBest').textContent = ST.serie || '–';
  sndBtn();
}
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
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  themeBar();
};
// la barre du navigateur : blanche (ou noire) sur le menu, couleur de l'eau pendant la partie
function themeBar() {
  const m = $('menu').classList.contains('on');
  document.querySelector('meta[name="theme-color"]').content = m
    ? themeDark()
      ? '#000000'
      : '#ffffff'
    : '#7FD0E6';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- calculs ----------
// tables choisies : t × (2 à 9, 11, 12) ; « Toutes » : chiffres pondérés comme à l'Hippodrome.
// Rien au-delà de la plus grande table permise, et jamais 13 × 14 (les tables vont jusqu'à ×12).
let FACTS = [],
  ASK = new Map(); // ASK : produit → calculs qui y mènent
let VMAX = 144;
function buildFacts() {
  if (MIS) return buildMisFacts();
  if (OPB !== 'x') return buildOpFacts();
  const mx = gameMax(),
    T = okTabs(),
    BB = B.filter(v => v <= mx),
    BT = BB.filter(v => v <= 12),
    app = appLoad().facts || {},
    m = new Map();
  const add = (a, b, base) => {
    const k = ck(a, b);
    if (m.has(k)) return;
    const f = app[k];
    const weak = f
      ? (f.box == null ? 0.3 : Math.max(0, 3 - f.box) * 0.25) + Math.min(f.w || 0, 6) * 0.15
      : 0.3;
    m.set(k, { a, b, v: a * b, k, w: base * (1 + weak) });
  };
  if (T.length) {
    for (const t of T) for (const b of BT) add(t, b, 1);
  } else {
    // « Toutes » : seulement les tables vues dans le parcours
    const seen = seenTabs(appLoad());
    for (const a of BB)
      for (const b of BB) if (a <= b && a <= 12 && tabOk(seen, a, b)) add(a, b, W[a] * W[b]);
  }
  FACTS = [...m.values()];
  VMAX = Math.max(...FACTS.map(f => f.v)) + 12;
  ASK = new Map();
  for (const f of FACTS) {
    if (!ASK.has(f.v)) ASK.set(f.v, []);
    ASK.get(f.v).push(f);
  }
}

// programme du jour : seulement les calculs choisis par l'app ; les plus fragiles sortent plus souvent
function buildMisFacts() {
  const app = appLoad().facts || {},
    m = new Map();
  for (const k of MIS.keys) {
    const f = app[k],
      w = 1 + (f ? Math.max(0, 3 - (f.box ?? 0)) * 0.25 + Math.min(f.w || 0, 6) * 0.15 : 0.3);
    if (keyOp(k) === 'x') {
      const [a, b] = k.split('x').map(Number);
      m.set(k, { a, b, v: a * b, k, w, op: 'x' });
    } else
      for (let i = 0; i < (isSkill(k) ? 4 : 1); i++) {
        const it = opItem(k, f),
          q = opQ(it);
        if (!m.has(q)) m.set(q, Object.assign(it, { k: q, v: opAns(it), w }));
      }
  }
  FACTS = [...m.values()];
  VMAX = Math.max(...FACTS.map(f => f.v)) + 12;
  ASK = new Map();
  for (const f of FACTS) {
    if (!ASK.has(f.v)) ASK.set(f.v, []);
    ASK.get(f.v).push(f);
  }
}
// addition, soustraction : 50 calculs à ton niveau (les étapes vues dans le parcours, les fragiles d'abord)
function buildOpFacts() {
  const S = appLoad(),
    m = new Map();
  for (let i = 0; m.size < 50 && i < 400; i++) {
    const it = opPick(S, OPB),
      k = opQ(it);
    if (!m.has(k)) m.set(k, Object.assign(it, { k, v: opAns(it), w: 1 }));
  }
  FACTS = [...m.values()];
  VMAX = Math.max(...FACTS.map(f => f.v)) + 12;
  ASK = new Map();
  for (const f of FACTS) {
    if (!ASK.has(f.v)) ASK.set(f.v, []);
    ASK.get(f.v).push(f);
  }
}

// les pièges : les réponses qu'on confond vraiment (table voisine, chiffres inversés, à 10 près)
const rev = v =>
  v >= 10 && v < 100 && v % 10 && Math.floor(v / 10) !== v % 10 ? (v % 10) * 10 + Math.floor(v / 10) : 0;
const near = f =>
  (f.op && f.op !== 'x'
    ? [f.v + 1, f.v - 1, f.v + 10, f.v - 10, rev(f.v), f.v + 2, f.v - 2, f.v + 100, f.v - 100]
    : [(f.a + 1) * f.b, (f.a - 1) * f.b, f.a * (f.b + 1), f.a * (f.b - 1), rev(f.v), f.v + 10, f.v - 10]
  ).filter(x => x >= (f.op === ':' ? 1 : f.op && f.op !== 'x' ? 0 : 4) && x <= VMAX && x !== f.v);

// ---------- partie ----------
let G = null,
  raf = 0,
  last = 0;
const field = $('field');
let SLOTS = [],
  DIAM = 80;
function layout() {
  const w = field.clientWidth,
    h = field.clientHeight,
    cw = w / 3,
    chh = h / 4;
  DIAM = Math.min(124, Math.min(cw, chh) * 0.9);
  if (!SLOTS.length)
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++) SLOTS.push({ c, r, jx: rand(-1, 1), jy: rand(-1, 1) });
  for (const s of SLOTS) {
    s.x = cw * (s.c + 0.5) + s.jx * (cw - DIAM) * 0.4;
    s.y = chh * (s.r + 0.5) + s.jy * (chh - DIAM) * 0.4;
  }
  field.style.setProperty('--d', DIAM + 'px');
  if (G) for (const b of G.bubs) place(b);
}
function place(b) {
  const s = SLOTS[b.slot];
  Object.assign(b.el.style, {
    left: s.x - DIAM / 2 + 'px',
    top: s.y - DIAM / 2 + 'px',
    width: DIAM + 'px',
    height: DIAM + 'px'
  });
}
addEventListener('resize', layout);
const has = v => G.bubs.some(b => b.v === v);
const askOnField = () => G.bubs.filter(b => ASK.has(b.v)).length;
function newValue() {
  for (const m of G.miss) if (!has(m.f.v) && m.due - G.n <= 2) return m.f.v; // une erreur revient 3 calculs plus tard
  const pTrap = 0.2 + 0.45 * G.L;
  if (askOnField() >= 4 && Math.random() < pTrap) {
    const base = G.bubs.filter(b => ASK.has(b.v));
    for (let i = 0; i < 6 && base.length; i++) {
      const f = pickOne(ASK.get(pickOne(base).v));
      const c = (G.L < 0.3 ? [f.v + ri(-18, 18)] : near(f)).filter(
        x => x >= 4 && x <= VMAX && !has(x) && x !== f.v
      );
      if (c.length) return pickOne(c);
    }
  }
  for (let i = 0; i < 25; i++) {
    const f = wpick(FACTS, x => x.w);
    if (!has(f.v)) return f.v;
  }
  const free = [...ASK.keys()].filter(v => !has(v));
  if (free.length) return pickOne(free);
  let v;
  do v = ri(4, VMAX);
  while (has(v));
  return v;
}
let uid = 0;
function spawn(slot, v, fresh, delay = 0) {
  const el = document.createElement('button');
  el.className = 'bub' + (v > 999 ? ' huge' : v > 99 ? ' big' : '');
  el.setAttribute('aria-label', String(v));
  el.innerHTML = `<span class="in" style="--bd:${rand(2.4, 3.8).toFixed(2)}s;--bdl:${-rand(0, 3).toFixed(2)}s;--bx:${rand(-4, 4).toFixed(1)}px">${v}</span>`;
  const b = { id: ++uid, v, slot, el, ready: false, fresh };
  G.bubs.push(b);
  place(b);
  const s = SLOTS[slot];
  el.style.transform = `translateY(${field.clientHeight - s.y + DIAM}px)`;
  el.style.opacity = '0';
  field.append(el);
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    tap(b);
  });
  setTimeout(() => {
    if (!el.isConnected) return;
    el.getBoundingClientRect();
    el.style.transition = 'transform .55s cubic-bezier(.2,.8,.3,1.08),opacity .3s';
    el.style.transform = '';
    el.style.opacity = '1';
    setTimeout(() => {
      b.ready = true;
      el.style.transition = '';
      el.style.transform = '';
    }, 560);
  }, delay);
  return b;
}
function freeSlots() {
  const used = new Set(G.bubs.map(b => b.slot));
  return SLOTS.map((_, i) => i).filter(i => !used.has(i));
}
function pop(b, loud) {
  G.bubs = G.bubs.filter(x => x !== b);
  const el = b.el,
    s = SLOTS[b.slot];
  if (reduce) {
    el.remove();
  } else {
    el.style.pointerEvents = 'none';
    el.animate(
      [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.3)', opacity: 0 }
      ],
      { duration: 170, easing: 'ease-out' }
    ).onfinish = () => el.remove();
    for (let i = 0; i < (loud ? 9 : 5); i++) {
      const d = document.createElement('i'),
        a = (i / (loud ? 9 : 5)) * Math.PI * 2 + rand(-0.3, 0.3),
        r = DIAM * rand(0.55, 0.85);
      d.className = 'drop';
      d.style.left = s.x + 'px';
      d.style.top = s.y + 'px';
      if (!loud) d.classList.add('soft');
      field.append(d);
      d.animate(
        [
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.3)`, opacity: 0 }
        ],
        { duration: 420, easing: 'cubic-bezier(.2,.7,.4,1)' }
      ).onfinish = () => d.remove();
    }
  }
  return b.slot;
}
function floatText(x, y, txt) {
  if (reduce) return;
  const f = document.createElement('div');
  f.className = 'float';
  f.textContent = txt;
  f.style.left = x + 'px';
  f.style.top = y + 'px';
  field.append(f);
  f.animate(
    [
      { transform: 'translate(-50%,-50%)', opacity: 1 },
      { transform: 'translate(-50%,-160%)', opacity: 0 }
    ],
    { duration: 900, easing: 'ease-out' }
  ).onfinish = () => f.remove();
}

function ask() {
  // une bulle qui vient d'arriver ne porte jamais la réponse : il faut chercher parmi les autres
  const avail = new Set(G.bubs.filter(b => !b.fresh).map(b => b.v));
  for (const b of G.bubs) b.fresh = false;
  let f = null;
  const mi = G.miss.findIndex(m => m.due <= G.n && avail.has(m.f.v));
  if (mi >= 0) {
    f = G.miss[mi].f;
    G.miss.splice(mi, 1);
  } else {
    let c = FACTS.filter(x => avail.has(x.v) && !G.recent.includes(x.k));
    if (!c.length) c = FACTS.filter(x => avail.has(x.v) && x.k !== G.recent[G.recent.length - 1]);
    if (!c.length) c = FACTS.filter(x => avail.has(x.v));
    if (c.length) {
      const vs = [...avail];
      f = wpick(c, x => x.w * (1 + G.L * near(x).filter(v => vs.includes(v)).length * 0.6));
    }
  }
  if (!f) {
    f = wpick(FACTS, x => x.w);
    const rb = G.bubs.filter(b => b.ready),
      b = rb.length ? pickOne(rb) : null;
    if (b) {
      const s = pop(b, false);
      spawn(s, f.v, false);
    } else spawn(freeSlots()[0], f.v, false);
  }
  G.n++;
  G.recent.push(f.k);
  if (G.recent.length > 4) G.recent.shift();
  const sw = opComm(f.op || 'x') && !f.gap && Math.random() < 0.5;
  G.q = {
    f,
    a: sw ? f.b : f.a,
    b: sw ? f.a : f.b,
    op: f.op || 'x',
    gap: f.gap,
    rest: f.rest,
    t0: performance.now()
  };
  const op = $('op');
  op.textContent = opQ(G.q);
  op.classList.toggle('long', op.textContent.length > 9);
  op.classList.toggle('xlong', op.textContent.length > 14);
  op.classList.remove('in');
  void op.offsetWidth;
  op.classList.add('in');
}

function setStreak() {
  const k = G.streak % 5,
    full = G.streak > 0 && k === 0;
  [...$('streak').children].forEach((d, i) => d.classList.toggle('on', full || i < k));
}
function tap(b) {
  if (!G || !G.playing || G.frozen > 0 || !b.ready || !G.q) return;
  const q = G.q,
    ms = performance.now() - q.t0;
  if (b.v === q.f.v) {
    G.score++;
    G.ok++;
    G.streak++;
    G.bestS = Math.max(G.bestS, G.streak);
    appRecord(q, true, ms);
    sfx('pop', G.streak);
    buzz(15);
    const s = pop(b, true);
    spawn(s, newValue(), true);
    if (G.score % 4 === 0 && G.bubs.length < MAX_N) {
      const fs = freeSlots();
      if (fs.length) spawn(pickOne(fs), newValue(), true, 120);
    }
    if (G.streak % 5 === 0) {
      G.left += BONUS;
      sfx('series');
      const sl = SLOTS[s];
      floatText(sl.x, sl.y, `+${BONUS} s`);
    }
    $('pts').textContent = G.score;
    const sc = $('score');
    sc.classList.remove('bump');
    void sc.offsetWidth;
    sc.classList.add('bump');
    G.L = Math.min(1, G.score / 24);
    setStreak();
    ask();
  } else {
    G.bad++;
    G.streak = 0;
    setStreak();
    appRecord(q, false, ms, b.v); // b.v : la bulle touchée
    G.missed.set(q.f.k, q.f);
    G.miss.push({ f: q.f, due: G.n + 3 });
    sfx('bad');
    buzz([60, 40, 60]);
    b.el.classList.add('no');
    const good = G.bubs.find(x => x.v === q.f.v);
    if (good) good.el.classList.add('hint');
    field.classList.add('frz');
    G.frozen = FREEZE;
    G.after = () => {
      b.el.classList.remove('no');
      field.classList.remove('frz');
      if (good && G.bubs.includes(good)) {
        good.el.classList.remove('hint');
        sfx('soft');
        const s = pop(good, false);
        spawn(s, newValue(), true);
      }
      ask();
    };
  }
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
// la fin de partie s'affiche un peu après le dernier calcul : relancer entre-temps l'annule (audit v93 :
// sinon la fin de la partie d'avant s'affichait par-dessus la nouvelle)
let overT = 0;
function start() {
  clearTimeout(overT);
  $('over').classList.remove('on');
  OPB = appOp();
  buildFacts();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  for (const b of G ? G.bubs : []) b.el.remove();
  field.querySelectorAll('.drop,.float,.cd').forEach(e => e.remove());
  field.classList.remove('frz');
  G = {
    left: DUR,
    score: 0,
    ok: 0,
    bad: 0,
    streak: 0,
    bestS: 0,
    n: 0,
    L: 0,
    bubs: [],
    miss: [],
    missed: new Map(),
    recent: [],
    q: null,
    playing: false,
    frozen: 0,
    shown: -1
  };
  $('over').classList.remove('on');
  show('game');
  $('pts').textContent = '0';
  $('secs').textContent = DUR;
  $('bar').style.transform = '';
  $('clock').classList.remove('low');
  $('op').textContent = 'Prêt ?';
  $('op').classList.remove('long');
  setStreak();
  requestAnimationFrame(() => {
    layout();
    const sl = SLOTS.map((_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, START_N);
    sl.forEach((s, i) => spawn(s, newValue(), false, 250 + i * 90));
    countdown();
  });
}
function countdown() {
  const cd = document.createElement('div');
  cd.className = 'cd';
  field.append(cd);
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
      cd.innerHTML = '<b>Plongez !</b>';
      sfx('go');
      for (const b of G.bubs) {
        b.ready = true;
        b.fresh = false;
      }
      G.playing = true;
      ask();
      setTimeout(() => cd.remove(), 650);
    }
  };
  tickc();
}
function finish() {
  G.playing = false;
  G.left = 0;
  G.q = null;
  field.classList.add('frz');
  $('op').textContent = 'Temps écoulé !';
  $('op').classList.add('long');
  const k = recKey(),
    old = ST.best[k] || 0,
    isRec = !MIS && G.score > old; // une partie du programme (calculs choisis) ne compte pas pour le record
  if (isRec) ST.best[k] = G.score;
  ST.serie = Math.max(ST.serie || 0, G.bestS);
  saveST();
  if (G.ok) appDay('bulles');
  if (MIS) appMissionDone(MIS); // une partie jouée jusqu'au bout compte, quel que soit le score
  // pièces pour ton canard : 1 pour 2 bulles justes, +3 pour un record
  const coins = appCoins('bulles'); // pièces : ses calculs, et 2 pour un jeu différent du jour
  sfx(isRec && old ? 'perfect' : 'win');
  const les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  clearTimeout(overT);
  overT = setTimeout(() => {
    $('resN').textContent = G.score;
    $('resTag').hidden = !isRec;
    const nb = `bulle${G.score > 1 ? 's' : ''}`;
    $('resR').textContent = isRec
      ? old
        ? `${nb} · ancien record ${old}`
        : `${nb} · premier record avec ces tables`
      : old
        ? `${nb} · ton record : ${old}`
        : `${nb} · pas encore de record ici`;
    $('resC').innerHTML = coins ? `${Duck.coinSVG(18)} +${coins} pièces pour ton canard` : '';
    $('stOk').textContent = G.ok;
    $('stBad').textContent = G.bad;
    $('stOkT').textContent = G.ok > 1 ? 'justes' : 'juste';
    $('stBadT').textContent = G.bad > 1 ? 'erreurs' : 'erreur';
    $('stSer').textContent = G.bestS;
    const ms = [...G.missed.values()];
    $('rev').innerHTML = ms.length
      ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(f => `<span>${opFull(Object.assign({ op: 'x' }, f))}</span>`).join('')}</div>`
      : `<h3>Aucune erreur !</h3><p>Tous tes calculs étaient justes. Bravo.</p>`;
    appShowLesson(les, $('rev'));
    $('over').classList.add('on');
  }, 900);
}
function toMenu() {
  clearTimeout(overT);
  if (G) {
    G.playing = false;
    for (const b of G.bubs) b.el.remove();
    G = null;
  }
  field.innerHTML = '';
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
  if ($('menu').classList.contains('on')) renderMenu(); // retour depuis l'app : son, opération, parties
});
renderMenu();
appMissionUI(MIS, { after: document.querySelector('#menu .ac-ban'), back: $('toMenu') });
raf = requestAnimationFrame(t => {
  last = t;
  loop(t);
});
