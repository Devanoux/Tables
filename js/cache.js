// Le nombre caché (lot D, D4) : un calcul dont un nombre est caché, à retrouver en regardant ton canard sauter.
//  - × et ÷ : 7 × ? = 56. Ton canard saute de 7 en 7, de 0 jusqu'à 56 : combien de bonds ? Puis la même question
//    à l'envers, 56 ÷ 7 = ? : c'est ce qui prépare (ou consolide) la division.
//  - + : 8 + ? = 15. Ton canard part de 8 et arrive à 15 : de combien est le bond ? Puis 15 − 8 = ?
//  - − : 15 − ? = 8. Il recule de 15 jusqu'à 8. Puis 8 + ? = 15.
// On répond d'abord de tête ; le dessin montre ensuite les bonds, un par un (en passant par 10 pour + et −).
// 8 nombres cachés par partie. Le programme du jour peut confier ses calculs au jeu (« ?prog », lien-app.js).

const N_ROUND = 8;
const MIS = appMission('cache');
let OPR = appOp(); // l'opération de la partie : celle choisie dans l'app (les quatre marchent)

// ---------- sauvegarde du jeu : nombres trouvés, parties sans erreur ----------
const SK = 'cache-v1';
let ST = { tot: 0, perf: 0 };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};

// ---------- sons ----------
// les touches sont muettes ; chaque bond fait une goutte qui monte dans la gamme ; juste et faux comme ailleurs
const HOPS = [NT.C5, NT.D5, NT.E5, NT.G5, NT.A5, NT.C6, NT.D6, NT.E6, NT.G6, NT.A6, NT.C7];
const SFX = {
  del: () => sErase(),
  ok: k => {
    const f = [NT.C5, NT.E5][Math.min(k || 0, 1)];
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  hop: i => sDrop(HOPS[Math.min(i, HOPS.length - 1)] * 0.6, 0.06),
  done: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.07, 0.3, 0.07),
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

// ---------- les calculs de la partie ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// une clé → un calcul { op, a, b, k } dans le sens de la clé ; null si le jeu ne sait pas le montrer
// (× : 7x8 ; ÷ : 56:8, ou le nombre caché « :@mf » ; + et − : les calculs jusqu'à 20, pas les compétences)
function keyItem(k) {
  const op = keyOp(k);
  if (k === ':@mf') {
    const it = opGen(':', 'mf');
    return { op, a: it.a, b: it.b, k };
  }
  if (isSkill(k)) return null;
  const [a, b] = opSplit(k);
  if (op === 'x') return a >= 2 && b >= 2 && a * b >= 6 && a <= 12 && b <= 12 ? { op, a, b, k } : null;
  if (op === ':')
    return b >= 2 && a % b === 0 && a / b >= 2 && a / b <= 12 && b <= 12 ? { op, a, b, k } : null;
  if (op === '+') return a >= 1 && b >= 1 && a + b >= 4 && a + b <= 20 ? { op, a, b, k } : null;
  return b >= 1 && a - b >= 1 && a >= 4 && a <= 20 ? { op, a, b, k } : null;
}
// les calculs à ton niveau, dans l'opération de la partie
function poolKeys(S) {
  if (OPR === 'x') {
    const p = S.path || {},
      tabs = [];
    for (let t = 2; t <= 12; t++) if (p[`t${t}-d`] && p[`t${t}-d`].done) tabs.push(t);
    const ks = new Set();
    for (const t of tabs.length >= 2 ? tabs : [2, 3, 4, 5]) for (let n = 2; n <= 10; n++) ks.add(ck(t, n));
    return [...ks];
  }
  const ks = opSeen(S, OPR)
    .filter(u => u.f)
    .flatMap(u => u.f());
  return ks.length ? ks : OPU[OPR].find(u => u.f).f();
}
function pickItems() {
  const S = appLoad(),
    F = S.facts || {},
    out = [];
  if (MIS) {
    const ms = MIS.keys.map(keyItem).filter(Boolean);
    for (let i = 0; ms.length && out.length < N_ROUND; i++)
      out.push(ms[i % ms.length].k === ':@mf' ? keyItem(':@mf') : ms[i % ms.length]);
    if (out.length >= N_ROUND) return shuffle(out);
  }
  const pool = poolKeys(S)
    .map(keyItem)
    .filter(it => it && !out.some(o => o.k === it.k));
  while (out.length < N_ROUND && pool.length) {
    const it = wpick(pool, x => weight(F[x.k]));
    out.push(it);
    pool.splice(pool.indexOf(it), 1);
  }
  return shuffle(out);
}
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// « 7, 14, 21… 56 » : compter de n en n, k fois
function countBy(n, k) {
  const l = Array.from({ length: k }, (_, i) => n * (i + 1));
  return k <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[k - 1]}`;
}

// ---------- un nombre caché : ses deux étapes ----------
// Une étape : q (le calcul, « ? » à la place du nombre caché), v (la réponse), rec (le calcul noté dans ta mémoire :
// [op, a, b, gap]), g (la réponse donnée, traduite en résultat du calcul noté : 9 dans 7 × ? = 56, c'est 7 × 9 = 63,
// pour que memoire.js reconnaisse la table voisine), say (la phrase), tip (l'explication après une erreur).
// La ligne des bonds : jump = { kind: 'x' (des bonds égaux) | '+' | '-', from, to, size, n }.
function makeRound(it) {
  const R = { it, err: 0 };
  if (it.op === 'x' || it.op === ':') {
    // × : 7x8 → on montre 7 ou 8 ; ÷ : 56:8 → bonds de 8, 7 bonds
    let b, h;
    if (it.op === 'x') [b, h] = Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a];
    else [b, h] = [it.b, it.a / it.b];
    const p = b * h,
      left = it.op === 'x' && Math.random() < 0.4; // « ? × 7 = 56 » de temps en temps
    R.jump = { kind: 'x', from: 0, to: p, size: b, n: h };
    R.steps = [
      {
        q: left ? `? × ${b} = ${p}` : `${b} × ? = ${p}`,
        v: h,
        rec: it.op === 'x' ? ['x', b, h] : [':', p, b, true],
        g: it.op === 'x' ? x => b * x : null,
        say: `Ton canard saute de ${b} en ${b}, de 0 jusqu'à ${p}. Combien de bonds ?`,
        tip: `Compte les bonds : ${countBy(b, h)}. Ça fait ${h} bonds.`,
        good: `${h} bonds de ${b} : ${b} × ${h} = ${p}.`
      },
      {
        q: `${p} ÷ ${b} = ?`,
        v: h,
        // en ×, la division est notée sur sa multiplication (comme dans La Pêche) : on ne la met pas dans tes révisions
        // avant que tu aies commencé la division
        rec: it.op === 'x' ? ['x', h, b] : [':', p, b],
        g: it.op === 'x' ? x => b * x : null,
        say: `La division pose la même question : combien de fois ${b} dans ${p} ?`,
        tip: `C'est la même question : ${h} bonds de ${b}, ça fait ${p}.`
      }
    ];
    R.end = `${b} × ${h} = ${p}, donc ${p} ÷ ${b} = ${h}.`;
    return R;
  }
  if (it.op === '+') {
    const [a, h] = Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a],
      s = a + h;
    R.jump = { kind: '+', from: a, to: s, size: h };
    R.steps = [
      {
        q: `${a} + ? = ${s}`,
        v: h,
        rec: ['+', a, h],
        g: x => a + x,
        say: `Ton canard part de ${a} et arrive à ${s}. De combien est le bond ?`,
        tip: via10('+', a, s),
        good: `De ${a} à ${s}, le bond fait ${h}.`
      },
      {
        q: `${s} − ${a} = ?`,
        v: h,
        rec: ['-', s, a],
        say: `La soustraction pose la même question : de ${a} à ${s}, combien ?`,
        tip: `C'est le même bond : de ${a} à ${s}, ${h}.`
      }
    ];
    R.end = `${a} + ${h} = ${s}, donc ${s} − ${a} = ${h}.`;
    return R;
  }
  const a = it.a,
    h = it.b,
    c = a - h;
  R.jump = { kind: '-', from: a, to: c, size: h };
  R.steps = [
    {
      q: `${a} − ? = ${c}`,
      v: h,
      rec: ['-', a, h],
      g: x => a - x,
      say: `Ton canard part de ${a} et recule jusqu'à ${c}. De combien est le bond ?`,
      tip: via10('-', a, c),
      good: `De ${a} à ${c}, il recule de ${h}.`
    },
    {
      q: `${c} + ? = ${a}`,
      v: h,
      rec: ['+', c, h],
      g: x => c + x,
      say: `L'addition pose la même question : de ${c} à ${a}, combien ?`,
      tip: `C'est le même bond, dans l'autre sens : ${h}.`
    }
  ];
  R.end = `${a} − ${h} = ${c}, donc ${c} + ${h} = ${a}.`;
  return R;
}
// l'explication d'un bond qui passe par 10 : « 8 + 2 = 10, puis + 5 : le bond fait 7. »
function via10(op, x, y) {
  const lo = Math.min(x, y),
    hi = Math.max(x, y),
    d = hi - lo;
  if (lo < 10 && hi > 10)
    return op === '+'
      ? `${x} + ${10 - x} = 10, puis + ${y - 10} : le bond fait ${10 - x} + ${y - 10} = ${d}.`
      : `${x} − ${x - 10} = 10, puis − ${10 - y} : le bond fait ${x - 10} + ${10 - y} = ${d}.`;
  return `Compte de ${x} à ${y} : ${d}.`;
}

// ---------- la mare : les nénuphars et les bonds ----------
const Y = 120, // la ligne des nénuphars
  X0 = 28,
  X1 = 332;
// les nénuphars à montrer : [{ x, v (le nombre écrit dessous), k (numéro du bond) }]
function pads(J, open) {
  if (J.kind === 'x') {
    if (!open)
      // avant la réponse : le départ, le premier bond, l'arrivée ; le reste est caché
      return [
        { x: X0, v: 0 },
        { x: X0 + 44, v: J.size },
        { x: X1, v: J.to }
      ];
    return Array.from({ length: J.n + 1 }, (_, i) => ({
      x: X0 + ((X1 - X0) * i) / J.n,
      v: i * J.size,
      k: i
    }));
  }
  // + et − : le départ et l'arrivée ; une fois trouvé, le passage par 10 s'il y en a un
  const up = J.kind === '+',
    xa = up ? 46 : 314,
    xb = up ? 314 : 46,
    l = [{ x: xa, v: J.from }];
  if (open && Math.min(J.from, J.to) < 10 && Math.max(J.from, J.to) > 10)
    l.push({ x: xa + ((xb - xa) * Math.abs(10 - J.from)) / J.size, v: 10 });
  l.push({ x: xb, v: J.to });
  return l.map((p, i) => Object.assign(p, { k: i }));
}
const arc = (x1, x2, h, cls = '') =>
  `<path class="hop ${cls}" d="M${x1.toFixed(1)} ${Y - 6}Q${((x1 + x2) / 2).toFixed(1)} ${(Y - 6 - h).toFixed(1)} ${x2.toFixed(1)} ${Y - 6}"/>`;
const label = (x, y, t, cls = '', fs = 16) =>
  `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}">${t}</text>`;
function drawPond(R, open) {
  const J = R.jump,
    P = pads(J, open),
    many = P.length > 9,
    fs = many ? 11 : 16;
  let o = '';
  // les bonds au-dessus de la ligne
  if (J.kind === 'x') {
    if (!open) {
      o += arc(P[0].x, P[1].x, 34) + label((P[0].x + P[1].x) / 2, Y - 46, '+' + J.size, 'sz', 15);
      o += `<path class="fog" d="M${P[1].x + 14} ${Y}H${P[2].x - 14}"/>`;
      o += arc(P[1].x, P[2].x, 62, 'ask') + label((P[1].x + P[2].x) / 2, Y - 60, '?', 'q', 28);
    } else
      for (let i = 1; i < P.length; i++) {
        const h = Math.min(40, (P[i].x - P[i - 1].x) * 0.9);
        o += arc(P[i - 1].x, P[i].x, h);
        o += label((P[i - 1].x + P[i].x) / 2, Y - 8 - h * 0.6, i, 'nb', many ? 11 : 14);
      }
  } else {
    const sg = J.kind === '+' ? '+' : '−';
    if (!open) o += arc(P[0].x, P[1].x, 70, 'ask') + label((P[0].x + P[1].x) / 2, Y - 66, sg + ' ?', 'q', 28);
    else
      for (let i = 1; i < P.length; i++) {
        const d = Math.abs(P[i].v - P[i - 1].v);
        o += arc(P[i - 1].x, P[i].x, 50);
        o += label((P[i - 1].x + P[i].x) / 2, Y - 46, sg + ' ' + d, 'sz', 18);
      }
  }
  // les nénuphars et leurs nombres
  for (const p of P)
    o += `<ellipse class="pad" cx="${p.x.toFixed(1)}" cy="${Y}" rx="${many ? 11 : 16}" ry="${many ? 4.8 : 6.5}"/>${label(p.x, Y + 24, p.v, 'v', fs)}`;
  o += `<g id="duck" class="duck" style="transform:translate(${P[0].x.toFixed(1)}px,${Y - 3}px)"><g class="j"><g transform="scale(${many ? 0.55 : 0.8})">${Duck.body(Duck.skin())}</g></g></g>`;
  $('board').innerHTML = Duck.DEFS + o;
  $('board').setAttribute('aria-label', pondLabel(J, open));
  return P;
}
function pondLabel(J, open) {
  if (J.kind === 'x')
    return open
      ? `${J.n} bonds de ${J.size}, de 0 jusqu'à ${J.to}.`
      : `Des bonds de ${J.size}, de 0 jusqu'à ${J.to}. Le nombre de bonds est caché.`;
  return `Un bond de ${J.from} jusqu'à ${J.to}${open ? `, de ${J.size}` : ''}.`;
}
// ton canard saute de nénuphar en nénuphar ; done une fois arrivé
function hopAlong(P, done) {
  const d = $('duck');
  if (reduce || !d) {
    if (d) d.style.transform = `translate(${P[P.length - 1].x.toFixed(1)}px,${Y - 3}px)`;
    return done();
  }
  const dt = Math.max(160, Math.min(380, 1800 / (P.length - 1)));
  let i = 0;
  const step = () => {
    if (!G || !d.isConnected) return;
    i++;
    if (i >= P.length) return done();
    d.style.transitionDuration = dt + 'ms';
    d.style.transform = `translate(${P[i].x.toFixed(1)}px,${Y - 3}px)`;
    d.classList.remove('jmp');
    void d.getBBox();
    d.classList.add('jmp');
    d.style.setProperty('--dt', dt + 'ms');
    sfx('hop', i - 1);
    setTimeout(step, dt + 40);
  };
  setTimeout(step, 120);
}

// ---------- menu ----------
const HOW = {
  x: [
    '7&nbsp;×&nbsp;?&nbsp;=&nbsp;56 : ton canard saute de 7 en 7 jusqu’à 56',
    'Combien de bonds ? C’est le nombre caché',
    'Puis la même question à l’envers : 56&nbsp;÷&nbsp;7'
  ],
  ':': [
    '8&nbsp;×&nbsp;?&nbsp;=&nbsp;56 : ton canard saute de 8 en 8 jusqu’à 56',
    'Combien de bonds ? C’est le nombre caché',
    'Puis la division : 56&nbsp;÷&nbsp;8, la même question'
  ],
  '+': [
    '8&nbsp;+&nbsp;?&nbsp;=&nbsp;15 : ton canard part de 8 et arrive à 15',
    'De combien est le bond ? C’est le nombre caché',
    'Puis la même question à l’envers : 15&nbsp;−&nbsp;8'
  ],
  '-': [
    '15&nbsp;−&nbsp;?&nbsp;=&nbsp;8 : ton canard recule de 15 jusqu’à 8',
    'De combien est le bond ? C’est le nombre caché',
    'Puis la même question à l’envers : 8&nbsp;+&nbsp;?&nbsp;=&nbsp;15'
  ]
};
const SUB = {
  x: 'Combien de bonds pour arriver au bout ? Trouve le nombre caché.',
  ':': 'Division : combien de bonds de 8 pour arriver à 56 ?',
  '+': 'Addition : de combien est le bond ? Trouve le nombre caché.',
  '-': 'Soustraction : de combien recule ton canard ?'
};
// la bannière : la mare, des nénuphars de 7 en 7 et ton canard en route ; un « ? » sur le bond caché
function drawArt() {
  const xs = [40, 92, 144, 196, 248, 300],
    v = [0, 7, 14, '', '', 56];
  $('art').innerHTML =
    Duck.DEFS +
    `<path class="water" d="M0 96q30-8 60 0t60 0 60 0 60 0 60 0 60 0V134H0z"/>` +
    xs
      .map(
        (x, i) =>
          `<ellipse class="lily" cx="${x}" cy="100" rx="17" ry="6"/>${v[i] !== '' ? `<text x="${x}" y="124">${v[i]}</text>` : ''}`
      )
      .join('') +
    `<path class="arc" d="M40 92Q66 58 92 92M92 92Q118 58 144 92"/><path class="arc ask" d="M144 92Q222 20 300 92"/>` +
    `<text class="q" x="222" y="48">?</text>` +
    `<g transform="translate(144 96) scale(.62)">${Duck.body(Duck.skin())}</g>`;
}
function renderMenu() {
  prefs();
  OPR = appOp();
  document.documentElement.dataset.op = OPR; // le menu prend la couleur de l'opération
  $('sub').textContent = SUB[OPR];
  ['how1', 'how2', 'how3'].forEach((id, i) => ($(id).innerHTML = HOW[OPR][i]));
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.cache || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'nombres trouvés' : 'nombre trouvé';
  $('stPerf').textContent = ST.perf;
  $('stPerfT').textContent = ST.perf > 1 ? 'parties sans erreur' : 'partie sans erreur';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
// le son : le même réglage que dans l'app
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
// la barre du navigateur : blanche (ou noire) sur le menu, couleur de la mare pendant la partie
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#0f2a2a'
      : '#cdeee6';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  G = {
    rounds: pickItems().map(makeRound),
    n: 0,
    si: 0,
    inp: '',
    ok: 0,
    err: 0,
    lock: false,
    missed: new Map()
  };
  $('over').classList.remove('on');
  show('game');
  nextRound();
}
const cur = () => G.rounds[G.n];
function nextRound() {
  const R = cur();
  G.si = 0;
  G.inp = '';
  G.lock = false;
  $('mode').textContent = R.jump.kind === 'x' ? 'Combien de bonds ?' : 'Quel bond ?';
  $('cnt').textContent = `${G.n + 1} sur ${G.rounds.length}`;
  dots();
  R.P = drawPond(R, false);
  stepIn();
}
function stepIn() {
  const s = cur().steps[G.si];
  s.t0 = performance.now();
  $('say').textContent = s.say;
  renderSteps();
}
// une étape : le calcul, avec la case du nombre caché à la place du « ? »
function renderSteps() {
  const R = cur();
  $('steps').innerHTML = R.steps
    .map((s, i) => {
      const st = i < G.si ? (s.bad ? 'done bad' : 'done') : i === G.si ? 'cur' : 'wait',
        v = i < G.si ? s.v : i === G.si ? G.inp : '';
      return `<li class="${st}">${i > G.si ? '<span class="t">…</span>' : s.q.replace('?', `<span class="v">${v}</span>`)}</li>`;
    })
    .join('');
}
function key(k) {
  if (!G || G.lock || G.n >= G.rounds.length) return;
  const s = cur().steps[G.si],
    len = String(s.v).length;
  if (k === 'del') {
    if (G.inp) sfx('del');
    G.inp = G.inp.slice(0, -1);
  } else if (k === 'ok') {
    if (G.inp) check();
    return;
  } else if (G.inp.length <= len) G.inp += k;
  renderSteps();
  if ((G.inp.length === len && +G.inp === s.v) || G.inp.length > len) check(); // juste : on avance tout seul
}
function check() {
  const R = cur(),
    s = R.steps[G.si],
    ok = +G.inp === s.v,
    ms = performance.now() - s.t0,
    [op, a, b, gap] = s.rec;
  G.lock = true;
  appRec(
    op,
    a,
    b,
    ok,
    ms,
    'Le nombre caché',
    ok ? null : s.g ? s.g(+G.inp) : +G.inp,
    gap ? { gap: true } : {}
  );
  const first = G.si === 0;
  if (ok) {
    G.ok++;
    sfx('ok', G.si);
    vibrate(12, PREF.noVibe);
  } else {
    // une erreur : la bonne réponse s'affiche, et le dessin (ou l'explication) montre pourquoi
    s.bad = true;
    R.err++;
    G.err++;
    G.missed.set(s.q, s.q.replace('?', s.v));
    sfx('bad');
    vibrate([60, 40, 60], PREF.noVibe);
    const li = $('steps').children[G.si];
    li.classList.add('shake');
    li.querySelector('.v').textContent = s.v;
  }
  if (first) {
    // le nombre est trouvé (ou donné) : les bonds se montrent, et ton canard les fait un par un
    $('say').textContent = ok ? s.good : s.tip;
    R.P = drawPond(R, true);
    return hopAlong(R.P, () => setTimeout(stepOn, ok ? 700 : 1600));
  }
  if (!ok) $('say').textContent = s.tip;
  setTimeout(stepOn, ok ? 350 : 2000);
}
function stepOn() {
  if (!G) return;
  const R = cur();
  G.si++;
  G.inp = '';
  if (G.si >= R.steps.length) return roundDone();
  G.lock = false;
  stepIn();
}
function roundDone() {
  const R = cur();
  G.lock = true;
  renderSteps();
  $('say').innerHTML = `<b>${R.end}</b>`;
  sfx('done');
  G.n++;
  dots();
  setTimeout(() => G && (G.n >= G.rounds.length ? finish() : nextRound()), 2000);
}
function dots() {
  $('dots').innerHTML = G.rounds
    .map((R, i) => `<i class="${i < G.n ? (R.err ? 'ok bad' : 'ok') : i === G.n ? 'cur' : ''}"></i>`)
    .join('');
}
function finish() {
  const stars = G.err === 0 ? 3 : G.err <= 2 ? 2 : 1,
    clean = G.rounds.filter(R => !R.err).length;
  ST.tot += G.rounds.length;
  if (!G.err) ST.perf++;
  saveST();
  appDay('cache');
  if (MIS) appMissionDone(MIS);
  // pièces pour ton canard : 2, +1 pour 2 étapes justes, +3 sans erreur
  const coins = window.Duck ? Duck.earn(2 + Math.round(G.ok / 2) + (G.err ? 0 : 3)) : 0,
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = G.err ? 'Bien trouvé !' : 'Sans une erreur !';
  $('resR').textContent =
    `${clean} nombre${clean > 1 ? 's' : ''} caché${clean > 1 ? 's' : ''} sur ${G.rounds.length} trouvé${clean > 1 ? 's' : ''} sans erreur.`;
  $('stCalc').textContent = G.rounds.length;
  $('stOk').textContent = G.ok;
  $('stOkT').textContent = G.ok > 1 ? 'étapes justes' : 'étape juste';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
  const ms = [...G.missed.values()];
  $('rev').innerHTML = ms.length
    ? `<h3>À revoir</h3><p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<h3>Aucune erreur !</h3><p>Toutes tes réponses étaient justes. Bravo.</p>`;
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

// ---------- pavé ----------
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  audioOn();
  key(b.dataset.k);
});
addEventListener('keydown', e => {
  if (!G || !$('game').classList.contains('on')) return;
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter') key('ok');
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu(); // retour depuis l'app : son, opération, parties
});
renderMenu();
themeBar();
appMissionUI(MIS, { after: document.querySelector('#menu .ac-ban'), back: $('toMenu') });
