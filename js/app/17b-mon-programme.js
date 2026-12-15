// Mon programme (lot C) : un seul fil, par niveaux, qui passe d'une opération à l'autre.
//
// Les niveaux sont nommés par ce qu'on apprend, jamais par une classe ou un âge. Chaque niveau liste ses unités
// (une table de ×, une étape de +, − ou ÷) dans l'ordre où on les apprend. Le fil (FIL) est fait des leçons de
// ces unités, prises dans les parcours de chaque opération (LOF, 01-donnees.js) : chaque opération garde son ordre
// et ses révisions (les pastilles « Révision » tombent dans le fil juste après leur chapitre).
// Les parcours par opération restent accessibles (le bouton du milieu) : une leçon faite là compte aussi ici.
//
// Le programme du jour (17-programme.js) prend sa leçon dans ce fil. Le test de départ (C4) place chacun au bon
// niveau, toutes opérations confondues.
//
// Repères scolaires (internes, jamais affichés ; à vérifier avec les attendus publiés par Éduscol) :
// niveau 1 ≈ CP, 2 ≈ CE1, 3 ≈ CE2, 4 ≈ CM1, 5 ≈ CM2.
const NIV = [
  {
    n: 'Les bases',
    d: 'Additions et soustractions jusqu’à 10, compléments à 10, doubles.',
    u: [
      ['+', 'a10'],
      ['-', 's10']
    ]
  },
  {
    n: 'Jusqu’à 100',
    d: 'Passer la dizaine, les dizaines, les nombres à 2 chiffres sans retenue ; les tables de 1 à 5.',
    u: [
      ['+', 'a20'],
      ['-', 's20'],
      ['x', 1],
      ['x', 2],
      ['+', 'dz'],
      ['-', 'dz'],
      ['x', 3],
      ['x', 4],
      ['+', '21s'],
      ['-', '21s'],
      ['x', 5]
    ]
  },
  {
    n: 'Les tables et la retenue',
    d: 'Les tables de 6 à 10, la retenue, les compléments à 100 ; premières divisions.',
    u: [
      ['x', 6],
      ['+', '21r'],
      ['-', '21r'],
      ['x', 7],
      ['+', 'c100'],
      ['-', 'c100'],
      ['x', 8],
      ['+', '22s'],
      ['-', '22s'],
      ['x', 9],
      ['+', '22r'],
      ['-', '22r'],
      ['x', 10],
      [':', 'mf'],
      [':', 'd25']
    ]
  },
  {
    n: 'La division',
    d: 'Toutes les divisions des tables, la division avec un reste ; les centaines.',
    u: [
      [':', 'd34'],
      ['+', 'ct'],
      [':', 'd67'],
      ['-', 'ct'],
      [':', 'd89'],
      ['+', '32'],
      ['-', '32'],
      [':', 'r']
    ]
  },
  {
    n: 'Calcul mental expert',
    d: 'Les tables de 11 et 12, les grands nombres, les milliers.',
    u: [
      ['x', 11],
      [':', 'dz'],
      ['+', '33'],
      ['x', 12],
      [':', 'g'],
      ['-', '33'],
      [':', 'd1112'],
      ['+', '44'],
      ['-', '44']
    ]
  }
];
// le numéro d'une unité dans son parcours (× : la table ; +, −, ÷ : le rang de l'étape)
const refT = (op, ref) => (op === 'x' ? ref : OPU[op].findIndex(u => u.id === ref) + 1);
// le fil : chaque leçon (et chaque révision) avec son opération, son niveau et son unité
function buildFil() {
  const out = [],
    pos = {};
  NIV.forEach((nv, niv) => {
    for (const [op, ref] of nv.u) {
      const t = refT(op, ref),
        Lo = LOF[op],
        end = Lo.findIndex(l => l.type === 'c' && l.t === t);
      for (let i = pos[op] || 0; i <= end; i++) out.push(Object.assign({}, Lo[i], { op, niv }));
      pos[op] = end + 1;
    }
    // fin du niveau : les révisions qui suivent juste sa dernière unité
    for (const op of OPLIST) {
      let i = pos[op] || 0;
      for (; LOF[op][i] && LOF[op][i].type === 'cp'; i++)
        out.push(Object.assign({}, LOF[op][i], { op, niv }));
      pos[op] = i;
    }
  });
  return out;
}
const FIL = buildFil();
// tout au début (rien de fait, aucune opération choisie) : on ouvre le parcours de la première leçon du fil
if (!S.op && !Object.keys(S.path).length) {
  S.op = FIL[0].op;
  L = buildL(S.op);
}
// la prochaine leçon du fil (FIL.length : tout est fait)
const filCur = () => {
  const i = FIL.findIndex(e => !isDone(e.id));
  return i < 0 ? FIL.length : i;
};
// le niveau en cours (0 à 4 ; 5 quand tout est fait)
const filNiv = (i = filCur()) => (i < FIL.length ? FIL[i].niv : NIV.length);
const filEntry = (op, id) => FIL.find(e => e.op === op && e.id === id) || LOF[op].find(l => l.id === id);
// une leçon d'une opération est ouverte quand celle d'avant (dans son parcours) est faite
function unlockedOf(op, id) {
  const i = LOF[op].findIndex(l => l.id === id);
  return i <= 0 || isDone(LOF[op][i - 1].id);
}
// une unité est faite quand ses trois leçons le sont (découverte, pratique, défi)
const unitDone = (op, t) => ['d', 'p', 'c'].every(k => isDone(`${OPPRE[op]}${t}-${k}`));

// ---------- la carte de l'accueil ----------
function renderFilCard() {
  const i = filCur(),
    niv = filNiv(i),
    box = $('filCard');
  if (niv >= NIV.length) {
    box.innerHTML = `<button class="filcard" id="filGo"><span class="fn"><b>${star(true)}</b></span><span class="ft"><small>Mon programme</small><b>Tout est fait&nbsp;!</b><span>Les révisions gardent tout en tête.</span></span>${CHEV}</button>`;
    return;
  }
  const nv = NIV[niv],
    tot = nv.u.length,
    dn = nv.u.filter(([op, ref]) => unitDone(op, refT(op, ref))).length,
    e = FIL[i];
  box.innerHTML = `<button class="filcard" id="filGo" aria-label="Mon programme : niveau ${niv + 1} sur ${NIV.length}, ${nv.n}. Voir tout le programme"><span class="fn"><b>${niv + 1}</b><small>sur ${NIV.length}</small></span><span class="ft"><small>Mon programme · niveau ${niv + 1}</small><b>${nv.n}</b><span>${e.type === 'cp' ? 'Prochaine étape : une révision' : `Prochaine étape : ${nbOp(uShort(e.op, e.t))}`}</span><i class="fbar"><i style="width:${Math.round((dn / tot) * 100)}%"></i></i></span>${CHEV}</button>`;
}
const CHEV =
  '<svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('filCard').addEventListener('click', e => {
  if (!e.target.closest('#filGo')) return;
  sfx('open');
  go('fil');
});

// ---------- l'écran Mon programme : les 5 niveaux et leurs unités ----------
function renderFil() {
  const cur = filCur(),
    ce = FIL[cur],
    niv = filNiv(cur);
  $('filList').innerHTML = NIV.map((nv, n) => {
    const units = nv.u.map(([op, ref]) => {
        const t = refT(op, ref),
          ok = unitDone(op, t),
          now = ce && ce.op === op && ce.t === t,
          open = ok || now || unlockedOf(op, `${OPPRE[op]}${t}-d`);
        return `<button class="fu ${ok ? 'ok' : now ? 'cur' : open ? '' : 'lock'}" data-fo="${op}" data-ft="${t}"><b aria-hidden="true">${OPSYM[op]}</b><span>${op === 'x' ? uNameOf(op, t) : `${uNameOf(op, t)}<small>${OPNAME[op]}</small>`}</span>${ok ? svg('ok') : now ? '<i class="fnow">À faire</i>' : ''}</button>`;
      }),
      dn = nv.u.filter(([op, ref]) => unitDone(op, refT(op, ref))).length,
      st = n < niv ? 'ok' : n === niv ? 'cur' : 'lock';
    return `<section class="niv ${st}"><div class="nh"><span class="nn">${st === 'ok' ? svg('ok') : n + 1}</span><span><h2>Niveau ${n + 1} · ${nv.n}</h2><small>${nv.d}</small></span><span class="np">${dn}/${nv.u.length}</span></div><div class="nu">${units.join('')}</div></section>`;
  }).join('');
}
$('filList').addEventListener('click', e => {
  const b = e.target.closest('[data-fo]');
  if (!b) return;
  const op = b.dataset.fo,
    t = +b.dataset.ft;
  sfx('tap');
  // on passe dans le parcours de cette opération, sur cette unité
  switchOp(op);
  go('home');
  requestAnimationFrame(() => {
    const u = $('pathBox').querySelector(`[data-tips="${t}"],[data-jump="${t}"]`);
    if (u) u.scrollIntoView({ block: 'center' });
  });
});

// ================= Test de départ (lots B8 et C4) =================
// Au tout début, un test d'environ 5 minutes place chacun au bon niveau, toutes opérations confondues : jamais de
// « choisis ta classe ». Il avance niveau par niveau (un ou deux calculs par unité). Un niveau est réussi avec au
// plus une erreur (aucune s'il est court) ; une réponse trop lente compte comme une erreur. Le test s'arrête à la fin
// du premier niveau raté. Sont validés : les niveaux réussis, et dans le niveau raté les unités réussies, chaque
// opération gardant son ordre (on ne saute pas une étape ratée). Leurs calculs ont reçu leur mémoire pendant le test.
const PLACE = { ms: 10000 };
const placeable = () => !(S.place && S.place.fil) && filNiv() <= 1;
const placeMs = it => Math.max(PLACE.ms, opSlow(opKey(it.op, it.a, it.b, it.gap)) * 1500);
function placeItems(niv) {
  const per = NIV[niv].u.length <= 4 ? 2 : 1;
  return shuffle(
    NIV[niv].u.flatMap(([op, ref]) =>
      Array.from({ length: per }, () =>
        Object.assign(uItemOf(op, refT(op, ref), `Test de départ · niveau ${niv + 1}`), {
          pu: op + '|' + refT(op, ref)
        })
      )
    )
  );
}
function startPlace() {
  sfx('tap');
  const items = placeItems(0);
  startQuiz({
    title: 'Test de départ',
    items,
    hints: false,
    retry: false,
    timer: true,
    place: { niv: 0, err: 0, allow: items.length >= 8 ? 1 : 0, best: -1, res: {} }
  });
}
// après chaque réponse : le niveau continue, le suivant commence, ou le test s'arrête
function placeNext(good, ms, it) {
  const P = Q.place,
    ok = good && ms < placeMs(it);
  if (it.pu) P.res[it.pu] = P.res[it.pu] !== false && ok;
  if (!ok) P.err++;
  if (P.err > P.allow + 1) {
    Q.items.length = Q.i + 1; // trop d'erreurs dans ce niveau : on s'arrête là
    Q.total = Q.items.length;
    return;
  }
  if (Q.i < Q.items.length - 1) return;
  if (P.err > P.allow) return; // niveau raté : c'était le dernier calcul
  P.best = P.niv;
  if (P.niv >= NIV.length - 1) return;
  const its = placeItems(++P.niv);
  Object.assign(P, { err: 0, allow: its.length >= 8 ? 1 : 0 });
  Q.items.push(...its);
  Q.total = Q.items.length;
}
// à la fin : on valide ce qui est su (voir plus haut) ; renvoie le nombre d'unités validées
function placeDone() {
  const P = Q.place,
    okU = new Set(),
    stop = {};
  (S.place = S.place || {}).fil = TODAY();
  S[PK()] = null; // le programme du jour est refait avec ce qu'on vient d'apprendre de toi
  NIV.forEach((nv, n) =>
    nv.u.forEach(([op, ref]) => {
      const k = op + '|' + refT(op, ref);
      if (n <= P.best || (n === P.best + 1 && P.res[k])) okU.add(k);
    })
  );
  let n = 0;
  for (const e of FIL) {
    if (stop[e.op]) continue;
    if (e.type !== 'cp' && !okU.has(e.op + '|' + e.t)) {
      stop[e.op] = true;
      continue;
    }
    if (!isDone(e.id)) S.path[e.id] = { done: true, best: 1, bestTime: null };
    if (e.type === 'c') n++;
  }
  return n;
}
