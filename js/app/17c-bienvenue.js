// Le premier lancement (4 écrans : ton pseudo, ce que tu veux travailler, ton temps par jour, le test de départ,
// puis l'œuf qui éclot : 17d-oeuf.js) et ces mêmes choix dans Réglages (« Ma séance »). Ils sont rangés dans
// S.pref ; la séance et les jeux restent dans les opérations choisies (myOps, 01-donnees.js ; les autres
// s'ajoutent d'un toucher au-dessus du parcours : 07-parcours.js) et le programme du jour tient dans
// le temps choisi (17-programme.js : BUDGET).

// ce que tu veux travailler : une ou plusieurs opérations
const PREF_OPS = [
  ['x', 'Multiplications', '7 × 8, les tables'],
  ['+', 'Additions', '8 + 7, 36 + 25'],
  ['-', 'Soustractions', '15 − 8, 72 − 37'],
  [':', 'Divisions', '56 ÷ 7, avec ou sans reste']
];
// ce que contient la séance selon le temps choisi (BUDGET, 17-programme.js)
const PREF_MINS = {
  5: 'Réviser et une leçon',
  10: 'Réviser, une leçon et un jeu',
  15: 'Réviser, une leçon, les anciennes et des jeux',
  20: 'Tout, avec plus de parties'
};
const pastille = o => `<i class="ob-op" style="--c:${OPCOL[o]}">${OPSYM[o]}</i>`;
// le résumé de Réglages : « Multiplications », « × + ÷ » ou « Tout »
const prefOpName = () => {
  const l = myOps();
  return l.length === OPLIST.length
    ? 'Tout'
    : l.length === 1
      ? PREF_OPS.find(p => p[0] === l[0])[1]
      : l.map(o => OPSYM[o]).join(' ');
};
// la liste des opérations à cocher (premier lancement et Réglages) ; cur : celles cochées
const opChoices = cur =>
  `<div class="ob-list" role="group" aria-label="Ce que tu veux travailler">${PREF_OPS.map(
    ([o, n, d]) =>
      `<button role="checkbox" aria-checked="${cur.includes(o)}" data-po="${o}">${pastille(o)}<span><b>${n}</b><small>${d}</small></span><i class="ob-ck" aria-hidden="true"></i></button>`
  ).join('')}</div>`;
const minChoices = cur =>
  `<div class="ob-seg" role="radiogroup">${PREF_MIN.map(
    m => `<button role="radio" aria-checked="${m === cur}" data-pm="${m}">${m}&nbsp;min</button>`
  ).join('')}</div><p class="ob-prev">${PREF_MINS[cur]}</p>`;
// cocher ou décocher une opération (il en reste toujours une)
const toggleOp = (l, o) => {
  const n = l.includes(o) ? l.filter(x => x !== o) : [...l, o];
  return n.length ? OPLIST.filter(x => n.includes(x)) : l;
};
// le bouton du milieu s'ouvre sur la première opération choisie (ou ALL IN si tu en as choisi plusieurs)
// (sans le petit bandeau du bouton du milieu : l'œuf ou le test arrive juste après)
function applyPrefOps() {
  const l = myOps();
  S.all = l.length > 1;
  S.op = l.includes(S.op) ? S.op : l[0];
  L = buildL(S.op);
  save();
  renderOpSw();
  go('home');
}

// ---------- le premier lancement ----------
const OB = { i: 0, ops: ['x'], min: 10 };
const OB_N = 4;
// S.onb : le premier lancement pas encore fini (audit v93 : fermer l'app après le pseudo sautait les autres
// questions) ; { i : l'écran où il s'est arrêté, ops, min : les choix déjà faits }. Il reprend là.
function startOnb() {
  const R = S.onb && typeof S.onb === 'object' ? S.onb : null;
  Object.assign(OB, {
    i: R ? Math.min(OB_N - 1, R.i | 0) : 0,
    ops: R && Array.isArray(R.ops) && R.ops.length ? R.ops : S.pref && S.pref.ops ? myOps() : ['x'],
    min: R && PREF_MIN.includes(R.min) ? R.min : prefMin() === 15 ? 10 : prefMin()
  });
  go('onb');
  onbShow();
}
function onbShow() {
  const egg = `<span class="ob-dk ob-egg">${eggSVG()}</span>`;
  $('obBar').innerHTML = Array.from(
    { length: OB_N },
    (_, i) => `<i class="${i <= OB.i ? 'on' : ''}"></i>`
  ).join('');
  $('obBack').hidden = OB.i === 0;
  $('obSkip').hidden = OB.i !== 3;
  $('obGo').textContent = OB.i === 3 ? 'Commencer le test' : 'Continuer';
  $('obGo').disabled = OB.i === 1 && !OB.ops.length;
  $('obStep').innerHTML = [
    () =>
      `${egg}<h2>Choisis ton pseudo</h2><p>C'est ton nom quand tu joues en ligne avec tes amis.</p><div class="field"><input id="obName" class="nocase" maxlength="16" placeholder="Ton pseudo" autocomplete="nickname" enterkeyhint="next" value="${esc(S.name || $('nameIn').value || '')}" /></div><p class="err" id="obErr"></p>`,
    () =>
      `<h2>Tu veux travailler quoi&nbsp;?</h2><p>Une ou plusieurs. Tu pourras en ajouter plus tard.</p>${opChoices(OB.ops)}`,
    () =>
      `<h2>Combien de minutes par jour&nbsp;?</h2><p>Ta séance du jour tient dans ce temps.</p>${minChoices(OB.min)}`,
    () =>
      `${egg}<h2>Un petit test pour savoir où tu en es&nbsp;?</h2><p>5 minutes, du plus facile au plus dur. Il s'arrête tout seul quand ça devient trop dur&nbsp;: c'est normal.</p>`
  ][OB.i]();
  if (OB.i === 0) setTimeout(() => $('obName')?.focus(), 250);
}
// à la fin : tes choix sont gardés, le programme du jour est refait avec eux, puis l'œuf (17d-oeuf.js)
// attend sur l'accueil : il éclot dès qu'on y arrive (tout de suite, ou après le test)
function onbEnd(test) {
  S.pref = { ops: [...OB.ops], min: OB.min };
  delete S.onb;
  if (!test) (S.place = S.place || {}).skip = TODAY(); // « Je débute » : on ne propose plus le test
  if (!Duck.hatched()) S.egg = 1;
  S[PK()] = null;
  save();
  eggHold = test; // avec le test, l'œuf attend la fin du test
  applyPrefOps();
  if (test) startPlace();
  eggHold = false;
}
$('obStep').addEventListener('click', e => {
  const o = e.target.closest('[data-po]'),
    m = e.target.closest('[data-pm]');
  if (!o && !m) return;
  sfx('tap');
  buzz(8);
  if (o) OB.ops = toggleOp(OB.ops, o.dataset.po);
  if (m) OB.min = +m.dataset.pm;
  if (S.onb) onbKeep();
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
  onbKeep();
  onbShow();
};
// on garde où on en est, au cas où l'app serait fermée avant la fin
function onbKeep() {
  S.onb = { i: OB.i, ops: [...OB.ops], min: OB.min };
  save();
}
$('obBack').onclick = () => {
  sfx('tap');
  OB.i = Math.max(0, OB.i - 1);
  onbKeep();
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
    note = started ? '<p class="mute ob-note">Ça compte dès demain.</p>' : '';
  $('prefIn').innerHTML =
    kind === 'op'
      ? `<h2>À travailler</h2><p class="mute">Ta séance du jour mélange ce que tu coches.</p>${opChoices(myOps())}${note}`
      : `<h2>Temps par jour</h2><p class="mute">Ta séance tient dans ce temps.</p>${minChoices(prefMin())}${note}`;
  $('prefSheet').classList.add('on');
  sfx('open');
}
$('prefIn').addEventListener('click', e => {
  const o = e.target.closest('[data-po]'),
    m = e.target.closest('[data-pm]');
  if (!o && !m) return;
  sfx('tap');
  buzz(8);
  S.pref = Object.assign({ min: 15 }, S.pref);
  if (o) S.pref.ops = toggleOp(myOps(), o.dataset.po);
  if (m) S.pref.min = +m.dataset.pm;
  const P = S[PK()];
  if (!(P && P.d === TODAY() && P.steps.some(stepDone))) S[PK()] = null;
  save();
  if (o) renderOpSw(); // le bouton du milieu revient sur une opération choisie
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
