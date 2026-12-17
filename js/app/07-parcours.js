// Le parcours (écran d'accueil) et le test pour sauter des tables.

const ZIG = [0, 52, 76, 52, 0, -52, -76, -52]; // décalage en zigzag des leçons sur le chemin
let homeKey = '', // le chemin n'est reconstruit que s'il a changé (opération, leçons faites)
  foldOpen = false; // les unités finies dépliées
// un calcul ne se coupe jamais en fin de ligne : « 1 × 8 = 8 » reste d'un seul morceau
// (et pas de « : » ou de nombre tout seul en début de ligne)
const nbOp = s =>
  String(s)
    .replace(/ ([×=+−÷]) /g, ' $1 ')
    .replace(/ ([:;!?])/g, ' $1')
    .replace(/ (\d+)(?=\D*$)/, ' $1');
const OPCOL = { x: '#ffc933', '+': '#7fd6a0', '-': '#9cc2ff', ':': '#c7a6f7' }; // la couleur de chaque opération

// ---------- le modèle du chemin : des sections (chapitres, ou niveaux en ALL IN), des unités, des leçons ----------
// Une opération : son parcours (L), rangé par chapitres. ALL IN : Mon programme (FIL, 17b-mon-programme.js),
// rangé par niveaux. Une unité = une table ou une étape, avec ses leçons ; une révision rejoint l'unité d'avant.
// Chaque leçon : { op, id, type, i (son rang dans L de son opération), st : done | cur | open | lock }
function pathModel() {
  const secs = [];
  let sec = null,
    unit = null;
  const addL = (l, st) => {
    const e = { op: l.op, id: l.id, type: l.type, st, l };
    if (l.type !== 'cp' && (!unit || unit.op !== l.op || unit.t !== l.t)) {
      unit = { op: l.op, t: l.t, ls: [] };
      sec.units.push(unit);
    }
    if (!unit) {
      unit = { op: l.op, t: null, ls: [] }; // une révision en tête de section : une unité à elle
      sec.units.push(unit);
    }
    unit.ls.push(e);
  };
  if (ALL()) {
    const cur = filCur();
    FIL.forEach((e, i) => {
      if (!isMine(e.op)) return; // Mon programme ne montre que tes opérations
      if (!sec || sec.niv !== e.niv) {
        const nv = NIV[e.niv];
        sec = { niv: e.niv, h: `Niveau ${e.niv + 1} · ${nv.n}`, p: nv.d, units: [], all: 0, dn: 0 };
        secs.push(sec);
        unit = null;
      }
      const done = isDone(e.id);
      sec.all++;
      sec.dn += done ? 1 : 0;
      addL(e, done ? 'done' : i === cur ? 'cur' : unlockedOf(e.op, e.id) ? 'open' : 'lock');
    });
    return secs;
  }
  const op = OP(),
    x = op === 'x',
    U = x ? null : OPU[op],
    cur = curIdx();
  // le chapitre d'une leçon (× : 1 à 10, puis 11 et 12 en bonus, puis 13 à 15)
  const chOf = l => {
    if (!x) return l.type === 'cp' ? l.ch : U[l.t - 1].ch;
    const t = l.type === 'cp' ? l.to : l.t;
    return t <= 10 ? 1 : t <= 12 ? 2 : 3;
  };
  const XCH = {
    1: ['Les tables de 1 à 10', 'Le cœur des tables : à savoir par cœur.'],
    2: ['Bonus · les tables de 11 et 12', 'Ouvertes par la révision des tables 1 à 10.'],
    3: ['Pour aller plus loin', 'Les tables de 13 à 15.']
  };
  L.forEach((l, i) => {
    const c = chOf(l);
    if (!sec || sec.ch !== c) {
      sec = x
        ? { ch: c, h: XCH[c][0], p: XCH[c][1], units: [], all: 0, dn: 0 }
        : { ch: c, h: `Chapitre ${c} · ${OPCH[op][c]}`, p: OPCHX[op][c], units: [], all: 0, dn: 0 };
      secs.push(sec);
      unit = null;
    }
    const done = isDone(l.id);
    sec.all++;
    sec.dn += done ? 1 : 0;
    addL(Object.assign({ op }, l), done ? 'done' : i === cur ? 'cur' : 'lock');
  });
  return secs;
}
const lessonIcon = (type, st) => svg(st === 'lock' ? 'lock' : type);

// ---------- le choix du chemin, au-dessus du parcours (version 106) ----------
// Avant, le chemin montré dépendait du bouton du milieu, et les opérations non choisies au premier lancement
// n'apparaissaient nulle part : on se perdait. Ici, toutes sont là, d'un toucher : All in (tes opérations mélangées,
// dans l'ordre de ta séance), puis les tiennes, puis les autres en pointillés (les toucher propose de les ajouter).
const OPPL = { x: 'multiplications', '+': 'additions', '-': 'soustractions', ':': 'divisions' };
const OPCAP = {
  all: 'Tes opérations mélangées, dans l’ordre de ta séance du jour.',
  x: 'Le chemin des multiplications.',
  '+': 'Le chemin des additions.',
  '-': 'Le chemin des soustractions.',
  ':': 'Le chemin des divisions.'
};
function renderOpBar() {
  const o = opSel(),
    mine = OPSEL(),
    others = OPLIST.filter(x => !isMine(x)),
    chip = (k, on, add) =>
      `<button class="opc${on ? ' on' : ''}${add ? ' add' : ''}" data-opc="${k}" style="--c:${k === 'all' ? 'var(--ink)' : OPCOL[k]}" aria-pressed="${on}" aria-label="${k === 'all' ? 'All in : tes opérations mélangées' : (add ? 'Ajouter les ' : 'Les ') + OPPL[k]}">${k === 'all' ? 'All in' : `<i>${OPSYM[k]}</i>`}${add ? '<em aria-hidden="true">+</em>' : ''}</button>`;
  $('opBar').innerHTML = `<div class="opbar"><h2>Ton parcours</h2><div class="opcs">${mine
    .slice()
    .sort((a, b) => (a === 'all' ? -1 : b === 'all' ? 1 : 0))
    .map(k => chip(k, k === o))
    .join('')}${others.map(k => chip(k, false, true)).join('')}</div><p>${OPCAP[o]}</p></div>`;
}
$('opBar').addEventListener('click', e => {
  const b = e.target.closest('[data-opc]');
  if (!b) return;
  const k = b.dataset.opc;
  if (k === opSel()) return;
  sfx('tap');
  if (k === 'all' || isMine(k)) return setOp(k);
  // une opération pas encore choisie : on demande avant de l'ajouter à la séance
  confirmBox(
    `Ajouter les ${OPPL[k]}\u00a0?`,
    `Elles entrent dans ta séance du jour, avec le reste. Tu peux les retirer dans Réglages.`,
    () => {
      S.pref = Object.assign({ min: 15 }, S.pref, { ops: OPLIST.filter(x => isMine(x) || x === k) });
      const P = S[PK()];
      if (!(P && P.d === TODAY() && P.steps.some(stepDone))) S[PK()] = null; // pas commencée : refaite avec
      save();
      setOp(k);
    }
  );
});

// ---------- l'accueil : le bonjour, la séance du jour, puis le chemin ----------
function renderHome(jump = false) {
  const mg = Duck.mastery(),
    won = Duck.claimMerits(); // un habit « À mériter » que tu viens de mériter
  renderCoins();
  if (mg) setTimeout(() => coinToast(mg, 'Calculs sus par cœur'), 500);
  if (won.length) setTimeout(() => meritToast(won[0]), mg ? 3200 : 500);
  $('hello').innerHTML = S.name ? `Salut ${esc(S.name)}&nbsp;!` : 'Salut&nbsp;!';
  renderStreak();
  renderOpBar();
  const key =
    (ALL() ? 'all' : OP()) +
    '|' +
    foldOpen +
    '|' +
    JSON.stringify(S.path) +
    '|' +
    JSON.stringify(Duck.skin());
  if (key === homeKey && $('pathBox').firstChild) {
    if (!$('pathBox').querySelector('.ch-road')) drawRoads();
    renderProgram();
    if (jump) window.scrollTo(0, 0);
    return;
  }
  homeKey = key;
  let html = '',
    z = 0,
    allDone = true;
  // une unité du chemin : son en-tête et ses leçons
  const unitHTML = u => {
    const head = u.ls.find(e => e.type !== 'cp');
    if (head) {
      // l'en-tête de l'unité : son nom seulement ; ouverte → l'ampoule ouvre les astuces, fermée → » un test pour sauter jusqu'ici
      const op = u.op,
        open = head.st !== 'lock',
        sym = ALL() ? `<i class="ch-op" style="--c:${OPCOL[op]}">${OPSYM[op]}</i>` : '';
      html += `<button class="ch-uh ${open ? '' : 'lock'}" ${open ? 'data-tips' : 'data-jump'}="${u.t}" data-op="${op}"><span><b>${sym}${op === 'x' ? uNameOf(op, u.t) : ALL() ? `${uNameOf(op, u.t)} <small>${OPNAME[op].toLowerCase()}</small>` : uNameOf(op, u.t)}</b></span><span class="ib" aria-hidden="true">${svg(open ? 'bulb' : 'skip')}</span></button>`;
    }
    let nodes = '';
    for (const e of u.ls) {
      if (e.st !== 'done') allDone = false;
      const off = ZIG[z++ % ZIG.length],
        cur = e.st === 'cur',
        name = KIND[e.type].name,
        cpTxt =
          e.type === 'cp'
            ? e.op === 'x'
              ? `Révision des tables ${e.l.from} à ${e.l.to}`
              : `Révision · ${OPCH[e.op][e.l.ch].toLowerCase()}`
            : '';
      nodes += `<div class="ch-row" style="--x:${off}px">${cur ? '<span class="ch-tag">Tu es ici</span>' : ''}<button class="ch-n ${e.st}${e.type === 'cp' ? ' cp' : ''}" data-op="${e.op}" data-id="${e.id}" style="--c:${OPCOL[e.op]}" aria-label="${cur ? 'Tu es ici : ' : ''}${e.type === 'cp' ? cpTxt : name}${e.st === 'lock' ? ' (verrouillée)' : e.st === 'done' ? ' (faite)' : ''}">${lessonIcon(e.type, e.st)}${e.st === 'done' ? `<i class="ck">${svg('ok')}</i>` : ''}</button>${cur ? Duck.icon(Duck.skin(), { cls: 'ch-dk' + (off > 0 ? ' l' : ''), flip: off <= 0 }) : ''}${e.type === 'cp' ? '<small class="ch-cp">Révision</small>' : ''}</div>`;
    }
    html += `<div class="ch-lane">${nodes}</div>`;
  };
  // Les unités finies à la suite sont repliées sur une ligne (audit v93 : l'accueil s'ouvrait sur la table de 1, la
  // leçon en cours 3 à 7 écrans plus bas). La toucher les montre toutes ; « Replier » les range à nouveau.
  const fold = run => {
    if (!run.length) return;
    const ts = run.filter(u => u.t != null),
      x = ts.every(u => u.op === 'x'),
      one = ts.length < 2,
      name = !ts.length
        ? 'Révision'
        : one
          ? uNameOf(ts[0].op, ts[0].t)
          : x
            ? `Tables de ${ts[0].t} à ${ts[ts.length - 1].t}`
            : `${ts.length} unités`;
    if (foldOpen) {
      html += `<button class="ch-fold on" data-fold aria-expanded="true"><span><b>${name}</b><small>Finies · replier</small></span>${svg('chev').replace('<svg', '<svg class="chev"')}</button>`;
      for (const u of run) unitHTML(u);
      return;
    }
    z += run.reduce((n, u) => n + u.ls.length, 0); // le zigzag reste le même, replié ou non
    html += `<button class="ch-fold" data-fold aria-expanded="false"><i class="ck">${svg('ok')}</i><span><b>${name}</b><small>${one ? 'Finie · touche pour la revoir' : 'Finies · touche pour les revoir'}</small></span>${svg('chev').replace('<svg', '<svg class="chev"')}</button>`;
  };
  for (const sec of pathModel()) {
    html += `<div class="ch-sec"><h2>${sec.h}</h2><small>${sec.dn}/${sec.all}</small></div>`;
    let run = [];
    for (const u of sec.units) {
      if (u.ls.every(e => e.st === 'done')) {
        run.push(u);
        continue;
      }
      fold(run);
      run = [];
      unitHTML(u);
    }
    fold(run);
  }
  if (allDone)
    html += `<div class="ch-end"><b>${ALL() ? 'Mon programme est fini&nbsp;!' : 'Parcours terminé&nbsp;!'}</b></div>`;
  $('pathBox').innerHTML = html;
  drawRoads();
  renderProgram();
  // à l'ouverture seulement : séance finie → on va à la leçon en cours ; sinon l'écran ne bouge pas tout seul
  const c = $('pathBox').querySelector('.ch-n.cur');
  if (jump && c && prog().chest) requestAnimationFrame(() => c.scrollIntoView({ block: 'center' }));
  else if (jump) window.scrollTo(0, 0);
}
// le chemin en pointillés entre les leçons d'une unité : noir jusqu'à la leçon en cours, gris ensuite
function drawRoads() {
  const box = $('pathBox');
  if (!box.offsetParent) return; // écran caché : on le tracera au prochain affichage
  const seg = (a, b) => {
    const m = (b.y - a.y) / 2;
    return `M${a.x} ${a.y}C${a.x} ${a.y + m} ${b.x} ${b.y - m} ${b.x} ${b.y}`;
  };
  for (const lane of box.querySelectorAll('.ch-lane')) {
    const w = lane.clientWidth,
      h = lane.offsetHeight,
      lr = lane.getBoundingClientRect(),
      pts = [...lane.querySelectorAll('.ch-n')].map(n => {
        const r = n.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - lr.left,
          y: r.top + r.height / 2 - lr.top,
          on: n.classList.contains('done') || n.classList.contains('cur')
        };
      });
    let on = '',
      off = '';
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].on) on += seg(pts[i - 1], pts[i]);
      else off += seg(pts[i - 1], pts[i]);
    }
    lane.insertAdjacentHTML(
      'afterbegin',
      `<svg class="ch-road" aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path class="off" d="${off}"/><path class="on" d="${on}"/></svg>`
    );
  }
}
$('pathBox').onclick = e => {
  if (e.target.closest('[data-fold]')) {
    foldOpen = !foldOpen;
    return renderHome();
  }
  const b = e.target.closest('[data-tips],[data-jump],.ch-n');
  if (!b) return;
  // ALL IN : on passe dans l'opération de cette leçon (le bouton du milieu reste sur ALL IN)
  switchOp(b.dataset.op);
  if (b.dataset.tips) return openLearn(+b.dataset.tips, null);
  if (b.dataset.jump) return openJump(+b.dataset.jump);
  const i = L.findIndex(l => l.id === b.dataset.id);
  if (i >= 0) openLesson(i);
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

// Le test de départ (lots B8 et C4) est dans 17b-mon-programme.js : il place au bon niveau, toutes opérations.
