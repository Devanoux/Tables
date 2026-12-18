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

// ================= Test de départ (lots B8 et C4) =================
// Au tout début, un test d'environ 5 minutes place chacun au bon niveau, toutes opérations confondues : jamais de
// « choisis ta classe ». Il avance niveau par niveau (un ou deux calculs par unité). Un niveau est réussi avec au
// plus une erreur (aucune s'il est court) ; une réponse trop lente compte comme une erreur. Le test s'arrête à la fin
// du premier niveau raté. Sont validés : les niveaux réussis, et dans le niveau raté les unités réussies, chaque
// opération gardant son ordre (on ne saute pas une étape ratée). Leurs calculs ont reçu leur mémoire pendant le test.
// Une unité ratée n'est jamais validée ; sa première faute a droit à une 2e chance (un autre calcul, plus tard).
const PLACE = { ms: 10000 };
// (« Je débute » au premier lancement : S.place.skip, on ne le propose plus ; Réglages le garde)
const placeable = () => !(S.place && (S.place.fil || S.place.skip)) && filNiv() <= 1;
const placeMs = it => Math.max(PLACE.ms, opSlow(opKey(it.op, it.a, it.b, it.gap)) * 1500);
// (seulement les unités de tes opérations ; un niveau qui n'en a aucune est sauté)
function placeItems(niv) {
  const us = NIV[niv].u.filter(([op]) => isMine(op)),
    per = us.length <= 4 ? 2 : 1;
  return shuffle(
    us.flatMap(([op, ref]) =>
      Array.from({ length: per }, () =>
        Object.assign(
          uItemOf(op, refT(op, ref), `Test de départ · niveau ${niv + 1}`),
          // en ×, pas de × 11 ni × 12 dans le test (ils sont au niveau 5 : une faute sur 9 × 11 fermait la table de 9)
          op === 'x' ? { b: pickOne([2, 3, 4, 5, 6, 7, 8, 9]) } : {},
          { pu: op + '|' + refT(op, ref) }
        )
      )
    )
  );
}
// combien de calculs le test devrait encore poser après ce niveau (pour une barre qui n'avance que vers la fin)
const placeLeft = niv =>
  NIV.slice(niv + 1).reduce((n, nv) => {
    const k = nv.u.filter(([op]) => isMine(op)).length;
    return n + (k <= 4 ? 2 * k : k);
  }, 0);
function startPlace() {
  sfx('tap');
  let niv = 0,
    items = placeItems(0);
  while (!items.length && niv < NIV.length - 1) items = placeItems(++niv);
  startQuiz({
    title: 'Test de départ',
    items,
    hints: false,
    retry: false,
    timer: true,
    place: { niv, err: 0, allow: items.length >= 8 ? 1 : 0, best: niv - 1, res: {} }
  });
}
// après chaque réponse : le niveau continue, le suivant commence, ou le test s'arrête
function placeNext(good, ms, it) {
  const P = Q.place,
    ok = good && ms < placeMs(it);
  if (good) (P.ts = P.ts || []).push(ms / 1000); // ton rythme (S.rh), réglé à la fin du test
  // une première faute dans une unité (une faute de frappe, peut-être) : une 2e chance, avec un autre calcul de la
  // même unité à la fin du niveau ; c'est elle qui compte (audit v93 : une seule faute renvoyait au niveau 1)
  P.tried = P.tried || {};
  if (!ok && it.pu && !P.tried[it.pu]) {
    P.tried[it.pu] = 1;
    const [op, t] = it.pu.split('|');
    Q.items.push(
      Object.assign(uItemOf(op, +t, it.label), op === 'x' ? { b: pickOne([2, 3, 4, 5, 6, 7, 8, 9]) } : {}, {
        pu: it.pu
      })
    );
    Q.total = Q.items.length;
    return;
  }
  if (it.pu) P.res[it.pu] = P.res[it.pu] !== false && ok;
  if (!ok) P.err++;
  if (P.err > P.allow + 1) {
    Q.items.length = Q.i + 1; // trop d'erreurs dans ce niveau : on s'arrête là
    Q.total = Q.items.length;
    return;
  }
  if (Q.i < Q.items.length - 1) return;
  if (P.err > P.allow) return; // niveau raté : c'était le dernier calcul
  P.best = P.niv;
  let its = [];
  while (!its.length && P.niv < NIV.length - 1) {
    its = placeItems(++P.niv);
    if (!its.length) P.best = P.niv; // rien de tes opérations à ce niveau : il ne t'arrête pas
  }
  if (!its.length) return;
  Object.assign(P, { err: 0, allow: its.length >= 8 ? 1 : 0 });
  Q.items.push(...its);
  Q.total = Q.items.length;
}
// à la fin : on valide ce qui est su (voir plus haut) ; renvoie le nombre d'unités validées
function placeDone() {
  const P = Q.place,
    okU = new Set(),
    stop = {};
  (S.place = S.place || {}).fil = TODAY();
  // ton rythme : le temps médian de tes bonnes réponses (avant : 3 s pour tout le monde, jusqu'à une Canard Race)
  if (S.rh == null && P.ts && P.ts.length >= 5) {
    const t = P.ts.slice().sort((a, b) => a - b);
    S.rh = Math.min(8, Math.max(0.6, t[t.length >> 1]));
  }
  S[PK()] = null; // le programme du jour est refait avec ce qu'on vient d'apprendre de toi
  NIV.forEach((nv, n) =>
    nv.u.forEach(([op, ref]) => {
      const k = op + '|' + refT(op, ref);
      // une unité ratée n'est jamais validée, même dans un niveau réussi (audit v93)
      if ((n <= P.best && P.res[k] !== false) || (n === P.best + 1 && P.res[k])) okU.add(k);
    })
  );
  let n = 0;
  for (const e of FIL) {
    if (stop[e.op] || !isMine(e.op)) continue;
    if (e.type !== 'cp' && !okU.has(e.op + '|' + e.t)) {
      stop[e.op] = true;
      continue;
    }
    if (!isDone(e.id)) S.path[e.id] = { done: true, best: 1, bestTime: null };
    if (e.type !== 'cp' && LOF[e.op][unitEnd(e.op, e.t)].id === e.id) n++;
    if (e.type === 'd') placeMem(e.op, e.t);
  }
  return n;
}
// une unité validée par le test : ses calculs pas encore vus reçoivent une mémoire de « déjà su » (2 étoiles, à
// revoir dans 3 jours). Sans ça, la séance ne les révisait jamais (pas vus) et la porte de l'unité suivante restait
// fermée (« bien en tête : 0 sur 9 » juste après un test réussi) : 3 jours sans rien de nouveau (version 110).
function placeMem(op, t) {
  const T = TODAY(),
    keys = op === 'x' ? Array.from({ length: 9 }, (_, n) => ck(t, n + 2)) : uKeysOf(op, t);
  for (const k of keys) {
    const f = S.facts[k] || (S.facts[k] = { ok: 0, err: 0, w: 0, box: null, next: null });
    if (f.s != null) continue;
    Object.assign(f, { s: 3, df: 5, lr: T, box: memBox(3), next: wkAdd(T, 3) });
  }
}
