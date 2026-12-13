// La Pêche : un nombre dans ton filet (42), retrouve les deux poissons qui le forment (6 et 7).
// On révise les divisions : après le 1er poisson (6), le filet affiche 42 = 6 × ? et il faut trouver 42 ÷ 6 = 7.

const DUR = 60,
  BONUS = 2, // secondes gagnées toutes les 5 prises d'affilée
  GOLD = 3, // secondes gagnées avec le poisson doré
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
  // un poisson attrapé : un petit « plouf » et une clochette qui monte avec la série
  catch: k => {
    noise(0.12, 0.1, 1500);
    bell(660 * up(k), 0.25, 0.09, 0.03);
  },
  full: k => {
    noise(0.22, 0.08, 900);
    arp(
      [784, 1047, 1319].map(f => f * up(k / 2)),
      0.06,
      0.3,
      0.08
    );
  },
  bad: () => {
    tone(220, 0.22, 'sine', 0.13, 120);
    tone(165, 0.2, 'triangle', 0.05, 90, 0.04);
  },
  soft: () => tone(520, 0.12, 'sine', 0.06, 380),
  series: () => arp([880, 1175, 1760], 0.07, 0.3, 0.08),
  gold: () => arp([1047, 1319, 1568, 2093, 2637], 0.05, 0.35, 0.08),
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
const FCOL = [
  ['#FF9F43', '#E07B1F'],
  ['#4FB3E8', '#2A86C4'],
  ['#F78FB3', '#D45F8C'],
  ['#7ED67A', '#43A047'],
  ['#B58CF0', '#8559D0']
];
// un poisson tourné vers la droite (on le retourne en CSS quand il nage vers la gauche)
function fishSVG(c, d, gold) {
  return `<svg viewBox="0 0 100 62" aria-hidden="true">
    <path d="M18 31L1 12q5 19 0 38z" fill="${d}"/>
    <path d="M36 11q14-14 30-1z" fill="${d}"/><path d="M46 51q8 11 17 1z" fill="${d}"/>
    <ellipse cx="51" cy="31" rx="37" ry="23" fill="${c}"/>
    <ellipse cx="55" cy="41" rx="22" ry="7" fill="#fff" opacity=".2"/>
    <path d="M30 18q-4 13 0 26" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <circle cx="77" cy="24" r="5" fill="#fff"/><circle cx="78.2" cy="24" r="2.8" fill="#1F2430"/><circle cx="79" cy="23" r=".9" fill="#fff"/>
    <path d="M86 35q-3 3-7 1" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"/>
    ${gold ? '<path d="M92 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM10 52l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#fff"/>' : ''}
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
  p.className = 'pad';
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
const field = $('field');
let FW = 100,
  LANES = [];
function layout() {
  const w = field.clientWidth,
    h = field.clientHeight,
    n = Math.max(3, Math.min(5, Math.floor(h / 112)));
  FW = Math.round(Math.max(82, Math.min(116, w / 3.5)));
  field.style.setProperty('--fw', FW + 'px');
  field.querySelectorAll('.lane').forEach(e => e.remove());
  const old = LANES;
  LANES = [];
  for (let i = 0; i < n; i++) {
    const y = (h * (i + 0.5)) / n,
      ln = document.createElement('div');
    ln.className = 'lane';
    ln.style.top = y + 'px';
    field.prepend(ln);
    // une ligne sur deux va dans l'autre sens ; chacune a sa vitesse
    LANES.push({ y, dir: i % 2 ? -1 : 1, sp: old[i]?.sp || rand(0.85, 1.15), cool: rand(0, 1) });
  }
  if (G) for (const f of G.fish) f.lane = Math.min(f.lane, LANES.length - 1);
}
addEventListener('resize', layout);

const onField = () => G.fish.filter(f => !f.flee);
// le poisson qu'il faut absolument voir passer en ce moment (sinon le joueur ne peut pas finir)
function needed() {
  if (!G.N) return null;
  const vs = onField().map(f => f.v);
  if (G.got != null) {
    const q = G.N / G.got;
    return vs.includes(q) ? null : q;
  }
  const P = pairsOf(G.N);
  return vs.filter(v => P.includes(v)).length >= 2 ? null : pickOne(P);
}
function newValue() {
  const nd = needed();
  if (nd != null) return nd;
  const N = G.N,
    want = G.got != null ? N / G.got : null,
    P = N ? pairsOf(N) : [];
  // un bon poisson de temps en temps, sinon des pièges : les voisins des bonnes réponses (6 → 5, 7)
  if (N && Math.random() < 0.3) return want ?? pickOne(P);
  const near = [];
  for (const d of want != null ? [want] : P) near.push(d - 1, d + 1);
  const c = near.filter(v => DIG.includes(v) && (want != null ? v !== want : !P.includes(v)));
  if (c.length && Math.random() < 0.35 + 0.35 * G.L) return pickOne(c);
  return pickOne(DIG);
}
let uid = 0;
function spawn(li, x, v) {
  const ln = LANES[li],
    gold = G.goldDue && G.N && (G.got != null ? v === G.N / G.got : isPair(G.N, v)),
    [c, d] = gold ? ['#FFD54A', '#E0A800'] : pickOne(FCOL),
    el = document.createElement('button');
  if (gold) G.goldDue = false;
  el.className = 'fish' + (ln.dir < 0 ? ' l' : '') + (gold ? ' gold' : '');
  el.setAttribute('aria-label', 'Poisson ' + v);
  el.innerHTML = `<div class="bd" style="--sw:${rand(0.7, 1.1).toFixed(2)}s">${fishSVG(c, d, gold)}<span class="n">${v}</span></div>`;
  const f = { id: ++uid, v, lane: li, x, el, gold, flee: false };
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    tap(f);
  });
  field.append(el);
  G.fish.push(f);
  put(f);
  return f;
}
function put(f) {
  const ln = LANES[f.lane];
  f.el.style.transform = `translate(${f.x.toFixed(1)}px,${(ln.y - FW * 0.31).toFixed(1)}px)`;
}
// au début : quelques poissons déjà dans l'eau, bien espacés
function fillLanes() {
  const w = field.clientWidth;
  LANES.forEach((ln, i) => {
    const n = w > FW * 3.4 ? 2 : 1;
    for (let k = 0; k < n; k++) spawn(i, (w / n) * (k + rand(0.1, 0.5)) - FW / 2, newValue());
  });
}
const speed = () => field.clientWidth * (0.15 + 0.13 * G.L); // de plus en plus vite au fil des prises

function moveFish(dt) {
  const w = field.clientWidth,
    base = speed() * (G.frozen > 0 ? 0.25 : 1);
  for (const f of [...G.fish]) {
    const ln = LANES[f.lane];
    // le poisson qui fuit file ; celui dont on a besoin entre vite puis nage normalement
    if (f.dash && f.x > 0 && f.x < w - FW) f.dash = false;
    f.x += ln.dir * base * ln.sp * (f.flee ? 4 : f.dash ? 3 : 1) * dt;
    if ((ln.dir > 0 && f.x > w + 10) || (ln.dir < 0 && f.x < -FW - 10)) {
      f.el.remove();
      G.fish = G.fish.filter(x => x !== f);
    } else put(f);
  }
  if (!G.N) return;
  // de nouveaux poissons entrent par le bord, s'il y a de la place sur leur ligne
  const entry = ln => (ln.dir > 0 ? -FW : w),
    room = i => {
      const e = entry(LANES[i]),
        inL = G.fish.filter(f => f.lane === i);
      return inL.length ? Math.min(...inL.map(f => Math.abs(f.x - e))) : 1e9;
    };
  // le poisson dont on a besoin n'attend pas : il entre tout de suite, sur la ligne la plus libre
  const nd = needed();
  if (nd != null) {
    const i = LANES.map((_, k) => k).sort((a, b) => room(b) - room(a))[0];
    if (room(i) >= FW * 1.1) {
      spawn(i, entry(LANES[i]), nd).dash = true;
      LANES[i].cool = rand(0.6, 1.4);
    }
    return;
  }
  LANES.forEach((ln, i) => {
    ln.cool -= dt;
    if (ln.cool > 0 || room(i) < FW * 1.45 || G.fish.length >= LANES.length * 2 + 1) return;
    spawn(i, entry(ln), newValue());
    ln.cool = rand(0.4, 1.8) * (1 - 0.4 * G.L);
  });
}

// ---------- le filet ----------
function renderNet(state) {
  const op = $('op'),
    eq = $('eq'),
    q = G.got != null ? G.N / G.got : null;
  op.textContent = G.N;
  op.classList.toggle('full', state === 'full');
  eq.innerHTML =
    state === 'full'
      ? `= <b>${G.got}</b> × <b class="got">${q}</b>`
      : G.got != null
        ? `= <b class="got">${G.got}</b> × <b class="want">?</b>`
        : `= <b class="want">?</b> × <b class="want">?</b>`;
}
function newTarget() {
  G.n++;
  let f = null;
  const mi = G.miss.findIndex(m => m.due <= G.n); // un nombre raté revient 3 filets plus tard
  if (mi >= 0) {
    f = G.miss[mi].f;
    G.miss.splice(mi, 1);
  } else {
    let c = FACTS.filter(x => !G.recent.includes(x.v));
    if (!c.length) c = FACTS;
    // on préfère un nombre dont un bon poisson nage déjà à l'écran : on cherche au lieu d'attendre
    const w = field.clientWidth,
      vis = new Set(
        onField()
          .filter(x => x.x > 0 && x.x < w - FW)
          .map(x => x.v)
      );
    f = wpick(c, x => x.w * (1 + 3 * pairsOf(x.v).filter(d => vis.has(d)).length));
  }
  G.recent.push(f.v);
  if (G.recent.length > 4) G.recent.shift();
  G.f = f;
  G.N = f.v;
  G.got = null;
  G.erred = false;
  G.t0 = performance.now();
  renderNet();
  const op = $('op');
  op.classList.remove('in');
  void op.offsetWidth;
  op.classList.add('in');
}

function setStreak() {
  const k = G.streak % 5,
    full = G.streak > 0 && k === 0;
  [...$('streak').children].forEach((d, i) => d.classList.toggle('on', full || i < k));
}
function tip(txt) {
  field.querySelector('.tip')?.remove();
  const t = document.createElement('div');
  t.className = 'tip';
  t.innerHTML = txt;
  field.append(t);
  setTimeout(() => t.remove(), 2600);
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
// le poisson attrapé saute dans le filet (en haut), avec des éclaboussures
function catchFish(f) {
  G.fish = G.fish.filter(x => x !== f);
  const el = f.el,
    ln = LANES[f.lane],
    cx = f.x + FW / 2,
    cy = ln.y;
  el.style.pointerEvents = 'none';
  if (reduce) return el.remove();
  for (let i = 0; i < 7; i++) {
    const d = document.createElement('i'),
      a = Math.PI + (i / 6) * Math.PI + rand(-0.2, 0.2),
      r = FW * rand(0.35, 0.6);
    d.className = 'drop';
    d.style.left = cx + 'px';
    d.style.top = cy + 'px';
    field.append(d);
    d.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.3)`, opacity: 0 }
      ],
      { duration: 420, easing: 'cubic-bezier(.2,.7,.4,1)' }
    ).onfinish = () => d.remove();
  }
  const fr = field.getBoundingClientRect(),
    nr = $('op').getBoundingClientRect(),
    tx = nr.left + nr.width / 2 - fr.left - FW / 2,
    ty = nr.top + nr.height / 2 - fr.top - FW * 0.31;
  el.animate(
    [
      { transform: el.style.transform, opacity: 1 },
      {
        transform: `translate(${(f.x + tx) / 2}px,${Math.min(ty, ln.y - FW * 0.31) - 60}px) scale(.8) rotate(-20deg)`,
        opacity: 1,
        offset: 0.55
      },
      { transform: `translate(${tx}px,${ty}px) scale(.25) rotate(-40deg)`, opacity: 0 }
    ],
    { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)' }
  ).onfinish = () => el.remove();
}

function tap(f) {
  if (!G || !G.playing || G.frozen > 0 || G.wait || f.flee) return;
  const N = G.N,
    v = f.v;
  if (G.got == null) {
    if (isPair(N, v)) {
      G.got = v;
      catchFish(f);
      sfx('catch', G.streak);
      buzz(12);
      if (f.gold) gold(f);
      renderNet();
    } else if (N % v === 0) {
      // c'est bien un diviseur, mais l'autre nombre n'est pas un poisson : pas une erreur, juste une explication
      sfx('soft');
      tip(
        N / v === 1
          ? `${N} ÷ ${v} = 1 : il faut deux poissons plus grands que 1 !`
          : `${N} ÷ ${v} = ${N / v} : pas de poisson ${N / v} ici. Essaie un autre !`
      );
    } else miss(f, G.f.a, G.f.b);
  } else {
    const q = N / G.got;
    if (v === q) {
      catchFish(f);
      if (f.gold) gold(f);
      full();
    } else miss(f, G.got, q);
  }
}
function gold(f) {
  G.left += GOLD;
  sfx('gold');
  floatText(f.x + FW / 2, LANES[f.lane].y, `+${GOLD} s`);
}
function full() {
  const q = G.N / G.got,
    ms = performance.now() - G.t0;
  G.score++;
  G.streak++;
  G.bestS = Math.max(G.bestS, G.streak);
  if (!G.erred) G.ok++;
  appRecord(G.got, q, true, ms * 0.6); // deux poissons à trouver : on compte un peu moins de temps par calcul
  sfx('full', G.streak);
  buzz(18);
  renderNet('full');
  $('pts').textContent = G.score;
  const sc = $('score');
  sc.classList.remove('bump');
  void sc.offsetWidth;
  sc.classList.add('bump');
  if (G.streak % 5 === 0) {
    G.left += BONUS;
    setTimeout(() => sfx('series'), 200);
    floatText(field.clientWidth / 2, 40, `+${BONUS} s`);
  }
  if (G.score % 6 === 0) G.goldDue = true; // un poisson doré de temps en temps
  G.L = Math.min(1, G.score / 20);
  setStreak();
  G.wait = true;
  setTimeout(() => {
    if (!G || !G.playing) return;
    G.wait = false;
    newTarget();
  }, 650);
}
function miss(f, a, b) {
  G.bad++;
  G.streak = 0;
  setStreak();
  if (!G.erred) {
    // une seule erreur comptée par filet, même si on se trompe plusieurs fois
    G.erred = true;
    appRecord(a, b, false, 0);
    G.missed.set(ck(a, b), { a: Math.min(a, b), b: Math.max(a, b), v: a * b });
    G.miss.push({ f: G.f, due: G.n + 3 });
  }
  sfx('bad');
  buzz([60, 40, 60]);
  f.el.classList.add('no');
  const want = G.got != null ? [G.N / G.got] : pairsOf(G.N),
    good = onField().filter(x => x !== f && want.includes(x.v));
  for (const g of good) g.el.classList.add('hint');
  field.classList.add('frz');
  G.frozen = FREEZE;
  G.after = () => {
    f.flee = true; // le mauvais poisson file
    f.el.classList.remove('no');
    field.classList.remove('frz');
    for (const g of good) g.el.classList.remove('hint');
  };
}

function loop(t) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!G) return;
  moveFish(dt);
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
function clearField() {
  field.querySelectorAll('.fish,.drop,.float,.cd,.tip').forEach(e => e.remove());
  field.classList.remove('frz');
}
function start() {
  buildFacts();
  prefs();
  clearField();
  G = {
    left: DUR,
    score: 0,
    ok: 0,
    bad: 0,
    streak: 0,
    bestS: 0,
    n: 0,
    L: 0,
    fish: [],
    miss: [],
    missed: new Map(),
    recent: [],
    N: 0,
    got: null,
    f: null,
    playing: false,
    frozen: 0,
    wait: false,
    goldDue: false,
    shown: -1
  };
  $('over').classList.remove('on');
  show('game');
  $('boat').innerHTML = boatSVG();
  $('pts').textContent = '0';
  $('secs').textContent = DUR;
  $('bar').style.transform = '';
  $('clock').classList.remove('low');
  $('op').textContent = 'Prêt ?';
  $('op').classList.remove('full');
  $('eq').innerHTML = '';
  setStreak();
  requestAnimationFrame(() => {
    layout();
    fillLanes();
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
      cd.innerHTML = "<b>À l'eau !</b>";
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
  field.classList.add('frz');
  $('op').textContent = 'Fini !';
  $('op').classList.remove('full');
  $('eq').innerHTML = '';
  const k = recKey(),
    old = ST.best[k] || 0,
    isRec = G.score > old;
  if (isRec) ST.best[k] = G.score;
  saveST();
  if (G.score) appDay();
  // pièces pour ton canard : 1 par filet juste, +3 pour un record
  const coins = window.Duck ? Duck.earn(G.ok + (isRec && G.score >= 4 ? 3 : 0)) : 0;
  sfx(isRec && old ? 'perfect' : 'win');
  setTimeout(() => {
    $('resN').textContent = G.score;
    $('resU').textContent = G.score > 1 ? 'filets' : 'filet';
    const r = $('resR');
    r.className = 'nrec' + (isRec ? ' new' : '');
    r.textContent = isRec
      ? old
        ? `Nouveau record ! L'ancien était ${old}.`
        : 'Premier record avec ces tables !'
      : `Ton record : ${old} filet${old > 1 ? 's' : ''}.`;
    $('resC').innerHTML = coins
      ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
      : '';
    $('stOk').textContent = G.ok;
    $('stBad').textContent = G.bad;
    $('stSer').textContent = G.bestS;
    const ms = [...G.missed.values()];
    $('rev').innerHTML = ms.length
      ? `<h3>À revoir</h3><p>Ces calculs reviendront dans ton entraînement.</p><div class="chips">${ms.map(f => `<span>${f.v} = ${f.a} × ${f.b}</span>`).join('')}</div>`
      : `<h3>Aucune erreur !</h3><p>Toutes tes prises étaient justes. Bravo.</p>`;
    $('over').classList.add('on');
  }, 900);
}
function toMenu() {
  G = null;
  clearField();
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
