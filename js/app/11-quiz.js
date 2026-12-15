// Le quiz d'une leçon et l'écran de fin de séance.

let Q = null,
  clockT = null;
const fmt = s => (s >= 60 ? Math.floor(s / 60) + 'm' + pad2(s % 60) : s + 's');
function startQuiz(cfg) {
  Q = Object.assign({ hints: false, retry: true, timer: false, need: 0 }, cfg, {
    i: 0,
    first: 0,
    total: cfg.items.length,
    missed: new Set(),
    start: Date.now(),
    input: '',
    lock: false
  });
  go('quiz');
  $('hintBtn').style.display = Q.hints ? 'block' : 'none';
  $('clock').textContent = '';
  if (Q.timer) {
    const tick = () => ($('clock').textContent = fmt(Math.round((Date.now() - Q.start) / 1000)));
    tick();
    clockT = setInterval(tick, 500);
  }
  showQ();
}
function showQ() {
  const it = Q.queue ? Q.queue[Q.i] : Q.items[Q.i];
  it.op = it.op || 'x';
  it.flip = it.flip ?? (it.op !== '-' && !it.gap && Math.random() < 0.5); // une fois sur deux, 8 × 7 au lieu de 7 × 8
  $('qText').textContent = opQ(it.flip ? Object.assign({}, it, { a: it.b, b: it.a }) : it);
  $('qText').classList.toggle('long', $('qText').textContent.length > 9);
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
      : OPU[it.op][Math.max(0, opUnitOfSkill(it.op, opSkill(it.op, it.a, it.b)) - 1)].c
  );
  if (!Q.i) $('qDuck').innerHTML = Duck.icon(Duck.skin());
  $('phase').textContent = it.retry ? 'On retente celle-ci' : it.label;
  $('progBar').style.width = (Q.i / Q.items.length) * 100 + '%';
  $('progWrap').setAttribute('aria-valuenow', Math.round((Q.i / Q.items.length) * 100));
  $('progWrap').setAttribute('aria-valuetext', `Calcul ${Q.i + 1} sur ${Q.items.length}`);
  $('pad').style.display = 'grid';
  $('nextBtn').style.display = 'none';
  Q.lock = false;
  it.t0 = Date.now();
}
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
  else if (e.key === 'Enter') $('nextBtn').style.display === 'block' ? next() : key('ok');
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
  wkLog(S, it.a, it.b, good, ms, op); // pour le bilan de la semaine
  opRecord(S, op, a, b, good, ms, src, discover, it.gap ? null : g);
}
function check() {
  Q.lock = true;
  const it = Q.items[Q.i],
    good = +Q.input === opAns(it),
    c = $('qcard');
  if (Q.place) placeNext(good, it.t0 ? Date.now() - it.t0 : 0); // test de départ : il s'adapte (07-parcours.js)
  if (!it.retry) {
    record(it, good, Q.discover, Q.src || 'Parcours', +Q.input);
    if (good && !it.hinted) Q.first++;
    if (!good) Q.missed.add(opQ(it));
  }
  save();
  $('hintBtn').style.visibility = 'hidden';
  Q.run = good ? (Q.run || 0) + 1 : 0;
  if (good) {
    c.classList.add('good');
    if (Q.run % 5 === 0) cheer(`Série de ${Q.run}&nbsp;!`);
    sfx(Q.run % 5 === 0 ? 'series' : 'ok');
    setTimeout(next, it.hinted ? 1100 : 450);
  } else {
    c.classList.add('bad');
    sfx('bad');
    buzz(120);
    // la correction, dans le sens affiché, et ce que l'erreur veut dire (memoire.js)
    const shown = it.flip ? Object.assign({}, it, { a: it.b, b: it.a }) : it;
    $('fix').textContent = opFull(shown);
    const why = errWhy(shown, +Q.input),
      tip = tipOf(it).full;
    $('how').innerHTML = (why ? `<b>${why}</b><br>` : '') + (tip ? cap(tip) : '');
    if (Q.retry)
      Q.items.push({ a: it.a, b: it.b, op: it.op, gap: it.gap, label: it.label, retry: true, flip: it.flip }); // revient à la fin jusqu'à être juste
    $('pad').style.display = 'none';
    $('nextBtn').style.display = 'block';
  }
}
// ce que la réponse donnée veut dire : « 63, c'est 7 × 9. » (le type d'erreur de memoire.js, en une phrase)
function errWhy(it, g) {
  if (it.gap || isNaN(g)) return '';
  const op = it.op || 'x',
    a = it.a,
    b = it.b,
    f = S.facts[opKey(op, a, b)] || {},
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
  if (Math.abs(g - v) === 10) return 'Pense à la retenue.';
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
  return false;
}
function next() {
  Q.i++;
  Q.i >= Q.items.length ? finish() : showQ();
}
$('nextBtn').onclick = next;
$('quitQuiz').onclick = () =>
  confirmBox('Quitter ?', 'Cette séance ne comptera pas pour ta série de jours ni pour le parcours.', () =>
    go('home')
  );

// ================= Fin de séance =================
function dayDone() {
  if (doneToday()) return;
  S.streak = S.lastDay === YEST() ? S.streak + 1 : 1;
  S.lastDay = TODAY();
  S.best = Math.max(S.best, S.streak);
  if (!S.days.includes(TODAY())) S.days.push(TODAY());
  S.days = S.days.slice(-120);
  save();
}
function finish() {
  clearInterval(clockT);
  const secs = Math.round((Date.now() - Q.start) / 1000),
    score = Q.first / Q.total,
    pass = !Q.need || Q.first >= Q.need,
    wasDone = doneToday();
  dayDone(); // streak : toute séance terminée valide la journée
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
  }
  if (Q.lesson != null && pass) {
    const id = L[Q.lesson].id,
      r = S.path[id] || { done: false, best: 0, bestTime: null };
    newly = !r.done;
    r.done = true;
    r.best = Math.max(r.best, score);
    if (Q.timer && (!r.bestTime || secs < r.bestTime)) r.bestTime = secs;
    S.path[id] = r;
  }
  const placed = Q.place ? placeDone() : null;
  progAfterQuiz(Q); // coche l'étape du programme du jour
  wkRoll(S).s++; // une séance de plus pour le bilan de la semaine
  // pièces : 1 par bonne réponse du premier coup, + leçon réussie, + sans-faute, + première séance du jour, + calculs maîtrisés
  let coins = Q.first + (newly ? 5 : 0) + (pass && score === 1 && Q.total >= 5 ? 3 : 0) + (!wasDone ? 5 : 0);
  Duck.earn(coins);
  coins += Duck.mastery();
  save();
  $('resCoins').innerHTML = coins
    ? `${Duck.coinSVG()} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
    : '';
  $('resFlame').innerHTML = pass ? flameSVG() : '';
  $('resFlame').style.display = pass ? 'block' : 'none';
  $('resStars').innerHTML =
    (Q.lesson != null || Q.jump) && pass ? [1, 2, 3].map(n => star(n <= starsOf(score))).join('') : '';
  $('resTitle').textContent = !pass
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
  $('resSub').textContent = Q.place
    ? placed >= UMAX()
      ? 'Tu connais déjà tout ! Les révisions vont vérifier que ça tient.'
      : placed
        ? `Tu connais déjà ${isX() ? 'les tables jusqu’à ' + placed : 'les étapes jusqu’à « ' + uName(placed) + ' »'}. On commence ${isX() ? 'à la table de ' + (placed + 1) : 'à « ' + uName(placed + 1) + ' »'} !`
        : 'On commence au début du parcours, tranquillement.'
    : !pass
      ? `Il faut ${Q.need} sur ${Q.total} du premier coup, tu en as ${Q.first}. ${Q.jump ? 'Continue le parcours normalement, ou retente plus tard.' : 'Relis les astuces et retente.'}`
      : Q.jump
        ? (Q.jump[1] >= UMAX()
            ? 'Test réussi : tout le parcours est validé !'
            : `Test réussi : tu passes directement ${isX() ? 'à la table de ' + (Q.jump[1] + 1) : 'à « ' + uName(Q.jump[1] + 1) + ' »'} !`) +
          streakTxt
        : (newly && Q.lesson + 1 < L.length
            ? 'Leçon terminée, la suivante est débloquée.'
            : newly
              ? 'Tu as terminé tout le parcours !'
              : 'Séance terminée.') + streakTxt;
  $('kScore').textContent = Q.first + '/' + Q.total;
  $('kTime').textContent = fmt(secs);
  $('kStreak').textContent = S.streak;
  $('resMiss').textContent = Q.missed.size
    ? 'À retravailler : ' + [...Q.missed].join(', ') + '. Ils reviendront dans tes révisions.'
    : 'Aucune erreur. Chapeau.';
  const main = $('resMain'),
    alt = $('resAlt'),
    retry = (Q.lesson != null || Q.jump) && !pass,
    li = Q.lesson,
    jp = Q.jump;
  main.textContent = retry ? 'Réessayer' : 'Continuer';
  alt.style.display = retry ? 'block' : 'none';
  main.onclick = () =>
    retry ? (jp ? startJump(jp[0], jp[1]) : startLesson(li)) : go(Q.title === 'Révision' ? 'train' : 'home');
  alt.onclick = () => go('home');
  $('conf').innerHTML = pass
    ? Array.from(
        { length: 40 },
        () =>
          `<i style="left:${Math.random() * 100}%;background:${['#2E6FD8', '#F2B53A', '#D2463A', '#4F8A3A', '#FFFFFF', '#8A57C8'][(Math.random() * 6) | 0]};animation-delay:${Math.random() * 0.8}s"></i>`
      ).join('')
    : '';
  go('result');
  sfx(!pass ? 'fail' : score === 1 ? 'perfect' : 'win');
  if (pass && !wasDone) setTimeout(() => sfx('flame'), 900);
}
