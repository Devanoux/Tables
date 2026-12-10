// Choix des calculs : tables permises dans les jeux, priorité des calculs à revoir.

// Jeux : les tables de base (1 à 10) toujours, celles d'après seulement une fois vues dans le parcours,
// sauf si on choisit d'aller plus loin (réglage « Tables pas encore vues »)
const seenMax = () => {
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (isDone(`t${t}-d`)) m = t;
  return m;
};
const gameMax = () => (S.beyond ? TMAX : seenMax());
const known = () => {
  const s = new Set();
  for (let t = 1; t <= TMAX; t++) if (isDone(`t${t}-d`)) for (let n = 1; n <= 12; n++) s.add(ck(t, n));
  return [...s];
};

// Priorité d'un calcul : niveau bas, « à revoir aujourd'hui », erreurs passées → passe devant
function prio(k) {
  const f = S.facts[k];
  if (!f || f.box == null) return 4 + Math.random() * 1.5;
  const due = !f.next || f.next <= TODAY();
  return (5 - f.box) * 2 + (due ? 3 : -4) + Math.min(f.w || 0, 6) * 0.5 + Math.random() * 1.5;
}
const pickWeak = (keys, n) =>
  keys
    .map(k => [k, prio(k)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(x => x[0]);
const item = (k, label) => {
  const [a, b] = k.split('x').map(Number);
  return Math.random() < 0.5 ? { a, b, label } : { a: b, b: a, label };
};
// Pool de l'entraînement : les tables vues dans le parcours + tous les calculs déjà joués (jeux compris)
function trainPool() {
  const s = new Set(known());
  for (const [k, f] of Object.entries(S.facts))
    if (f.box != null) {
      const [a, b] = k.split('x').map(Number);
      if (a >= 1 && b >= 1 && a <= TMAX && b <= TMAX) s.add(k);
    }
  return [...s];
}
const toTrain = () =>
  trainPool().filter(k => {
    const f = S.facts[k];
    return !f || f.box == null || !f.next || f.next <= TODAY();
  });
