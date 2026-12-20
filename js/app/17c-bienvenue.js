// Le premier lancement (8 écrans, voir plus bas, puis l'œuf qui éclot : 17d-oeuf.js) et ces mêmes choix dans Réglages (« Ma séance »). Ils sont rangés dans
// S.pref ; la séance et les jeux restent dans les opérations choisies (myOps, 01-donnees.js ; on les change dans
// Réglages, « Ma séance ») et le programme du jour tient dans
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
// Version 111 (« des questions plus précises, une app adaptée à chacun ») : 8 écrans, l'œuf en haut de chacun, qui se
// fend un peu plus à chaque réponse.
//   0. l'accueil (et « J'ai déjà une copie de ma progression »)   4. le temps par jour (S.pref.min)
//   1. ce que tu veux faire (S.pref.goal)                        5. le chrono (S.pref.calm), les sons, les vibrations
//   2. les opérations (S.pref.ops)                               6. ton pseudo (S.name)
//   3. le plus dur que tu fais de tête (S.place.seed)            7. le test de départ, qui part de l'écran 3
// Avec « Pas encore » partout à l'écran 3, pas de test : on commence au début (l'écran 7 est sauté).

// ce que tu veux faire : les opérations cochées d'avance à l'écran 2 (et un petit effet sur la séance : 17-programme.js)
const GOALS = [
  ['tables', 'Apprendre mes tables', 'Les multiplications, une table après l’autre', ['x']],
  ['vite', 'Calculer plus vite de tête', 'Plus de jeux de vitesse', ['x', '+', '-', ':']],
  ['bases', 'Revoir les bases', 'Additions, soustractions, tables', ['+', '-', 'x']],
  ['forme', 'Garder la forme', 'Revoir souvent ce que tu sais', ['x', '+', '-', ':']]
];
const GOAL_ICO = {
  tables: '<path d="M6 6l12 12M18 6L6 18"/>',
  vite: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  bases: '<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5"/>',
  forme: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
};
// l'échelle : le plus dur que tu fais de tête sans hésiter ; [le calcul, l'échelon du test de départ où il est
// (PLACE_STEPS, 17b-mon-programme.js)]. Le test commence à cet échelon pour cette opération ; ceux d'avant sont
// comptés comme sus. (version 113 : les exemples vont vraiment du plus facile au plus dur ; avant, « 36 + 25 » valait
// « 47 + 38 », et « 72 − 37 » était plus dur que « 100 − 46 », placé après)
const LADDER = {
  x: [
    ['3 × 8', 1],
    ['6 × 7', 3],
    ['8 × 9', 5],
    ['12 × 7', 7]
  ],
  '+': [
    ['8 + 5', 0],
    ['47 + 8', 2],
    ['47 + 38', 5],
    ['356 + 478', 7]
  ],
  '-': [
    ['13 − 6', 0],
    ['43 − 8', 2],
    ['72 − 37', 5],
    ['803 − 278', 7]
  ],
  ':': [
    ['35 ÷ 5', 1],
    ['24 ÷ 4', 2],
    ['56 ÷ 7', 3],
    ['144 ÷ 12', 8]
  ]
};
const MIN_NAME = { 5: 'Un petit peu', 10: 'Tranquille', 15: 'Sérieux', 20: 'À fond' };
const OB = { i: 0, goal: null, ops: ['x'], seed: {}, min: 10, calm: false };
const OB_N = 8;
// le test a lieu si au moins une opération n'est pas à « Pas encore »
const obTest = () => OB.ops.some(o => OB.seed[o] > 0);
const obLast = () => (obTest() ? 7 : 6);
// S.onb : le premier lancement pas encore fini (audit v93) ; { i : l'écran où il s'est arrêté, et les choix déjà
// faits }. Il reprend là, même après avoir fermé l'app.
function startOnb() {
  const R = S.onb && typeof S.onb === 'object' ? S.onb : null;
  Object.assign(OB, {
    i: R ? Math.min(OB_N - 1, R.i | 0) : 0,
    goal: (R && R.goal) || null,
    ops: R && Array.isArray(R.ops) && R.ops.length ? R.ops : S.pref && S.pref.ops ? myOps() : ['x'],
    seed: (R && R.seed) || {},
    min: R && PREF_MIN.includes(R.min) ? R.min : prefMin() === 15 ? 10 : prefMin(),
    calm: !!(R && R.calm)
  });
  OB.i = Math.min(OB.i, obLast());
  go('onb');
  onbShow();
}
// l'œuf du haut : k fentes (sur les 4 de l'éclosion), la dernière se dessine
function obEgg(big) {
  const k = Math.min(EGG_CRACKS.length, Math.floor((OB.i * EGG_CRACKS.length) / (obLast() + 1))),
    cr = EGG_CRACKS.slice(0, k)
      .map(
        (d, i) =>
          `<path class="${i === k - 1 ? 'ob-new' : ''}" d="${d}" fill="none" stroke="#A88452" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`
      )
      .join('');
  return `<span class="ob-egg${big ? ' big' : ''}" style="--glow:${0.15 + k * 0.17}">${eggSVG().replace('</svg>', cr + '</svg>')}</span>`;
}
// un petit cadran : la part de 20 minutes
const minDial = m => {
  const r = 9,
    c = 2 * Math.PI * r;
  return `<svg class="ob-dial" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}"/><circle cx="12" cy="12" r="${r}" stroke-dasharray="${(c * m) / 20} ${c}" transform="rotate(-90 12 12)"/></svg>`;
};
const ico = d =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const OB_SCREENS = [
  () =>
    `${obEgg(true)}<h2>Ton canard est dans cet œuf</h2><p>Quelques questions pour faire ta séance sur mesure, et il éclot.</p><button class="ob-link" id="obCopy">J'ai déjà une copie de ma progression</button>`,
  () =>
    `${obEgg()}<h2>Qu'est-ce que tu veux faire&nbsp;?</h2><p>Choisis ce qui te ressemble le plus.</p><div class="ob-list" role="radiogroup">${GOALS.map(
      ([g, n, d]) =>
        `<button role="radio" aria-checked="${OB.goal === g}" data-goal="${g}"><i class="ob-gi">${ico(GOAL_ICO[g])}</i><span><b>${n}</b><small>${d}</small></span><i class="ob-ck" aria-hidden="true"></i></button>`
    ).join('')}</div>`,
  () =>
    `${obEgg()}<h2>On travaille quoi&nbsp;?</h2><p>Une ou plusieurs. Tu pourras changer dans Réglages.</p><div class="ob-tiles" role="group" aria-label="Ce que tu veux travailler">${PREF_OPS.map(
      ([o, n, d]) =>
        `<button role="checkbox" aria-checked="${OB.ops.includes(o)}" data-po="${o}" style="--c:${OPCOL[o]}"><i class="ob-sym">${OPSYM[o]}</i><b>${n}</b><small>${d}</small><i class="ob-ck" aria-hidden="true"></i></button>`
    ).join('')}</div>`,
  () =>
    `${obEgg()}<h2>Le plus dur que tu fais de tête</h2><p>Sans hésiter, sans compter sur tes doigts. Le test partira de là.</p>${OB.ops
      .map(
        o =>
          `<div class="ob-lad" role="radiogroup" aria-label="${PREF_OPS.find(p => p[0] === o)[1]}"><span class="ob-ln">${pastille(o)}${PREF_OPS.find(p => p[0] === o)[1]}</span><div>${[
            'Pas encore',
            ...LADDER[o].map(r => r[0])
          ]
            .map(
              (t, r) =>
                `<button role="radio" aria-checked="${OB.seed[o] === r}" data-seed="${o}|${r}"${r ? '' : ' class="no"'}>${t.replace(/ /g, '&nbsp;')}</button>`
            )
            .join('')}</div></div>`
      )
      .join('')}`,
  () =>
    `${obEgg()}<h2>Combien de temps par jour&nbsp;?</h2><p>Ta séance du jour tient dans ce temps.</p><div class="ob-mins" role="radiogroup">${PREF_MIN.map(
      m =>
        `<button role="radio" aria-checked="${m === OB.min}" data-pm="${m}">${minDial(m)}<b>${m}&nbsp;min</b><span>${MIN_NAME[m]}</span><small>${PREF_MINS[m]}</small></button>`
    ).join('')}</div>`,
  () =>
    `${obEgg()}<h2>Le chrono, pour toi c'est…</h2><p>Tu pourras changer dans Réglages.</p><div class="ob-list" role="radiogroup">${[
      [0, 'Ça me motive', 'Tu vois ton temps et tu fais des courses.', 'flag'],
      [1, 'Ça me stresse', 'Pas de chrono ni de course&nbsp;: tu prends ton temps.', 'bulb']
    ]
      .map(
        ([c, n, d, k]) =>
          `<button role="radio" aria-checked="${OB.calm === !!c}" data-calm="${c}"><i class="ob-gi">${svg(k)}</i><span><b>${n}</b><small>${d}</small></span><i class="ob-ck" aria-hidden="true"></i></button>`
      )
      .join(
        ''
      )}</div><div class="slist ob-snd"><button data-snd><span>Sons</span><span class="sw"></span></button><button data-vib><span>Vibrations</span><span class="sw"></span></button></div>`,
  () =>
    `${obEgg()}<h2>Comment on t'appelle&nbsp;?</h2><p>Ton pseudo, pour ton canard et pour jouer en ligne avec tes amis.</p><div class="field"><input id="obName" class="nocase" maxlength="16" placeholder="Ton pseudo" autocomplete="nickname" enterkeyhint="next" value="${esc(S.name || $('nameIn').value || '')}" /></div><p class="err" id="obErr"></p>`,
  () =>
    `${obEgg()}<h2>On vérifie en quelques calculs</h2><p>Une opération à la fois, de plus en plus dur, à partir de ce que tu as touché. Tu as droit à une erreur par opération&nbsp;; à la deuxième, on passe à la suivante&nbsp;: c'est normal. ${OB.calm ? 'Pas de chrono&nbsp;: prends ton temps.' : 'Un calcul juste compte, même lent.'}</p>`
];
function onbShow() {
  const last = obLast();
  $('obBar').innerHTML = Array.from(
    { length: last },
    (_, i) => `<i class="${i < OB.i ? 'on' : ''}"></i>`
  ).join('');
  $('obBar').hidden = OB.i === 0;
  $('obBack').hidden = OB.i === 0;
  $('obSkip').hidden = OB.i !== 7;
  $('obGo').textContent =
    OB.i === 0
      ? "C'est parti"
      : OB.i === 7
        ? 'Commencer le test'
        : OB.i === last
          ? 'Faire éclore mon œuf'
          : 'Continuer';
  $('obGo').disabled =
    (OB.i === 1 && !OB.goal) ||
    (OB.i === 2 && !OB.ops.length) ||
    (OB.i === 3 && OB.ops.some(o => OB.seed[o] == null));
  // un nouvel écran glisse et l'œuf se fend ; un choix sur le même écran ne rejoue pas ces animations
  const st = $('obStep'),
    fresh = OB.i !== onbShow.at;
  onbShow.at = OB.i;
  st.innerHTML = OB_SCREENS[OB.i]().replace(fresh ? /^$/ : /ob-new/g, '');
  st.classList.remove('ob-in');
  if (fresh) {
    scrollTo(0, 0);
    document.scrollingElement && (document.scrollingElement.scrollTop = 0);
    void st.offsetWidth;
    st.classList.add('ob-in');
  }
  renderSnd();
  if (OB.i === 6) setTimeout(() => $('obName')?.focus(), 250);
}
// à la fin : tes choix sont gardés, le programme du jour est refait avec eux, puis l'œuf (17d-oeuf.js)
// attend sur l'accueil : il éclot dès qu'on y arrive (tout de suite, ou après le test)
function onbEnd(test) {
  S.pref = { ops: [...OB.ops], min: OB.min, goal: OB.goal || 'tables' };
  if (OB.calm) S.pref.calm = true;
  delete S.onb;
  S.place = S.place || {};
  if (test) S.place.seed = Object.fromEntries(OB.ops.map(o => [o, OB.seed[o] | 0]));
  else S.place.skip = TODAY(); // pas de test : on ne le propose plus (Réglages le garde)
  if (!Duck.hatched()) S.egg = 1;
  S[PK()] = null;
  save();
  eggHold = test; // avec le test, l'œuf attend la fin du test
  applyPrefOps();
  if (test) startPlace();
  eggHold = false;
}
$('obStep').addEventListener('click', e => {
  if (e.target.closest('#obCopy')) return $('copyLoad').click();
  const o = e.target.closest('[data-po]'),
    m = e.target.closest('[data-pm]'),
    g = e.target.closest('[data-goal]'),
    sd = e.target.closest('[data-seed]'),
    c = e.target.closest('[data-calm]');
  if (!o && !m && !g && !sd && !c) return;
  sfx('tap');
  buzz(8);
  if (o) OB.ops = toggleOp(OB.ops, o.dataset.po);
  if (m) OB.min = +m.dataset.pm;
  if (c) OB.calm = c.dataset.calm === '1';
  if (sd) {
    const [op, r] = sd.dataset.seed.split('|');
    OB.seed[op] = +r;
  }
  if (g) {
    OB.goal = g.dataset.goal;
    OB.ops = OPLIST.filter(o => GOALS.find(x => x[0] === OB.goal)[3].includes(o));
  }
  onbKeep();
  onbShow();
  const egg = document.querySelector('#obStep .ob-egg');
  if (egg) egg.classList.add('wob');
});
$('obStep').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'obName') $('obGo').click();
});
$('obGo').onclick = () => {
  if (OB.i === 6) {
    const err = setName($('obName').value);
    $('obErr').textContent = err;
    if (err) return;
  }
  sfx('tap');
  if (OB.i === 7) return onbEnd(true);
  if (OB.i === obLast()) return onbEnd(false);
  OB.i++;
  onbKeep();
  onbShow();
};
// on garde où on en est, au cas où l'app serait fermée avant la fin
function onbKeep() {
  S.onb = { i: OB.i, goal: OB.goal, ops: [...OB.ops], seed: { ...OB.seed }, min: OB.min, calm: OB.calm };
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
  $('calmSw').classList.toggle('on', !calm());
}
// le chrono (« ça me stresse » au premier lancement) : ta séance d'aujourd'hui est refaite si elle n'est pas commencée
$('calmBtn').onclick = () => {
  S.pref = Object.assign({ min: prefMin() }, S.pref);
  if (calm()) delete S.pref.calm;
  else S.pref.calm = true;
  const P = S[PK()];
  if (!(P && P.d === TODAY() && P.steps.some(stepDone))) S[PK()] = null;
  save();
  renderPrefRows();
  sfx('tap');
};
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
  if (S.place) delete S.place.seed; // relancé d'ici : toutes tes opérations, depuis le début
  go('home');
  startPlace();
};
