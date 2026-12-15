// Le parcours (écran d'accueil) et le test pour sauter des tables.

const ZIG = [0, 56, 84, 56, 0, -56, -84, -56]; // décalage en zigzag des pastilles
let homeKey = ''; // le parcours n'est reconstruit que s'il a changé (opération, leçons faites)
// un calcul ne se coupe jamais en fin de ligne : « 1 × 8 = 8 » reste d'un seul morceau
// (et pas de « : » ou de nombre tout seul en début de ligne)
const nbOp = s =>
  String(s)
    .replace(/ ([×=+−÷]) /g, '\u00a0$1\u00a0')
    .replace(/ ([:;!?])/g, '\u00a0$1')
    .replace(/ (\d+)(?=\D*$)/, '\u00a0$1');
function renderHome(jump = false) {
  const mg = Duck.mastery();
  renderCoins();
  if (mg) setTimeout(() => coinToast(mg, 'Calculs maîtrisés'), 500);
  const d = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('today').textContent = d.charAt(0).toUpperCase() + d.slice(1);
  renderNest();
  renderStreak();
  const cur = curIdx(),
    key = OP() + '|' + cur + '|' + JSON.stringify(S.path) + '|' + JSON.stringify(Duck.skin());
  if (key === homeKey && $('pathBox').firstChild) {
    if (!$('pathBox').querySelector('.road')) drawRoads();
    renderWrapCard();
    renderProgram();
    if (jump) window.scrollTo(0, 0);
    return;
  }
  homeKey = key;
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
  const x = isX(),
    U = x ? null : OPU[OP()];
  // chaque chapitre : combien de leçons sont faites (une fine barre sous son titre)
  const chOf = l =>
      x ? ((l.type === 'cp' ? l.to : l.t) <= 10 ? 1 : 2) : l.type === 'cp' ? l.ch : U[l.t - 1].ch,
    chN = {},
    chD = {};
  L.forEach(l => {
    const c = chOf(l);
    chN[c] = (chN[c] || 0) + 1;
    chD[c] = (chD[c] || 0) + (isDone(l.id) ? 1 : 0);
  });
  const chBar = c =>
    `<div class="cbar"><i style="width:${Math.round((chD[c] / chN[c]) * 100)}%"></i></div><small class="cnum">${chD[c]} ${chD[c] > 1 ? 'leçons' : 'leçon'} sur ${chN[c]}</small>`;
  L.forEach((l, i) => {
    if (l.type !== 'cp' && l.t !== lastT) {
      flush();
      const open = unlocked(i);
      if (x && l.t === 1)
        html += `<div class="chap"><h2>Chapitre 1</h2><p>Les tables de 1 à 10</p>${chBar(1)}</div>`;
      if (x && l.t === 11)
        html += `<div class="chap ${open ? '' : 'lock'}"><h2>Chapitre 2</h2><p>${open ? 'Les tables de 11 à 15' : 'Après la révision des tables 1 à 10'}</p>${open ? chBar(2) : ''}</div>`;
      if (!x && (l.t === 1 || U[l.t - 2].ch !== U[l.t - 1].ch)) {
        const c = U[l.t - 1].ch;
        html += `<div class="chap ${open ? '' : 'lock'}"><h2>Chapitre ${c} · ${OPCH[OP()][c]}</h2><p>${OPCHX[OP()][c]}</p>${open ? chBar(c) : ''}</div>`;
      }
      // toucher l'en-tête : les astuces (ou, plus loin dans le parcours, un test pour sauter jusqu'ici)
      // l'en-tête : teinté de la couleur de la table, son numéro en grand en filigrane, et les leçons faites (une coche quand tout est fait)
      const ls = L.filter(m => m.type !== 'cp' && m.t === l.t),
        nd = ls.filter(m => isDone(m.id)).length;
      html += `<button class="unit ${open ? '' : 'lock'}" ${open ? `data-tips="${l.t}"` : `data-jump="${l.t}"`} style="--uc:${uColor(l.t)}"><span class="uw" aria-hidden="true">${x ? '×' + l.t : l.t}</span><span class="ut"><h3>${uName(l.t)}</h3><p>${open ? nbOp(x ? TIPS[l.t][0] : U[l.t - 1].ex) : 'Déjà su ? Touche pour passer un test.'}</p></span>${open ? `<span class="up ${nd === ls.length ? 'ok' : ''}">${nd === ls.length ? '<svg viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : `${nd}/${ls.length}`}</span>` : ''}</button>`;
      lastT = l.t;
    }
    const st = isDone(l.id) ? 'done' : i === cur ? 'cur' : unlocked(i) ? 'done' : 'lock';
    const col = l.type === 'cp' ? '#F2D27A' : uColor(l.t);
    const best = S.path[l.id] ? S.path[l.id].best : null;
    const off = ZIG[z++ % 8];
    nodes += `<button class="node ${l.type === 'cp' ? 'cp' : ''} ${st}" data-i="${i}" style="background:${col};transform:translateX(${off}px)" aria-label="${i === cur ? (i === 0 && !isDone(l.id) ? 'Commencer' : 'Continuer') + ' : ' : ''}${KIND[l.type].name}${st === 'lock' ? ' (verrouillée)' : st === 'done' && isDone(l.id) ? ' (faite)' : ''}">
      ${i === cur ? `<span class="bubble">${i === 0 && !isDone(l.id) ? 'Commencer' : 'Continuer'}</span>${Duck.icon(Duck.skin(), { cls: 'ndk' + (off > 0 ? ' dl' : ''), flip: off <= 0 })}` : ''}
      ${svg(st === 'lock' ? 'lock' : l.type)}
      ${best != null ? `<span class="stars">${[1, 2, 3].map(n => star(n <= starsOf(best))).join('')}</span>` : ''}
    </button>${l.type === 'cp' ? `<div class="cplabel">${x ? `Révision ${l.from} à ${l.to}` : `Révision du chapitre ${l.ch}`}</div>` : ''}`;
  });
  flush();
  if (cur >= L.length)
    html += `<div class="card" style="text-align:center;margin-top:24px"><h2>Parcours terminé&nbsp;!</h2><p class="mute">Continue avec les révisions pour garder tout ça en tête.</p></div>`;
  $('pathBox').innerHTML = html;
  drawRoads();
  renderWrapCard();
  renderProgram();
  // à l'ouverture seulement : programme fini → on va à la leçon en cours ; sinon l'écran ne bouge pas tout seul
  const c = $('pathBox').querySelector('.node.cur');
  if (jump && c && prog().chest) requestAnimationFrame(() => c.scrollIntoView({ block: 'center' }));
  else if (jump) window.scrollTo(0, 0);
}
// la route en pointillés entre les pastilles : en couleur jusqu'à la leçon en cours, grise ensuite
function drawRoads() {
  const box = $('pathBox');
  if (!box.offsetParent) return; // écran caché : on la tracera au prochain affichage
  const seg = (a, b) => {
    const m = (b.y - a.y) / 2;
    return `M${a.x} ${a.y}C${a.x} ${a.y + m} ${b.x} ${b.y - m} ${b.x} ${b.y}`;
  };
  const groups = [...box.querySelectorAll('.path')].map(p => ({
    p,
    h: p.offsetHeight,
    pts: [...p.querySelectorAll('.node')].map(n => ({
      x: 120 + (parseFloat(n.style.transform.replace(/[^-\d.]/g, '')) || 0),
      y: n.offsetTop + n.offsetHeight / 2,
      lock: n.classList.contains('lock')
    }))
  }));
  for (const { p, h, pts } of groups) {
    let on = '',
      off = '',
      waves = '';
    // un ruisseau clair passe sous toutes les pastilles, avec quelques vaguelettes entre elles
    const all = [{ x: pts[0].x, y: -40 }, ...pts, { x: pts[pts.length - 1].x, y: h + 40 }];
    let river = '';
    for (let i = 1; i < all.length; i++) river += seg(all[i - 1], all[i]);
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].lock) off += seg(pts[i - 1], pts[i]);
      else on += seg(pts[i - 1], pts[i]);
      if (i % 2) {
        const wx = (pts[i - 1].x + pts[i].x) / 2 + (pts[i].x > pts[i - 1].x ? -34 : 34),
          wy = (pts[i - 1].y + pts[i].y) / 2;
        waves += `M${wx - 8} ${wy}q4 -4 8 0t8 0`;
      }
    }
    p.insertAdjacentHTML(
      'afterbegin',
      `<svg class="road" aria-hidden="true" height="${h}" viewBox="0 0 240 ${h}"><path class="river" d="${river}"/><path class="wave" d="${waves}"/><path d="${off}" style="stroke:var(--dot)"/><path d="${on}" style="stroke:var(--op)"/></svg>`
    );
  }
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
  $('lsTag').style.background = l.type === 'cp' ? '#F2D27A' : uColor(l.t);
  $('lsTitle').textContent = cpName(l);
  $('lsText').textContent = k.desc(l);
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
const cpName = l =>
  l.type === 'cp' ? (isX() ? `Tables ${l.from} à ${l.to}` : `Révision · ${OPCH[OP()][l.ch]}`) : uName(l.t);
function startLesson(i) {
  const l = L[i],
    x = isX();
  if (l.type === 'd') {
    openLearn(l.t, i);
    return;
  }
  // les calculs de l'unité, dans le désordre (une table : ses 12 calculs ; une étape : 12 calculs à sa mesure)
  const own = (lab, flip) =>
    x
      ? shuffle(
          Array.from({ length: 12 }, (_, n) => ({
            a: l.t,
            b: n + 1,
            op: 'x',
            label: lab,
            flip: flip && Math.random() < 0.5
          }))
        )
      : itemsFor(uKeys(l.t), 12, lab);
  if (l.type === 'p') {
    const mineK = new Set(uKeys(l.t));
    const rev = pickWeak(
      trainPool().filter(k => !mineK.has(k)),
      3
    ).map(k => item(k, 'Révision'));
    startQuiz({
      lesson: i,
      title: 'Pratique',
      items: [...own(uName(l.t), true), ...rev],
      hints: false,
      retry: true
    });
  }
  if (l.type === 'c')
    startQuiz({
      lesson: i,
      title: 'Défi',
      items: own('Défi · ' + uName(l.t).toLowerCase(), true),
      hints: false,
      retry: false,
      timer: true,
      need: cNeed(l)
    });
  if (l.type === 'cp') {
    const keys = [];
    for (let t = l.from; t <= l.to; t++) keys.push(...uKeys(t));
    startQuiz({
      lesson: i,
      title: 'Révision',
      items: shuffle(
        itemsFor(
          [...new Set(keys)],
          20,
          x ? `Révision des tables ${l.from} à ${l.to}` : 'Révision du chapitre'
        )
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
  if (i >= L.length) return UMAX() + 1;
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
  $('lsTitle').textContent = isX() ? `Sauter à la table de ${T}` : `Sauter à « ${uName(T)} »`;
  $('lsText').textContent = isX()
    ? `${total} calculs ${t0 === t1 ? 'de la table de ' + t0 : 'des tables ' + t0 + ' à ' + t1}, chronométrés, sans indice ni seconde chance. Avec ${need} bonnes réponses du premier coup, tout ce qui est avant la table de ${T} est validé.`
    : `${total} calculs des étapes d'avant, chronométrés, sans indice ni seconde chance. Avec ${need} bonnes réponses du premier coup, tout ce qui est avant est validé.`;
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
    const t = t0 + (i % n);
    if (!isX()) {
      items.push(uItem(t, 'Test de passage'));
      continue;
    }
    const b = pool[t].pop() ?? 2 + ((Math.random() * 10) | 0);
    items.push({ a: t, b, op: 'x', label: 'Test de passage' });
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

// ================= Test de départ (lot B8) =================
// Au tout début d'une opération (aucune leçon faite), un test de 5 minutes pour ne pas refaire ce qui est déjà su.
// Il s'adapte : 4 calculs par table à partir de la table de 2 (3 par étape en + et −), et on avance tant que tout est
// juste et assez rapide ; il s'arrête au premier raté. Les tables réussies sont validées dans le parcours ; leurs
// calculs ont reçu leur mémoire pendant le test, et les révisions confirmeront les jours suivants.
const PLACE = {
  per: () => (isX() ? 4 : 3),
  first: () => (isX() ? 2 : 1),
  last: () => (isX() ? 10 : UMAX()),
  ms: 10000
};
const placeable = () => !(S.place && S.place[OP()]) && L.every(l => !isDone(l.id));
const placeItems = t => {
  if (!isX()) return Array.from({ length: PLACE.per() }, () => uItem(t, 'Test de départ'));
  return shuffle([2, 3, 4, 5, 6, 7, 8, 9])
    .slice(0, PLACE.per())
    .map(b => ({ a: t, b, op: 'x', label: `Test de départ · ${uName(t).toLowerCase()}` }));
};
function startPlace() {
  sfx('tap');
  startQuiz({
    title: 'Test de départ',
    items: placeItems(PLACE.first()),
    hints: false,
    retry: false,
    timer: true,
    place: { t: PLACE.first(), ok: 0, n: 0, best: 0 }
  });
}
// après chaque réponse : la table continue, passe à la suivante, ou le test s'arrête
function placeNext(good, ms) {
  const P = Q.place;
  P.n++;
  if (good && ms < PLACE.ms) P.ok++;
  else {
    Q.items.length = Q.i + 1; // un raté : on s'arrête là
    Q.total = Q.items.length;
    return;
  }
  if (P.n < PLACE.per()) return;
  P.best = P.t;
  if (P.t >= PLACE.last()) return;
  Object.assign(P, { t: P.t + 1, ok: 0, n: 0 });
  Q.items.push(...placeItems(P.t));
  Q.total = Q.items.length;
}
// à la fin : les tables réussies (et ce qui est avant) sont validées dans le parcours
function placeDone() {
  const t1 = Q.place.best;
  (S.place = S.place || {})[OP()] = TODAY();
  S[PK()] = null; // le programme du jour est refait avec ce qu'on vient d'apprendre de toi
  if (t1)
    for (const l of L)
      if (l.type === 'cp' ? l.to <= t1 : l.t <= t1) S.path[l.id] = { done: true, best: 1, bestTime: null };
  return t1;
}

// ================= Le canard de l'accueil =================
// Il flotte en haut de l'accueil, habillé comme dans « Mon canard », et dit un mot selon ta journée.
// Le toucher : il saute, fait coin-coin, puis ouvre « Mon canard ».
function nestSay() {
  const st = liveStreak(),
    coins = Duck.coins(),
    jours = n => `${n} jour${n > 1 ? 's' : ''}`;
  if (!doneToday()) {
    if (!Object.keys(S.path).length) return 'On s’y met&nbsp;? Ton programme du jour est prêt.';
    // ce qui coince (lot B, memoire.js) : deux calculs qui se mélangent, l'atelier du programme les démêle
    // avec un bouton qui lance tout de suite l'atelier sur ce qui coince (B5)
    const pr = pairsNow()[0],
      go = txt => `<button class="nest-go" id="nestFix">${txt}</button>`;
    if (pr) return nbOp(`${opLabel(pr[0])} et ${opLabel(pr[1])} se mélangent.`) + go('On les démêle');
    const [ty, n] = memTypes(S, TODAY(), 7, mine)[0] || [];
    if (n >= 3) return `${ERRT[ty].n}&nbsp;: ça t’arrive souvent ces jours-ci.${go('On s’entraîne')}`;
    if (st) return `Ta série de ${jours(st)} t’attend. On continue&nbsp;?`;
    return 'Quelques minutes aujourd’hui&nbsp;? Ton programme est prêt.';
  }
  // la journée est faite : une idée pour les pièces, sinon un bravo
  const buy = Duck.CAT.some(([k, , o]) =>
    Object.entries(o).some(([id, it]) => !it.x && it.p && it.p <= coins && !Duck.owns(k, id))
  );
  if (buy) return `Tu as ${coins} pièces. On me choisit un nouvel habit&nbsp;?`;
  if (st > 1) return `${jours(st)} de suite&nbsp;: belle régularité&nbsp;!`;
  return 'Bravo pour aujourd’hui&nbsp;! À demain&nbsp;?';
}
function renderNest() {
  $('nestDk').innerHTML = Duck.body(Duck.skin());
  $('hello').innerHTML = S.name ? `Salut ${esc(S.name)}&nbsp;!` : 'Salut&nbsp;!';
  $('nestSay').innerHTML = nestSay();
}
$('nestSay').onclick = e => {
  if (e.target.closest('#nestFix')) startAtelier();
};
$('nestGo').onclick = () => {
  const b = $('nestGo').closest('.nest');
  if (b.classList.contains('hop')) return;
  sfx('neigh'); // coin-coin
  b.classList.add('hop');
  setTimeout(
    () => {
      b.classList.remove('hop');
      go('duck');
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380
  );
};
