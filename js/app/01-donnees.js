// App Tables : données de base (couleurs des tables, astuces) et le parcours de leçons.

const KEY = 'tables-du-jour-v1';
const COLORS = [
  '',
  '#BEE7F2',
  '#F6C9D2',
  '#F8D2B4',
  '#F5E1A4',
  '#D5E5B4',
  '#BFE6D9',
  '#C3E1F4',
  '#CCD3F5',
  '#DCCBF0',
  '#F3D2BE',
  '#D2E6EE',
  '#F2D6E6',
  '#F4D3C4',
  '#D3E8CC',
  '#DAD6F2'
]; // un pastel par table, assez différent de ses voisines (plus de beige : il faisait « ancien style »)
const LEVEL = ['#F2B8AA', '#F6D2A8', '#F3E19C', '#D6E6AE', '#B5D58C', '#86BE6A']; // couleur par niveau 0..5 : de la terre cuite à la couronne de laurier
const TIPS = {
  1: [
    'Tout nombre × 1 reste lui-même : 1 × 8 = 8.',
    "C'est la plus facile : le résultat, c'est juste l'autre nombre."
  ],
  2: [
    "C'est le double : 2 × 7 = 7 + 7 = 14.",
    'Le résultat est toujours pair : il finit par 0, 2, 4, 6 ou 8.',
    "Pense à l'argent : 2 billets de 8 € = 16 €."
  ],
  3: [
    'Double + une fois : 3 × 8 = 16 + 8 = 24.',
    "Additionne les chiffres du résultat : tu tombes toujours sur 3, 6 ou 9 (24 → 2 + 4 = 6). Sinon, c'est faux.",
    'Compte de 3 en 3 : 3, 6, 9, 12, 15, 18, 21, 24, 27, 30.'
  ],
  4: [
    'Double du double : 4 × 7 → 14 → 28.',
    "C'est 2 fois la table de 2 : 4 × 6 = 2 × 12 = 24.",
    'Le résultat est toujours pair. Repères : 4 × 4 = 16, 4 × 8 = 32.'
  ],
  5: [
    'La moitié de ×10 : 5 × 8 = 80, la moitié = 40.',
    'Ça finit par 0 avec un nombre pair, par 5 avec un impair.',
    "Pense à l'horloge : l'aiguille sur le 7 = 35 minutes, donc 5 × 7 = 35."
  ],
  6: [
    '×5 puis + une fois : 6 × 7 = 35 + 7 = 42.',
    'Avec un nombre pair, le résultat finit par le même chiffre : 6 × 4 = 24, 6 × 8 = 48.',
    "C'est le double de la table de 3 : 6 × 7 = 2 × 21 = 42."
  ],
  7: [
    '×5 + ×2 : 7 × 8 = 40 + 16 = 56.',
    'Retiens la suite 5, 6, 7, 8 : 56 = 7 × 8.',
    'Pars de 7 × 7 = 49, puis +7 : 7 × 8 = 56, 7 × 9 = 63.',
    'Les deux pièges : 7 × 6 = 42 et 7 × 8 = 56.'
  ],
  8: [
    'Double trois fois : 8 × 7 → 14 → 28 → 56.',
    '×10 moins ×2 : 8 × 7 = 70 − 14 = 56.',
    'Les unités descendent de 2 en 2 : 8, 16, 24, 32, 40, puis 48, 56, 64, 72, 80.'
  ],
  9: [
    '×10 moins une fois : 9 × 7 = 70 − 7 = 63.',
    "Jusqu'à 9 × 10, les chiffres du résultat font toujours 9 : 63 → 6 + 3 = 9.",
    "Le chiffre des dizaines = le nombre moins 1 (9 × 7 → 6), puis complète jusqu'à 9 (6 + 3) : 63.",
    'Avec les doigts : baisse le 7e doigt, il en reste 6 à gauche et 3 à droite = 63.'
  ],
  10: ['On ajoute un 0 : 10 × 7 = 70.', 'Elle sert de base pour 9, 11 et 12 : on part de ×10 et on ajuste.'],
  11: [
    "Jusqu'à 9, on répète le chiffre : 11 × 7 = 77.",
    'Après : ×10 + une fois, 11 × 12 = 120 + 12 = 132.',
    'Les trois à retenir : 11 × 10 = 110, 11 × 11 = 121, 11 × 12 = 132.'
  ],
  12: [
    '×10 + ×2 : 12 × 7 = 70 + 14 = 84.',
    "C'est le double de la table de 6 : 12 × 7 = 2 × 42 = 84.",
    'Repère célèbre : 12 × 12 = 144 (une « grosse »).'
  ],
  13: [
    '×10 + ×3 : 13 × 7 = 70 + 21 = 91.',
    'Repères : 13 × 2 = 26, 13 × 5 = 65, 13 × 10 = 130.',
    'Pour finir : 13 × 12 = 120 + 36 = 156.'
  ],
  14: [
    "C'est le double de la table de 7 : 14 × 6 = 2 × 42 = 84.",
    'Ou ×10 + ×4 : 14 × 7 = 70 + 28 = 98.',
    'Repères : 14 × 5 = 70, 14 × 10 = 140.'
  ],
  15: [
    '×10 + la moitié : 15 × 6 = 60 + 30 = 90.',
    'Avec un nombre pair, le résultat finit par 0 ; avec un impair, par 5.',
    "Pense aux quarts d'heure : 15 × 4 = 60 minutes."
  ]
};
// Astuce pour UN calcul : on passe par la table la plus facile des deux nombres
const EASY = [1, 10, 2, 5, 11, 15, 13, 14, 3, 4, 9, 6, 12, 8, 7];
function tipFor(a, b) {
  let t = a,
    n = b;
  if (EASY.indexOf(b) < EASY.indexOf(a)) {
    t = b;
    n = a;
  }
  const r = t * n,
    H = {
      1: `${n} × 1 : le nombre ne change pas`,
      10: `${n} × 10 : on ajoute un 0 à ${n}`,
      2: `le double : ${n} + ${n}`,
      5: `${n} × 10 = ${10 * n}, puis la moitié`,
      11: n <= 9 ? `11 × ${n} : on répète le chiffre ${n}` : `10 × ${n} + ${n} = ${10 * n} + ${n}`,
      3: `double + une fois : ${2 * n} + ${n}`,
      4: `double ${n} → ${2 * n}, puis encore le double`,
      9: `10 × ${n} − ${n} = ${10 * n} − ${n}`,
      6: `5 × ${n} + ${n} = ${5 * n} + ${n}`,
      12: `10 × ${n} + 2 × ${n} = ${10 * n} + ${2 * n}`,
      8: `double 3 fois : ${n} → ${2 * n} → ${4 * n} → ?`,
      7: `5 × ${n} + 2 × ${n} = ${5 * n} + ${2 * n}`,
      13: `10 × ${n} + 3 × ${n} = ${10 * n} + ${3 * n}`,
      14: `10 × ${n} + 4 × ${n} = ${10 * n} + ${4 * n}`,
      15: `10 × ${n} + 5 × ${n} = ${10 * n} + ${5 * n}`
    };
  const hint = H[t],
    full = hint.endsWith('?') ? hint.replace('?', r) : hint + (/[0-9]$/.test(hint) ? ' = ' : ' → ') + r;
  return { hint, full };
}

// ================= Le parcours =================
// Multiplication : 3 leçons par table (une seule pour la table de 1) + une révision (checkpoint) après les tables 3, 6, 10, 12 et 15.
// Addition et soustraction : 3 leçons par étape (OPU, js/commun/operations.js) + une révision par chapitre.
// L est le parcours de l'opération choisie : il est refait quand on change d'opération (setOp).
// (C7 : après la révision des tables 1 à 10, les tables de 11 et 12 en bonus, avec leur propre révision)
const CP = { 3: [1, 3], 6: [1, 6], 10: [1, 10], 12: [11, 12], 15: [13, 15] },
  TMAX = 15;
// L'ordre des tables dans le parcours (audit v93, décidé en version 104) : × 10 avant × 5, car les astuces de × 5
// (la moitié de × 10), de × 8 et de × 9 (× 10 moins…) s'en servent. Une révision vient après la dernière de ses tables.
const XORD = [1, 2, 3, 4, 10, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15];
function buildL(op) {
  const r = [];
  if (op === 'x') {
    for (const t of XORD) {
      // la table de 1 : une seule leçon (audit v93 : 36 calculs de la table de 1 le premier jour)
      if (t === 1) r.push({ id: 't1-d', type: 'd', t });
      else
        r.push(
          { id: `t${t}-d`, type: 'd', t },
          { id: `t${t}-p`, type: 'p', t },
          { id: `t${t}-c`, type: 'c', t }
        );
      for (const [k, [from, to]] of Object.entries(CP))
        if (XORD.filter(n => n >= from && n <= to).at(-1) === t)
          r.push({ id: `cp${k}`, type: 'cp', from, to });
    }
    return r;
  }
  const U = OPU[op],
    P = OPPRE[op];
  U.forEach((u, i) => {
    const t = i + 1;
    r.push(
      { id: `${P}${t}-d`, type: 'd', t },
      { id: `${P}${t}-p`, type: 'p', t },
      { id: `${P}${t}-c`, type: 'c', t }
    );
    if (!U[i + 1] || U[i + 1].ch !== u.ch) {
      const from = U.findIndex(x => x.ch === u.ch) + 1;
      r.push({ id: `${P}cp${u.ch}`, type: 'cp', from, to: t, ch: u.ch });
    }
  });
  return r;
}
let L = buildL('x');
// les parcours des quatre opérations (Mon programme passe de l'un à l'autre, 17b-mon-programme.js)
const LOF = Object.fromEntries(OPLIST.map(o => [o, buildL(o)]));
const OP = () => opOf(S); // l'opération du parcours (et de la leçon en cours)
const isX = () => OP() === 'x';
// ALL IN (le 5e choix du bouton du milieu) : les quatre opérations mélangées. S.op garde alors l'opération de la
// leçon en cours ; le parcours montre Mon programme (17b-mon-programme.js), Réviser et les jeux mélangent tout.
const ALL = () => !!S.all;
const POOL = () => (ALL() ? '*' : OP()); // l'opération des révisions et des jeux (« * » : les quatre)
// Ce que tu as choisi de travailler (premier lancement, Réglages : S.pref.ops). L'app ne montre que ça : le bouton
// du milieu, ALL IN, les jeux, le programme du jour et le test de départ restent dans ces opérations.
const myOps = () => {
  const o = S.pref && S.pref.ops,
    l = Array.isArray(o) ? OPLIST.filter(x => o.includes(x)) : [];
  return l.length ? l : OPLIST;
};
const isMine = op => myOps().includes(op);
// une « unité » du parcours : une table (×) ou une étape (+, −, ÷) ; les fonctions …Of prennent l'opération
const umaxOf = op => (op === 'x' ? TMAX : OPU[op].length);
// l'ordre des unités d'une opération dans son parcours (× : XORD ; +, −, ÷ : 1, 2, 3…), l'unité d'avant et d'après
// (0 : aucune), et les unités de a à b dans cet ordre
const uSeq = op => (op === 'x' ? XORD : Array.from({ length: umaxOf(op) }, (_, i) => i + 1));
const uPrev = (op, t) => uSeq(op)[uSeq(op).indexOf(t) - 1] || 0;
const uNext = (op, t) => uSeq(op)[uSeq(op).indexOf(t) + 1] || 0;
const uRank = (op, t) => uSeq(op).indexOf(t);
const uRange = (op, a, b) => uSeq(op).slice(uRank(op, a), uRank(op, b) + 1);
// « 3, 4 et 10 », « 1 à 5 et 10 » : une liste de tables, les suites de 3 ou plus resserrées
function tabsTxt(list) {
  const s = [...list].sort((a, b) => a - b),
    parts = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (s[j + 1] === s[j] + 1) j++;
    if (j - i >= 2) parts.push(`${s[i]} à ${s[j]}`);
    else for (let k = i; k <= j; k++) parts.push(String(s[k]));
    i = j + 1;
  }
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' et ' + parts.at(-1) : parts[0] || '';
}
const uNameOf = (op, t) => (op === 'x' ? `Table de ${t}` : OPU[op][t - 1].n);
const uColorOf = (op, t) => (op === 'x' ? COLORS[t] : OPU[op][t - 1].c);
const uKeysOf = (op, t) =>
  op === 'x' ? Array.from({ length: 12 }, (_, n) => ck(t, n + 1)) : opUnitKeys(op, OPU[op][t - 1]);
// un calcul de l'unité t (pour les leçons, les tests et l'entraînement)
const uItemOf = (op, t, label) =>
  Object.assign(
    op === 'x'
      ? { a: t, b: pickOne([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), op: 'x' }
      : opUnitItem(op, OPU[op][t - 1], S.facts),
    { label }
  );
const UMAX = () => umaxOf(OP());
const uName = t => uNameOf(OP(), t);
const uColor = t => uColorOf(OP(), t);
const uTips = t => (isX() ? TIPS[t] : OPU[OP()][t - 1].tips);
const uKeys = t => uKeysOf(OP(), t);
const uItem = (t, label) => uItemOf(OP(), t, label);
// les astuces d'un calcul, quelle que soit l'opération
const tipOf = it =>
  !it.op || it.op === 'x' ? tipFor(it.a, it.b) : opTip(it.op, it.a, it.b, it.gap, it.rest);
const KIND = {
  d: {
    name: 'Découverte',
    desc: l =>
      isX() ? `La table de ${l.t} et ses astuces · 12 calculs` : 'La méthode et des exemples · 10 calculs'
  },
  p: {
    name: 'Pratique',
    desc: () => '12 calculs sans indice'
  },
  c: {
    name: 'Défi',
    desc: l => `Chrono · ${cNeed(l)} sur 12 pour passer`
  },
  cp: {
    name: 'Révision',
    desc: () => '20 calculs · 16 justes pour valider'
  }
};
// le défi : 11 sur 12 pour les tables et les calculs jusqu'à 20, 10 sur 12 pour les grands calculs
const cNeed = l => (isX() || !OPU[OP()][l.t - 1].sk ? 11 : 10);
