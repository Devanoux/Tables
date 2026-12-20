// Le nombre caché (lot D, D4) : un calcul dont un nombre est caché, à retrouver en regardant ton canard sauter.
// Une seule question par manche ; la fin de la manche dit le lien avec l'opération inverse (« donc 56 ÷ 7 = 8 »).
// Trois niveaux (choisis dans le menu, gardés dans la sauvegarde du jeu) :
//  × et ÷ :
//   1. les tables : 7 × ? = 56, ton canard saute de 7 en 7 de 0 jusqu'à 56, combien de bonds ?
//   2. les grands bonds : 15 × ? = 135 ; ou le bond caché : 8 bonds égaux de 0 à 96, 8 × ? = 96 ;
//   3. le départ décalé : de 13, bonds de 7 jusqu'à 62 (13 + 7 × ? = 62) ; à reculons, de 100 à 36 par bonds de 8
//      (100 − 8 × ? = 36) ; ou le départ caché : ? + 6 × 9 = 70.
//  + et − : le bond entre deux nombres (8 + ? = 15, 15 − ? = 8), jusqu'à 20, puis à 2 chiffres (38 + ? = 75), puis à
//  3 chiffres (268 + ? = 500, 1000 − ? = 365). Une fois trouvé, le canard passe par les dizaines et les centaines.
// On répond de tête ; le dessin montre ensuite les bonds, un par un.
// Le programme du jour peut confier ses calculs au jeu (« ?prog », lien-app.js) : la partie se joue alors au niveau 1.

const MIS = appMission('cache');
let OPR = appOp(); // l'opération de la partie : celle choisie dans l'app (les quatre marchent)

// ---------- sauvegarde du jeu : nombres trouvés, parties sans erreur, niveau choisi ----------
const SK = 'cache-v1';
let ST = { tot: 0, perf: 0, lvl: {} };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// le niveau de l'opération (× et ÷ ensemble, + et − ensemble) ; une mission du programme : niveau 1
const lvKey = () => (OPR === 'x' || OPR === ':' ? 'x' : '+');
const level = () => (MIS ? 1 : (ST.lvl || {})[lvKey()] || appLevelGuess(appLoad(), OPR));
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};
// ---------- sons ----------
// les touches sont muettes ; chaque bond fait une goutte qui monte dans la gamme ; juste et faux comme ailleurs
const HOPS = [NT.C5, NT.D5, NT.E5, NT.G5, NT.A5, NT.C6, NT.D6, NT.E6, NT.G6, NT.A6, NT.C7];
const SFX = {
  del: () => sErase(),
  ok: k => {
    const f = [NT.C5, NT.E5][Math.min(k || 0, 1)];
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  hop: i => sDrop(HOPS[Math.min(i, HOPS.length - 1)] * 0.6, 0.06),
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
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// une clé → un calcul { op, a, b, k } dans le sens de la clé ; null si le jeu ne sait pas le montrer
// (× : 7x8 ; ÷ : 56:8, ou le nombre caché « :@mf » ; + et − : les calculs jusqu'à 20, pas les compétences)
function keyItem(k) {
  const op = keyOp(k);
  if (k === ':@mf') {
    const it = opGen(':', 'mf');
    return { op, a: it.a, b: it.b, k };
  }
  if (isSkill(k)) return null;
  const [a, b] = opSplit(k);
  if (op === 'x') return a >= 2 && b >= 2 && a * b >= 6 && a <= 12 && b <= 12 ? { op, a, b, k } : null;
  if (op === ':')
    return b >= 2 && a % b === 0 && a / b >= 2 && a / b <= 12 && b <= 12 ? { op, a, b, k } : null;
  if (op === '+') return a >= 1 && b >= 1 && a + b >= 4 && a + b <= 20 ? { op, a, b, k } : null;
  return b >= 1 && a - b >= 1 && a >= 4 && a <= 20 ? { op, a, b, k } : null;
}
// les tables de × à ton niveau (celles vues dans le parcours, ou de 2 à 5 au début)
function tableKeys(S) {
  const tabs = seenTabs(S).filter(t => t >= 2 && t <= 12); // les tables vues (operations.js)
  const ks = new Set();
  for (const t of tabs) for (let n = 2; n <= 10; n++) ks.add(ck(t, n));
  return [...ks];
}
// les calculs à ton niveau, dans l'opération de la partie (niveau 1)
function poolKeys(S) {
  if (OPR === 'x') return tableKeys(S);
  const ks = opSeen(S, OPR)
    .filter(u => u.f)
    .flatMap(u => u.f());
  return ks.length ? ks : OPU[OPR].find(u => u.f).f();
}
// n calculs tirés selon ta mémoire (les fragiles d'abord), sans doublon
function drawFacts(keys, n, F) {
  const pool = keys.map(keyItem).filter(Boolean),
    out = [];
  while (out.length < n && pool.length) {
    const it = wpick(pool, x => weight(F[x.k]));
    out.push(it);
    pool.splice(pool.indexOf(it), 1);
  }
  return out;
}
// les manches de la partie, selon le niveau
function makeRounds(L) {
  const S = appLoad(),
    F = S.facts || {};
  if (L === 1) {
    const out = [];
    if (MIS) {
      const ms = MIS.keys.map(keyItem).filter(Boolean);
      for (let i = 0; ms.length && out.length < 10 && i < ms.length * 2; i++)
        out.push(ms[i % ms.length].k === ':@mf' ? keyItem(':@mf') : ms[i % ms.length]);
    }
    if (out.length < 10) out.push(...drawFacts(poolKeys(S), 10 - out.length, F));
    return sansSuite(shuffle(out)).map(round1);
  }
  if (OPR === '+' || OPR === '-') return shuffle(Array.from({ length: 8 }, (_, i) => roundBig(L, i)));
  // × et ÷ : les tables à ton niveau (les fragiles d'abord) servent de cœur aux grands calculs
  // (de 3 à 12, sans 10 : × 2 et × 10 ne corsent rien)
  const hard = tableKeys(S).filter(k => opSplit(k).every(x => x >= 3 && x !== 10)),
    core = drawFacts(hard.length >= 8 ? hard : tableKeys(S), 8, F).map(it =>
      Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a]
    );
  return shuffle(core.map(([b, h], i) => (L === 2 ? roundL2(b, h, i) : roundL3(b, h, i))));
}
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// « 7, 14, 21… 56 » : compter de n en n, k fois, à partir de s
function countBy(n, k, s = 0, d = 1) {
  const l = Array.from({ length: k }, (_, i) => s + d * n * (i + 1));
  return k <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[k - 1]}`;
}

// ---------- une manche : une question ----------
// R.step : q (le calcul, « ? » à la place du nombre caché), v (la réponse), rec (le calcul noté dans ta mémoire :
// [op, a, b, gap], ou null pour un grand calcul), g (la réponse donnée, traduite en résultat du calcul noté :
// 9 dans 7 × ? = 56, c'est 7 × 9 = 63, pour que memoire.js reconnaisse la table voisine), say (la phrase),
// tip (l'explication après une erreur), good (après une bonne réponse). R.end : le lien avec l'opération inverse.
// La mare : R.jump = { kind: 'x' (des bonds égaux) | '+' | '-', from, to, size, n, dir (1 ou −1),
// hide ('n' : le nombre de bonds, 'size' : la taille du bond, 'from' : le départ), pts (+ et − : les étapes) }.
const mk = (jump, step, end) => ({ jump, steps: [step], end, err: 0 });
// niveau 1 : × et ÷, 7 × ? = 56 (en division : 56 ÷ 7, la même question) ; + et −, le bond jusqu'à 20
function round1(it) {
  if (it.op === 'x' || it.op === ':') {
    let b, h;
    if (it.op === 'x') [b, h] = Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a];
    else [b, h] = [it.b, it.a / it.b];
    const p = b * h,
      gap = it.k === ':@mf', // le programme demande « le nombre caché » de la division : 8 × ? = 56
      left = Math.random() < 0.4; // « ? × 7 = 56 » de temps en temps
    return mk(
      { kind: 'x', from: 0, to: p, size: b, n: h, dir: 1, hide: 'n' },
      {
        q: it.op === ':' && !gap ? `${p} ÷ ${b} = ?` : left ? `? × ${b} = ${p}` : `${b} × ? = ${p}`,
        v: h,
        rec: it.op === 'x' ? ['x', b, h] : gap ? [':', p, b, true] : [':', p, b],
        g: it.op === 'x' ? x => b * x : null,
        say: `Ton canard saute de ${b} en ${b}, de 0 jusqu'à ${p}. Combien de bonds ?`,
        tip: `Compte les bonds : ${countBy(b, h)}. Ça fait ${h} bonds.`,
        good: `${h} bonds de ${b} : ${b} × ${h} = ${p}.`
      },
      `${b} × ${h} = ${p}, donc ${p} ÷ ${b} = ${h}.`
    );
  }
  return roundGap(it.a, it.op === '+' ? it.a + it.b : it.a - it.b, it.op);
}
// + et − : de a jusqu'à s ; en + : a + ? = s ; en − (s < a) : a − ? = s
function roundGap(a, s, op) {
  const h = Math.abs(s - a),
    pts = route(a, s),
    hops = pts.slice(1).map((v, i) => Math.abs(v - pts[i])),
    path = pts.length > 2 ? ` ${hops.join(' + ')} = ${h}.` : '';
  if (op === '+')
    return mk(
      { kind: '+', from: a, to: s, size: h, pts },
      {
        q: `${a} + ? = ${s}`,
        v: h,
        rec: ['+', a, h],
        g: x => a + x,
        say: `Ton canard part de ${a} et arrive à ${s}. De combien est le bond ?`,
        tip: `De ${a} à ${s}, en passant par ${pts.slice(1, -1).join(', ') || s} :${path || ` ${h}.`}`,
        good: `De ${a} à ${s}, le bond fait ${h}.`
      },
      `${a} + ${h} = ${s}, donc ${s} − ${a} = ${h}.`
    );
  return mk(
    { kind: '-', from: a, to: s, size: h, pts },
    {
      q: `${a} − ? = ${s}`,
      v: h,
      rec: ['-', a, h],
      g: x => a - x,
      say: `Ton canard part de ${a} et recule jusqu'à ${s}. De combien est le bond ?`,
      tip: `De ${a} à ${s}, en passant par ${pts.slice(1, -1).join(', ') || s} :${path || ` ${h}.`}`,
      good: `De ${a} à ${s}, il recule de ${h}.`
    },
    `${a} − ${h} = ${s}, donc ${s} + ${h} = ${a}.`
  );
}
// le chemin du canard de a à s : jusqu'à la dizaine, la centaine, puis la centaine et la dizaine de l'arrivée
// (38 → 40 → 70 → 75 ; 268 → 270 → 300 → 500 ; 1000 → 400 → 370 → 365)
function route(a, s) {
  const up = s > a,
    P = [a],
    last = () => P[P.length - 1],
    add = y => (up ? y > last() && y < s : y < last() && y > s) && P.push(y),
    ahead = (v, m) => (up ? Math.ceil(v / m) * m : Math.floor(v / m) * m), // la prochaine dizaine (centaine)
    behind = (v, m) => (up ? Math.floor(v / m) * m : Math.ceil(v / m) * m); // celle juste avant l'arrivée
  add(ahead(a, 10));
  add(ahead(last(), 100));
  add(behind(s, 100));
  add(behind(s, 10));
  P.push(s);
  return P;
}
// niveaux 2 et 3, + et − : des nombres à 2 chiffres, puis à 3 chiffres (souvent jusqu'à une centaine ronde)
function roundBig(L, i) {
  const up = OPR === '+';
  let a, s;
  if (L === 2) {
    do {
      a = ri(11, 69);
      s = ri(a + 12, Math.min(99, a + 75));
    } while (a % 10 === 0 || s % 10 === 0 || (s - a) % 10 === 0);
  } else if (i % 2) {
    // jusqu'à une centaine ronde, ou jusqu'à 1000
    do {
      a = ri(105, 880);
      s = Math.min(1000, Math.ceil(a / 100) * 100 + 100 * ri(0, 3));
    } while (a % 10 === 0 || s - a < 20);
  } else
    do {
      a = ri(105, 640);
      s = a + ri(106, 360);
    } while (a % 10 === 0 || s % 10 === 0 || (s - a) % 10 === 0 || s > 999);
  return up ? roundGap(a, s, '+') : roundGap(s, a, '-');
}
// niveau 2, × et ÷ : de grands bonds (11 à 25) ; combien de bonds, ou combien fait chaque bond (6 × ? = 84)
function roundL2(b, h, i) {
  if (i % 2) {
    const size = pickOne([11, 12, 13, 14, 15, 16, 17, 18, 19, 25]),
      n = ri(3, size === 25 ? 8 : Math.min(9, Math.floor(200 / size))),
      p = n * size;
    return mk(
      { kind: 'x', from: 0, to: p, size, n, dir: 1, hide: 'size' },
      {
        q: `${n} × ? = ${p}`,
        v: size,
        rec: null,
        say: `${n} bonds égaux, de 0 jusqu'à ${p}. Combien fait chaque bond ?`,
        tip: `${p} ÷ ${n} : ${n} × ${size} = ${p}. Chaque bond fait ${size}.`,
        good: `${n} bonds de ${size} : ${n} × ${size} = ${p}.`
      },
      `${n} × ${size} = ${p}, donc ${p} ÷ ${n} = ${size}.`
    );
  }
  const big = pickOne([11, 12, 13, 14, 15, 16, 18, 20, 25]),
    n = Math.min(h, Math.floor(300 / big)),
    p = big * n;
  return mk(
    { kind: 'x', from: 0, to: p, size: big, n, dir: 1, hide: 'n' },
    {
      q: `${big} × ? = ${p}`,
      v: n,
      rec: null,
      say: `Ton canard fait de grands bonds de ${big}, de 0 jusqu'à ${p}. Combien de bonds ?`,
      tip: `Compte de ${big} en ${big} : ${countBy(big, n)}. Ça fait ${n} bonds.`,
      good: `${n} bonds de ${big} : ${big} × ${n} = ${p}.`
    },
    `${big} × ${n} = ${p}, donc ${p} ÷ ${big} = ${n}.`
  );
}
// niveau 3, × et ÷ : le départ n'est plus 0 (en avant, à reculons), ou c'est lui qui est caché
function roundL3(b, h, i) {
  const size = b,
    n = h,
    d = size * n,
    rec = OPR === 'x' ? ['x', size, n] : [':', d, size],
    g = OPR === 'x' ? x => size * x : null;
  if (i % 3 === 0) {
    const from = ri(3, 40),
      to = from + d;
    return mk(
      { kind: 'x', from, to, size, n, dir: 1, hide: 'n' },
      {
        q: `${from} + ${size} × ? = ${to}`,
        v: n,
        rec,
        g,
        say: `Ton canard part de ${from} et saute de ${size} en ${size} jusqu'à ${to}. Combien de bonds ?`,
        tip: `De ${from} à ${to}, il y a ${d}. ${d} ÷ ${size} = ${n} : ${n} bonds.`,
        good: `${n} bonds de ${size} : ${size} × ${n} = ${d}, et ${from} + ${d} = ${to}.`
      },
      `${to} − ${from} = ${d}, et ${d} ÷ ${size} = ${n}.`
    );
  }
  if (i % 3 === 1) {
    const from = Math.ceil((d + ri(1, 40)) / 10) * 10,
      to = from - d;
    return mk(
      { kind: 'x', from, to, size, n, dir: -1, hide: 'n' },
      {
        q: `${from} − ${size} × ? = ${to}`,
        v: n,
        rec,
        g,
        say: `Ton canard part de ${from} et recule de ${size} en ${size} jusqu'à ${to}. Combien de bonds ?`,
        tip: `De ${from} à ${to}, il recule de ${d}. ${d} ÷ ${size} = ${n} : ${n} bonds.`,
        good: `${n} bonds de ${size} en arrière : ${from} − ${d} = ${to}.`
      },
      `${from} − ${to} = ${d}, et ${d} ÷ ${size} = ${n}.`
    );
  }
  const from = ri(5, 35),
    to = from + d;
  return mk(
    { kind: 'x', from, to, size, n, dir: 1, hide: 'from' },
    {
      q: `? + ${n} × ${size} = ${to}`,
      v: from,
      rec: null,
      say: `Ton canard fait ${n} bonds de ${size} et arrive à ${to}. D'où est-il parti ?`,
      tip: `${n} bonds de ${size}, ça fait ${d}. ${to} − ${d} = ${from}.`,
      good: `Parti de ${from} : ${from} + ${d} = ${to}.`
    },
    `${n} × ${size} = ${d}, et ${to} − ${d} = ${from}.`
  );
}

// ---------- la mare : les nénuphars et les bonds ----------
const Y = 120, // la ligne des nénuphars
  X0 = 28,
  X1 = 332;
// les nénuphars, dans l'ordre des bonds : [{ x, v (le nombre écrit dessous), k (numéro du bond) }]
function pads(J) {
  if (J.kind === 'x') {
    const vs = Array.from({ length: J.n + 1 }, (_, i) => J.from + J.dir * J.size * i),
      lo = Math.min(...vs),
      hi = Math.max(...vs);
    return vs.map((v, k) => ({ x: X0 + ((X1 - X0) * (v - lo)) / (hi - lo), v, k }));
  }
  // + et − : les étapes du chemin (dizaine, centaine…), régulièrement espacées
  const m = J.pts.length - 1,
    up = J.kind === '+';
  return J.pts.map((v, k) => ({ x: up ? 46 + ((314 - 46) * k) / m : 314 - ((314 - 46) * k) / m, v, k }));
}
const arc = (x1, x2, h, cls = '') =>
  `<path class="hop ${cls}" d="M${x1.toFixed(1)} ${Y - 6}Q${((x1 + x2) / 2).toFixed(1)} ${(Y - 6 - h).toFixed(1)} ${x2.toFixed(1)} ${Y - 6}"/>`;
const label = (x, y, t, cls = '', fs = 16) =>
  `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}">${t}</text>`;
const pad = (p, sz, fs, t = p.v) =>
  `<ellipse class="pad" cx="${p.x.toFixed(1)}" cy="${Y}" rx="${sz[0]}" ry="${sz[1]}"/>${t === '' ? '' : label(p.x, Y + 24, t, t === '?' ? 'q' : 'v', t === '?' ? 22 : fs)}`;
function drawPond(R, open) {
  const J = R.jump,
    P = pads(J),
    many = P.length > 9,
    wide = Math.max(...P.map(p => String(p.v).length)) >= 3,
    fs = many ? (wide ? 9.5 : 11) : 16,
    sz = many ? [11, 4.8] : [16, 6.5];
  let o = '',
    duckAt = P[0];
  const sg = J.dir < 0 || J.kind === '-' ? '−' : '+';
  if (J.kind === 'x' && !open && J.hide === 'n') {
    // le départ, le premier bond, l'arrivée ; le reste est caché
    const A = P[0],
      B = P[1],
      E = P[P.length - 1],
      dx = Math.abs(B.x - A.x) < 40 ? Math.sign(B.x - A.x) * 44 : B.x - A.x,
      B2 = { x: A.x + dx, v: B.v };
    o += arc(A.x, B2.x, 34) + label((A.x + B2.x) / 2, Y - 46, sg + J.size, 'sz', 15);
    o += `<path class="fog" d="M${Math.min(B2.x, E.x) + 14} ${Y}H${Math.max(B2.x, E.x) - 14}"/>`;
    o += arc(B2.x, E.x, 62, 'ask') + label((B2.x + E.x) / 2, Y - 60, '?', 'q', 28);
    o += pad(A, [16, 6.5], 16) + pad(B2, [16, 6.5], 16) + pad(E, [16, 6.5], 16);
  } else if (J.kind === 'x' && !open) {
    // le bond caché (toutes les étapes en place, sans leur nombre) ou le départ caché
    for (let i = 1; i < P.length; i++) {
      const h = Math.min(40, Math.abs(P[i].x - P[i - 1].x) * 0.9);
      o += arc(P[i - 1].x, P[i].x, h, J.hide === 'size' ? 'ask' : '');
      if (J.hide === 'from')
        o += label((P[i - 1].x + P[i].x) / 2, Y - 8 - h * 0.6, '+' + J.size, 'nb', many ? 10 : 13);
    }
    if (J.hide === 'size') o += label((P[0].x + P[1].x) / 2, Y - 52, '?', 'q', 26);
    P.forEach((p, i) => {
      const end = i === P.length - 1,
        t = J.hide === 'size' ? (i === 0 || end ? p.v : '') : i === 0 ? '?' : end ? p.v : '';
      o += pad(p, sz, fs, t);
    });
    if (J.hide === 'from') duckAt = P[P.length - 1];
  } else if (J.kind === 'x') {
    for (let i = 1; i < P.length; i++) {
      const h = Math.min(40, Math.abs(P[i].x - P[i - 1].x) * 0.9);
      o += arc(P[i - 1].x, P[i].x, h);
      o += label((P[i - 1].x + P[i].x) / 2, Y - 8 - h * 0.6, i, 'nb', many ? 11 : 14);
    }
    P.forEach(p => (o += pad(p, sz, fs)));
  } else if (!open) {
    const A = P[0],
      E = P[P.length - 1];
    o += arc(A.x, E.x, 70, 'ask') + label((A.x + E.x) / 2, Y - 66, sg + ' ?', 'q', 28);
    o += pad(A, [16, 6.5], 16) + pad(E, [16, 6.5], 16);
  } else {
    // + et − : chaque étape et son bond (+ 2, + 30, + 5)
    const fz = P.length > 4 ? 14 : 18;
    for (let i = 1; i < P.length; i++) {
      o += arc(P[i - 1].x, P[i].x, 50);
      o += label((P[i - 1].x + P[i].x) / 2, Y - 46, sg + ' ' + Math.abs(P[i].v - P[i - 1].v), 'sz', fz);
    }
    P.forEach(p => (o += pad(p, [16, 6.5], wide ? 14 : 16)));
  }
  o += `<g id="duck" class="duck" style="transform:translate(${duckAt.x.toFixed(1)}px,${Y - 3}px)"><g class="j"><g transform="scale(${many ? 0.55 : 0.8})">${Duck.body(Duck.skin())}</g></g></g>`;
  $('board').innerHTML = Duck.DEFS + o;
  $('board').setAttribute('aria-label', pondLabel(J, open));
  return P;
}
function pondLabel(J, open) {
  if (J.kind === 'x') {
    if (open) return `${J.n} bonds de ${J.size}, de ${J.from} jusqu'à ${J.to}.`;
    if (J.hide === 'size')
      return `${J.n} bonds égaux, de ${J.from} jusqu'à ${J.to}. La taille du bond est cachée.`;
    if (J.hide === 'from') return `${J.n} bonds de ${J.size}, jusqu'à ${J.to}. Le départ est caché.`;
    return `Des bonds de ${J.size}, de ${J.from} jusqu'à ${J.to}. Le nombre de bonds est caché.`;
  }
  return `Un bond de ${J.from} jusqu'à ${J.to}${open ? `, de ${J.size}` : ''}.`;
}
// ton canard saute de nénuphar en nénuphar ; done une fois arrivé
function hopAlong(P, done) {
  const d = $('duck');
  if (reduce || !d) {
    if (d) d.style.transform = `translate(${P[P.length - 1].x.toFixed(1)}px,${Y - 3}px)`;
    return done();
  }
  // les bonds tiennent en 1,3 seconde au plus (audit v93 : environ 5 secondes d'attente par question en tout)
  const dt = Math.max(110, Math.min(300, 1300 / (P.length - 1)));
  let i = 0;
  const step = () => {
    if (!G || !d.isConnected) return;
    i++;
    if (i >= P.length) return done();
    d.style.transitionDuration = dt + 'ms';
    d.style.transform = `translate(${P[i].x.toFixed(1)}px,${Y - 3}px)`;
    d.classList.remove('jmp');
    void d.getBBox();
    d.classList.add('jmp');
    d.style.setProperty('--dt', dt + 'ms');
    sfx('hop', i - 1);
    setTimeout(step, dt + 40);
  };
  setTimeout(step, 120);
}

// ---------- menu ----------
const HOW = {
  x: [
    '7&nbsp;×&nbsp;?&nbsp;=&nbsp;56 : ton canard saute de 7 en 7 jusqu’à 56',
    'Combien de bonds ? C’est le nombre caché',
    'Réponds de tête, puis regarde-le sauter'
  ],
  ':': [
    '8&nbsp;×&nbsp;?&nbsp;=&nbsp;56 : ton canard saute de 8 en 8 jusqu’à 56',
    'Combien de bonds ? C’est 56&nbsp;÷&nbsp;8',
    'Réponds de tête, puis regarde-le sauter'
  ],
  '+': [
    '8&nbsp;+&nbsp;?&nbsp;=&nbsp;15 : ton canard part de 8 et arrive à 15',
    'De combien est le bond ? C’est le nombre caché',
    'Réponds de tête : il passe ensuite par les dizaines'
  ],
  '-': [
    '15&nbsp;−&nbsp;?&nbsp;=&nbsp;8 : ton canard recule de 15 jusqu’à 8',
    'De combien est le bond ? C’est le nombre caché',
    'Réponds de tête : il passe ensuite par les dizaines'
  ]
};
const SUB = {
  x: 'Combien de bonds pour arriver au bout ? Trouve le nombre caché.',
  ':': 'Division : combien de bonds de 8 pour arriver à 56 ?',
  '+': 'Addition : de combien est le bond ? Trouve le nombre caché.',
  '-': 'Soustraction : de combien recule ton canard ?'
};
// les trois niveaux : × et ÷ ensemble, + et − ensemble
const LVL = {
  x: [
    { n: 'Les tables', d: '7 × ? = 56 : des bonds des tables, depuis 0.' },
    { n: 'Grands bonds', d: '15 × ? = 135, ou la taille du bond cachée : 8 × ? = 96.' },
    { n: 'Départ décalé', d: '13 + 7 × ? = 62, à reculons (100 − 8 × ? = 36), ou le départ caché.' }
  ],
  '+': [
    { n: 'Jusqu’à 20', d: '8 + ? = 15, 15 − ? = 8.' },
    { n: '2 chiffres', d: '38 + ? = 75, 83 − ? = 47 : passe par les dizaines.' },
    { n: '3 chiffres', d: '268 + ? = 500, 1000 − ? = 365 : passe par les centaines.' }
  ]
};
function renderLevels() {
  const L = level();
  // une partie du programme du jour se joue au niveau 1 : pas de choix
  $('lvl').hidden = $('lvlTxt').hidden = $('lvl').previousElementSibling.hidden = !!MIS;
  appLevelUI($('lvl'), $('lvlTxt'), LVL[lvKey()], L, l => {
    ST.lvl = Object.assign({}, ST.lvl, { [lvKey()]: l });
    saveST();
    renderLevels();
  });
}
// la bannière : la mare, des nénuphars de 7 en 7 et ton canard en route ; un « ? » sur le bond caché
function drawArt() {
  const xs = [40, 92, 144, 196, 248, 300],
    v = [0, 7, 14, '', '', 56];
  $('art').innerHTML =
    Duck.DEFS +
    `<path class="water" d="M0 96q30-8 60 0t60 0 60 0 60 0 60 0 60 0V134H0z"/>` +
    xs
      .map(
        (x, i) =>
          `<ellipse class="lily" cx="${x}" cy="100" rx="17" ry="6"/>${v[i] !== '' ? `<text x="${x}" y="124">${v[i]}</text>` : ''}`
      )
      .join('') +
    `<path class="arc" d="M40 92Q66 58 92 92M92 92Q118 58 144 92"/><path class="arc ask" d="M144 92Q222 20 300 92"/>` +
    `<text class="q" x="222" y="48">?</text>` +
    `<g transform="translate(144 96) scale(.62)">${Duck.body(Duck.skin())}</g>`;
}
function renderMenu() {
  prefs();
  OPR = appOp();
  document.documentElement.dataset.op = OPR; // le menu prend la couleur de l'opération
  $('sub').textContent = SUB[OPR];
  ['how1', 'how2', 'how3'].forEach((id, i) => ($(id).innerHTML = HOW[OPR][i]));
  renderLevels();
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.cache || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'nombres trouvés' : 'nombre trouvé';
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
// la barre du navigateur : blanche (ou noire) sur le menu, couleur de la mare pendant la partie
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#0f2a2a'
      : '#cdeee6';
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
    lv: level(),
    rounds: null,
    n: 0,
    si: 0,
    inp: '',
    ok: 0,
    err: 0,
    lock: false,
    missed: new Map()
  };
  G.rounds = makeRounds(G.lv);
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
  const J = R.jump;
  $('mode').textContent =
    J.kind !== 'x' || J.hide === 'size'
      ? 'Quel bond ?'
      : J.hide === 'from'
        ? 'Quel départ ?'
        : 'Combien de bonds ?';
  $('cnt').textContent = `${G.n + 1} sur ${G.rounds.length}`;
  dots();
  R.P = drawPond(R, false);
  stepIn();
}
function stepIn() {
  const s = cur().steps[G.si];
  s.t0 = performance.now();
  $('say').textContent = s.say;
  renderSteps();
}
// une étape : le calcul, avec la case du nombre caché à la place du « ? »
function renderSteps() {
  const R = cur();
  $('steps').innerHTML = R.steps
    .map((s, i) => {
      const st = i < G.si ? (s.bad ? 'done bad' : 'done') : i === G.si ? 'cur' : 'wait',
        v = i < G.si ? (s.bad ? fixV(s) : s.v) : i === G.si ? G.inp : '';
      return `<li class="${st}">${i > G.si ? '<span class="t">…</span>' : s.q.replace('?', `<span class="v">${v}</span>`)}</li>`;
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
  } else if (G.inp.length < len) G.inp += k;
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
    ms = performance.now() - s.t0,
    [op, a, b, gap] = s.rec || [];
  G.lock = true;
  // dans ta mémoire : le calcul des tables au cœur de la question (pas les grands calculs des niveaux 2 et 3)
  if (op)
    appRec(
      op,
      a,
      b,
      ok,
      ms,
      'Le nombre caché',
      ok ? null : s.g ? s.g(+G.inp) : +G.inp,
      gap ? { gap: true } : {}
    );
  const first = G.si === 0;
  if (ok) {
    G.ok++;
    sfx('ok', G.si);
    vibrate(12, PREF.noVibe);
  } else {
    // une erreur : la bonne réponse s'affiche, et le dessin (ou l'explication) montre pourquoi
    s.bad = true;
    s.mine = G.inp;
    R.err++;
    G.err++;
    G.missed.set(s.q, s.q.replace('?', s.v));
    sfx('bad');
    vibrate([60, 40, 60], PREF.noVibe);
    const li = $('steps').children[G.si];
    li.classList.add('shake');
    li.querySelector('.v').innerHTML = fixV(s);
  }
  if (first) {
    // le nombre est trouvé (ou donné) : les bonds se montrent, et ton canard les fait un par un
    $('say').textContent = ok ? s.good : s.tip;
    R.P = drawPond(R, true);
    return hopAlong(R.P, () => gLater(stepOn, ok ? 450 : 1600));
  }
  if (!ok) $('say').textContent = s.tip;
  gLater(stepOn, ok ? 350 : 2000);
}
function stepOn() {
  if (!G) return;
  const R = cur();
  G.si++;
  G.inp = '';
  if (G.si >= R.steps.length) return roundDone();
  G.lock = false;
  stepIn();
}
function roundDone() {
  const R = cur();
  G.lock = true;
  renderSteps();
  $('say').innerHTML = `<b>${R.end}</b>`;
  sfx('done');
  G.n++;
  dots();
  gLater(() => (G.n >= G.rounds.length ? finish() : nextRound()), R.err ? 2000 : 1200);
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
  appDay('cache');
  if (MIS) appMissionDone(MIS);
  // pièces pour ton canard : 2, +1 pour 2 réponses justes, +2 par niveau au-dessus du 1er, +3 sans erreur
  const coins = appCoins('cache'), // pièces : ses calculs, et 2 pour un jeu différent du jour
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.err ? 'Bien trouvé !' : 'Sans une erreur !';
  $('resR').textContent =
    `${clean} nombre${clean > 1 ? 's' : ''} caché${clean > 1 ? 's' : ''} sur ${G.rounds.length} trouvé${clean > 1 ? 's' : ''} sans erreur.`;
  $('stCalc').textContent = G.rounds.length;
  $('stOk').textContent = G.ok;
  $('stOkT').textContent = G.ok > 1 ? 'réponses justes' : 'réponse juste';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Toutes tes réponses étaient justes. Bravo.</p>`;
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
  if (/^[0-9]$/.test(e.key)) key(e.key);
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
