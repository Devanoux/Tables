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
  it.flip = it.flip ?? Math.random() < 0.5; // une fois sur deux, 8 × 7 au lieu de 7 × 8
  $('qText').textContent = it.flip ? `${it.b} × ${it.a}` : `${it.a} × ${it.b}`;
  Q.input = '';
  $('aText').textContent = '';
  $('fix').textContent = '';
  $('how').textContent = '';
  $('hintBtn').disabled = false;
  $('hintBtn').style.visibility = 'visible';
  const c = $('qcard');
  c.className = 'qcard';
  c.style.background = COLORS[Math.max(it.a, it.b)];
  $('phase').textContent = it.retry ? 'On retente celle-ci' : it.label;
  $('progBar').style.width = (Q.i / Q.items.length) * 100 + '%';
  $('pad').style.display = 'grid';
  $('nextBtn').style.display = 'none';
  Q.lock = false;
  it.t0 = Date.now();
}
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
$('pad').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (b) key(b.dataset.k);
};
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
    Q.input = Q.input.slice(0, -1);
    sfx('del');
  } else if (k === 'ok') {
    if (Q.input) check();
    return;
  } else if (Q.input.length < 3) {
    Q.input += k;
    sfx('tap');
  }
  $('aText').textContent = Q.input;
}
// Met à jour le niveau (0 à 5) d'un calcul : c'est ce qui pilote l'entraînement personnalisé
function record(it, good, discover = false, src = 'Parcours') {
  const k = ck(it.a, it.b),
    f = S.facts[k] || (S.facts[k] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (!(good && it.hinted)) wkLog(S, it.a, it.b, good, it.t0 ? Date.now() - it.t0 : 0); // pour le bilan de la semaine
  if (good) {
    if (it.hinted) return; // juste avec indice : ni réussite, ni erreur
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    const slow = Date.now() - it.t0 > 6000;
    let lv = f.box ?? 0;
    if (f.up === TODAY()) return; // le niveau ne monte qu'une fois par jour (révision espacée)
    if (discover || slow)
      lv = Math.max(lv, 1); // découverte guidée, ou juste mais lent : pas encore par cœur
    else lv = Math.min(5, lv + 1); // juste et rapide : +1 niveau
    f.box = lv;
    f.up = TODAY();
    f.next = dkey(addDays(new Date(), IV[lv]));
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = TODAY();
    f.src = src;
    f.eday = TODAY();
  } // erreur : retour à 0, et une réussite plus tard dans la journée le remonte à 1
}
function check() {
  Q.lock = true;
  const it = Q.items[Q.i],
    good = +Q.input === it.a * it.b,
    c = $('qcard');
  if (!it.retry) {
    record(it, good, Q.discover, Q.src || 'Parcours');
    if (good && !it.hinted) Q.first++;
    if (!good) Q.missed.add(it.a + ' × ' + it.b);
  }
  save();
  $('hintBtn').style.visibility = 'hidden';
  Q.run = good ? (Q.run || 0) + 1 : 0;
  if (good) {
    c.classList.add('good');
    sfx(Q.run % 5 === 0 ? 'series' : 'ok');
    setTimeout(next, it.hinted ? 1100 : 450);
  } else {
    c.classList.add('bad');
    sfx('bad');
    buzz(120);
    $('fix').textContent = `${it.a} × ${it.b} = ${it.a * it.b}`;
    $('how').textContent = tipFor(it.a, it.b).full;
    if (Q.retry) Q.items.push({ a: it.a, b: it.b, label: it.label, retry: true, flip: it.flip }); // revient à la fin jusqu'à être juste
    $('pad').style.display = 'none';
    $('nextBtn').style.display = 'block';
  }
}
$('hintBtn').onclick = () => {
  if (Q.lock) return;
  const it = Q.items[Q.i];
  it.hinted = true;
  sfx('hint');
  $('how').textContent = tipFor(it.a, it.b).hint;
  $('hintBtn').disabled = true;
};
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
  $('resSub').textContent = !pass
    ? `Il faut ${Q.need} sur ${Q.total} du premier coup, tu en as ${Q.first}. ${Q.jump ? 'Continue le parcours normalement, ou retente plus tard.' : 'Relis les astuces et retente.'}`
    : Q.jump
      ? (Q.jump[1] >= TMAX
          ? 'Test réussi : tout le parcours est validé !'
          : `Test réussi : tu passes directement à la table de ${Q.jump[1] + 1} !`) + streakTxt
      : (newly && Q.lesson + 1 < L.length
          ? 'Leçon terminée, la suivante est débloquée.'
          : newly
            ? 'Tu as terminé tout le parcours !'
            : 'Séance terminée.') + streakTxt;
  $('kScore').textContent = Q.first + '/' + Q.total;
  $('kTime').textContent = fmt(secs);
  $('kStreak').textContent = S.streak;
  $('resMiss').textContent = Q.missed.size
    ? 'À retravailler : ' + [...Q.missed].join(', ') + '. Ils reviendront dans ton entraînement.'
    : 'Aucune erreur. Chapeau.';
  const main = $('resMain'),
    alt = $('resAlt'),
    retry = (Q.lesson != null || Q.jump) && !pass,
    li = Q.lesson,
    jp = Q.jump;
  main.textContent = retry ? 'Réessayer' : 'Continuer';
  alt.style.display = retry ? 'block' : 'none';
  main.onclick = () =>
    retry
      ? jp
        ? startJump(jp[0], jp[1])
        : startLesson(li)
      : go(Q.title === 'Entraînement' ? 'train' : 'home');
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
