// Le quiz d'une leçon et l'écran de fin de séance.

let Q = null,
  clockT = null;
const fmt = s => (s >= 60 ? Math.floor(s / 60) + 'm' + pad2(s % 60) : s + 's');
function startQuiz(cfg) {
  if (!cfg.place) noRepeat(cfg.items);
  Q = Object.assign({ hints: false, retry: true, timer: false, need: 0 }, cfg, {
    i: 0,
    first: 0,
    total: cfg.items.length,
    missed: new Set(),
    start: Date.now(),
    day: TODAY(),
    pay0: { ...payToday(S).c }, // les pièces des calculs, pour dire à la fin ce que la séance a rapporté
    mast0: (S.mast || []).length,
    input: '',
    lock: false
  });
  go('quiz');
  qSize();
  // la police n'était pas encore prête : on remesure dès qu'elle l'est
  const q = Q;
  if (document.fonts && document.fonts.status !== 'loaded')
    document.fonts.ready.then(() => {
      if (Q === q && $('quiz').classList.contains('on')) {
        qSize();
        qFit();
      }
    });
  $('hintBtn').style.display = Q.hints ? 'block' : 'none';
  $('clock').textContent = '';
  if (Q.timer && !calm()) {
    const tick = () => ($('clock').textContent = fmt(Math.round((Date.now() - Q.start) / 1000)));
    tick();
    clockT = setInterval(tick, 500);
  }
  showQ();
}
function showQ() {
  const it = Q.items[Q.i];
  it.op = it.op || 'x';
  it.flip = it.flip ?? (opComm(it.op) && !it.gap && Math.random() < 0.5); // une fois sur deux, 8 × 7 au lieu de 7 × 8
  // division avec un reste : d'abord le nombre de fois (38 ÷ 7 = ? reste ?), puis le reste (rp)
  if (it.rest) Object.assign(it, { ask: true, rp: 0 });
  showText(it);
  Q.input = '';
  $('aText').textContent = '';
  $('fix').textContent = '';
  $('how').textContent = '';
  $('hintBtn').disabled = false;
  $('hintBtn').style.visibility = isEasy(it) ? 'hidden' : 'visible'; // pas d'indice pour 7 × 1 ou 4 + 3
  const c = $('qcard');
  c.className = 'qcard';
  // la mare du calcul : la couleur de sa table (ou de son étape), avec ton canard qui réagit (lot B11)
  c.style.setProperty(
    '--qc',
    it.op === 'x'
      ? COLORS[Math.min(15, Math.max(it.a, it.b))]
      : OPU[it.op][Math.max(0, opUnitOf(it.op, it.a, it.b, it.gap) - 1)].c
  );
  if (!Q.i) $('qDuck').innerHTML = Duck.icon(Duck.skin());
  $('phase').textContent = it.retry
    ? 'On retente celle-ci'
    : it.rest
      ? `D'abord : combien de fois ${it.b} dans\u00a0${it.a}\u00a0?`
      : it.label;
  // le test de départ ajoute des calculs en route : la barre se règle sur ce qu'il devrait encore poser, et ne
  // recule jamais (avant : elle reculait 2 à 4 fois par test)
  const pc = Q.place
    ? (Q.pc = Math.max(Q.pc || 0, Q.i / (Q.items.length + placeLeft(Q.place))))
    : Q.i / Q.items.length;
  $('progBar').style.width = pc * 100 + '%';
  $('progWrap').setAttribute('aria-valuenow', Math.round(pc * 100));
  $('progWrap').setAttribute(
    'aria-valuetext',
    Q.place ? `${it.label.split(' · ')[0]}, calcul ${Q.i + 1}` : `Calcul ${Q.i + 1} sur ${Q.items.length}`
  );
  // test de départ : une nouvelle opération commence (17b-mon-programme.js)
  if (Q.place && it.newOp) cheer(`${Q.i ? 'Maintenant' : 'On commence'}&nbsp;: ${PLACE_NAME[it.op]}`);
  $('pad').style.display = 'grid';
  $('nextBtn').style.display = 'none';
  Q.lock = false;
  it.t0 = Date.now();
}
// Une seule taille de calcul pour tout le test (avant, elle changeait d'un calcul à l'autre, et « 724 − 365 » passait
// sur deux lignes) : on mesure le calcul le plus long du test, et il doit tenir sur une ligne dans la carte.
function qSize() {
  const el = $('qText'),
    c = $('qcard'),
    long = (Q.sizeItems || Q.items)
      .flatMap(it =>
        it.rest ? [{ ask: true, rp: 0 }, { rp: 1 }].map(v => opQ(Object.assign({}, it, v))) : [opQ(it)]
      )
      .reduce((a, t) => (t.length > a.length ? t : a), ''),
    max = Math.min(76, innerWidth * 0.19, innerHeight * 0.09);
  c.style.removeProperty('--qfs');
  const w = qWidth(long, 100),
    room = qRoom();
  if (w && room > 0) c.style.setProperty('--qfs', Math.floor(Math.min(max, (100 * room) / w)) + 'px');
}
// la largeur d'un texte écrit comme le calcul, à cette taille (en pixels de mise en page : une animation de l'écran
// qui l'agrandit ou le rétrécit ne fausse pas la mesure)
function qWidth(txt, fs) {
  const sp = document.createElement('span');
  sp.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:${fs}px;letter-spacing:-0.02em`;
  sp.textContent = txt;
  $('qText').appendChild(sp);
  const w = sp.offsetWidth;
  sp.remove();
  return w;
}
// la place pour le calcul dans la carte, avec une petite marge
function qRoom() {
  const c = $('qcard'),
    cs = getComputedStyle(c);
  return c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 12;
}
// filet de sécurité : si le calcul affiché dépasse quand même (police chargée après la mesure, écran tourné,
// texte plus grand dans les réglages du téléphone…), il rapetisse, et garde cette taille pour la suite du test.
// Avant (v113), « 46 ÷ 9 = 5 reste ? » pouvait sortir de la carte dans un défi, et on ne voyait plus la fin.
function qFit() {
  const el = $('qText'),
    fs = parseFloat(getComputedStyle(el).fontSize),
    w = qWidth(el.textContent, fs),
    room = qRoom();
  if (w > room && room > 0) $('qcard').style.setProperty('--qfs', Math.floor((fs * room) / w) + 'px');
}
// le calcul en grand
function showText(it) {
  $('qText').textContent = opQ(it.flip ? Object.assign({}, it, { a: it.b, b: it.a }) : it);
  qFit();
}
// l'écran tourne : on remesure
addEventListener('resize', () => {
  if (Q && $('quiz').classList.contains('on')) {
    qSize();
    qFit();
  }
});
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
// le chiffre part dès que le doigt touche (pas d'attente du relâcher) ; au clavier ou au lecteur d'écran : le clic
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b || e.button) return;
  e.preventDefault();
  key(b.dataset.k);
});
$('pad').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (b && e.detail === 0) key(b.dataset.k);
});
document.addEventListener('keydown', e => {
  if ($('race').classList.contains('on')) {
    if (/^[0-9]$/.test(e.key)) rkey(e.key);
    else if (e.key === 'Backspace') rkey('del');
    else if (e.key === 'Enter') rkey('ok');
    return;
  }
  if (!$('quiz').classList.contains('on')) return;
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter' && !e.repeat) $('nextBtn').style.display === 'block' ? next() : key('ok'); // gardée appuyée : une fois
});
function key(k) {
  if (Q.lock) return;
  if (k === 'del') {
    if (Q.input) sfx('del');
    Q.input = Q.input.slice(0, -1);
  } else if (k === 'ok') {
    if (Q.input) check();
    return;
  } else if (Q.input.length < Math.min(6, String(opAns(Q.items[Q.i])).length + 1)) {
    Q.input += k; // les touches sont muettes : seuls juste / faux font un son
  }
  $('aText').textContent = Q.input;
}
// Met à jour le niveau (0 à 5) d'un calcul : c'est ce qui pilote l'entraînement personnalisé
// Juste et rapide : +1 niveau (une fois par jour, révision espacée). Découverte guidée, ou juste mais lent :
// niveau 1 au moins (pas encore par cœur). Erreur : retour à 0, une réussite plus tard dans la journée le remonte à 1.
// Juste avec un indice : ni réussite, ni erreur. (La règle est dans opRecord, js/commun/operations.js.)
// g : la réponse donnée (pour comprendre une erreur, memoire.js) ; le calcul est noté dans le sens affiché
function record(it, good, discover = false, src = 'Parcours', g = null) {
  const op = it.op || 'x',
    ms = it.t0 ? Date.now() - it.t0 : 0,
    [a, b] = it.flip && op === 'x' ? [it.b, it.a] : [it.a, it.b];
  if (good && it.hinted) return;
  wkLog(S, it.a, it.b, good, ms, op, it.gap); // pour le bilan de la semaine
  opRecord(
    S,
    op,
    a,
    b,
    good,
    ms,
    src,
    discover,
    it.gap && op !== ':' ? null : g,
    it.gap,
    it.rest || it.nopay ? it : null // nopay : un calcul qui ne rapporte pas de pièces (le retour du soir)
  );
}
function check() {
  Q.lock = true;
  const it = Q.items[Q.i],
    good = +Q.input === opAns(it),
    c = $('qcard');
  // division avec un reste : le nombre de fois est juste, on demande maintenant le reste
  if (it.rest && !it.rp && good) {
    it.rp = 1;
    it.ask = false;
    Q.input = '';
    $('aText').textContent = '';
    showText(it);
    $('phase').textContent =
      `Et ce qui reste ? ${it.b} × ${opCalc(':', it.a, it.b)} = ${it.b * opCalc(':', it.a, it.b)}`;
    sfx('ok');
    Q.lock = false;
    return;
  }
  if (Q.place) placeNext(good, it.t0 ? Date.now() - it.t0 : 0, it); // test de départ : il s'adapte (17b-mon-programme.js)
  if (!it.retry) {
    record(it, good, Q.discover, Q.src || 'Parcours', +Q.input);
    if (good && !it.hinted) Q.first++;
    if (!good) Q.missed.add(it.rest ? `${it.a} ÷ ${it.b}` : opQ(it));
  }
  save();
  $('hintBtn').style.visibility = 'hidden';
  Q.run = good ? (Q.run || 0) + 1 : 0;
  if (good) {
    c.classList.add('good');
    if (Q.run % 5 === 0 && !Q.place) cheer(`Série de ${Q.run}&nbsp;!`);
    sfx(Q.run % 5 === 0 ? 'series' : 'ok');
    setTimeout(next, it.hinted ? 1100 : 450);
  } else {
    c.classList.add('bad');
    sfx('bad');
    buzz(120);
    // la correction, dans le sens affiché, et ce que l'erreur veut dire (memoire.js)
    const shown = it.flip ? Object.assign({}, it, { a: it.b, b: it.a }) : it;
    $('fix').textContent = opFull(shown);
    // test de départ : la bonne réponse, un instant, puis la suite (pas d'astuce ni de bouton : ce n'est pas une leçon)
    if (Q.place) {
      $('pad').style.display = 'none';
      return setTimeout(next, 1400);
    }
    const why = errWhy(shown, +Q.input),
      tip = tipOf(it).full;
    $('how').innerHTML = (why ? `<b>${why}</b><br>` : '') + (tip ? cap(tip) : '');
    if (Q.retry)
      Q.items.push({
        a: it.a,
        b: it.b,
        op: it.op,
        gap: it.gap,
        rest: it.rest,
        label: it.label,
        retry: true,
        flip: it.flip
      }); // revient à la fin jusqu'à être juste
    $('pad').style.display = 'none';
    $('nextBtn').style.display = 'block';
    Q.fixAt = Date.now();
    Q.fixTap = false;
  }
}
// ce que la réponse donnée veut dire : « 63, c'est 7 × 9. » (le type d'erreur de memoire.js, en une phrase)
function errWhy(it, g) {
  if (isNaN(g)) return '';
  const op = it.op || 'x',
    a = it.a,
    b = it.b;
  if (op === ':') {
    const q = opCalc(op, a, b);
    if (it.rest && it.rp) return g >= b ? `Le reste doit être plus petit que ${b}.` : '';
    if (it.rest && g > q) return `${b} × ${g} = ${b * g} : c'est plus que ${a}.`;
    if (it.rest && g < q) return `${b} × ${g + 1} = ${b * (g + 1)} rentre encore dans ${a}.`;
    if (g > 0 && Math.abs(g - q) <= 2) return `${b} × ${g} = ${b * g}, pas ${a}.`;
    return '';
  }
  if (it.gap) return '';
  const f = S.facts[opKey(op, a, b)] || {},
    ty = f.lt;
  if (ty === 'miroir') return `C'est comme ${b} × ${a} : même réponse !`;
  if (op === 'x') {
    if (g === a + b) return `${g}, c'est ${a} + ${b} : ici, on multiplie.`;
    if (g === memRev(a * b)) return `Attention, ${g} est à l'envers.`;
    for (const [x, y] of [
      [a, b + 1],
      [a, b - 1],
      [a + 1, b],
      [a - 1, b]
    ])
      if (x * y === g && x > 0 && y > 0) return `${g}, c'est ${x} × ${y}.`;
    return '';
  }
  const v = opCalc(op, a, b);
  if (g === memRev(v)) return `Attention, ${g} est à l'envers.`;
  if (Math.abs(g - v) === 10)
    return opCarry(op, a, b, 10) ? 'Pense à la retenue.' : 'Les unités sont justes. Recompte les dizaines.';
  if ((op === '+' && g === Math.abs(a - b)) || (op === '-' && g === a + b))
    return `Regarde bien le signe : ${OPSYM[op]}.`;
  return '';
}
// un petit mot au-dessus du canard (série de bonnes réponses)
function cheer(txt) {
  const e = $('qCheer');
  e.innerHTML = txt;
  e.classList.remove('on');
  void e.offsetWidth;
  e.classList.add('on');
}
$('hintBtn').onclick = () => {
  if (Q.lock) return;
  const it = Q.items[Q.i];
  it.hinted = true;
  sfx('hint');
  $('how').textContent = tipOf(it).hint;
  $('hintBtn').disabled = true;
};
// un calcul trop simple pour avoir besoin d'un indice
function isEasy(it) {
  const a = it.a,
    b = it.b,
    op = it.op || 'x';
  if (op === 'x') return Math.min(a, b) <= 2 || a === 10 || b === 10;
  if (op === '+')
    return a + b <= 10 || Math.min(a, b) <= 2 || (a % 10 === 0 && b < 10) || (b % 10 === 0 && a < 10);
  if (op === '-') return a <= 10 || b <= 2 || b === a || b % 10 === 0 || (b < 10 && a % 10 === b);
  if (op === ':') return !it.rest && (b <= 2 || b === 10 || a === b);
  return false;
}
function next() {
  Q.i++;
  Q.i >= Q.items.length ? finish() : showQ();
}
// ✓ valide dès que le doigt touche, et « Continuer » apparaît à sa place : la fin du même toucher tombait dessus, et la
// correction se fermait sans avoir été lue (audit v120, B1). « Continuer » attend donc un nouveau toucher.
document.addEventListener('pointerdown', () => Q && (Q.fixTap = true), true);
$('nextBtn').onclick = e => {
  if (e.detail && !Q.fixTap && Date.now() - Q.fixAt < 1500) return;
  next();
};
$('quitQuiz').onclick = () =>
  confirmBox(
    'Quitter ?',
    'Ce que tu as fait ici ne comptera pas pour ta série de jours ni pour le parcours.',
    () => go('home')
  );

// ================= Fin de séance =================
// d : le jour où la séance a commencé (audit v93 : commencée à 23 h 57 et finie après minuit, elle compte pour
// la veille, et la série continue)
function dayDone(d = TODAY()) {
  dayMark(S, d); // la règle est dans semaine.js, la même pour les jeux
  save();
}
function finish() {
  clearInterval(clockT);
  const secs = Math.round((Date.now() - Q.start) / 1000),
    score = Q.first / Q.total,
    pass = !Q.need || Q.first >= Q.need,
    wasDone = S.lastDay >= Q.day;
  dayDone(Q.day); // streak : toute séance terminée valide la journée (celle où elle a commencé)
  let newly = false;
  if (Q.jump && pass) {
    const t1 = Q.jump[1];
    newly = true;
    for (const l of L)
      if (l.type === 'cp' ? l.to <= t1 : l.t <= t1) {
        const r = S.path[l.id] || { done: false, best: 0, bestTime: null };
        r.done = true;
        r.best = Math.max(r.best, score);
        S.path[l.id] = r;
      }
    // comme le test de départ : les calculs des unités sautées reçoivent une mémoire (version 119 : sans elle, la porte
    // de l'unité suivante restait fermée)
    for (let t = 1; t <= t1; t++) placeMem(OP(), t, false);
  }
  if (Q.lesson != null && pass) {
    const id = L[Q.lesson].id,
      r = S.path[id] || { done: false, best: 0, bestTime: null };
    newly = !r.done;
    r.done = true;
    r.best = Math.max(r.best, score);
    if (Q.timer && !calm() && (!r.bestTime || secs < r.bestTime)) r.bestTime = secs;
    S.path[id] = r;
  }
  // une leçon ratée : on note les jours où elle a coincé (S.lf), pour que la séance ne bloque pas dessus (17-programme.js)
  if (Q.lesson != null) {
    const id = L[Q.lesson].id,
      lf = S.lf || (S.lf = {});
    if (pass) delete lf[id];
    else if (!lf[id] || lf[id].d !== Q.day) lf[id] = { n: ((lf[id] && lf[id].n) || 0) + 1, d: Q.day };
  }
  const placed = Q.place ? placeDone() : null;
  progAfterQuiz(Q); // coche l'étape du programme du jour
  wkRoll(S).s++; // une séance de plus pour le bilan de la semaine
  // pièces (audit v93 : ce que tu retiens, pas la quantité) : les calculs pendant la séance (opRecord : différents,
  // revus au bon moment), la leçon réussie la première fois, les calculs sus par cœur ; chaque part est dite
  const c0 = Q.pay0 || { rev: 0, ok: 0 },
    c1 = payToday(S).c,
    same = Q.day === payToday(S).d,
    part = [
      ['calculs différents', same ? c1.ok - c0.ok : c1.ok],
      ['revus au bon moment', same ? c1.rev - c0.rev : c1.rev],
      ['leçon réussie', newly && Q.lesson != null ? Duck.earn(5) : 0]
    ],
    mg = Duck.mastery(),
    nm = mg ? (S.mast || []).length - (Q.mast0 || 0) : 0;
  if (mg) part.push([`${nm} calcul${nm > 1 ? 's' : ''} su${nm > 1 ? 's' : ''} par cœur`, mg]);
  const coins = part.reduce((a, [, n]) => a + n, 0);
  save();
  $('resCoins').innerHTML = coins
    ? `${Duck.coinSVG()} +${coins} pièce${coins > 1 ? 's' : ''}<small>${part
        .filter(([, n]) => n > 0)
        .map(([t, n]) => `${t} <b>+${n}</b>`)
        .join('<br>')}</small>`
    : '';
  $('resFlame').innerHTML = pass ? flameSVG() : '';
  $('resFlame').style.display = pass ? 'block' : 'none';
  $('resStars').innerHTML =
    (Q.lesson != null || Q.jump) && pass ? [1, 2, 3].map(n => star(n <= starsOf(score))).join('') : '';
  $('resTitle').textContent = Q.place
    ? 'Ton point de départ'
    : !pass
      ? 'Presque !'
      : score === 1
        ? 'Parfait !'
        : score >= 0.8
          ? 'Bien joué !'
          : 'Bel effort !';
  const streakTxt = wasDone
    ? ''
    : S.streak === 1
      ? ' Premier jour de ta série.'
      : ` ${S.streak} jours d'affilée.`;
  const nv = filNiv();
  $('resSub').textContent = Q.place
    ? nv >= NIV.length
      ? 'Tu connais déjà tout ! Les révisions vont vérifier que ça tient.'
      : placed
        ? 'Ce que tu sais déjà est validé. Tes séances partent de là.'
        : 'On commence au début, tranquillement.'
    : !pass
      ? `Il faut ${Q.need} sur ${Q.total} du premier coup, tu en as ${Q.first}. ${Q.jump ? 'Continue le parcours normalement, ou retente plus tard.' : 'Relis les astuces et retente.'}`
      : Q.jump
        ? (Q.jump[1] >= UMAX()
            ? 'Test réussi : tout le parcours est validé !'
            : `Test réussi : tu passes directement ${isX() ? 'à la table de ' + (Q.jump[1] + 1) : 'à « ' + uName(Q.jump[1] + 1) + ' »'} !`) +
          streakTxt
        : (newly && Q.lesson + 1 < L.length
            ? L[Q.lesson].id === 'cp10'
              ? 'Bonus débloqué : les tables de 11 et 12 !'
              : 'Leçon terminée, la suivante est débloquée.'
            : newly
              ? 'Tu as terminé tout le parcours !'
              : progRun != null && progLeft() >= 0
                ? 'Étape faite.' // la séance du jour continue (« Étape suivante » juste en dessous)
                : 'Séance terminée.') + streakTxt;
  $('kScore').textContent = Q.first + '/' + Q.total;
  $('kTime').textContent = fmt(secs);
  // sans chrono : pas de temps à l'écran (version 119)
  $('kTime').parentElement.hidden = calm();
  $('kTime').parentElement.parentElement.style.gridTemplateColumns = calm()
    ? 'repeat(2, minmax(0, 1fr))'
    : '';
  $('kStreak').textContent = S.streak;
  $('kStreakT').textContent = S.streak > 1 ? 'jours de suite' : 'jour de suite';
  $('resMiss').textContent = Q.missed.size
    ? 'À retravailler : ' +
      [...Q.missed].join(', ') +
      (Q.missed.size > 1 ? '. Ils reviendront' : '. Il reviendra') +
      ' dans tes révisions.'
    : 'Aucune erreur. Chapeau.';
  if (Q.place) $('resMiss').innerHTML = `<span class="pc">${placeCard()}</span>`;
  const main = $('resMain'),
    alt = $('resAlt'),
    retry = (Q.lesson != null || Q.jump) && !pass,
    li = Q.lesson,
    jp = Q.jump;
  // une étape de la séance (version 108) : « Étape suivante » la lance tout de suite ; l'accueil reste à côté
  const suite = !retry && progRun != null,
    // une leçon ratée pendant la séance : réessayer, ou passer à la suite (elle reviendra demain)
    skip = retry && Q.lesson != null && progRun != null && progLeft() >= 0;
  main.textContent = retry ? 'Réessayer' : suite ? suiteTxt() : 'Continuer';
  alt.textContent = skip ? 'Passer à la suite' : 'Accueil';
  alt.style.display = retry || suite ? 'block' : 'none';
  main.onclick = () =>
    retry
      ? jp
        ? startJump(jp[0], jp[1])
        : startLesson(li)
      : suite
        ? progSuite()
        : go(Q.lesson == null && Q.title === 'Révision' ? 'train' : 'home');
  alt.onclick = () => (skip ? progSkip(Q.lesson) : go('home'));
  $('conf').innerHTML = pass
    ? Array.from(
        { length: 40 },
        () =>
          `<i style="left:${Math.random() * 100}%;background:${['#2E6FD8', '#F2B53A', '#D2463A', '#4F8A3A', '#FFFFFF', '#8A57C8'][(Math.random() * 6) | 0]};animation-delay:${Math.random() * 0.8}s"></i>`
      ).join('')
    : '';
  paintLogos(pass); // ton canard te félicite (content si c'est réussi)
  go('result');
  sfx(!pass ? 'fail' : score === 1 ? 'perfect' : 'win');
  if (pass && !wasDone) setTimeout(() => sfx('flame'), 900);
}
