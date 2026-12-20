// Choix des calculs : tables permises dans les jeux, priorité des calculs à revoir.

// Jeux : les tables de base (1 à 10) toujours, celles d'après seulement une fois vues dans le parcours,
// sauf si on choisit d'aller plus loin (réglage « Tables après 10 »)
const seenMax = () => {
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (isDone(`t${t}-d`)) m = t;
  return m;
};
const gameMax = () => (S.beyond ? TMAX : seenMax());
// les calculs des unités déjà découvertes dans le parcours (tables vues, étapes vues) ; op « * » : toutes
const known = (op = POOL()) => {
  const s = new Set();
  for (const o of op === '*' ? myOps() : [op])
    for (let t = 1; t <= umaxOf(o); t++)
      if (isDone(`${OPPRE[o]}${t}-d`)) for (const k of uKeysOf(o, t)) s.add(k);
  return [...s];
};

// Priorité d'un calcul : près d'être oublié (memoire.js), raté et pas encore rattrapé, erreurs passées → passe devant
function prio(k) {
  const f = S.facts[k];
  if (!f || f.s == null) return 4 + Math.random() * 1.5;
  return (
    (1 - memR(f, TODAY())) * 12 + (f.box === 0 ? 3 : 0) + Math.min(f.w || 0, 6) * 0.5 + Math.random() * 1.5
  );
}
const pickWeak = (keys, n) =>
  keys
    .map(k => [k, prio(k)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(x => x[0]);
// un calcul à partir de sa clé (pour une compétence : un nouveau calcul, ou le dernier raté)
const item = (k, label) => Object.assign(opItem(k, S.facts[k]), { label });
// les calculs de l'opération choisie (op « * » : des quatre opérations, comme en ALL IN)
const mine = (k, op = POOL()) => {
  const o = keyOp(k);
  if (op === '*' ? !isMine(o) : o !== op) return false; // « * » : seulement tes opérations
  if (o !== 'x') return true;
  const [a, b] = k.split('x').map(Number);
  return a >= 1 && b >= 1 && a <= TMAX && b <= TMAX;
};
// Pool de l'entraînement : les unités vues dans le parcours + tous les calculs déjà joués (jeux compris)
function trainPool(op = POOL()) {
  const s = new Set(known(op));
  for (const [k, f] of Object.entries(S.facts)) if (f.box != null && mine(k, op)) s.add(k);
  return [...s];
}
const toTrain = () =>
  trainPool().filter(k => {
    const f = S.facts[k];
    return !f || f.box == null || !f.next || f.next <= TODAY();
  });
// la signature d'un calcul : 7 + 8 et 8 + 7 sont le même (le quiz retourne les calculs une fois sur deux)
function itSig(it) {
  const op = it.op || 'x',
    [a, b] = opComm(op) && !it.gap ? [Math.min(it.a, it.b), Math.max(it.a, it.b)] : [it.a, it.b];
  return `${a}${op}${b}${it.gap ? 'g' : ''}${it.rest ? 'r' : ''}`;
}
// n calculs pour une liste de clés : les plus fragiles d'abord ; une compétence peut revenir plusieurs fois, mais
// avec un calcul différent à chaque fois. Avant (v113), une compétence redonnait son dernier calcul raté une fois
// sur deux : le même calcul pouvait revenir 3 fois de suite, surtout en addition.
function itemsFor(keys, n, label) {
  const ks = pickWeak(keys, n),
    sk = keys.filter(isSkill),
    more = shuffle(keys.slice());
  // pas assez de calculs : une compétence (un nouveau calcul à chaque fois), sinon on refait le tour de la liste
  for (let j = 0; ks.length < n && keys.length; j++) ks.push(sk.length ? pickOne(sk) : more[j % more.length]);
  const seen = new Set();
  return ks.map(k => {
    const lab = typeof label === 'function' ? label(k) : label;
    let it = item(k, lab);
    for (let i = 0; seen.has(itSig(it)) && i < 20; i++) it = item(k, lab);
    seen.add(itSig(it));
    return it;
  });
}
// jamais deux fois le même calcul de suite (une étape qui a peu de calculs les redonne, mais pas à la suite)
// (version 118 : reconstruit dans l'ordre mélangé ; avant, avec 2 ou 3 calculs différents, le même revenait souvent
// deux fois de suite)
function noRepeat(items) {
  const rest = items.slice(),
    out = [];
  while (rest.length) {
    const last = out.length ? itSig(out[out.length - 1]) : null,
      n = {};
    for (const x of rest) n[itSig(x)] = (n[itSig(x)] || 0) + 1;
    // un calcul qui reviendrait forcément deux fois de suite plus tard passe d'abord ; sinon le premier différent
    let j = rest.findIndex(x => itSig(x) !== last && n[itSig(x)] * 2 > rest.length);
    if (j < 0) j = rest.findIndex(x => itSig(x) !== last);
    out.push(rest.splice(Math.max(0, j), 1)[0]);
  }
  items.splice(0, items.length, ...out);
  return items;
}
