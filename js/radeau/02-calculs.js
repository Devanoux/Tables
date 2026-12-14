// Les niveaux de difficulté et la fabrication des calculs.

const LV = {
  mou: {
    n: 'Moussaillon',
    T: 14,
    mx: () => Math.min(10, gameMax()),
    bt: 10,
    miss: 0,
    div: 0,
    tri: 0,
    d: 'Tables de 2 à 10, que des multiplications. 14 secondes par rocher.'
  },
  mat: {
    n: 'Matelot',
    T: 12,
    mx: () => gameMax(),
    bt: 12,
    miss: 0.3,
    div: 0,
    tri: 0,
    d: 'Toutes tes tables, avec des calculs à trous. 12 secondes par rocher.'
  },
  cap: {
    n: 'Capitaine',
    T: 10,
    mx: () => TMAX,
    bt: 12,
    miss: 0.3,
    div: 0.2,
    tri: 0.12,
    d: 'Jusqu’à 15 : calculs à trous, divisions et calculs à 3 nombres. 10 secondes par rocher.'
  }
};
const W = {
  2: 0.5,
  3: 0.9,
  4: 1,
  5: 0.7,
  6: 1.2,
  7: 1.3,
  8: 1.3,
  9: 1.2,
  10: 0.3,
  11: 0.5,
  12: 1,
  13: 0.9,
  14: 0.9,
  15: 0.8
};
const FT = {};
let RECENT = [];
function facts(lvl) {
  const lv = LV[lvl],
    mx = lv.mx(),
    app = appLoad().facts || {},
    m = new Map();
  for (let a = 2; a <= mx; a++)
    for (let b = 2; b <= Math.min(lv.bt, mx); b++) {
      const k = ck(a, b);
      if (m.has(k)) continue;
      const f = app[k];
      const weak = f
        ? (f.box == null ? 0.3 : Math.max(0, 3 - f.box) * 0.25) + Math.min(f.w || 0, 6) * 0.15
        : 0.3;
      m.set(k, { a, b, k, w: W[a] * W[b] * (1 + weak) * (lvl === 'cap' && a * b < 30 ? 0.35 : 1) });
    }
  return [...m.values()];
}

// un calcul : tk = les morceaux affichés (nombres, signes, le trou « ? »), ans = la réponse, a × b = le calcul de la table pour l'entraînement
function genQ(lvl) {
  if (RD_OP !== 'x') {
    // addition, soustraction : un calcul à ton niveau (le Capitaine a parfois un calcul à trou)
    const it = opPick(appLoad(), RD_OP),
      v = opAns(it),
      s = OPSYM[RD_OP];
    if (it.gap)
      return { tk: [it.a, s, '?', '=', opCalc(it.op, it.a, it.b)], ans: v, a: it.a, b: it.b, op: it.op };
    if (lvl === 'cap' && Math.random() < 0.2)
      return { tk: [it.a, s, '?', '=', opCalc(it.op, it.a, it.b)], ans: it.b, a: it.a, b: it.b, op: it.op };
    return { tk: [it.a, s, it.b], ans: v, a: it.a, b: it.b, op: it.op };
  }
  const lv = LV[lvl] || LV.mat,
    F = FT[lvl] || (FT[lvl] = facts(lvl));
  let f,
    i = 0;
  do f = wpick(F, x => x.w);
  while (RECENT.includes(f.k) && i++ < 10);
  RECENT.push(f.k);
  if (RECENT.length > 6) RECENT.shift();
  const sw = Math.random() < 0.5,
    a = sw ? f.b : f.a,
    b = sw ? f.a : f.b,
    p = a * b,
    r = Math.random();
  if (r < lv.tri) {
    const x = ri(2, 5),
      y = ri(2, 6),
      z = ri(2, x * y <= 15 ? 9 : 5);
    return { tk: [x, '×', y, '×', z], ans: x * y * z };
  }
  if (r < lv.tri + lv.div) return { tk: [p, '÷', a], ans: b, a, b };
  if (r < lv.tri + lv.div + lv.miss)
    return Math.random() < 0.5
      ? { tk: ['?', '×', b, '=', p], ans: a, a, b }
      : { tk: [a, '×', '?', '=', p], ans: b, a, b };
  return { tk: [a, '×', b], ans: p, a, b };
}
const qHTML = q =>
  q.tk
    .map((t, i) =>
      t === '?' ? '<i class="qm">?</i>' : i === q.ink ? '<i class="ink" title="chiffre caché"></i>' : t
    )
    .join(' ');
const qText = q => q.tk.join(' ');
const qFull = q =>
  q.tk.includes('?')
    ? q.tk.map(t => (t === '?' ? `<b>${q.ans}</b>` : t)).join(' ')
    : `${q.tk.join(' ')} = <b>${q.ans}</b>`;
