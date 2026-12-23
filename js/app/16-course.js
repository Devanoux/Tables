// Canard Race : la course elle-même (solo contre les bots ou en ligne) et le podium.

let rbotT = null;
// le nombre de bonnes réponses pour arriver : 20, ou ce que le programme du jour a prévu (mis.n, selon ton temps)
const rGoal = () => (R && R.mis && R.mis.n) || GOAL;
// mis : une course confiée par le programme du jour (les calculs choisis pour toi, l'étape cochée à l'arrivée)
function startSolo(mis = null) {
  if (R) leaveRace(true);
  const color = Duck.flat(Duck.skin());
  R = {
    solo: true,
    code: '',
    host: true,
    color,
    skins: {},
    me: 'me',
    joined: true,
    status: 'lobby',
    prog: {},
    fins: {},
    racers: [],
    n: 0,
    i: 0,
    qs: [],
    start: 0,
    lock: false,
    input: '',
    recorded: false,
    bt: {},
    lvl: rlvl().id,
    mis,
    // ALL IN : la course mélange les calculs de tes quatre opérations (allKeys, 06-navigation.js)
    all: !mis && ALL() && allKeys(null).length >= 12 ? allKeys(null, 30) : null,
    tables: mis ? [] : okTabs(S.raceTables),
    players: [
      { id: 'me', pseudo: S.name || 'Toi', color, host: true },
      ...soloBots().map((b, i) => ({
        id: 'b' + i,
        pseudo: b.name,
        color: b.ghost ? '#A7ADB5' : HORSES[i + 1],
        bot: b,
        skin: b.ghost ? Duck.skin() : Duck.random()
      }))
    ]
  };
  countdown(
    (Math.random() * 2 ** 31) | 0,
    R.players.map(p => p.id),
    R.tables,
    isX() ? gameMax() : opMaxUnit(),
    OP()
  );
}
// la dernière étape vue dans le parcours (addition, soustraction)
const opMaxUnit = () => Math.max(1, ...opSeen(S, OP()).map(u => OPU[OP()].indexOf(u) + 1));
// addition, soustraction : 80 calculs des étapes 1 à n (les mêmes sur tous les téléphones grâce à la graine)
function makeOpQs(seed, weak, op, n) {
  const mr = Math.random,
    q = [];
  Math.random = rng(seed);
  try {
    const U = OPU[op].slice(0, Math.max(1, n));
    while (q.length < 80) {
      const wk =
        weak && weak.length >= 2 && q.length % 3 === 2 ? weak[((q.length / 3) | 0) % weak.length] : null;
      let it = wk ? opItem(wk, S.facts[wk]) : opPick(weak ? S : {}, op, U);
      const same = () => q.length && opQ(q[q.length - 1]) === opQ(it);
      // le calcul fragile est le même que le précédent : on en tire un autre (sinon on retomberait
      // toujours sur lui et la boucle ne finirait jamais)
      if (wk && same()) it = opPick(weak ? S : {}, op, U);
      if (same()) continue;
      q.push(it);
    }
  } finally {
    Math.random = mr;
  }
  return q;
}
// un bot met à peu près ton temps de réponse (plus ou moins vite selon le bot), et se trompe parfois
const botDelay = b =>
  b.ghost
    ? b.s * 1000
    : (b.s ? b.s * (R && R.op && R.op !== 'x' ? 1.6 : 1) : Math.min(8, Math.max(1.2, S.rh || 3))) *
        1000 *
        b.f *
        (0.7 + Math.random() * 0.6) +
      (Math.random() < b.err ? PENALTY : 0);
function botTick() {
  if (!R || !R.solo || !R.start) return;
  const now = Date.now();
  let ch = false;
  for (const p of R.racers)
    if (p.bot && R.fins[p.id] == null && now >= R.bt[p.id]) {
      R.prog[p.id] = (R.prog[p.id] || 0) + 1;
      ch = true;
      if (R.prog[p.id] >= rGoal()) {
        R.fins[p.id] = now - R.start;
        sfx('line');
      } else R.bt[p.id] = now + botDelay(p.bot);
    }
  if (ch) {
    renderTrack();
    checkDone();
  }
  if (R.racers.every(p => R.fins[p.id] != null)) clearInterval(rbotT);
}

// ---------- Course ----------
// Générateur pseudo-aléatoire « à graine » : même graine = mêmes calculs sur tous les téléphones
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// En solo, un calcul sur deux vient de tes points faibles
// Calculs variés : peu de ×2 et de ×11, pas de ×1 ni de ×10 (sauf si tu choisis ces tables),
// et jamais le même calcul deux fois de suite à moins de 8 questions d'écart
// max : la plus grande table permise (10 tant que les tables d'après ne sont pas vues)
// allow : en solo libre, les tables vues dans le parcours (seenTabs) : un des deux nombres en est une
function makeQs(seed, weak, tables, max = 12, allow = null) {
  const r = rng(seed),
    q = [],
    recent = [],
    T = tables && tables.length ? tables : null;
  const B = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15].filter(v => v <= max),
    BT = B.filter(v => v <= 12),
    W = {
      2: 0.5,
      3: 1,
      4: 1,
      5: 0.8,
      6: 1.2,
      7: 1.3,
      8: 1.3,
      9: 1.2,
      11: 0.4,
      12: 0.9,
      13: 0.7,
      14: 0.7,
      15: 0.6
    },
    SW = B.reduce((s, v) => s + W[v], 0);
  const pick = () => {
    let x = r() * SW;
    for (const v of B) {
      x -= W[v];
      if (x < 0) return v;
    }
    return 9;
  };
  let bag = [],
    tries = 0;
  while (q.length < 80) {
    let a, b;
    const wk =
      weak && weak.length >= 4 && q.length % 3 === 2 ? weak[((q.length / 3) | 0) % weak.length] : null;
    if (wk && !recent.includes(ck(...wk.split('x').map(Number)))) [a, b] = wk.split('x').map(Number);
    else if (T) {
      if (!bag.length) {
        for (const t of T) for (const n of BT) bag.push([t, n]);
        for (let i = bag.length - 1; i > 0; i--) {
          const j = (r() * (i + 1)) | 0;
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      [a, b] = bag.pop();
    } else {
      a = pick();
      b = pick();
      if (a > 12 && b > 12) continue;
      if (allow && !tabOk(allow, a, b)) {
        // pas encore vue : on en tire un autre ; tables vues trop rares dans le tirage : on prend leurs calculs
        if (!allow.some(t => B.includes(t)))
          [a, b] = [allow[(r() * allow.length) | 0], BT[(r() * BT.length) | 0]];
        else continue;
      }
    } // 13 × 14 n'est dans aucune table (elles vont jusqu'à ×12)
    const k = ck(a, b);
    if (recent.includes(k) && tries++ < 30) continue;
    tries = 0;
    if (r() < 0.5) [a, b] = [b, a];
    q.push({ a, b, op: 'x' });
    recent.push(k);
    if (recent.length > 8) recent.shift();
  }
  return q;
}
// programme du jour : les calculs choisis, mélangés, chacun revenant le moins vite possible
function misQs(keys) {
  const q = [];
  let last = [];
  while (q.length < 80) {
    const bag = shuffle([...keys]).sort((a, b) => last.includes(a) - last.includes(b));
    for (const k of bag) {
      // jamais deux fois le même calcul de suite (une compétence peut redonner son dernier raté)
      let it = opItem(k, S.facts[k]);
      for (let j = 0; j < 10 && q.length && itSig(it) === itSig(q[q.length - 1]); j++)
        it = opItem(k, S.facts[k]);
      q.push(it);
    }
    last = bag.slice(-Math.min(4, Math.floor(keys.length / 2)));
  }
  return q.slice(0, 80);
}
let rclockT = null;
function countdown(seed, ids, tables, max, op = 'x') {
  R.tables = tables || [];
  R.max = max || 12;
  R.op = op;
  // en solo, un calcul sur trois vient de tes erreurs (dans les tables choisies)
  const weak = !R.solo
    ? null
    : op !== 'x'
      ? hardFacts().slice(0, 12)
      : hardFacts()
          .filter(k => {
            const [a, b] = k.split('x').map(Number);
            return (
              b <= R.max &&
              (a <= 12 || b <= 12) &&
              (!R.tables.length || R.tables.includes(a) || R.tables.includes(b))
            );
          })
          .slice(0, 12);
  R.status = 'count';
  R.day = TODAY(); // finie après minuit, la course compte pour ce jour-là
  R.e0 = S.earned || 0; // pour dire à l'arrivée ce que la course a rapporté
  R.qs = R.mis
    ? misQs(R.mis.keys)
    : R.solo && R.all
      ? misQs(R.all)
      : op === 'x'
        ? makeQs(seed, weak, R.tables, R.max, R.solo && !R.tables.length ? seenTabs(S) : null)
        : makeOpQs(seed, weak, op, R.max);
  R.n = 0;
  R.i = 0;
  R.prog = {};
  R.fins = {};
  R.recorded = false;
  R.start = 0;
  R.racers = R.players.filter(p => ids.includes(p.id));
  track('run');
  go('race');
  $('track').style.setProperty('--n', Math.min(LANES, R.racers.length));
  renderTrack();
  $('rq').textContent = '';
  $('ra').textContent = '';
  $('rfix').textContent = '';
  $('rprog').textContent = `0 / ${rGoal()}`;
  $('rinfo').textContent = '';
  $('rclock').textContent = '0s';
  $('rcard').className = 'rcard';
  const c = $('count');
  c.hidden = false;
  let k = 3;
  c.textContent = k;
  sfx('beep');
  const t = setInterval(() => {
    if (!R) {
      clearInterval(t);
      return;
    }
    k--;
    if (k > 0) {
      c.textContent = k;
      sfx('beep');
    } else if (k === 0) {
      c.textContent = 'Partez !';
      sfx('go');
    } else {
      clearInterval(t);
      c.hidden = true;
      go_race();
    }
  }, 800);
}
function go_race() {
  if (!R) return;
  R.status = 'run';
  R.start = Date.now();
  R.snap = memRunStart(S); // D2 : pour dire à l'arrivée ce qui a progressé
  showRQ();
  renderTrack();
  rclockT = setInterval(() => {
    if (R && R.status === 'run') $('rclock').textContent = fmt(Math.round((Date.now() - R.start) / 1000));
  }, 500);
  if (R.solo) {
    for (const p of R.racers) if (p.bot) R.bt[p.id] = R.start + botDelay(p.bot);
    clearInterval(rbotT);
    rbotT = setInterval(botTick, 100);
  }
}
function showRQ() {
  const q = R.qs[R.i % R.qs.length];
  q.t0 = Date.now();
  // une seule taille pour toute la course : celle du calcul le plus long
  const n = Math.max(...R.qs.map(x => opQ(x).length));
  $('rq').textContent = opQ(q);
  $('rq').classList.toggle('long', n > 9);
  $('rq').classList.toggle('xlong', n > 14);
  R.input = '';
  $('ra').textContent = '';
  $('rfix').textContent = '';
  $('rcard').className = 'rcard';
  $('rpen').style.transition = 'none';
  $('rpen').style.width = '0';
  R.lock = false;
}
$('rpad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
$('rpad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b || e.button) return;
  e.preventDefault();
  rkey(b.dataset.k);
});
$('rpad').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (b && e.detail === 0) rkey(b.dataset.k);
});
function rkey(k) {
  if (!R || R.status !== 'run' || R.lock) return;
  if (k === 'del') {
    if (R.input) sfx('del');
    R.input = R.input.slice(0, -1);
  } else if (k === 'ok') {
    if (R.input) rcheck();
    return;
  } else if (R.input.length < Math.min(6, String(opAns(R.qs[R.i % R.qs.length])).length + 1)) {
    R.input += k;
  }
  $('ra').textContent = R.input;
}
function rcheck() {
  R.lock = true;
  const q = R.qs[R.i % R.qs.length],
    good = +R.input === opAns(q);
  record(q, good, false, 'Canard Race', +R.input); // la course compte aussi pour ton entraînement
  if (good) S.rh = (S.rh || 3) * 0.9 + Math.min(8, Math.max(0.6, (Date.now() - q.t0) / 1000)) * 0.1; // ton rythme, pour régler les bots
  save();
  if (good) {
    R.n++;
    R.prog[R.me] = R.n;
    $('rcard').classList.add('good');
    sfx('hoof');
    $('rprog').textContent = `${R.n} / ${rGoal()}`;
    renderTrack();
    sendRoom('prog', { n: R.n });
    if (R.n >= rGoal()) {
      finishRace();
      return;
    }
    setTimeout(() => {
      if (R && R.status === 'run') {
        R.i++;
        showRQ();
      }
    }, 250);
  } else {
    // erreur : la bonne réponse s'affiche et le canard est bloqué 2 secondes
    $('rcard').classList.add('bad');
    sfx('neigh');
    buzz(150);
    $('rfix').textContent = opFull(q);
    const p = $('rpen');
    p.style.transition = 'none';
    p.style.width = '100%';
    requestAnimationFrame(() => {
      p.style.transition = `width ${PENALTY}ms linear`;
      p.style.width = '0';
    });
    setTimeout(() => {
      if (R && R.status === 'run') {
        R.i++;
        showRQ();
      }
    }, PENALTY);
  }
}
function finishRace() {
  const ms = Date.now() - R.start;
  R.status = 'done';
  R.fins[R.me] = ms;
  clearInterval(rclockT);
  sendRoom('fin', { ms });
  track('done');
  dayDone(R.day);
  playedGame('race', !!R.mis); // compte pour le programme du jour (pas une course d'une autre étape)
  R.les = memLesson(R.snap, S); // D2 : ce qui a progressé pendant la course (memoire.js)
  $('rfix').textContent = '';
  $('rq').textContent = 'Arrivé !';
  $('ra').textContent = '';
  const won = Object.keys(R.fins).length === 1; // premier arrivé = aucun autre temps reçu avant le mien
  if (R.mis)
    progStepDone(R.mis.i); // une course du programme : l'étape est faite, pas de record (calculs choisis)
  else if (R.solo) {
    const B = S.raceBests || (S.raceBests = {}),
      k = recKey(R.lvl, R.tables);
    R.prev = B[k];
    R.newRec = !B[k] || ms < B[k];
    if (R.newRec) B[k] = ms;
    save();
  } else if (!R.recorded && !R.lan) {
    R.recorded = true;
    api('/api/race-result', 'POST', { won, ms }).catch(() => {});
  }
  // pièces (audit v93) : rien pour gagner ou battre un record ; les calculs de la course (opRecord) et 2 pièces si
  // c'est un des 2 premiers jeux différents du jour
  payGame(S, 'race');
  save();
  R.coins = Math.max(0, (S.earned || 0) - (R.e0 ?? (S.earned || 0)));
  $('rinfo').textContent = won ? '1er !' : 'Arrivé !';
  sfx(won || R.newRec ? 'win' : 'line');
  renderTrack();
  setTimeout(showPodium, 900); // petit temps pour voir son canard franchir la ligne
}
// à plus de 8 (une course à côté va jusqu'à 25) : ton couloir et les 7 canards les plus avancés, dans leur ordre de
// départ ; les autres sont comptés sous la piste
const LANES = 8;
function renderTrack() {
  if (!R || !R.racers.length) return;
  const order = Object.entries(R.fins)
    .sort((a, b) => a[1] - b[1])
    .map(x => x[0]);
  let shown = R.racers;
  if (R.racers.length > LANES) {
    const far = p => (R.fins[p.id] != null ? 1e9 - R.fins[p.id] : R.prog[p.id] || 0),
      top = new Set(
        R.racers
          .filter(p => p.id !== R.me)
          .sort((a, b) => far(b) - far(a))
          .slice(0, LANES - 1)
          .map(p => p.id)
      );
    shown = R.racers.filter(p => p.id === R.me || top.has(p.id));
  }
  const more = R.racers.length - shown.length;
  $('track').innerHTML =
    '<i class="gate"></i><i class="finish"></i>' +
    (more ? `<span class="tmore">+${more} canard${more > 1 ? 's' : ''}</span>` : '') +
    shown
      .map(p => {
        const n = R.prog[p.id] || 0,
          rk = order.indexOf(p.id),
          run = R.status === 'run' && rk < 0;
        return `<div class="lane${p.id === R.me ? ' me' : ''}${run ? ' run' : ''}${p.bot && p.bot.ghost ? ' ghost' : ''}"><span class="nm">${rk >= 0 ? `<b>${rk + 1}${rk ? 'e' : 'er'}</b>` : ''}${esc(p.pseudo)}${p.id === R.me ? ' (toi)' : ''}</span><span class="h" style="left:calc(22px + (100% - 98px) * ${n / rGoal()})">${racerDuck(p)}</span></div>`;
      })
      .join('');
}
function checkDone() {
  if (R && R.status === 'podium') renderPodium();
}
function showPodium() {
  if (!R || R.status !== 'done') return;
  R.status = 'podium';
  paintLogos();
  renderPodium();
  go('podium');
}
// Podium en direct : il se met à jour à chaque arrivée, jusqu'à ce que tout le monde ait fini
function renderPodium() {
  $('podCoins').innerHTML = R.coins ? `${Duck.coinSVG()} +${R.coins} pièces pour ton canard` : '';
  $('podLes').hidden = !R.les;
  if (R.les) $('podLes').innerHTML = `<b>${R.les.h}</b><span>${R.les.t}</span>`;
  const here = new Set(R.solo ? R.racers.map(p => p.id) : R.players.map(p => p.id));
  const rows = R.racers
    .map(p => ({ p, ms: R.fins[p.id], n: R.prog[p.id] || 0, gone: !here.has(p.id) }))
    .sort((a, b) => (a.ms ?? 1e12) - (b.ms ?? 1e12) || b.n - a.n);
  const myRank =
    Object.entries(R.fins)
      .sort((a, b) => a[1] - b[1])
      .findIndex(x => x[0] === R.me) + 1;
  const left = rows.filter(r => r.ms == null && !r.gone).length;
  // seul sur la piste (pas d'autre canard) : pas de « Victoire ! » (version 119)
  const alone = R.racers.length <= 1;
  // depuis la séance, le bouton ramène à l'accueil : il le dit, comme les autres écrans de fin
  $('podQuit').textContent = R.mis || (R.solo && progRun != null) ? 'Accueil' : 'Quitter';
  $('podLaurel').style.visibility = myRank === 1 && !alone ? 'visible' : 'hidden';
  $('podTitle').textContent = alone ? 'Arrivé !' : myRank === 1 ? 'Victoire !' : `${myRank}e place`;
  if (R.solo && R.lvl === 'chrono' && !R.mis) {
    const t = x => (x / 1000).toFixed(1).replace('.', ',') + ' s',
      ms = R.fins[R.me];
    $('podLaurel').style.visibility = R.newRec ? 'visible' : 'hidden';
    $('podTitle').textContent = R.newRec ? (R.prev ? 'Nouveau record !' : 'Premier record !') : t(ms);
    $('podSub').textContent = R.newRec
      ? R.prev
        ? `${t(ms)}, soit ${t(R.prev - ms)} de mieux qu'avant.`
        : `${t(ms)} pour 20 calculs. Ton record courra contre toi la prochaine fois.`
      : `Ton record : ${t(R.prev)}. Encore ${t(ms - R.prev)} à gagner !`;
  } else
    $('podSub').textContent = left
      ? `Encore ${left} canard${left > 1 ? 's' : ''} en course…`
      : R.mis
        ? 'Révisions faites ! Ces calculs reviendront juste avant que tu les oublies.'
        : alone
          ? "Les calculs qui t'ont ralenti reviendront dans tes révisions."
          : myRank === 1
            ? 'Ton canard a été le plus rapide.'
            : "Les calculs qui t'ont ralenti reviendront dans tes révisions.";
  $('podList').innerHTML = rows
    .map(
      (r, i) =>
        `<div class="${r.p.id === R.me ? 'me' : ''}"><span class="p ${r.ms != null && i < 3 ? 'm' + (i + 1) : ''}">${r.ms != null ? i + 1 : '…'}</span>${racerDuck(r.p)}<span class="pn">${esc(r.p.pseudo)}${r.p.id === R.me ? ' (toi)' : ''}</span><span class="t">${r.ms != null ? (r.ms / 1000).toFixed(1).replace('.', ',') + ' s' : r.gone ? 'abandon' : r.n + ' / ' + rGoal()}</span></div>`
    )
    .join('');
  $('podMain').textContent =
    R.mis || progRun != null
      ? suiteTxt()
      : R.solo
        ? 'Rejouer'
        : !R.host
          ? "L'hôte peut lancer une revanche"
          : left
            ? 'Revanche (attends les autres)'
            : 'Revanche';
  $('podMain').disabled = !R.solo && (!R.host || left > 0);
}
$('podMain').onclick = () => {
  if (!R) return;
  // une course de la séance (ou le jeu du jour) : l'étape suivante, tout de suite (version 108)
  if (R.mis || (R.solo && progRun != null)) {
    leaveRace(true);
    progSuite();
    return;
  }
  if (R.solo) {
    startSolo();
    return;
  }
  if (!R.host) return;
  sendRoom('lobby', {});
  backToLobby();
};
function backToLobby() {
  if (!R) return;
  clearInterval(rclockT);
  R.status = 'lobby';
  R.racers = [];
  track('lobby');
  go('lobby');
  renderLobby();
}
