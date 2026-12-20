// Mon programme (lot C) : un seul fil, par niveaux, qui passe d'une opération à l'autre.
//
// Les niveaux sont nommés par ce qu'on apprend, jamais par une classe ou un âge. Chaque niveau liste ses unités
// (une table de ×, une étape de +, − ou ÷) dans l'ordre où on les apprend. Le fil (FIL) est fait des leçons de
// ces unités, prises dans les parcours de chaque opération (LOF, 01-donnees.js) : chaque opération garde son ordre
// et ses révisions (les pastilles « Révision » tombent dans le fil juste après leur chapitre).
// Les parcours par opération restent accessibles (le bouton du milieu) : une leçon faite là compte aussi ici.
// Le fil se montre comme parcours quand ALL IN est choisi (07-parcours.js) : les 5 niveaux, toutes opérations.
//
// Le programme du jour (17-programme.js) prend sa leçon dans ce fil. Le test de départ (C4) place chacun au bon
// niveau, toutes opérations confondues.
//
// Repères scolaires (internes, jamais affichés ; à vérifier avec les attendus publiés par Éduscol) :
// niveau 1 ≈ CP, 2 ≈ CE1, 3 ≈ CE2, 4 ≈ CM1, 5 ≈ CM2.
// Le fil (audit v93) : 9 étapes par niveau, et chaque division peu après ses tables (avant : 2 à 15 étapes par
// niveau, la première division en 27e). Chaque opération garde l'ordre de son parcours (× 10 reste après × 9, choisi
// en version 78 : l'audit propose de la mettre avant × 5, c'est à trancher).
const NIV = [
  {
    n: 'Les bases',
    d: 'Additions et soustractions jusqu’à 20, passer la dizaine, les dizaines ; les tables de 1 à 3.',
    u: [
      ['+', 'a10'],
      ['-', 's10'],
      ['x', 1],
      ['+', 'a20'],
      ['-', 's20'],
      ['x', 2],
      ['+', 'dz'],
      ['-', 'dz'],
      ['x', 3]
    ]
  },
  {
    n: 'Jusqu’à 100',
    d: 'Les nombres à 2 chiffres, avec et sans retenue, les compléments à 100 ; les tables de 4 à 6, la première division.',
    u: [
      ['+', '21s'],
      ['-', '21s'],
      ['x', 4],
      ['x', 5],
      [':', 'mf'],
      ['+', '21r'],
      ['-', '21r'],
      ['x', 6],
      ['+', 'c100']
    ]
  },
  {
    n: 'Les grandes tables',
    d: 'Les tables de 7 à 10, 34 + 25 ; diviser par 2, 3, 4, 5 et 10.',
    u: [
      ['-', 'c100'],
      ['x', 7],
      ['+', '22s'],
      ['-', '22s'],
      ['x', 8],
      ['x', 9],
      ['x', 10],
      [':', 'd25'],
      [':', 'd34']
    ]
  },
  {
    n: 'La division',
    d: '47 + 38, les centaines ; diviser par 6, 7, 8 et 9, la division avec un reste.',
    u: [
      ['+', '22r'],
      ['-', '22r'],
      [':', 'd67'],
      ['+', 'ct'],
      ['-', 'ct'],
      [':', 'd89'],
      ['+', '32'],
      ['-', '32'],
      [':', 'r']
    ]
  },
  {
    n: 'Calcul mental expert',
    d: 'Les tables de 11 et 12, les grands nombres, les milliers.',
    u: [
      [':', 'dz'],
      ['+', '33'],
      ['-', '33'],
      [':', 'g'],
      ['x', 11],
      ['x', 12],
      [':', 'd1112'],
      ['+', '44'],
      ['-', '44']
    ]
  }
];
// le numéro d'une unité dans son parcours (× : la table ; +, −, ÷ : le rang de l'étape)
// Le nom et la description d'un niveau, d'après tes opérations : sans ×, le niveau 3 ne s'appelle pas « Les grandes
// tables » ; sans ÷, le niveau 4 n'est pas « La division ». Si le niveau a des unités d'opérations que tu ne fais pas,
// la description cite seulement les tiennes (leurs noms, comme dans le chemin).
function nivName(i) {
  const nv = NIV[i],
    has = op => nv.u.some(([o]) => o === op && isMine(o));
  if (i === 2 && !has('x')) return 'Plus loin';
  if (i === 3 && !has(':')) return 'Les grands calculs';
  return nv.n;
}
function nivDesc(i) {
  const nv = NIV[i];
  if (nv.u.every(([o]) => isMine(o))) return nv.d;
  const names = [...new Set(nv.u.filter(([o]) => isMine(o)).map(([o, r]) => uBare(o, refT(o, r))))];
  return names.length ? cap(names.join(', ')) + '.' : '';
}
const refT = (op, ref) => (op === 'x' ? ref : OPU[op].findIndex(u => u.id === ref) + 1);
// la dernière leçon d'une unité dans son parcours (le défi ; la découverte pour la table de 1)
const unitEnd = (op, t) => LOF[op].findLastIndex(l => l.type !== 'cp' && l.t === t);
// le fil : chaque leçon (et chaque révision) avec son opération, son niveau et son unité
function buildFil() {
  const out = [],
    pos = {};
  NIV.forEach((nv, niv) => {
    for (const [op, ref] of nv.u) {
      const t = refT(op, ref),
        Lo = LOF[op],
        end = unitEnd(op, t);
      for (let i = pos[op] || 0; i <= end; i++) out.push(Object.assign({}, Lo[i], { op, niv }));
      pos[op] = end + 1;
    }
    // fin du niveau : les révisions qui suivent juste sa dernière unité
    for (const op of OPLIST) {
      let i = pos[op] || 0;
      for (; LOF[op][i] && LOF[op][i].type === 'cp'; i++)
        out.push(Object.assign({}, LOF[op][i], { op, niv }));
      pos[op] = i;
    }
  });
  return out;
}
const FIL = buildFil();
// tout au début (rien de fait, aucune opération choisie) : on ouvre le parcours de la première leçon du fil
if (!S.op && !Object.keys(S.path).length) {
  S.op = (FIL.find(e => isMine(e.op)) || FIL[0]).op;
  L = buildL(S.op);
}
// la prochaine leçon du fil, dans tes opérations (FIL.length : tout est fait)
const filCur = () => {
  const i = FIL.findIndex(e => isMine(e.op) && !isDone(e.id));
  return i < 0 ? FIL.length : i;
};
// le niveau en cours (0 à 4 ; 5 quand tout est fait)
const filNiv = (i = filCur()) => (i < FIL.length ? FIL[i].niv : NIV.length);
const filEntry = (op, id) => FIL.find(e => e.op === op && e.id === id) || LOF[op].find(l => l.id === id);
// une leçon d'une opération est ouverte quand celle d'avant (dans son parcours) est faite
function unlockedOf(op, id) {
  const i = LOF[op].findIndex(l => l.id === id);
  return i <= 0 || isDone(LOF[op][i - 1].id);
}
// une unité est faite quand ses leçons le sont (découverte, pratique, défi)
// (la table de 1 n'a que sa découverte)
const unitDone = (op, t) => LOF[op].filter(l => l.type !== 'cp' && l.t === t).every(l => isDone(l.id));

// ================= Test de départ (lots B8 et C4, version 113) =================
// Une opération à la fois (dans l'ordre de tes opérations), de plus en plus dur : chaque opération a une échelle
// d'échelons (PLACE_STEPS), du plus facile au plus dur, dans l'ordre de son parcours. On monte d'un échelon à chaque
// bonne réponse ; à la première erreur, l'opération s'arrête et on passe à la suivante, jusqu'à les avoir toutes
// faites. Un seul droit à l'erreur par opération (une faute de frappe : un autre calcul du même échelon, « encore une
// chance »). Point de départ : l'échelon touché sur l'échelle du premier lancement (S.place.seed, LADDER dans 17c) ;
// les échelons d'avant sont comptés comme sus. Raté dès le départ (échelle trop haute) : on redescend en coupant en
// deux (3 calculs au plus) pour trouver le dernier échelon su. « Pas encore » : l'opération n'est pas testée (elle commence au début). Sans
// S.place.seed (test relancé depuis Réglages, ancienne sauvegarde) : toutes tes opérations, depuis le bas.
// Un calcul juste compte, même lent : sa mémoire le garde « fragile » (il revient dès le lendemain).
// Sont validés, par opération : les unités de tous les échelons jusqu'au dernier réussi (un échelon peut en
// regrouper plusieurs : la table de 4 valide aussi celle de 5, qui vient juste après dans le parcours).
// (version 113 : avant, les 4 opérations étaient mélangées par niveau de 9 unités, la difficulté ne montait pas d'un
// calcul à l'autre, et une opération pouvait rater chaque unité une fois sans jamais s'arrêter)
// (pas de test au premier lancement : S.place.skip, on ne le propose plus ; Réglages le garde)
const placeable = () => !(S.place && (S.place.fil || S.place.skip)) && filNiv() <= 1;
// au-delà de ce temps, un calcul juste est « lent » : validé, mais fragile
const placeSlow = it => Math.max(8000, opSlow(opKey(it.op, it.a, it.b, it.gap)) * 2500);
// des calculs qui départagent (version 113 : « 3 × 2 », « 68 − 1 » ou « 200 − 100 » ne disaient rien)
const twoD = (lo = 1, hi = 8) => ri(lo, hi) * 10 + ri(1, 9); // un nombre à 2 chiffres, pas rond
const nCarry = () => {
  const a = twoD(1, 7),
    b = ri(10 - (a % 10), 9) + ri(1, Math.max(1, 8 - Math.floor(a / 10))) * 10;
  return a + b < 100 ? { a, b } : { a: 47, b: 38 };
};
const nBorrow = () => {
  const a = ri(3, 9) * 10 + ri(0, 8),
    b = ri((a % 10) + 1, 9) + ri(1, Math.floor(a / 10) - 1) * 10;
  return b < a ? { a, b } : { a: 72, b: 37 };
};
// les échelons : u, les unités validées (dans l'ordre du parcours) ; g, un calcul de cet échelon
const PLACE_STEPS = {
  x: [
    { u: [1, 2], g: () => ({ a: 2, b: ri(6, 9) }) },
    { u: [3], g: () => ({ a: 3, b: ri(6, 9) }) },
    { u: [4, 5], g: () => ({ a: 4, b: ri(6, 9) }) },
    { u: [6], g: () => ({ a: 6, b: ri(6, 9) }) },
    { u: [7], g: () => ({ a: 7, b: ri(7, 9) }) },
    { u: [8], g: () => ({ a: 8, b: ri(6, 9) }) },
    { u: [9, 10], g: () => ({ a: 9, b: ri(6, 9) }) },
    { u: [11, 12], g: () => ({ a: pickOne([11, 12]), b: ri(3, 9) }) }
  ],
  '+': [
    { u: ['a10', 'a20'], g: () => ({ a: ri(6, 9), b: ri(4, 9) }) },
    { u: ['dz', '21s'], g: () => ({ a: twoD(1, 6), b: ri(1, 3) * 10 }) },
    { u: ['21r'], g: () => (a => ({ a, b: ri(10 - (a % 10), 9) }))(twoD(2, 8)) },
    { u: ['c100'], f: it => it.gap && it.a % 5 > 0 },
    {
      u: ['22s'],
      g: () =>
        (a => ({ a, b: ri(1, 8 - Math.floor(a / 10)) * 10 + ri(1, 9 - (a % 10)) }))(ri(1, 6) * 10 + ri(1, 8))
    },
    { u: ['22r'], g: nCarry },
    {
      u: ['ct', '32'],
      g: () => (a => ({ a, b: ri(1, 8) * 10 + ri(10 - (a % 10), 9) }))(ri(1, 8) * 100 + twoD(1, 8))
    },
    {
      u: ['33'],
      g: () =>
        (a => ({ a, b: ri(1, 8 - Math.floor(a / 100)) * 100 + twoD(1, 8) }))(ri(1, 6) * 100 + twoD(1, 8))
    },
    { u: ['44'] }
  ],
  '-': [
    { u: ['s10', 's20'], g: () => (a => ({ a, b: ri(a - 9, 9) }))(ri(11, 18)) },
    { u: ['dz', '21s'], g: () => (a => ({ a, b: ri(1, Math.floor(a / 10) - 1) * 10 }))(twoD(3, 9)) },
    { u: ['21r'], g: () => (a => ({ a, b: ri((a % 10) + 1, 9) }))(ri(2, 9) * 10 + ri(1, 8)) },
    { u: ['c100'], f: it => it.b % 5 > 0 },
    {
      u: ['22s'],
      g: () => (a => ({ a, b: ri(1, Math.floor(a / 10) - 1) * 10 + ri(1, a % 10) }))(twoD(3, 9))
    },
    { u: ['22r'], g: nBorrow },
    {
      u: ['ct', '32'],
      g: () =>
        (a => ({ a, b: ri(1, 9) * 10 + ri((a % 10) + 1, 9) }))(ri(2, 9) * 100 + ri(1, 8) * 10 + ri(0, 8))
    },
    {
      u: ['33'],
      g: () =>
        (a => ({ a, b: ri(1, Math.floor(a / 100) - 1) * 100 + ri(0, 9) * 10 + ri((a % 10) + 1, 9) }))(
          ri(3, 9) * 100 + ri(1, 9) * 10 + ri(0, 7)
        )
    },
    { u: ['44'] }
  ],
  ':': [
    { u: ['mf'], f: it => it.gap && it.a / it.b >= 6 },
    { u: ['d25'], f: it => !it.gap && it.a / it.b >= 6 },
    { u: ['d34'], f: it => it.a / it.b >= 6 },
    { u: ['d67'], f: it => it.a / it.b >= 6 },
    { u: ['d89'], f: it => it.a / it.b >= 6 },
    { u: ['r'], f: it => it.b >= 4 && it.a / it.b >= 3 },
    { u: ['dz'] },
    { u: ['g'], f: it => it.b <= 6 && it.a < 200 },
    { u: ['d1112'], f: it => it.a / it.b >= 6 }
  ]
};
const PLACE_NAME = {
  x: 'les multiplications',
  '+': 'les additions',
  '-': 'les soustractions',
  ':': 'les divisions'
};
// un calcul de l'échelon i (pu : l'unité qu'il représente, la dernière de l'échelon ; avoid : pas le même calcul)
function placeCalc(op, i, avoid) {
  const st = PLACE_STEPS[op][i],
    t = refT(op, st.u[st.u.length - 1]);
  let it;
  for (let n = 0; n < 60; n++) {
    it = st.g ? Object.assign({ op }, st.g()) : uItemOf(op, t);
    if (
      (!st.f || st.f(it)) &&
      !(avoid && ((it.a === avoid.a && it.b === avoid.b) || (it.a === avoid.b && it.b === avoid.a)))
    )
      break;
  }
  const name = cap(PLACE_NAME[op].replace(/^les /, ''));
  return Object.assign(it, { op, pu: op + '|' + t, step: i, label: `${name} · de plus en plus dur` });
}
// le point de départ de chaque opération : l'échelon (null : « Pas encore », pas testée)
function placeStart(op) {
  const sd = S.place && S.place.seed;
  if (!sd) return 0;
  const r = sd[op] | 0;
  return r > 0 && LADDER[op] ? Math.min(PLACE_STEPS[op].length - 1, LADDER[op][r - 1][1]) : null;
}
// combien de calculs le test devrait encore poser (pour une barre qui avance sans reculer)
function placeLeft(P) {
  let n = 0;
  P.ops.forEach((O, k) => {
    const len = PLACE_STEPS[O.op].length;
    if (k > P.k) n += Math.ceil((len - O.s) * 0.6);
    if (k === P.k) n += O.down ? 1 : Math.ceil((len - 1 - O.ask) * 0.6);
  });
  return n;
}
function startPlace() {
  sfx('tap');
  const ops = myOps()
    .map(op => ({ op, s: placeStart(op) }))
    .filter(O => O.s != null)
    .map(O => Object.assign(O, { ask: O.s, best: O.s - 1, joker: 1, down: false, slow: {} }));
  if (!ops.length) return placeEmpty();
  const P = { k: 0, ops, ts: [] },
    first = Object.assign(placeCalc(ops[0].op, ops[0].s), { newOp: 1 });
  startQuiz({
    title: 'Test de départ',
    items: [first],
    // la taille du calcul : un calcul de chaque échelon des opérations testées (les calculs arrivent un par un)
    sizeItems: ops.flatMap(O => PLACE_STEPS[O.op].map((_, i) => placeCalc(O.op, i))),
    hints: false,
    retry: false,
    timer: !calm(),
    place: P
  });
}
// rien à tester : on garde le test comme fait, la séance part du début
function placeEmpty() {
  (S.place = S.place || {}).fil = TODAY();
  S[PK()] = null;
  save();
  go('home');
}
// après chaque réponse : on monte, on redescend, ou l'opération s'arrête et la suivante commence
function placeNext(good, ms, it) {
  const P = Q.place,
    O = P.ops[P.k];
  if (!O || it.op !== O.op) return;
  const steps = PLACE_STEPS[O.op],
    push = x => {
      Q.items.push(x);
      Q.total = Q.items.length;
    };
  if (good) {
    P.ts.push(ms / 1000); // ton rythme (S.rh), réglé à la fin du test
    if (ms > placeSlow(it)) O.slow[O.ask] = 1;
  } else if (O.joker) {
    // le droit à l'erreur (une faute de frappe ?) : un autre calcul du même échelon
    O.joker = 0;
    return push(
      Object.assign(placeCalc(O.op, O.ask, it), { label: `${it.label.split(' · ')[0]} · encore une chance` })
    );
  }
  let done = false;
  if (O.down) {
    // on cherche entre le bas (lo, réussi ; -1 : rien) et l'échelon raté (hi), en coupant en deux
    if (good) O.lo = O.ask;
    else O.hi = O.ask;
    O.best = O.lo;
    if (O.hi - O.lo <= 1) done = true;
    else O.ask = (O.lo + O.hi) >> 1;
  } else if (good) {
    O.best = Math.max(O.best, O.ask);
    if (O.ask >= steps.length - 1) done = true;
    else O.ask++;
  } else if (O.ask === O.s && O.s > 0) {
    // raté dès le départ : l'échelle était trop haute ; on redescend en coupant en deux (3 calculs au plus)
    Object.assign(O, { down: true, lo: -1, hi: O.s, best: -1, ask: (O.s - 1) >> 1 });
  } else done = true;
  if (!done) return push(placeCalc(O.op, O.ask));
  P.k++;
  const N = P.ops[P.k];
  if (N) push(Object.assign(placeCalc(N.op, N.ask), { newOp: 1 }));
}
// à la fin : on valide ce qui est su (voir plus haut) ; renvoie le nombre d'unités validées
function placeDone() {
  const P = Q.place,
    okU = new Set(),
    frag = new Set(),
    stop = {};
  (S.place = S.place || {}).fil = TODAY();
  // ton rythme : le temps médian de tes bonnes réponses (avant : 3 s pour tout le monde, jusqu'à une Canard Race)
  if (S.rh == null && P.ts && P.ts.length >= 5) {
    const t = P.ts.slice().sort((a, b) => a - b);
    S.rh = Math.min(8, Math.max(0.6, t[t.length >> 1]));
  }
  S[PK()] = null; // le programme du jour est refait avec ce qu'on vient d'apprendre de toi
  for (const O of P.ops)
    PLACE_STEPS[O.op].forEach((st, i) => {
      if (i > O.best) return;
      for (const r of st.u) {
        okU.add(O.op + '|' + refT(O.op, r));
        if (O.slow && O.slow[i]) frag.add(O.op + '|' + refT(O.op, r));
      }
    });
  let n = 0;
  for (const e of FIL) {
    if (stop[e.op] || !isMine(e.op)) continue;
    if (e.type !== 'cp' && !okU.has(e.op + '|' + e.t)) {
      stop[e.op] = true;
      continue;
    }
    if (!isDone(e.id)) S.path[e.id] = { done: true, best: 1, bestTime: null };
    if (e.type !== 'cp' && LOF[e.op][unitEnd(e.op, e.t)].id === e.id) n++;
    if (e.type === 'd') placeMem(e.op, e.t, frag.has(e.op + '|' + e.t));
  }
  return n;
}
// l'écran de fin du test : par opération, ses 5 niveaux (pleins, commencés ou vides) et où tu commences
// (version 111 : avant, « Bel effort ! » et une liste de ratés, sans voir où on se situe)
function placeCard() {
  return myOps()
    .map(op => {
      const lv = NIV.map((nv, n) => {
          const us = nv.u.filter(([o]) => o === op);
          if (!us.length) return 'x';
          const k = us.filter(([o, r]) => unitDone(o, refT(o, r))).length;
          return k === us.length ? 'on' : k ? 'mi' : '';
        }),
        nx = FIL.find(e => e.op === op && e.type !== 'cp' && !isDone(e.id));
      return `<span class="pc-op">${pastille(op)}<span><b>${PREF_OPS.find(p => p[0] === op)[1]}</b><small>${nx ? 'Tu commences&nbsp;: ' + (op === 'x' ? `la table de ${nx.t}` : `«&nbsp;${uNameOf(op, nx.t)}&nbsp;»`) : 'Tout est validé'}</small></span><span class="pc-lv" aria-hidden="true">${lv.map(c => `<i class="${c}"></i>`).join('')}</span></span>`;
    })
    .join('');
}
// une unité validée par le test : ses calculs pas encore vus reçoivent une mémoire de « déjà su » (2 étoiles, à
// revoir dans 3 jours). Sans ça, la séance ne les révisait jamais (pas vus) et la porte de l'unité suivante restait
// fermée (« bien en tête : 0 sur 9 » juste après un test réussi) : 3 jours sans rien de nouveau (version 110).
function placeMem(op, t, fragile) {
  const T = TODAY(),
    keys = op === 'x' ? Array.from({ length: 9 }, (_, n) => ck(t, n + 2)) : uKeysOf(op, t),
    sc = fragile ? 2 : 3; // juste mais lent au test : fragile, à revoir dès demain
  for (const k of keys) {
    const f = S.facts[k] || (S.facts[k] = { ok: 0, err: 0, w: 0, box: null, next: null });
    // déjà vu avant aujourd'hui, raté au test, ou déjà plus solide : on garde sa mémoire ; juste au test : 3 jours aussi
    if (f.s != null && (f.lr !== T || f.box === 0 || f.s >= sc)) continue;
    Object.assign(f, { s: sc, df: 5, lr: T, box: memBox(sc), next: wkAdd(T, fragile ? 1 : 3) });
  }
}
