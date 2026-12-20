// Rectangles (lot D, D3) : chaque multiplication est un rectangle. 7 × 8, ce sont 7 rangées de 8 cases.
// Trois niveaux (choisis dans le menu, gardés dans la sauvegarde du jeu) :
//  1. les tables, en cases ; trois façons de les regarder, choisies selon l'erreur que tu fais sur ce calcul :
//     - couper : 7 × 8 = 7 × 5 + 7 × 3 (pour retrouver un calcul qu'on ne sait pas encore par cœur) ;
//     - une rangée de plus : 6 × 8 = 48, plus une rangée de 8, donc 7 × 8 = 56 (pour la table voisine) ;
//     - tourner : 7 × 8, puis 8 × 7 (seulement pour le calcul miroir) ;
//     en division : 56 cases en rangées de 8, combien de rangées ? Puis on tourne : 56 ÷ 7.
//  2. 2 chiffres × 1 chiffre, en blocs : 7 × 24 = 7 × 20 + 7 × 4 ; 7 × 19 = 7 × 20 − 7 × 1 (on enlève une bande) ;
//     en division : 168 ÷ 7 = 140 ÷ 7 + 28 ÷ 7.
//  3. 2 chiffres × 2 chiffres : 13 × 17 = 10 × 17 + 3 × 17 ; 14 × 19 = 14 × 20 − 14 ;
//     en division : 432 ÷ 6 = 420 ÷ 6 + 12 ÷ 6, 156 ÷ 12 = 120 ÷ 12 + 36 ÷ 12.
// Dans ta mémoire : les calculs des tables (7 × 4 dans 7 × 24), pas les grands calculs.
// L'addition et la soustraction n'ont pas de rectangle : la partie se joue alors en multiplication, et le menu le dit (D9).
// Le programme du jour peut confier ses calculs au jeu (« ?prog », lien-app.js) : la partie se joue alors au niveau 1.

const N_RECT = 8, // au niveau 1 ; 6 aux niveaux 2 et 3 (3 étapes de calcul mental chacun)
  N_BIG = 6;
const MIS = appMission('rect');
let OPA = appOp(), // l'opération choisie dans l'app
  OPR = OPA === ':' ? ':' : 'x'; // celle de la partie

// ---------- sauvegarde du jeu : rectangles faits, parties sans erreur ----------
const SK = 'rect-v1';
let ST = { tot: 0, perf: 0, lvl: {} };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// le niveau, pour × et pour ÷ ; une mission du programme : niveau 1
const level = () => (MIS ? 1 : (ST.lvl || {})[OPR] || appLevelGuess(appLoad(), OPR));
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};

// ---------- sons ----------
// les touches sont muettes ; juste monte d'une note par étape ; le rectangle tourne dans un souffle
const SFX = {
  del: () => sErase(),
  tick: () => tone(NT.G5, 0.05, 'sine', 0.03),
  ok: k => {
    const f = [NT.C5, NT.E5, NT.G5][Math.min(k || 0, 2)];
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  turn: () => sWhoosh(0.5, 0.03, 500, 1600),
  row: () => sDrop(520, 0.07),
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

// ---------- les calculs de la partie ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
// le poids d'un calcul : ceux qui coincent (une erreur récente) et ceux près d'être oubliés sortent plus souvent
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// une clé (« 7x8 », « 56:8 ») → un calcul { op, a, b } ; null si ce n'est pas une table de × ou de ÷
function keyItem(k) {
  if (isSkill(k)) return null;
  const op = keyOp(k);
  if (op === 'x') {
    const [a, b] = k.split('x').map(Number);
    return a >= 2 && b >= 2 && a * b >= 6 && a <= 12 && b <= 12 ? { op, a, b, k } : null;
  }
  if (op === ':') {
    const [n, b] = k.split(':').map(Number),
      q = n / b;
    return Number.isInteger(q) && q >= 2 && b >= 2 && n >= 6 && q <= 12 && b <= 12
      ? { op, a: n, b, k }
      : null;
  }
  return null;
}
// les calculs à ton niveau : les tables de × vues dans le parcours, ou les divisions des étapes vues
function poolKeys(S) {
  if (OPR === ':') {
    const ks = opSeen(S, ':')
      .filter(u => u.f)
      .flatMap(u => u.f());
    return ks.length ? ks : OPU[':'].find(u => u.f).f();
  }
  const tabs = seenTabs(S).filter(t => t >= 2 && t <= 12); // les tables vues (operations.js)
  const T = tabs,
    ks = new Set();
  for (const t of T) for (let n = 2; n <= 10; n++) ks.add(ck(t, n));
  return [...ks];
}
// les 8 calculs de la partie : ceux du programme du jour s'il y en a, sinon tirés selon ta mémoire
function pickItems() {
  const S = appLoad(),
    F = S.facts || {},
    out = [];
  if (MIS) {
    const ms = MIS.keys.map(keyItem).filter(Boolean);
    for (let i = 0; ms.length && out.length < N_RECT && i < ms.length * 2; i++) out.push(ms[i % ms.length]);
    if (out.length >= N_RECT) return sansSuite(shuffle(out));
  }
  const pool = poolKeys(S)
    .map(keyItem)
    .filter(it => it && !out.some(o => o.k === it.k));
  while (out.length < N_RECT && pool.length) {
    const it = wpick(pool, x => weight(F[x.k]));
    out.push(it);
    pool.splice(pool.indexOf(it), 1);
  }
  return sansSuite(shuffle(out));
}
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- un rectangle : sa façon d'être regardé et ses étapes ----------
// Une étape : q (le calcul affiché), v (la réponse), rec (le calcul noté dans ta mémoire, ou null),
// view (le dessin : rows rangées de cols cases ; add : à partir de cette rangée, les cases ajoutées ;
// ghost : les cases ajoutées ne sont encore qu'en pointillés ; cut : à partir de cette colonne, le 2e morceau ;
// focus : le morceau regardé ; top et left : les nombres écrits au-dessus et à gauche), say (la phrase).
const MODE = { turn: 'Tourner', row: 'Une rangée de plus', cut: 'Couper', div: 'Diviser', big: 'Couper' };
function modeFor(it, i, F) {
  if (it.op === ':') return 'div';
  const f = F[it.k],
    lt = fragile(f) ? f.lt : null,
    sq = it.a === it.b;
  if (lt === 'miroir' && !sq) return 'turn';
  if (lt === 'voisine' || lt === 'paire') return 'row';
  // tourner redemande le même résultat : seulement pour le calcul miroir ; sinon couper et ajouter une rangée
  if (Math.max(it.a, it.b) < 4) return 'row'; // 3 × 3 coupé en 1 + 2 : rien à voir
  return i % 2 ? 'row' : 'cut';
}
const X = (a, b) => `${a} × ${b}`;
function makeRound(it, i, F) {
  const mode = modeFor(it, i, F),
    R = { it, mode, steps: [], err: 0 };
  if (mode === 'div') {
    const n = it.a,
      b = it.b,
      q = n / b;
    R.steps.push({
      q: `${n} ÷ ${b}`,
      v: q,
      rec: [':', n, b],
      view: { rows: q, cols: b, top: [b], left: ['?'] },
      say: `${n} cases, en rangées de ${b}. Combien de rangées ?`,
      tip: `Compte les rangées : ${q} rangées de ${b}, car ${X(q, b)} = ${n}.`
    });
    if (q !== b)
      R.steps.push({
        q: `${n} ÷ ${q}`,
        v: b,
        rec: [':', n, q],
        turn: true,
        view: { rows: b, cols: q, top: [q], left: ['?'] },
        say: `Le même rectangle, tourné : en rangées de ${q}. Combien de rangées ?`,
        tip: `Le rectangle a tourné : les ${q} rangées sont devenues ${q} colonnes. Il y a ${b} rangées.`
      });
    R.end = {
      view: q !== b ? { rows: b, cols: q, top: [q], left: [b] } : { rows: q, cols: b, top: [b], left: [q] },
      say:
        q !== b
          ? `${X(q, b)} = ${n}, donc ${n} ÷ ${b} = ${q} et ${n} ÷ ${q} = ${b}.`
          : `${X(q, q)} = ${n}, donc ${n} ÷ ${q} = ${q}.`
    };
    return R;
  }
  const p = it.a * it.b;
  if (mode === 'turn') {
    const [a, b] = Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a];
    R.steps.push(
      {
        q: X(a, b),
        v: p,
        rec: ['x', a, b],
        view: { rows: a, cols: b, top: [b], left: [a] },
        say: `${a} rangées de ${b} cases. Combien de cases en tout ?`,
        tip: `Compte de ${b} en ${b} : ${countBy(b, a)}.`
      },
      {
        q: X(b, a),
        v: p,
        rec: ['x', b, a],
        turn: true,
        view: { rows: b, cols: a, top: [a], left: [b] },
        say: `Le même rectangle, tourné : ${b} rangées de ${a}. Combien de cases ?`,
        tip: `C'est le même rectangle : il a toujours ${p} cases.`
      }
    );
    R.end = {
      view: { rows: b, cols: a, top: [a], left: [b] },
      say: `${X(a, b)} = ${X(b, a)} = ${p} : tourner le rectangle ne change pas le nombre de cases.`
    };
    return R;
  }
  if (mode === 'row') {
    // la rangée qu'on ajoute : de préférence après une table facile (2, 5, 10) ou un carré (7 × 7)
    const opts = [
        [it.a, it.b],
        [it.b, it.a]
      ].filter(([r]) => r >= 3),
      score = ([r, c]) => ([3, 6, 11].includes(r) ? 2 : 0) + (r - 1 === c ? 1 : 0) + Math.random(),
      [a, b] = opts.length ? opts.sort((x, y) => score(y) - score(x))[0] : [it.a, it.b],
      base = (a - 1) * b;
    R.steps.push(
      {
        q: X(a - 1, b),
        v: base,
        rec: a - 1 >= 2 ? ['x', a - 1, b] : null,
        view: { rows: a, cols: b, add: a - 1, ghost: true, top: [b], left: [a - 1, 1] },
        say: `${a - 1} rangées de ${b}, pour commencer.`,
        tip: `Compte de ${b} en ${b} : ${countBy(b, a - 1)}.`
      },
      {
        q: `${base} + ${b}`,
        v: p,
        rec: null,
        grow: true,
        view: { rows: a, cols: b, add: a - 1, top: [b], left: [a - 1, 1] },
        say: `On ajoute une rangée de ${b}.`,
        tip: `Une rangée de plus, c'est ${b} cases de plus : ${base} + ${b} = ${p}.`
      }
    );
    R.whole = ['x', a, b];
    R.end = {
      view: { rows: a, cols: b, add: a - 1, top: [b], left: [a - 1, 1] },
      say: `Donc ${X(a, b)} = ${p} : une rangée de plus, c'est ${b} de plus.`
    };
    return R;
  }
  // couper (audit v93, coupe au choix) : tu glisses la ligne là où tu veux couper le grand côté. Elle part d'une
  // coupe facile (5 + le reste, 10 + le reste, ou deux moitiés) ; les étapes suivent ta coupe, jusqu'à ta première
  // réponse (cutSteps)
  const [a, b] = it.a <= it.b ? [it.a, it.b] : [it.b, it.a],
    s = b > 10 ? 10 : b > 5 ? 5 : Math.max(1, Math.floor(b / 2));
  Object.assign(R, { pick: true, ca: a, cb: b });
  R.whole = ['x', a, b];
  setCut(R, s);
  return R;
}
// les étapes d'un rectangle a × b coupé après la colonne s : à gauche a × s, à droite a × (b − s), puis on rassemble
function setCut(R, s) {
  const a = R.ca,
    b = R.cb,
    r = b - s,
    p = a * b,
    V = (more = {}) => Object.assign({ rows: a, cols: b, cut: s, top: [s, r], left: [a] }, more);
  R.cut = s;
  R.steps = [
    {
      q: X(a, s),
      v: a * s,
      rec: s >= 2 ? ['x', a, s] : null,
      view: V({ focus: 1 }),
      say: `À gauche : ${a} rangées de ${s}.`,
      tip: s === 1 ? `Une colonne de ${a} cases, c'est ${a}.` : `Compte de ${s} en ${s} : ${countBy(s, a)}.`
    },
    {
      q: X(a, r),
      v: a * r,
      rec: r >= 2 ? ['x', a, r] : null,
      view: V({ focus: 2 }),
      say: `À droite : ${a} rangées de ${r}.`,
      tip: r === 1 ? `Une colonne de ${a} cases, c'est ${a}.` : `Compte de ${r} en ${r} : ${countBy(r, a)}.`
    },
    {
      q: `${a * s} + ${a * r}`,
      v: p,
      rec: null,
      view: V(),
      say: `On rassemble les deux morceaux.`,
      tip: `${a * s} + ${a * r} = ${p}.`
    }
  ];
  // une coupe facile : un morceau de 5 ou de 10, deux moitiés, ou de petits morceaux (2, 3)
  const easy = [s, r].some(x => x === 5 || x === 10) || s === r || Math.max(s, r) <= 3;
  R.end = {
    view: V(),
    say:
      `Donc ${X(a, b)} = ${X(a, s)} + ${X(a, r)} = ${p}.` +
      (easy ? '' : ` Astuce : couper à 5 ou à 10 rend souvent le calcul plus facile.`)
  };
}
// ---------- niveaux 2 et 3 : de grands rectangles, en blocs ----------
// Une vue en blocs : { blocks: true, cols: [largeurs], rows: [hauteurs], vals: { 'r,c': nombre de cases écrit
// dans le bloc }, focus: ['r,c', …] (les blocs regardés, les autres pâlissent), minus: true (le dernier bloc de
// colonnes est une bande qu'on enlève), top et left : ce qu'on écrit au-dessus et à gauche (« ? » s'il est caché) }.
const BV = (o, more) => Object.assign({ blocks: true, vals: {}, focus: null }, o, more);
// a × b, 2 chiffres × 1 chiffre (niveau 2) ou 2 chiffres × 2 chiffres (niveau 3)
function bigRound(L, i) {
  let a, b;
  if (L === 2) {
    a = ri(3, 9);
    do b = ri(12, 29);
    while (b % 10 === 0);
  } else {
    a = ri(11, 19);
    do b = ri(12, 25);
    while (b % 10 === 0 || b === a);
  }
  const p = a * b,
    R = { it: { op: 'x', a, b }, mode: 'big', steps: [], err: 0 },
    u = b % 10,
    // 7 × 19, 14 × 28 : on prend la dizaine d'au-dessus et on enlève une bande
    minus = u >= 8 || (u === 7 && i % 2);
  if (minus) {
    const B = b + (10 - u),
      d = B - b,
      A1 = a * B,
      A2 = a * d,
      V = { cols: [b, d], rows: [a], minus: true, full: B, top: [b, d], left: [a] };
    R.steps.push(
      {
        q: X(a, B),
        v: A1,
        rec: null,
        view: BV(V, { focus: ['0,0', '0,1'] }),
        say: `${b}, c’est ${B} − ${d}. D’abord le grand rectangle : ${a} rangées de ${B}.`,
        tip: `${X(a, B / 10)} = ${(a * B) / 10}, donc ${X(a, B)} = ${A1}.`
      },
      {
        q: X(a, d),
        v: A2,
        rec: a <= 12 && d >= 2 ? ['x', a, d] : null,
        view: BV(V, { vals: { all: A1 }, focus: ['0,1'] }),
        say: `On enlève une bande de ${d} : ${a} rangées de ${d}.`,
        tip: d === 1 ? `Une bande de 1, c’est ${a} cases.` : `${X(a, d)} = ${A2}.`
      },
      {
        q: `${A1} − ${A2}`,
        v: p,
        rec: null,
        view: BV(V, { vals: { all: A1, '0,1': A2 } }),
        say: `Ce qui reste, c’est ${X(a, b)}.`,
        tip: `${A1} − ${A2} = ${p}.`
      }
    );
    R.end = {
      view: BV(V, { minus: false, cols: [b], top: [b], vals: { '0,0': p } }),
      say: `Donc ${X(a, b)} = ${X(a, B)} − ${X(a, d)} = ${p}.`
    };
    return R;
  }
  // couper en dizaines et unités : les colonnes au niveau 2 (7 × 24 = 7 × 20 + 7 × 4), les rangées au niveau 3
  // (13 × 17 = 10 × 17 + 3 × 17)
  const byRow = L === 3,
    [big, small] = byRow ? [10, a - 10] : [b - u, u],
    A1 = byRow ? 10 * b : a * big,
    A2 = byRow ? small * b : a * small,
    V = byRow
      ? { cols: [b], rows: [10, small], top: [b], left: [10, small] }
      : { cols: [big, small], rows: [a], top: [big, small], left: [a] },
    k1 = byRow ? '0,0' : '0,0',
    k2 = byRow ? '1,0' : '0,1',
    q1 = byRow ? X(10, b) : X(a, big),
    q2 = byRow ? X(small, b) : X(a, small);
  R.steps.push(
    {
      q: q1,
      v: A1,
      rec: null,
      view: BV(V, { focus: [k1] }),
      say: byRow
        ? `On coupe les ${a} rangées en 10 + ${small}. D’abord 10 rangées de ${b}.`
        : `On coupe ${b} en ${big} + ${small}. D’abord ${a} rangées de ${big}.`,
      tip: byRow ? `10 rangées de ${b}, c’est ${A1}.` : `${X(a, big / 10)} = ${A1 / 10}, donc ${q1} = ${A1}.`
    },
    {
      q: q2,
      v: A2,
      rec: byRow ? (b <= 12 && small >= 2 ? ['x', small, b] : null) : small >= 2 ? ['x', a, small] : null,
      view: BV(V, { vals: { [k1]: A1 }, focus: [k2] }),
      say: byRow ? `Puis ${small} rangées de ${b}.` : `Puis ${a} rangées de ${small}.`,
      tip:
        byRow && b > 10
          ? `${X(small, b)} = ${X(small, b - (b % 10))} + ${X(small, b % 10)} = ${A2}.`
          : `${q2} = ${A2}.`
    },
    {
      q: `${A1} + ${A2}`,
      v: p,
      rec: null,
      view: BV(V, { vals: { [k1]: A1, [k2]: A2 } }),
      say: `On rassemble les deux morceaux.`,
      tip: `${A1} + ${A2} = ${p}.`
    }
  );
  R.end = { view: BV(V, { vals: { [k1]: A1, [k2]: A2 } }), say: `Donc ${X(a, b)} = ${q1} + ${q2} = ${p}.` };
  return R;
}
// n ÷ b en blocs : b rangées, n cases coupées en deux morceaux faciles (168 ÷ 7 : 140 et 28)
function bigDiv(L, i) {
  let b, q;
  if (L === 2) {
    b = ri(3, 9);
    do q = ri(12, 29);
    while (q % 10 === 0 || b * q > 300);
  } else if (i % 2) {
    b = ri(11, 15);
    q = ri(12, 19);
  } else {
    b = ri(3, 9);
    do q = ri(31, 99);
    while (q % 10 === 0 || b * q < 100);
  }
  const n = b * q,
    u = q % 10,
    t = q - u,
    A1 = b * t,
    A2 = b * u,
    V = { cols: [t, u], rows: [b], top: ['?', '?'], left: [b] },
    R = { it: { op: ':', a: n, b }, mode: 'big', steps: [], err: 0 };
  R.steps.push(
    {
      q: `${A1} ÷ ${b}`,
      v: t,
      rec: null,
      view: BV(V, { vals: { '0,0': A1, '0,1': A2 }, focus: ['0,0'] }),
      say: `${n} cases en ${b} rangées. On les coupe en ${A1} + ${A2}. D’abord ${A1} ÷ ${b}.`,
      tip: `${X(b, t)} = ${A1}, donc ${A1} ÷ ${b} = ${t}.`
    },
    {
      q: `${A2} ÷ ${b}`,
      v: u,
      rec: b <= 10 && u >= 2 ? [':', A2, b] : null,
      view: BV(V, { vals: { '0,0': A1, '0,1': A2 }, top: [t, '?'], focus: ['0,1'] }),
      say: `Puis ${A2} ÷ ${b}.`,
      tip: `${X(b, u)} = ${A2}, donc ${A2} ÷ ${b} = ${u}.`
    },
    {
      q: `${t} + ${u}`,
      v: q,
      rec: null,
      view: BV(V, { vals: { '0,0': A1, '0,1': A2 }, top: [t, u] }),
      say: `On rassemble les deux morceaux : combien de cases par rangée ?`,
      tip: `${t} + ${u} = ${q}.`
    }
  );
  R.end = {
    view: BV(V, { vals: { '0,0': A1, '0,1': A2 }, top: [t, u] }),
    say: `Donc ${n} ÷ ${b} = ${A1} ÷ ${b} + ${A2} ÷ ${b} = ${q}.`
  };
  return R;
}
// le dessin en blocs : des rectangles proportionnels (un petit morceau garde une taille lisible)
function drawBlocks(view) {
  const { cols, rows, vals, focus, minus, top, left } = view,
    half = 60,
    sum = l => l.reduce((x, y) => x + y, 0),
    span = (l, len) => {
      // les longueurs, proportionnelles, avec 22 % au moins par morceau
      const w = l.map(v => Math.max(v / sum(l), l.length > 1 ? (minus ? 0.27 : 0.22) : 1));
      return w.map(x => (x / sum(w)) * len);
    },
    W = 92,
    H = Math.max(34, Math.min(92, (W * sum(rows)) / sum(cols))),
    ws = span(cols, W),
    hs = span(rows, H),
    x0 = -W / 2 + 6,
    y0 = -H / 2 + 6,
    xs = ws.map((_, i) => x0 + sum(ws.slice(0, i)) + i * 2),
    ys = hs.map((_, i) => y0 + sum(hs.slice(0, i)) + i * 2),
    fs = 8.5,
    txt = (x, y, v, anchor = 'middle', cls = '') =>
      `<text class="lb ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}" text-anchor="${anchor}">${v}</text>`;
  let o = '';
  rows.forEach((_, r) =>
    cols.forEach((_, c) => {
      const k = `${r},${c}`,
        cut = minus && c === cols.length - 1,
        two = cols.length > 1 ? c > 0 : r > 0,
        dim = focus && !focus.includes(k),
        cls = (cut ? 'bk gh' : two ? 'bk c2' : 'bk c1') + (dim ? ' dim' : '');
      o += `<rect class="${cls}" x="${xs[c].toFixed(1)}" y="${ys[r].toFixed(1)}" width="${ws[c].toFixed(1)}" height="${hs[r].toFixed(1)}" rx="3"/>`;
      if (vals[k] != null)
        o += txt(
          xs[c] + ws[c] / 2,
          ys[r] + hs[r] / 2 + fs * 0.35,
          (cut ? '−' : '') + vals[k],
          'middle',
          dim ? 'in dm' : 'in'
        );
    })
  );
  // les côtés : au-dessus de chaque colonne, à gauche de chaque rangée
  cols.forEach((_, c) => {
    const v = top[c] ?? cols[c];
    o += txt(
      xs[c] + ws[c] / 2,
      y0 - 3,
      v,
      'middle',
      v === '?' ? 'ask' : minus && c === cols.length - 1 ? 'two' : ''
    );
  });
  // la bande qu'on enlève : sous le rectangle, sa largeur entière (et ses cases, une fois trouvées)
  if (minus) {
    const yb = y0 + H + 2 * (rows.length - 1) + 5;
    o += `<path class="cutl" d="M${x0.toFixed(1)} ${yb.toFixed(1)}H${(x0 + sum(ws) + 2 * (cols.length - 1)).toFixed(1)}"/>`;
    o += txt(
      x0 + (sum(ws) + 2) / 2,
      yb + 9,
      vals.all != null ? `${view.full} de large : ${vals.all} cases` : `${view.full} de large`,
      'middle',
      'two'
    );
  }
  rows.forEach((_, r) => (o += txt(x0 - 3, ys[r] + hs[r] / 2 + fs * 0.35, left[r] ?? rows[r], 'end')));
  const svg = $('board');
  svg.setAttribute('viewBox', `${-half} ${-half} ${2 * half} ${2 * half}`);
  svg.innerHTML = `<g id="bg">${o}</g>`;
  svg.setAttribute(
    'aria-label',
    `Un rectangle de ${sum(rows)} rangées de ${sum(cols)}, coupé en ${rows.length * cols.length} morceaux.`
  );
}

// « 8, 16, 24… 56 » : compter de n en n, k fois
function countBy(n, k) {
  const l = Array.from({ length: k }, (_, i) => n * (i + 1));
  return k <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[k - 1]}`;
}

// ---------- le dessin du rectangle ----------
const P = 10, // une case et son espace
  C = 8.4, // une case
  GAP = 5, // l'écart entre les deux morceaux coupés
  M = 13; // la place pour les nombres autour
function drawBoard(view, R, how = {}) {
  if (view.blocks) {
    BD = null;
    $('board').classList.remove('pick');
    return drawBlocks(view);
  }
  const { rows, cols, add, ghost, cut, focus, top, left } = view,
    side = Math.max(6, R.size) * P + (cut ? GAP : 0) + (how.pick ? 8 : 0),
    half = side / 2 + M,
    w = cols * P - (P - C) + (cut ? GAP : 0),
    h = rows * P - (P - C),
    x0 = -w / 2,
    y0 = -h / 2,
    fs = Math.max(6.5, side * 0.075);
  let o = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const two = (cut && c >= cut) || (add != null && r >= add),
        x = x0 + c * P + (cut && c >= cut ? GAP : 0),
        y = y0 + r * P,
        cls =
          (two ? 'c2' : 'c1') +
          (two && ghost ? ' gh' : '') +
          (focus && (focus === 1) === two ? ' dim' : '') +
          (two && how.grow ? ' pop' : '');
      o += `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${C}" height="${C}" rx="2"${how.grow && two ? ` style="animation-delay:${(c * 0.03).toFixed(2)}s"` : ''}/>`;
    }
  // les nombres : au-dessus de chaque morceau, à gauche de chaque groupe de rangées
  const txt = (x, y, v, anchor = 'middle', cls = '') =>
    `<text class="lb ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${anchor}">${v}</text>`;
  let lb = '';
  if (cut) {
    lb += txt(x0 + (cut * P - (P - C)) / 2, y0 - 3.5, top[0], 'middle', focus === 2 ? 'dim' : '');
    lb += txt(
      x0 + cut * P + GAP + ((cols - cut) * P - (P - C)) / 2,
      y0 - 3.5,
      top[1],
      'middle',
      focus === 1 ? 'dim' : ''
    );
    const xc = (x0 + cut * P + (GAP - (P - C)) / 2).toFixed(1);
    lb += `<path class="cutl" d="M${xc} ${(y0 - 2).toFixed(1)}V${(y0 + h + 2).toFixed(1)}"/>`;
    // la coupe au choix : une poignée sous la ligne, qu'on glisse d'une colonne à l'autre
    if (how.pick) {
      const yh = y0 + h + 8.5;
      lb +=
        `<path class="cutl hl" d="M${xc} ${(y0 + h + 2).toFixed(1)}V${(yh - 4.6).toFixed(1)}"/>` +
        `<g class="hdl" transform="translate(${xc} ${yh.toFixed(1)})"><circle r="5"/>` +
        `<path d="M-1.4 -2.2L-3.2 0L-1.4 2.2M1.4 -2.2L3.2 0L1.4 2.2"/></g>`;
    }
  } else lb += txt(0, y0 - 3.5, top[0]);
  if (add != null) {
    lb += txt(x0 - 3.5, y0 + (add * P - (P - C)) / 2 + fs * 0.35, left[0], 'end');
    lb += txt(x0 - 3.5, y0 + add * P + C / 2 + fs * 0.35, ghost ? '+1' : '+' + left[1], 'end', 'two');
  } else lb += txt(x0 - 3.5, fs * 0.35, left[0], 'end', left[0] === '?' ? 'ask' : '');
  const svg = $('board');
  svg.setAttribute('viewBox', `${-half} ${-half} ${2 * half} ${2 * half}`);
  svg.innerHTML = `<g id="bg">${o}${lb}</g>`;
  svg.setAttribute('aria-label', boardLabel(view));
  svg.classList.toggle('pick', !!how.pick);
  BD = { x0, cols, pick: !!how.pick };
}
let BD = null; // le dernier rectangle dessiné : où commencent ses colonnes (pour la poignée de la coupe)
function boardLabel({ rows, cols, add, ghost, cut }) {
  if (cut)
    return `Un rectangle de ${rows} rangées de ${cols} cases, coupé en ${rows} rangées de ${cut} et ${rows} rangées de ${cols - cut}.`;
  if (add != null)
    return ghost
      ? `${add} rangées de ${cols} cases, et une rangée de plus en pointillés.`
      : `${add} rangées de ${cols} cases, plus une rangée de ${cols}.`;
  return `Un rectangle de ${rows} rangées de ${cols} cases.`;
}
// le rectangle tourne d'un quart de tour, puis il est redessiné dans son nouveau sens
function turnBoard(next, R, done) {
  sfx('turn');
  const g = document.getElementById('bg');
  if (reduce || !g) {
    drawBoard(next, R);
    return done();
  }
  $('board').classList.add('turning');
  g.classList.add('turn');
  setTimeout(() => {
    $('board').classList.remove('turning');
    drawBoard(next, R);
    done();
  }, 650);
}

// ---------- menu ----------
const HOW = {
  x: [
    '7&nbsp;×&nbsp;8, ce sont 7 rangées de 8 cases',
    'Glisse la ligne pour le couper en morceaux faciles, puis additionne'
  ],
  ':': [
    '56&nbsp;÷&nbsp;8 : 56 cases rangées par 8. Combien de rangées ?',
    'Les grands : on coupe les cases en deux morceaux faciles à partager'
  ]
};
// les trois niveaux, pour × et pour ÷
const LVL = {
  x: [
    { n: 'Les tables', d: '7 × 8 en cases : tu choisis où le couper, on lui ajoute une rangée.' },
    { n: '2 chiffres × 1', d: '7 × 24 = 7 × 20 + 7 × 4 ; 7 × 19 = 7 × 20 − 7.' },
    { n: '2 chiffres × 2', d: '13 × 17 = 10 × 17 + 3 × 17 ; 14 × 19 = 14 × 20 − 14.' }
  ],
  ':': [
    { n: 'Les tables', d: '56 ÷ 8 : 56 cases en rangées de 8. Combien de rangées ?' },
    { n: 'Jusqu’à 300', d: '168 ÷ 7 = 140 ÷ 7 + 28 ÷ 7.' },
    { n: 'Plus grand', d: '432 ÷ 6 = 420 ÷ 6 + 12 ÷ 6 ; 156 ÷ 12.' }
  ]
};
function renderLevels() {
  // une partie du programme du jour se joue au niveau 1 : pas de choix
  $('lvl').hidden = $('lvlTxt').hidden = $('lvl').previousElementSibling.hidden = !!MIS;
  appLevelUI($('lvl'), $('lvlTxt'), LVL[OPR], level(), l => {
    ST.lvl = Object.assign({}, ST.lvl, { [OPR]: l });
    saveST();
    renderLevels();
  });
}
// la bannière : 3 rangées de 7 coupées en 5 + 2, et le même rectangle tourné (le dessin de la tuile dans l'app)
function drawArt() {
  const cells = (x0, y0, rows, cols, cut) => {
      let o = '';
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < cols; k++)
          o += `<rect class="${cut && k >= cut ? 'a2' : 'a1'}" x="${x0 + k * 15 + (cut && k >= cut ? 7 : 0)}" y="${y0 + r * 15}" width="12.5" height="12.5" rx="3"/>`;
      return o;
    },
    t = (x, y, v) => `<text x="${x}" y="${y}">${v}</text>`;
  $('art').innerHTML =
    cells(120, 52, 3, 7, 5) +
    t(156, 44, 5) +
    t(215.8, 44, 2) +
    t(108, 78, 3) +
    `<path class="cutl" d="M197.3 40v62"/><path class="arr" d="M238 88q24-30 50-6M285.3 73.4L288 82 279.2 80"/>` +
    cells(300, 16, 7, 3);
}
function renderMenu() {
  prefs();
  OPA = appOp();
  OPR = OPA === ':' ? ':' : 'x';
  document.documentElement.dataset.op = OPR; // le menu prend la couleur de l'opération
  // D9 : l'addition et la soustraction n'ont pas de rectangle, on le dit
  $('opNote').hidden = OPA === OPR;
  $('opNote').textContent =
    `Les rectangles servent à la multiplication et à la division : cette partie sera en multiplication.`;
  $('sub').textContent =
    OPR === ':'
      ? 'Division : des cases rangées en rectangle. Combien de rangées ?'
      : 'Chaque calcul est un rectangle de cases : tourne-le, coupe-le, comprends-le.';
  $('how1').innerHTML = HOW[OPR][0];
  $('how2').innerHTML = HOW[OPR][1];
  renderLevels();
  drawArt();
  const S = appLoad(),
    W = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = W.rect || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'rectangles faits' : 'rectangle fait';
  $('stPerf').textContent = ST.perf;
  $('stPerfT').textContent = ST.perf > 1 ? 'parties sans erreur' : 'partie sans erreur';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
// le son : le même réglage que dans l'app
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
// la barre du navigateur : blanche (ou noire) sur le menu, couleur du papier pendant la partie
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#10151f'
      : '#eef3fa';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  const F = appLoad().facts || {},
    lv = level(),
    rounds =
      lv === 1
        ? pickItems().map((it, i) => makeRound(it, i, F))
        : Array.from({ length: N_BIG }, (_, i) => (OPR === ':' ? bigDiv(lv, i) : bigRound(lv, i)));
  G = {
    lv,
    rounds,
    n: 0,
    si: 0,
    inp: '',
    ok: 0,
    err: 0,
    lock: false,
    missed: new Map()
  };
  for (const R of G.rounds)
    R.size = Math.max(...R.steps.map(s => Math.max(s.view.rows || 0, s.view.cols || 0)));
  $('over').classList.remove('on');
  show('game');
  nextRound();
}
const cur = () => G.rounds[G.n];
function nextRound() {
  const R = cur();
  G.si = 0;
  G.inp = '';
  G.lock = false;
  R.t0 = performance.now();
  $('mode').textContent = MODE[R.mode];
  $('cnt').textContent = `${G.n + 1} sur ${G.rounds.length}`;
  dots();
  goal(R);
  G.pick = !!R.pick; // la coupe au choix : la ligne se glisse jusqu'à la première réponse
  drawBoard(R.steps[0].view, R, { pick: G.pick });
  stepIn();
}
// le calcul visé, au-dessus du rectangle (audit v93) : « 7 × 8 = ? », puis « 7 × 8 = 56 » à la fin
function goal(R, done) {
  const { op, a, b } = R.it,
    [x, y] = R.whole ? [R.whole[1], R.whole[2]] : [a, b],
    q = R.mode === 'turn' ? `${X(a, b)} et ${X(b, a)}` : `${x} ${OPSYM[op]} ${y}`;
  $('goal').innerHTML = `${q} = <b>${done ? opCalc(op, x, y) : '?'}</b>`;
  $('goal').classList.toggle('done', !!done);
}
// la phrase de la coupe au choix : où est la ligne, ce que ça donne
const pickSay = R =>
  `Glisse la ligne : où veux-tu couper ? <b>Ta coupe : ${X(R.ca, R.cut)} et ${X(R.ca, R.cb - R.cut)}.</b>`;
function stepIn() {
  const R = cur(),
    s = R.steps[G.si];
  s.t0 = performance.now();
  if (G.pick) $('say').innerHTML = pickSay(R);
  else $('say').textContent = s.say;
  renderSteps();
}
// déplacer la coupe (doigt, souris ou flèches) : les étapes et le dessin suivent
function moveCut(s) {
  const R = G && cur();
  if (!R || !G.pick || G.lock) return;
  s = Math.max(1, Math.min(R.cb - 1, s));
  if (s === R.cut) return;
  setCut(R, s);
  sfx('tick');
  vibrate(6, PREF.noVibe);
  drawBoard(R.steps[0].view, R, { pick: true });
  stepIn();
}
// la première réponse fixe la coupe : la poignée disparaît
function pickDone() {
  if (!G.pick) return;
  G.pick = false;
  const R = cur();
  drawBoard(R.steps[G.si].view, R);
  $('say').textContent = R.steps[G.si].say;
}
function cutAt(e) {
  const svg = $('board'),
    m = svg.getScreenCTM();
  if (!BD || !m) return;
  const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
  moveCut(Math.round((x - BD.x0) / P));
}
$('board').addEventListener('pointerdown', e => {
  if (!G || !G.pick || G.lock) return;
  e.preventDefault();
  audioOn();
  $('board').setPointerCapture?.(e.pointerId);
  cutAt(e);
});
$('board').addEventListener('pointermove', e => {
  if (G && G.pick && e.buttons) cutAt(e);
});
function renderSteps() {
  const R = cur();
  $('steps').innerHTML = R.steps
    .map((s, i) => {
      const st = i < G.si ? (s.bad ? 'done bad' : 'done') : i === G.si ? 'cur' : 'wait',
        v = i < G.si ? (s.bad ? fixV(s) : s.v) : i === G.si ? G.inp : '';
      return `<li class="${st}"><span class="t">${i > G.si ? '…' : s.q}</span><span class="eq">=</span><span class="v">${v}</span></li>`;
    })
    .join('');
}
function key(k) {
  if (!G || G.lock || G.n >= G.rounds.length) return;
  const s = cur().steps[G.si],
    len = String(s.v).length;
  if (k === 'del') {
    if (G.inp) sfx('del');
    G.inp = G.inp.slice(0, -1);
  } else if (k === 'ok') {
    if (G.inp) check();
    return;
  } else if (G.inp.length < len) {
    pickDone(); // une réponse commence : la coupe est choisie
    G.inp += k;
  }
  renderSteps();
  // la réponse a le nombre de chiffres attendu : on valide, juste ou faux (audit v93 : on pouvait essayer des réponses
  // jusqu'à tomber sur la bonne, et l'app croyait que tu savais)
  if (G.inp.length >= len) check();
}
// après une erreur : ta réponse barrée, la bonne à côté, en vert (audit v93)
const fixV = s => `<s>${s.mine || '?'}</s> <b>${s.v}</b>`;
function check() {
  const R = cur(),
    s = R.steps[G.si],
    ok = +G.inp === s.v,
    ms = performance.now() - s.t0;
  G.lock = true;
  if (s.rec) appRec(s.rec[0], s.rec[1], s.rec[2], ok, ms, 'Rectangles', ok ? null : +G.inp);
  if (ok) {
    G.ok++;
    sfx('ok', G.si);
    vibrate(12, PREF.noVibe);
    return gLater(stepOn, 350);
  }
  // une erreur : la bonne réponse s'affiche avec l'explication, et on continue
  s.bad = true;
  s.mine = G.inp;
  R.err++;
  G.err++;
  G.missed.set(s.q, `${s.q} = ${s.v}`);
  sfx('bad');
  vibrate([60, 40, 60], PREF.noVibe);
  $('say').textContent = s.tip;
  const li = $('steps').children[G.si];
  li.classList.add('shake');
  li.querySelector('.v').innerHTML = fixV(s);
  gLater(stepOn, 2200);
}
function stepOn() {
  const R = cur();
  G.si++;
  G.inp = '';
  if (G.si >= R.steps.length) return roundDone();
  const s = R.steps[G.si];
  renderSteps();
  const go = () => {
    G.lock = false;
    stepIn();
  };
  if (s.turn) turnBoard(s.view, R, go);
  else {
    if (s.grow) sfx('row');
    drawBoard(s.view, R, { grow: s.grow && !reduce });
    go();
  }
}
function roundDone() {
  const R = cur();
  G.lock = true;
  // le calcul entier (7 × 8), trouvé en passant par les morceaux : noté juste s'il n'y a eu aucune erreur
  // (souvent « lent » : on l'a construit, pas encore retrouvé de tête ; il reviendra dans les révisions)
  if (R.whole && !R.err)
    appRec(R.whole[0], R.whole[1], R.whole[2], true, performance.now() - R.t0, 'Rectangles');
  drawBoard(R.end.view, R);
  renderSteps();
  goal(R, true);
  $('say').innerHTML = `<b>${R.end.say}</b>`;
  sfx('done');
  G.n++;
  dots();
  gLater(() => (G.n >= G.rounds.length ? finish() : nextRound()), 2300);
}
function dots() {
  $('dots').innerHTML = G.rounds
    .map((R, i) => `<i class="${i < G.n ? (R.err ? 'ok bad' : 'ok') : i === G.n ? 'cur' : ''}"></i>`)
    .join('');
}
function finish() {
  const stars = G.err === 0 ? 3 : G.err <= 2 ? 2 : 1,
    clean = G.rounds.filter(R => !R.err).length;
  ST.tot += G.rounds.length;
  if (!G.err) ST.perf++;
  saveST();
  appDay('rect');
  if (MIS) appMissionDone(MIS);
  // pièces pour ton canard : 2, +1 pour 2 étapes justes, +2 par niveau au-dessus du 1er, +3 sans erreur
  const coins = appCoins('rect'), // pièces : ses calculs, et 2 pour un jeu différent du jour
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.err ? 'Bien construit !' : 'Sans une erreur !';
  $('resR').textContent = `${clean} rectangle${clean > 1 ? 's' : ''} sur ${G.rounds.length} sans erreur.`;
  $('stCalc').textContent = G.rounds.length;
  $('stOk').textContent = G.ok;
  $('stOkT').textContent = G.ok > 1 ? 'étapes justes' : 'étape juste';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Toutes tes étapes étaient justes. Bravo.</p>`;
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

// ---------- pavé ----------
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  audioOn();
  key(b.dataset.k);
});
addEventListener('keydown', e => {
  if (!G || !$('game').classList.contains('on')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (G.pick) moveCut(cur().cut + (e.key === 'ArrowLeft' ? -1 : 1));
  } else if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter') key('ok');
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu(); // retour depuis l'app : son, opération, parties
});
renderMenu();
themeBar();
appMissionUI(MIS, { after: document.querySelector('#menu .ac-ban'), back: $('toMenu') });
