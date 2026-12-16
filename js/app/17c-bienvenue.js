// Le premier lancement (4 écrans : pseudo, ce que tu veux travailler, ton temps par jour, le test de départ) et
// ces mêmes choix dans Réglages (« Ma séance »). Ils sont rangés dans S.pref ; le programme du jour s'en sert
// (17-programme.js : progNext, stepOp, fitTime).

// ce que tu veux travailler le plus (* : un peu de tout, c'est-à-dire ALL IN)
const PREF_OPS = [
  ['x', 'Multiplications', 'Les tables'],
  ['+', 'Additions', ''],
  ['-', 'Soustractions', ''],
  [':', 'Divisions', ''],
  ['*', 'Un peu de tout', 'All in : les quatre mélangées']
];
// ce que contient la séance selon le temps choisi (fitTime, 17-programme.js)
const PREF_MINS = {
  5: 'Tes révisions et une leçon.',
  10: 'Tes révisions, une leçon et un jeu.',
  15: 'Révisions, leçon, atelier, un mélange en jeu et le jeu du jour.',
  20: 'La séance complète, avec un deuxième jeu.'
};
const pastille = o =>
  o === '*'
    ? `<i class="ob-op all"><i>ALL<br />IN</i></i>`
    : `<i class="ob-op" style="--c:${OPCOL[o]}">${OPSYM[o]}</i>`;
const prefOpName = () => (PREF_OPS.find(p => p[0] === ((S.pref && S.pref.op) || '*')) || PREF_OPS[4])[1];
// la liste des opérations (premier lancement et Réglages) ; cur : le choix en cours
const opChoices = cur =>
  `<div class="ob-list" role="radiogroup">${PREF_OPS.map(
    ([o, n, d]) =>
      `<button role="radio" aria-checked="${o === cur}" data-po="${o}">${pastille(o)}<span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span>${o === cur ? svg('ok') : ''}</button>`
  ).join('')}</div>`;
const minChoices = cur =>
  `<div class="ob-seg" role="radiogroup">${PREF_MIN.map(
    m => `<button role="radio" aria-checked="${m === cur}" data-pm="${m}">${m}&nbsp;min</button>`
  ).join(
    ''
  )}</div><div class="ob-prev"><small>Ta séance</small><b>${cur}&nbsp;minutes</b><span>${PREF_MINS[cur]}</span></div>`;
// le choix d'opération est aussi celui du bouton du milieu : le parcours s'ouvre sur ce que tu as choisi
function applyPrefOp(o) {
  setOp(o === '*' ? 'all' : o);
}

// ---------- le premier lancement ----------
const OB = { i: 0, op: 'x', min: 10 };
function startOnb() {
  Object.assign(OB, { i: 0, op: (S.pref && S.pref.op) || 'x', min: prefMin() === 15 ? 10 : prefMin() });
  go('onb');
  onbShow();
}
function onbShow() {
  const dk = `<span class="ob-dk">${Duck.icon(Duck.skin())}</span>`;
  $('obBar').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i <= OB.i ? 'on' : ''}"></i>`).join('');
  $('obBack').hidden = OB.i === 0;
  $('obSkip').hidden = OB.i !== 3;
  $('obGo').textContent = OB.i === 3 ? 'Commencer le test' : 'Continuer';
  $('obStep').innerHTML = [
    () =>
      `${dk}<h2>Bienvenue&nbsp;! Comment tu t'appelles&nbsp;?</h2><p>Ce sera ton pseudo si tu joues en ligne avec tes amis.</p><div class="field"><input id="obName" class="nocase" maxlength="16" placeholder="Ton pseudo" autocomplete="nickname" enterkeyhint="next" value="${esc(S.name || $('nameIn').value || '')}" /></div><p class="err" id="obErr"></p>`,
    () =>
      `<h2>Qu'est-ce que tu veux travailler le plus&nbsp;?</h2><p>Ta séance en fera plus. Le reste revient quand même, pour ne rien oublier.</p>${opChoices(OB.op)}`,
    () =>
      `<h2>Combien de temps par jour&nbsp;?</h2><p>Ta séance s'adapte à ce temps. Tu pourras le changer dans Réglages.</p>${minChoices(OB.min)}`,
    () =>
      `${dk}<h2>Un petit test pour savoir où tu en es</h2><p>5 minutes de calculs, du plus facile au plus dur. Il s'arrête tout seul quand ça devient trop dur&nbsp;: c'est normal.</p>`
  ][OB.i]();
  if (OB.i === 0) setTimeout(() => $('obName')?.focus(), 250);
}
// à la fin : tes choix sont gardés, le programme du jour est refait avec eux
function onbEnd(test) {
  S.pref = { op: OB.op, min: OB.min };
  if (!test) (S.place = S.place || {}).skip = TODAY(); // « Je débute » : on ne propose plus le test
  S[PK()] = null;
  save();
  applyPrefOp(OB.op);
  go('home');
  if (test) startPlace();
}
$('obStep').addEventListener('click', e => {
  const o = e.target.closest('[data-po]'),
    m = e.target.closest('[data-pm]');
  if (!o && !m) return;
  sfx('tap');
  buzz(8);
  if (o) OB.op = o.dataset.po;
  if (m) OB.min = +m.dataset.pm;
  onbShow();
});
$('obStep').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'obName') $('obGo').click();
});
$('obGo').onclick = () => {
  if (OB.i === 0) {
    const err = setName($('obName').value);
    $('obErr').textContent = err;
    if (err) return;
  }
  sfx('tap');
  if (OB.i === 3) return onbEnd(true);
  OB.i++;
  onbShow();
};
$('obBack').onclick = () => {
  sfx('tap');
  OB.i = Math.max(0, OB.i - 1);
  onbShow();
};
$('obSkip').onclick = () => {
  sfx('tap');
  onbEnd(false);
};

// ---------- dans Réglages : « Ma séance » ----------
function renderPrefRows() {
  $('setPrefOp').textContent = prefOpName();
  $('setPrefMin').textContent = `${prefMin()} min`;
}
// une feuille avec les choix ; ta séance d'aujourd'hui est refaite si elle n'est pas commencée
function openPref(kind) {
  const P = S[PK()],
    started = P && P.d === TODAY() && P.steps.some(stepDone),
    note = started
      ? '<p class="mute ob-note">Ta séance d’aujourd’hui est commencée : le changement compte dès demain.</p>'
      : '';
  $('prefIn').innerHTML =
    kind === 'op'
      ? `<h2>Ce que tu travailles le plus</h2><p class="mute">Ta séance en fait plus, et le parcours s'ouvre dessus.</p>${opChoices((S.pref && S.pref.op) || '*')}${note}`
      : `<h2>Ton temps par jour</h2><p class="mute">Ta séance tient dans ce temps.</p>${minChoices(prefMin())}${note}`;
  $('prefSheet').classList.add('on');
  sfx('open');
}
$('prefIn').addEventListener('click', e => {
  const o = e.target.closest('[data-po]'),
    m = e.target.closest('[data-pm]');
  if (!o && !m) return;
  sfx('tap');
  buzz(8);
  S.pref = Object.assign({ op: '*', min: 15 }, S.pref);
  if (o) S.pref.op = o.dataset.po;
  if (m) S.pref.min = +m.dataset.pm;
  const P = S[PK()];
  if (!(P && P.d === TODAY() && P.steps.some(stepDone))) S[PK()] = null;
  save();
  if (o) {
    S.all = S.pref.op === '*';
    if (!S.all) {
      S.op = S.pref.op;
      L = buildL(S.op);
    }
    save();
    renderOpSw();
  }
  renderPrefRows();
  openPref(o ? 'op' : 'min');
});
$('prefOpBtn').onclick = () => openPref('op');
$('prefMinBtn').onclick = () => openPref('min');
$('placeBtn').onclick = () => {
  sfx('tap');
  go('home');
  startPlace();
};
