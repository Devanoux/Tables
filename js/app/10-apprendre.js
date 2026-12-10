// Écran Apprendre : la table affichée avec ses astuces.

let curTable = 7,
  hide = false,
  learnLesson = null;
function openLearn(t, lessonIdx) {
  curTable = t;
  learnLesson = lessonIdx;
  hide = false;
  $('hideSw').classList.remove('on');
  $('learnTitle').textContent = 'Table de ' + t;
  const tip = $('learnTip');
  tip.style.background = COLORS[t];
  tip.innerHTML = `<b>Astuces pour la table de ${t}</b><ul>${TIPS[t].map(s => `<li>${s}</li>`).join('')}</ul>`;
  $('learnGo').textContent = lessonIdx == null ? "M'entraîner sur cette table" : 'Je suis prêt, au quiz !';
  renderRows();
  go('learn');
}
function renderRows() {
  $('learnRows').innerHTML = Array.from(
    { length: 12 },
    (_, i) =>
      `<button class="row ${hide ? 'hid' : ''}"><span class="l"><span>${curTable} × ${i + 1}</span><span class="r">${curTable * (i + 1)}</span></span><small class="ft">${tipFor(curTable, i + 1).full}</small></button>`
  ).join('');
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
  const t = curTable;
  if (learnLesson != null)
    startQuiz({
      lesson: learnLesson,
      title: 'Découverte',
      items: Array.from({ length: 12 }, (_, n) => ({
        a: t,
        b: n + 1,
        label: 'Découverte · table de ' + t,
        flip: false
      })),
      hints: true,
      retry: true,
      discover: true
    });
  else
    startQuiz({
      title: 'Table de ' + t,
      items: shuffle(Array.from({ length: 12 }, (_, n) => ({ a: t, b: n + 1, label: 'Table de ' + t }))),
      hints: true,
      retry: true
    });
};
