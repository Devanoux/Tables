// Le parcours (écran d'accueil) et le test pour sauter des tables.

const ZIG = [0, 56, 84, 56, 0, -56, -84, -56]; // décalage en zigzag des pastilles
function renderHome() {
  $('myDuck').innerHTML = Duck.icon(Duck.skin());
  const mg = Duck.mastery();
  renderCoins();
  if (mg) setTimeout(() => coinToast(mg, 'Calculs maîtrisés'), 500);
  const hi = new Date().getHours() < 18 ? 'Salut' : 'Bonsoir';
  $('hello').textContent = hi + (S.name ? ' ' + S.name : '') + '\u00a0!';
  const p = $('streakPill');
  p.className = 'streak' + (doneToday() ? '' : ' off');
  p.innerHTML = flameSVG() + liveStreak();
  const cur = curIdx();
  let html = '',
    lastT = 0,
    z = 0,
    nodes = '';
  const flush = () => {
    if (nodes) {
      html += `<div class="path">${nodes}</div>`;
      nodes = '';
    }
  };
  L.forEach((l, i) => {
    if (l.type !== 'cp' && l.t !== lastT) {
      flush();
      if (l.t === 1) html += `<div class="chap"><h2>Chapitre 1</h2><p>Les tables de 1 à 10</p></div>`;
      if (l.t === 11)
        html += `<div class="chap ${unlocked(i) ? '' : 'lock'}"><h2>Chapitre 2</h2><p>${unlocked(i) ? 'Les tables de 11 à 15' : 'Termine la révision des tables 1 à 10 pour débloquer les tables de 11 à 15'}</p></div>`;
      const open = unlocked(i);
      html += `<div class="unit ${open ? '' : 'lock'}" style="background:${COLORS[l.t]}"><div><h3>Table de ${l.t}</h3><p>${open ? TIPS[l.t][0] : "Trop facile ? Passe un test pour sauter jusqu'ici."}</p></div>${open ? `<button data-tips="${l.t}">Astuces</button>` : `<button data-jump="${l.t}">Sauter ici</button>`}</div>`;
      lastT = l.t;
    }
    const st = isDone(l.id) ? 'done' : i === cur ? 'cur' : unlocked(i) ? 'done' : 'lock';
    const col = l.type === 'cp' ? '#F2D27A' : COLORS[l.t];
    const best = S.path[l.id] ? S.path[l.id].best : null;
    nodes += `<button class="node ${l.type === 'cp' ? 'cp' : ''} ${st}" data-i="${i}" style="background:${col};transform:translateX(${ZIG[z++ % 8]}px)" aria-label="${KIND[l.type].name}">
      ${i === cur ? `<span class="bubble">${i === 0 && !isDone(l.id) ? 'Commencer' : 'Continuer'}</span>` : ''}
      ${svg(st === 'lock' ? 'lock' : l.type)}
      ${best != null ? `<span class="stars">${[1, 2, 3].map(n => star(n <= starsOf(best))).join('')}</span>` : ''}
    </button>${l.type === 'cp' ? `<div class="cplabel">Révision ${l.from} à ${l.to}</div>` : ''}`;
  });
  flush();
  if (cur >= L.length)
    html += `<div class="card" style="text-align:center;margin-top:24px"><h2>Parcours terminé&nbsp;!</h2><p class="mute">Continue avec l'entraînement pour garder tout ça en tête.</p></div>`;
  $('pathBox').innerHTML = html;
  renderWrapCard();
  renderProgram();
  // programme du jour pas fini : on reste en haut, sur le programme ; sinon on va à la leçon en cours
  const c = $('pathBox').querySelector('.node.cur');
  if (c && S.prog.chest) requestAnimationFrame(() => c.scrollIntoView({ block: 'center' }));
  else window.scrollTo(0, 0);
}
$('pathBox').onclick = e => {
  const tb = e.target.closest('[data-tips]');
  if (tb) {
    openLearn(+tb.dataset.tips, null);
    return;
  }
  const jb = e.target.closest('[data-jump]');
  if (jb) {
    openJump(+jb.dataset.jump);
    return;
  }
  const n = e.target.closest('.node');
  if (n) openLesson(+n.dataset.i);
};
function openLesson(i) {
  const l = L[i],
    k = KIND[l.type],
    r = S.path[l.id];
  $('lsTag').textContent = k.name;
  $('lsTag').style.background = l.type === 'cp' ? '#F2D27A' : COLORS[l.t];
  $('lsTitle').textContent = l.type === 'cp' ? `Tables ${l.from} à ${l.to}` : `Table de ${l.t}`;
  $('lsText').textContent = l.type === 'cp' ? k.desc(l) : k.desc(l.t);
  $('lsBest').textContent = r
    ? `Meilleur score : ${Math.round(r.best * 100)} %${r.bestTime ? ' en ' + fmt(r.bestTime) : ''}`
    : '';
  const go_ = $('lsGo');
  if (!unlocked(i)) {
    go_.textContent = 'Termine la leçon précédente';
    go_.disabled = true;
  } else {
    go_.disabled = false;
    go_.textContent = isDone(l.id) ? 'Refaire la leçon' : 'Commencer';
    go_.onclick = () => {
      $('lessonSheet').classList.remove('on');
      startLesson(i);
    };
  }
  $('lessonSheet').classList.add('on');
  sfx('open');
}
function startLesson(i) {
  const l = L[i];
  if (l.type === 'd') {
    openLearn(l.t, i);
    return;
  }
  if (l.type === 'p') {
    const own = new Set(Array.from({ length: 12 }, (_, n) => ck(l.t, n + 1)));
    const rev = pickWeak(
      trainPool().filter(k => !own.has(k)),
      3
    ).map(k => item(k, 'Révision'));
    startQuiz({
      lesson: i,
      title: 'Pratique',
      items: [
        ...shuffle(
          Array.from({ length: 12 }, (_, n) => ({
            a: l.t,
            b: n + 1,
            label: 'Table de ' + l.t,
            flip: Math.random() < 0.5
          }))
        ),
        ...rev
      ],
      hints: false,
      retry: true
    });
  }
  if (l.type === 'c')
    startQuiz({
      lesson: i,
      title: 'Défi',
      items: shuffle(
        Array.from({ length: 12 }, (_, n) => ({
          a: l.t,
          b: n + 1,
          label: 'Défi · table de ' + l.t,
          flip: Math.random() < 0.5
        }))
      ),
      hints: false,
      retry: false,
      timer: true,
      need: 11
    });
  if (l.type === 'cp') {
    const keys = [];
    for (let t = l.from; t <= l.to; t++) for (let n = 1; n <= 12; n++) keys.push(ck(t, n));
    startQuiz({
      lesson: i,
      title: 'Révision',
      items: shuffle(
        pickWeak([...new Set(keys)], 20).map(k => item(k, `Révision des tables ${l.from} à ${l.to}`))
      ),
      hints: false,
      retry: true,
      need: 16
    });
  }
}

// ================= Sauter des tables (test de passage, comme Duolingo) =================
// Sauter jusqu'à la table T = réussir un test sur les tables pas encore faites avant T
function jumpFrom() {
  const i = curIdx();
  if (i >= L.length) return TMAX + 1;
  const l = L[i];
  return l.type === 'cp' ? Math.max(l.from, l.to - 2) : l.t;
}
function jumpPlan(t0, t1) {
  const n = t1 - t0 + 1,
    total = n === 1 ? 10 : Math.min(24, 8 + 4 * n);
  return { total, need: total - Math.max(1, Math.round(total / 10)) };
}
function openJump(T) {
  const t0 = Math.min(jumpFrom(), T - 1),
    t1 = T - 1,
    { total, need } = jumpPlan(t0, t1);
  $('lsTag').textContent = 'Test de passage';
  $('lsTag').style.background = '#F2D27A';
  $('lsTitle').textContent = `Sauter à la table de ${T}`;
  $('lsText').textContent =
    `${total} calculs ${t0 === t1 ? 'de la table de ' + t0 : 'des tables ' + t0 + ' à ' + t1}, chronométrés, sans indice ni seconde chance. Avec ${need} bonnes réponses du premier coup, tout ce qui est avant la table de ${T} est validé.`;
  $('lsBest').textContent = '';
  const g = $('lsGo');
  g.disabled = false;
  g.textContent = 'Passer le test';
  g.onclick = () => {
    $('lessonSheet').classList.remove('on');
    startJump(t0, t1);
  };
  $('lessonSheet').classList.add('on');
}
function startJump(t0, t1) {
  const { total, need } = jumpPlan(t0, t1),
    n = t1 - t0 + 1,
    pool = {},
    items = [];
  for (let t = t0; t <= t1; t++) pool[t] = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]);
  for (let i = 0; i < total; i++) {
    const t = t0 + (i % n),
      b = pool[t].pop() ?? 2 + ((Math.random() * 10) | 0);
    items.push({ a: t, b, label: 'Test de passage' });
  }
  startQuiz({
    title: 'Test de passage',
    items: shuffle(items),
    hints: false,
    retry: false,
    timer: true,
    need,
    jump: [t0, t1]
  });
}
