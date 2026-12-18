// Le mur (lot D, D6) : chaque ligne du mur est une table (× 6 : 12, 18, 24… de la case 2 à la case 10). Des briques
// sont déjà posées, d'autres manquent. Une brique arrive (42) : touche sa case. On voit la table comme une suite,
// et chaque résultat à sa place : 42, c'est la case 7 de la ligne de 6 (6 × 7), et aussi la case 6 de la ligne de 7.
//  - Une brique qui va dans deux lignes (24 : 6 × 4 et 8 × 3) est juste aux deux endroits.
//  - Une erreur : la case touchée dit le calcul qui s'est trompé (42 posé sur 6 × 8 : « 6 × 8 = 42 »), noté dans ta
//    mémoire comme cette réponse (memoire.js la classe : la table voisine). Puis les bonnes cases s'allument, et la
//    phrase compte de 6 en 6 jusqu'à 42 ; tu poses la brique toi-même.
//  - En division, la même question à l'envers : 42 ÷ 6 = ? C'est le numéro de la case de 42 dans la ligne de 6.
// L'addition et la soustraction n'ont pas de mur de tables : la partie se joue alors en multiplication (D9).
// 3 lignes, 12 briques à poser. Le programme du jour peut confier ses calculs au jeu (« ?prog »).

const N_BRICK = 12,
  COLS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const MIS = appMission('mur');
let OPA = appOp(), // l'opération choisie dans l'app
  OPR = OPA === ':' ? ':' : 'x'; // celle de la partie

// ---------- sauvegarde du jeu : briques posées, murs sans erreur ----------
const SK = 'mur-v1';
let ST = { tot: 0, perf: 0, lvl: {} };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// le niveau (audit v93, le mur nu), pour × et pour ÷ ; une mission du programme : niveau 1
//  1. 4 cases vides par ligne ; 2. le mur nu : seules les cases 5 et 10 sont posées ; 3. aucune brique posée
const level = () => (MIS ? 1 : (ST.lvl || {})[OPR] || 1);
const LVL = [
  { n: 'Le mur', d: 'Des briques sont déjà posées : elles t’aident à trouver les autres.' },
  { n: 'Le mur nu', d: 'Seules les cases 5 et 10 sont posées : à toi de compter le reste.' },
  { n: 'Sans repère', d: 'Aucune brique posée : seuls les numéros des cases te guident.' }
];
const HOLES = [0, 4, 7, 9], // les cases vides par ligne, selon le niveau
  KEEP = [[], [], [5, 10], []]; // les cases toujours posées
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};

// ---------- sons ----------
// une brique posée : une note de la gamme, plus haute à chaque case ; une ligne finie : un arpège
const SCALE = [NT.C5, NT.D5, NT.E5, NT.G5, NT.A5, NT.B5, NT.C6, NT.D6, NT.E6];
const SFX = {
  put: c => {
    const f = SCALE[COLS.indexOf(c)] || NT.C5;
    bell(f, 0.22, 0.085);
    sDrop(f * 0.5, 0.05);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  row: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.07, 0.3, 0.07),
  win: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
    sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
  }
};
const sfx = (n, ...a) => {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n](...a);
  } catch (e) {}
};

// ---------- le mur de la partie ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// le calcul d'une case : ligne r, case c (r × c) ; en division, r × c ÷ r
const factKey = (r, c) => (OPR === ':' ? `${r * c}:${r}` : ck(r, c));
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// les tables vues dans le parcours de la multiplication (au moins 3 : sinon on complète avec 2, 3, 4, 5 et 10)
function seenTables(S) {
  const p = S.path || {},
    t = [];
  for (let n = 2; n <= 10; n++) if (p[`t${n}-d`] && p[`t${n}-d`].done) t.push(n);
  for (const n of [2, 3, 4, 5, 10]) if (t.length < 3 && !t.includes(n)) t.push(n);
  return t.sort((x, y) => x - y);
}
// une case du calcul confié par le programme : 7x8 → [7, 8] et [8, 7] ; 56:8 → [8, 7]
function misSlots(k) {
  if (isSkill(k)) return [];
  const [a, b] = opSplit(k);
  if (keyOp(k) === ':') return b >= 2 && b <= 10 && a % b === 0 && COLS.includes(a / b) ? [[b, a / b]] : [];
  return [
    [a, b],
    [b, a]
  ].filter(([r, c]) => r >= 2 && r <= 10 && COLS.includes(c));
}
// les 3 lignes et les 12 cases vides. Sans programme : la table la plus fragile et ses voisines (celles qui se
// mélangent le plus : 6 × 8 et 7 × 8) ; avec le programme : les tables de ses calculs
function makeWall() {
  const S = appLoad(),
    F = S.facts || {},
    wf = (r, c) => weight(F[factKey(r, c)]);
  let rows,
    want = [];
  if (MIS) {
    const sl = MIS.keys.flatMap(misSlots);
    if (sl.length) {
      const n = {};
      for (const [r] of sl) n[r] = (n[r] || 0) + 1;
      rows = Object.keys(n)
        .map(Number)
        .sort((x, y) => n[y] - n[x])
        .slice(0, 3);
      want = sl.filter(([r]) => rows.includes(r));
    }
  }
  const seen = seenTables(S);
  if (!rows) {
    const avg = t => COLS.reduce((s, c) => s + wf(t, c), 0) / COLS.length,
      focus = wpick(seen, t => avg(t) ** 2);
    rows = [focus];
    // les voisines d'abord (focus − 1, focus + 1), puis les plus proches
    for (const t of seen.slice().sort((x, y) => Math.abs(x - focus) - Math.abs(y - focus)))
      if (rows.length < 3 && !rows.includes(t)) rows.push(t);
  }
  for (const t of seen.concat([2, 3, 4, 5, 10])) if (rows.length < 3 && !rows.includes(t)) rows.push(t);
  rows.sort((x, y) => x - y);
  // les cases vides : celles du programme d'abord, puis les plus fragiles ; 4 par ligne au niveau 1 (le mur nu :
  // toutes sauf 5 et 10 ; sans repère : toutes)
  const L = level(),
    nh = HOLES[L],
    open = c => !KEEP[L].includes(c),
    empty = [],
    has = (r, c) => empty.some(e => e[0] === r && e[1] === c),
    per = r => empty.filter(e => e[0] === r).length;
  for (const [r, c] of shuffle(want)) if (open(c) && !has(r, c) && per(r) < nh) empty.push([r, c]);
  const first = empty.slice(); // les cases du programme : leurs briques viennent en premier
  for (const r of rows) {
    const free = COLS.filter(c => open(c) && !has(r, c));
    while (per(r) < nh && free.length) {
      const c = wpick(free, c => wf(r, c));
      free.splice(free.indexOf(c), 1);
      empty.push([r, c]);
    }
  }
  // les briques à poser : les valeurs des cases vides, dans le désordre. Plus de cases que de briques (niveaux 2
  // et 3) : celles du programme, puis les plus fragiles, 4 par ligne
  let pick = empty;
  if (empty.length > N_BRICK) {
    pick = first.slice(0, N_BRICK);
    const rest = empty.filter(e => !pick.includes(e)),
      inRow = r => pick.filter(e => e[0] === r).length;
    while (pick.length < N_BRICK && rest.length) {
      const fair = rest.filter(e => inRow(e[0]) < N_BRICK / rows.length),
        e = wpick(fair.length ? fair : rest, ([r, c]) => wf(r, c));
      rest.splice(rest.indexOf(e), 1);
      pick.push(e);
    }
  }
  return {
    rows,
    empty,
    bricks: shuffle(pick.map(([r, c]) => r * c)).slice(0, N_BRICK)
  };
}
// « 6, 12, 18… 42 » : compter de n en n jusqu'à v
function countTo(n, v) {
  const l = [];
  for (let x = n; x <= v; x += n) l.push(x);
  return l.length <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[l.length - 1]}`;
}
const eqx = (r, c) => (OPR === ':' ? `${r * c} ÷ ${r} = ${c}` : `${r} × ${c} = ${r * c}`);

// ---------- dessin du mur ----------
function drawWall() {
  const W = G.wall,
    head =
      `<div class="ln hd" aria-hidden="true"><span class="lab"></span>` +
      COLS.map(c => `<i>${c}</i>`).join('') +
      `</div>`;
  $('wall').innerHTML =
    head +
    W.rows
      .map(
        r =>
          `<div class="ln" data-r="${r}"><span class="lab">× ${r}</span>` +
          COLS.map(c => {
            const e = W.empty.some(x => x[0] === r && x[1] === c);
            return e
              ? `<button class="br hole" data-r="${r}" data-c="${c}" aria-label="Ligne de ${r}, case ${c}"></button>`
              : `<span class="br" data-r="${r}" data-c="${c}">${r * c}</span>`;
          }).join('') +
          `</div>`
      )
      .join('');
}
const slot = (r, c) => $('wall').querySelector(`[data-r="${r}"][data-c="${c}"]`);
// les cases vides où va la brique v
const homes = v => G.wall.empty.filter(([r, c]) => r * c === v && slot(r, c).classList.contains('hole'));

// ---------- menu ----------
const HOW = {
  x: [
    'Chaque ligne du mur est une table : 6, 12, 18, 24…',
    'Une brique arrive, 42 : touche sa case',
    '42 va dans la ligne de 6, case 7 : 6&nbsp;×&nbsp;7&nbsp;=&nbsp;42'
  ],
  ':': [
    'Chaque ligne du mur est une table : 6, 12, 18, 24…',
    'Une brique arrive, 42 : touche sa case',
    '42&nbsp;÷&nbsp;6&nbsp;=&nbsp;7 : dans la ligne de 6, la brique 42 est en case 7'
  ]
};
// la bannière : un mur de briques, une brique qui manque, ton canard qui l'apporte
function drawArt() {
  let o = Duck.DEFS;
  const v = [
    [6, 12, 18, 24, 30, 36],
    [7, 14, 21, 28, 35, 42]
  ];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 6; c++) {
      const x = 40 + c * 48,
        y = 30 + r * 40,
        miss = r === 1 && c === 4;
      o += miss
        ? `<rect class="hole" x="${x}" y="${y}" width="44" height="34" rx="6"/>`
        : `<rect class="bk" x="${x}" y="${y}" width="44" height="34" rx="6"/><text x="${x + 22}" y="${y + 23}">${v[r][c]}</text>`;
    }
  o += `<g transform="translate(250 8) rotate(-8)"><rect class="bk on" x="0" y="0" width="44" height="34" rx="6"/><text x="22" y="23">35</text></g>`;
  o += `<g transform="translate(312 120) scale(.9)">${Duck.body(Duck.skin())}</g>`;
  $('art').innerHTML = o;
}
function renderMenu() {
  prefs();
  OPA = appOp();
  OPR = OPA === ':' ? ':' : 'x';
  document.documentElement.dataset.op = OPR;
  // D9 : l'addition et la soustraction n'ont pas de mur de tables, on le dit
  $('opNote').hidden = OPA === OPR;
  $('opNote').textContent =
    'Le mur range les tables de multiplication : cette partie sera en multiplication.';
  $('sub').textContent =
    OPR === ':'
      ? 'Division : 42 ÷ 6, c’est la place de 42 dans la ligne de 6.'
      : 'Chaque ligne est une table. Pose chaque brique à sa place.';
  ['how1', 'how2', 'how3'].forEach((id, i) => ($(id).innerHTML = HOW[OPR][i]));
  renderLevels();
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.mur || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'briques posées' : 'brique posée';
  $('stPerf').textContent = ST.perf;
  $('stPerfT').textContent = ST.perf > 1 ? 'murs sans erreur' : 'mur sans erreur';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
function renderLevels() {
  // une partie du programme du jour se joue au niveau 1 : pas de choix
  $('lvl').hidden = $('lvlTxt').hidden = $('lvl').previousElementSibling.hidden = !!MIS;
  appLevelUI($('lvl'), $('lvlTxt'), LVL, level(), l => {
    ST.lvl = Object.assign({}, ST.lvl, { [OPR]: l });
    saveST();
    renderLevels();
  });
}
function sndBtn() {
  const on = !appLoad().muted;
  $('snd').setAttribute('aria-pressed', on);
  $('snd').setAttribute('aria-label', on ? 'Son activé' : 'Son coupé');
}
$('snd').onclick = () => {
  const S = appLoad();
  S.muted = !S.muted;
  appSave(S);
  prefs();
  sndBtn();
};
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  themeBar();
};
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#2b1d14'
      : '#fbe9d7';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  G = { wall: makeWall(), n: 0, ok: 0, err: 0, miss: false, lock: true, missed: new Map() };
  $('over').classList.remove('on');
  $('duck').innerHTML = Duck.icon(Duck.skin());
  show('game');
  drawWall();
  nextBrick();
}
const cur = () => G.wall.bricks[G.n];
function nextBrick() {
  const v = cur();
  G.miss = false;
  G.t0 = performance.now();
  $('brick').textContent = v;
  $('brick').classList.remove('in');
  void $('brick').offsetWidth;
  $('brick').classList.add('in');
  $('left').textContent = `${G.n + 1} / ${G.wall.bricks.length}`;
  $('say').textContent = '';
  $('duck').className = 'duck';
  $('wall')
    .querySelectorAll('.hint, .shake')
    .forEach(e => e.classList.remove('hint', 'shake'));
  G.lock = false;
}
function tap(r, c) {
  if (!G || G.lock || G.n >= G.wall.bricks.length) return;
  const v = cur(),
    el = slot(r, c);
  if (!el || !el.classList.contains('hole')) return;
  const ms = performance.now() - G.t0;
  if (r * c === v) return put(r, c, ms);
  // une erreur (notée une seule fois par brique) : la case touchée dit le calcul qui s'est trompé
  if (!G.miss) {
    G.miss = true;
    G.err++;
    if (OPR === ':') {
      // 42 posé en case 8 de la ligne de 6 : « 42 ÷ 6 = 8 » ; dans une ligne où 42 n'est pas, la division de la brique
      const R = homes(v)[0][0];
      if (v % r === 0) appRec(':', v, r, false, ms, 'Le mur', c);
      else appRec(':', v, R, false, ms, 'Le mur', null);
    } else appRec('x', r, c, false, ms, 'Le mur', v); // 42 posé sur 6 × 8 : « 6 × 8 = 42 »
    const [R, C] = homes(v)[0];
    G.missed.set(v, eqx(R, C));
  }
  sfx('bad');
  vibrate([60, 40, 60], PREF.noVibe);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  $('duck').className = 'duck no';
  // les bonnes cases s'allument, et la phrase compte jusqu'à la brique dans une de ses lignes
  const H = homes(v);
  H.forEach(([R, C]) => slot(R, C).classList.add('hint'));
  const [R, C] = H.find(([R]) => R === r) || H[0];
  $('say').innerHTML =
    `<b>${r} × ${c} = ${r * c}, pas ${v}.</b> ` +
    `Compte de ${R} en ${R} : ${countTo(R, v)}. ${v}, c’est la case ${C} de la ligne de ${R}.`;
}
function put(r, c, ms) {
  const v = cur(),
    el = slot(r, c);
  G.lock = true;
  if (!G.miss) {
    G.ok++;
    if (OPR === ':') appRec(':', v, r, true, ms, 'Le mur');
    else appRec('x', r, c, true, ms, 'Le mur');
  }
  // la brique prend sa place ; l'autre case de même valeur (24 : 6 × 4 et 8 × 3), s'il y en a une, reste à poser
  const b = document.createElement('span');
  b.className = 'br put';
  b.dataset.r = r;
  b.dataset.c = c;
  b.textContent = v;
  el.replaceWith(b);
  sfx('put', c);
  vibrate(12, PREF.noVibe);
  $('duck').className = 'duck yes';
  const two = homes(v).length ? ` ${v} est aussi dans une autre ligne.` : '';
  $('say').innerHTML = `<b>${eqx(r, c)}.</b>${two}`;
  // une ligne finie : on la lit comme une suite
  const row = $('wall').querySelector(`.ln[data-r="${r}"]`),
    full = !row.querySelector('.hole');
  if (full) {
    row.classList.add('full');
    setTimeout(() => sfx('row'), 250);
    $('say').innerHTML =
      `<b>${eqx(r, c)}.</b> La ligne de ${r} est finie : ${r}, ${2 * r}, ${3 * r}… de ${r} en ${r}.`;
  }
  G.n++;
  gLater(() => (G.n >= G.wall.bricks.length ? finish() : nextBrick()), full ? 1500 : G.miss ? 1300 : 650);
}
function finish() {
  const stars = G.err === 0 ? 3 : G.err <= 2 ? 2 : 1,
    nb = G.wall.bricks.length;
  ST.tot += nb;
  if (!G.err) ST.perf++;
  saveST();
  appDay('mur');
  if (MIS) appMissionDone(MIS);
  // pièces pour ton canard : 2, +1 pour 3 briques posées du premier coup, +3 sans erreur
  const coins = appCoins('mur'), // pièces : ses calculs, et 2 pour un jeu différent du jour
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.err ? 'Mur fini !' : 'Un mur sans une erreur !';
  $('resR').textContent =
    `Les tables de ${G.wall.rows.slice(0, -1).join(', ')} et ${G.wall.rows.slice(-1)}, case par case.`;
  $('stCalc').textContent = nb;
  $('stOk').textContent = G.ok;
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Chaque brique a trouvé sa place du premier coup. Bravo.</p>`;
  appShowLesson(les, $('rev'));
  $('resC').innerHTML = coins
    ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
    : '';
  $('over').classList.add('on');
}
function toMenu() {
  G = null;
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').onclick = start;
$('again').onclick = start;
$('toMenu').onclick = toMenu;
$('quit').onclick = toMenu;
// une case vide touchée (au doigt, à la souris, ou Entrée sur la case)
$('wall').addEventListener('click', e => {
  const b = e.target.closest('.hole');
  if (!b) return;
  audioOn();
  tap(+b.dataset.r, +b.dataset.c);
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu();
});
renderMenu();
themeBar();
appMissionUI(MIS, { after: document.querySelector('#menu .ac-ban'), back: $('toMenu') });
