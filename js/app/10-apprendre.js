// Écran Apprendre : la table (ou l'étape d'addition, de soustraction) avec ses astuces et des exemples.

let curTable = 7,
  hide = false,
  learnLesson = null,
  learnRows = [];
function openLearn(t, lessonIdx) {
  curTable = t;
  learnLesson = lessonIdx;
  hide = false;
  $('hideSw').classList.remove('on');
  $('learnTitle').textContent = uName(t);
  const tip = $('learnTip');
  tip.style.setProperty('--uc', uColor(t));
  tip.innerHTML = `<b>${isX() ? 'Astuces pour la table de ' + t : 'La méthode'}</b><ul>${uTips(t)
    .map(s => `<li>${nbOp(s)}</li>`)
    .join('')}</ul>`;
  $('learnGo').textContent = lessonIdx == null ? "M'entraîner" : 'C’est parti pour le quiz';
  // les lignes : la table entière, ou 8 exemples de l'étape (du plus simple au plus dur pour les calculs de base)
  learnRows = isX() ? Array.from({ length: 12 }, (_, i) => ({ a: t, b: i + 1, op: 'x' })) : exampleRows(t);
  renderRows();
  go('learn');
}
function exampleRows(t) {
  const u = OPU[OP()][t - 1],
    seen = new Set(),
    r = [];
  for (let i = 0; r.length < 8 && i < 60; i++) {
    const it = u.f ? opItem(pickOne(u.f())) : opGen(OP(), u.sk),
      k = it.a + ',' + it.b;
    if (seen.has(k)) continue;
    seen.add(k);
    r.push(it);
  }
  return u.f ? r.sort((x, y) => opAns(x) - opAns(y)) : r;
}
function renderRows() {
  $('learnRows').innerHTML = learnRows
    .map(
      it =>
        `<button class="row ${hide ? 'hid' : ''}"><span class="l"><span>${(it.rest ? `${it.a} ÷ ${it.b}` : opQ(it)).replace(' = ', '&nbsp;=&nbsp;')}</span><span class="r">${opAns(it)}${it.rest ? '&nbsp;reste&nbsp;' + (it.a % it.b) : ''}</span></span><small class="ft">${tipOf(it).full}</small></button>`
    )
    .join('');
}
$('learnRows').onclick = e => {
  const r = e.target.closest('.row');
  if (!r) return;
  hide && r.classList.contains('hid') ? r.classList.remove('hid') : r.classList.toggle('open');
};
$('hideToggle').onclick = () => {
  hide = !hide;
  $('hideSw').classList.toggle('on', hide);
  renderRows();
};
$('learnGo').onclick = () => {
  const t = curTable,
    x = isX(),
    lab = (x ? 'Découverte · table de ' : 'Découverte · ') + (x ? t : uName(t).toLowerCase());
  if (learnLesson != null)
    startQuiz({
      lesson: learnLesson,
      title: 'Découverte',
      items: x
        ? Array.from({ length: 12 }, (_, n) => ({ a: t, b: n + 1, op: 'x', label: lab, flip: false }))
        : exampleRows(t)
            .concat(exampleRows(t))
            .slice(0, 10)
            .map(it => Object.assign(it, { label: lab })),
      hints: true,
      retry: true,
      discover: true
    });
  else
    startQuiz({
      title: uName(t),
      items: x
        ? shuffle(Array.from({ length: 12 }, (_, n) => ({ a: t, b: n + 1, op: 'x', label: 'Table de ' + t })))
        : itemsFor(uKeys(t), 12, uName(t)),
      hints: true,
      retry: true
    });
};
