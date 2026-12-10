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
function hardFacts() {
  return Object.entries(S.facts)
    .filter(
      ([k, f]) =>
        (f.err > 0 && (f.box ?? 0) < 3 && !/^(1x|10x)|x(1|10)$/.test(k)) || (f.err > 0 && (f.box ?? 0) === 0)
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
function renderTrain() {
  const pool = trainPool(),
    due = toTrain(),
    hard = hardFacts(),
    go_ = $('trainGo');
  $('trainTables').innerHTML = Array.from(
    { length: TMAX },
    (_, i) => `<button data-t="${i + 1}" style="background:${COLORS[i + 1]}">${i + 1}</button>`
  ).join('');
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
    go_.textContent = n ? 'Réviser mes erreurs' : 'Entraînement mélangé';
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
          [a, b] = k.split('x').map(Number),
          lv = f.box ?? 0;
        return `<button class="hrow" data-k="${k}"><b>${a} × ${b}</b><small>raté ${f.err} fois${f.src ? '<br>dernière fois : ' + f.src + (f.eday ? ', ' + DAYTXT(f.eday) : '') : ''}</small><span class="st" aria-label="${lv} étoile${lv > 1 ? 's' : ''} sur 5">${[1, 2, 3, 4, 5].map(n => star(n <= lv)).join('')}</span><span class="tip2"><b>${a} × ${b} = ${a * b}</b> · ${esc(tipFor(a, b).full)}</span></button>`;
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
    title: 'Entraînement',
    src: 'Entraînement',
    items: shuffle(
      Array.from({ length: 12 }, (_, n) => ({ a: t, b: n + 1, label: 'Révision · table de ' + t }))
    ),
    hints: true,
    retry: true
  });
};
$('trainGo').onclick = () => {
  const hard = hardFacts(),
    rest = pickWeak(
      trainPool().filter(k => !hard.includes(k)),
      15
    );
  const keys = [...hard.slice(0, 15), ...rest].slice(0, 15);
  if (keys.length)
    startQuiz({
      title: 'Entraînement',
      src: 'Entraînement',
      items: shuffle(keys.map(k => item(k, hard.includes(k) ? 'Calcul difficile' : 'Entraînement'))),
      hints: true,
      retry: true
    });
};
