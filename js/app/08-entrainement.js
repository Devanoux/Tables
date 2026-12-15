// Entraînement personnalisé sur les calculs difficiles.

// Calculs difficiles : ratés au moins une fois et pas encore remontés à 3 étoiles
const DAYTXT = d =>
  d === TODAY()
    ? "aujourd'hui"
    : d === YEST()
      ? 'hier'
      : d
        ? 'le ' + d.slice(8, 10) + '/' + d.slice(5, 7)
        : '';
// op « * » : les calculs difficiles des quatre opérations
function hardFacts(op = OP()) {
  return Object.entries(S.facts)
    .filter(
      ([k, f]) =>
        mine(k, op) &&
        ((f.err > 0 && (f.box ?? 0) < 3 && !/^(1x|10x)|x(1|10)$/.test(k)) ||
          (f.err > 0 && (f.box ?? 0) === 0))
    )
    .sort(
      (a, b) =>
        (a[1].box ?? 0) - (b[1].box ?? 0) ||
        (b[1].eday || '').localeCompare(a[1].eday || '') ||
        b[1].err - a[1].err
    )
    .map(x => x[0]);
}
let hardAll = false;
// le calcul à montrer pour une clé (une compétence : le dernier calcul raté)
const hardItem = (k, f) => {
  if (!isSkill(k)) {
    const op = keyOp(k),
      [a, b] = k.split(op === 'x' ? 'x' : op).map(Number);
    return { a, b, op };
  }
  return f.ex ? opExItem(k, f) : opGen(keyOp(k), k.split('@')[1]);
};
function renderTrain() {
  $('trainDk').innerHTML = Duck.icon(Duck.skin());
  const pool = trainPool(),
    due = toTrain(),
    hard = hardFacts(),
    go_ = $('trainGo');
  $('trainTables').innerHTML = Array.from({ length: UMAX() }, (_, i) =>
    isX() || isDone(`${OPPRE[OP()]}${i + 1}-d`)
      ? `<button data-t="${i + 1}" style="background:${uColor(i + 1)}" ${isX() ? '' : `class="wide" aria-label="${uName(i + 1)}"`}>${isX() ? i + 1 : OPU[OP()][i].ex.replace(' = 100', '')}</button>`
      : ''
  ).join('');
  $('trainPickT').hidden = !$('trainTables').innerHTML;
  // C5 : une séance qui mélange les opérations, dès qu'on en a vu au moins deux
  const ops = new Set(trainPool('*').map(keyOp));
  $('trainMix').hidden = ops.size < 2;
  $('trainMixTxt').textContent = `15 calculs : ${OPLIST.filter(o => ops.has(o))
    .map(o => OPNAME[o].toLowerCase())
    .join(', ')
    .replace(/, ([^,]*)$/, ' et $1')}, les plus fragiles d'abord`;
  $('trainPickT').textContent = isX() ? 'Réviser une table' : 'Réviser une étape';
  if (!pool.length) {
    $('trainN').textContent = '0';
    $('trainTxt').textContent =
      "Rien à réviser pour l'instant. Fais ta première leçon du parcours ou joue à un jeu : tes erreurs arriveront ici.";
    go_.disabled = true;
  } else {
    go_.disabled = false;
    const n = hard.length;
    $('trainN').textContent = n;
    $('trainTxt').textContent = n
      ? `calcul${n > 1 ? 's' : ''} difficile${n > 1 ? 's' : ''} à retravailler. Une séance : 15 calculs, les plus fragiles d'abord (environ 3 minutes).`
      : due.length
        ? 'Aucune erreur à corriger ! Une séance garde en tête les calculs que tu as appris.'
        : "Tout est à jour. Tu peux quand même t'entraîner pour consolider.";
    go_.textContent = n ? 'Réviser mes erreurs' : 'Révision mélangée';
  }
  $('hardTitle').textContent = hard.length
    ? `Tes calculs difficiles (${hard.length})`
    : 'Tes calculs difficiles';
  if (!hard.length) {
    $('hardList').innerHTML =
      '<div class="hempty">Aucun pour le moment. Bravo ! Dès que tu rates un calcul, il apparaît ici avec l\'endroit où tu l\'as raté.</div>';
    return;
  }
  const show = hardAll ? hard : hard.slice(0, 6);
  $('hardList').innerHTML =
    show
      .map(k => {
        const f = S.facts[k],
          it = hardItem(k, f),
          lv = f.box ?? 0;
        return `<button class="hrow" data-k="${k}"><b>${opLabel(k, f)}</b><small>${isSkill(k) ? esc(opSkName(keyOp(k), k.split('@')[1])) + ' · ' : ''}raté ${f.err} fois${f.src ? '<br>dernière fois : ' + f.src + (f.eday ? ', ' + DAYTXT(f.eday) : '') : ''}</small><span class="st" aria-label="${lv} étoile${lv > 1 ? 's' : ''} sur 5">${[1, 2, 3, 4, 5].map(n => star(n <= lv)).join('')}</span><span class="tip2"><b>${opFull(it)}</b> · ${esc(tipOf(it).full)}</span></button>`;
      })
      .join('') +
    (hard.length > 6
      ? `<button class="btn soft" id="hardMore">${hardAll ? 'Voir moins' : 'Voir les ' + hard.length}</button>`
      : '');
}
$('hardList').onclick = e => {
  if (e.target.closest('#hardMore')) {
    hardAll = !hardAll;
    renderTrain();
    return;
  }
  const r = e.target.closest('.hrow');
  if (r) {
    r.classList.toggle('open');
    sfx('tap');
  }
};
$('trainTables').onclick = e => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  const t = +b.dataset.t;
  startQuiz({
    title: 'Révision',
    src: 'Révision',
    items: isX()
      ? shuffle(
          Array.from({ length: 12 }, (_, n) => ({
            a: t,
            b: n + 1,
            op: 'x',
            label: 'Révision · table de ' + t
          }))
        )
      : itemsFor(uKeys(t), 12, 'Révision · ' + uName(t).toLowerCase()),
    hints: true,
    retry: true
  });
};
// les calculs à réviser d'une opération : les difficiles, puis les plus fragiles
function revKeys(op) {
  const hard = hardFacts(op),
    rest = pickWeak(
      trainPool(op).filter(k => !hard.includes(k)),
      15
    );
  return [...hard.slice(0, 15), ...rest].slice(0, 15);
}
// op « * » : la révision mélangée des quatre opérations (C5), chacune à tour de rôle
function startRevision(op = OP()) {
  const hard = hardFacts(op);
  let keys = op !== '*' ? revKeys(op) : [];
  if (op === '*') {
    const per = OPLIST.map(revKeys).filter(l => l.length);
    for (let i = 0; keys.length < 15 && per.some(l => l[i]); i++)
      for (const l of per) if (l[i] && keys.length < 15) keys.push(l[i]);
  }
  // peu de calculs (des compétences surtout) : elles reviennent plusieurs fois, avec de nouveaux nombres
  while (keys.length && keys.length < 15) keys = keys.concat(keys).slice(0, 15);
  if (keys.length)
    startQuiz({
      title: 'Révision',
      src: 'Révision',
      items: shuffle(keys.map(k => item(k, hard.includes(k) ? 'Calcul difficile' : 'Révision'))),
      hints: true,
      retry: true
    });
}
$('trainGo').onclick = () => startRevision();
$('trainMix').onclick = () => {
  sfx('tap');
  startRevision('*');
};
