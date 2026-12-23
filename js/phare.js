// Le Phare : un grand calcul découpé en étapes (4370 × 43 = 4370 × 40, puis 4370 × 3, puis la somme).
// Chaque grand calcul trouvé fait monter ton canard d'un étage ; 5 calculs, et le phare s'allume.
// L'opération suit le bouton du milieu de l'app (×, +, −, ÷). 6 phares par opération, de plus en plus grands.
// En division, on découpe le grand nombre en morceaux de la table : 864 ÷ 4 = 800 ÷ 4, 40 ÷ 4, 24 ÷ 4, puis la somme.
// Les étapes d'addition et de soustraction comptent pour ton parcours (mêmes niveaux que l'app) ;
// les grandes multiplications comptent dans ton bilan de la semaine.

const N_CALC = 5; // grands calculs par phare
const OP = appOp();
const SK = 'phare-v1';
let ST = {};
try {
  ST = JSON.parse(localStorage.getItem(SK)) || {};
} catch (e) {}
const my = () => ST[OP] || (ST[OP] = { top: 1, st: {} }); // top = dernier phare débloqué, st = étoiles par phare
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

// ---------- les phares : la taille des calculs ----------
const nz = (a, b) => {
  // un nombre sans zéro final, pour que chaque étape ait du sens
  let n;
  do n = ri(a, b);
  while (n % 10 === 0);
  return n;
};
const LVLS = {
  x: [
    { ex: '34 × 6', g: () => [nz(12, 98), ri(3, 9)] },
    { ex: '472 × 6', g: () => [nz(102, 989), ri(3, 9)] },
    { ex: '43 × 27', g: () => [nz(12, 98), nz(12, 98)] },
    { ex: '4370 × 43', g: () => [nz(101, 989) * 10, nz(12, 98)] },
    { ex: '472 × 36', g: () => [nz(102, 989), nz(12, 98)] },
    { ex: '4372 × 43', g: () => [nz(1002, 9989), nz(12, 98)] }
  ],
  '+': [
    { ex: '47 + 38', g: () => [nz(21, 89), nz(12, 89)] },
    { ex: '472 + 58', g: () => [nz(120, 989), nz(12, 98)] },
    { ex: '472 + 365', g: () => [nz(120, 899), nz(112, 899)] },
    { ex: '4370 + 845', g: () => [nz(1200, 8999), nz(112, 989)] },
    { ex: '4370 + 2845', g: () => [nz(1200, 6999), nz(1120, 2999)] },
    { ex: '24370 + 8845', g: () => [nz(12000, 89999), nz(1200, 9999)] }
  ],
  '-': [
    { ex: '83 − 47', g: () => sub(41, 99, 12) },
    { ex: '472 − 58', g: () => sub(150, 989, 12, 98) },
    { ex: '724 − 365', g: () => sub(320, 989, 112) },
    { ex: '4370 − 845', g: () => sub(1200, 9899, 112, 989) },
    { ex: '6370 − 2845', g: () => sub(3200, 9899, 1120) },
    { ex: '24370 − 8845', g: () => sub(12000, 89999, 1200, 9999) }
  ],
  ':': [
    { ex: '84 ÷ 4', g: () => dv([2, 3, 4], 11, 24) },
    { ex: '156 ÷ 6', g: () => dv([3, 4, 5, 6, 7, 8, 9], 12, 33) },
    { ex: '672 ÷ 6', g: () => dv([2, 3, 4, 5, 6, 7, 8, 9], 102, 199) },
    { ex: '3648 ÷ 8', g: () => dv([3, 4, 5, 6, 7, 8, 9], 211, 999) },
    { ex: '864 ÷ 12', g: () => dv([11, 12, 15, 20, 25], 12, 79) },
    { ex: '9856 ÷ 7', g: () => dv([3, 4, 5, 6, 7, 8, 9], 1012, 3333) }
  ]
};
// une division qui tombe juste : un diviseur de la liste, un quotient sans zéro final
function dv(ds, q0, q1) {
  const b = pickOne(ds);
  return [b * nz(q0, q1), b];
}
function sub(a0, a1, b0, b1) {
  const a = nz(a0, a1),
    b = nz(b0, Math.min(b1 || a - 10, a - 10));
  return [a, b];
}
// un grand calcul et ses étapes : { a, b, ans, steps: [{ t: texte, v: réponse, a, b, op, sum }] }
function makeCalc(lv) {
  const [a, b] = LVLS[OP][lv - 1].g(),
    st = [];
  if (OP === ':') {
    // on découpe le grand nombre en morceaux de la table : 864 ÷ 4 → 800 ÷ 4, 40 ÷ 4, 24 ÷ 4
    for (const p of parts(a / b)) st.push({ t: `${fmt(p * b)} ÷ ${fmt(b)}`, v: p, a: p * b, b, op: ':' });
    const vs = st.map(s => s.v);
    if (vs.length > 1)
      st.push({ t: vs.map(fmt).join(' + '), v: a / b, sum: true, op: '+', a: vs[0], b: vs[1] });
  } else if (OP === 'x') {
    // on découpe le nombre à 2 chiffres (ou le seul nombre à découper) par dizaines et unités
    const split = b >= 10 ? parts(b).map(p => [a, p]) : parts(a).map(p => [p, b]);
    for (const [x, y] of split) st.push({ t: `${fmt(x)} × ${fmt(y)}`, v: x * y, a: x, b: y, op: 'x' });
    const vs = st.map(s => s.v);
    st.push({ t: vs.map(fmt).join(' + '), v: a * b, sum: true, op: '+', a: vs[0], b: vs[1] });
  } else {
    // on ajoute (ou on retire) le 2e nombre morceau par morceau : milliers, centaines, dizaines, unités
    let x = a;
    for (const p of parts(b)) {
      const y = opCalc(OP, x, p);
      st.push({ t: `${fmt(x)} ${OPSYM[OP]} ${fmt(p)}`, v: y, a: x, b: p, op: OP });
      x = y;
    }
  }
  return { a, b, ans: opCalc(OP, a, b), steps: st };
}
const fmt = n => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
// l'astuce d'une étape, montrée après une erreur
function stepTip(s) {
  if (s.sum) return 'Additionne les résultats des étapes, morceau par morceau.';
  if (s.op === ':') return opTip(':', s.a, s.b).full;
  if (s.op === 'x') {
    const z = String(s.b).match(/0+$/) || String(s.a).match(/0+$/),
      zs = z ? z[0].length : 0;
    if (!zs) return ''; // pas de zéro à ajouter : la bonne réponse, affichée au-dessus, suffit
    const sa = String(s.a).replace(/0+$/, '') === String(s.a) ? s.a : +String(s.a).replace(/0+$/, ''),
      sb = sa === s.a ? +String(s.b).replace(/0+$/, '') : s.b;
    return `${sa} × ${sb} = ${sa * sb}, puis on ajoute ${zs === 1 ? 'un zéro' : zs + ' zéros'}`;
  }
  // ajouter (ou retirer) des dizaines, des centaines, des milliers : on compte avec ce chiffre-là
  const k = String(s.b).length - 1,
    u = 10 ** k,
    d = s.b / u,
    sg = s.op === '+' ? 1 : -1;
  if (k >= 1 && Number.isInteger(d)) {
    const nm = ['unité', 'dizaine', 'centaine', 'millier', 'dizaine de mille'][k] || 'morceau',
      pl = n => (n > 1 ? nm.replace(/^(\S+)/, '$1s') : nm);
    if (d <= 3)
      return `on ${sg > 0 ? 'ajoute' : 'retire'} ${d} ${pl(d)} : ${[
        0,
        ...Array.from({ length: d }, (_, i) => i + 1)
      ]
        .map(i => fmt(s.a + sg * i * u))
        .join(' → ')}`;
    const h = Math.floor(s.a / u);
    return `${h} ${pl(h)} ${sg > 0 ? '+' : '−'} ${d} = ${h + sg * d} ${pl(h + sg * d)}, donc ${fmt(s.v)}`;
  }
  return opTip(s.op, s.a, s.b).full;
}

// ---------- sons ----------
// les touches cliquent comme du bois ; chaque étape juste monte d'une note ; le canard grimpe en gamme ;
// le phare s'allume sur un accord tenu
const SFX = {
  tap: () => sTick(800, 0.06),
  del: () => sErase(),
  ok: k => {
    const f = [NT.C5, NT.D5, NT.E5, NT.G5, NT.A5][Math.min(k || 0, 4)];
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.065, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  climb: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.07, 0.3, 0.07),
  light: () => {
    sWhoosh(0.7, 0.025, 400, 2000);
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.09, 0.4, 0.07);
    sChord([NT.C5, NT.E5, NT.G5], 1.3, 0.04, 0.5);
  }
};
const sfx = (n, ...a) => {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n](...a);
  } catch (e) {}
};

// ---------- logo et décor ----------
// le phare : une tour rayée rouge et blanc (pied en 0,0 ; 40 de large en bas, 24 en haut, 110 de haut)
const tw = y => 20 - (-y / 110) * 8; // demi-largeur de la tour à la hauteur y (y négatif)
const band = (y1, y2) => `${-tw(y1)},${y1} ${tw(y1)},${y1} ${tw(y2)},${y2} ${-tw(y2)},${y2}`;
const tower = lit =>
  `<polygon points="${band(0, -110)}" fill="#F4EFE3"/>${[0, 2, 4]
    .map(i => `<polygon points="${band(-i * 22, -(i + 1) * 22)}" fill="#E8504A"/>`)
    .join(
      ''
    )}<polygon points="${band(0, -110)}" fill="none" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="-17" y="-114" width="34" height="5" rx="2" fill="#1f2a44"/>
  <rect x="-11" y="-134" width="22" height="20" rx="3" fill="${lit ? '#FFE27A' : '#5a6788'}" stroke="#1f2a44" stroke-width="2.5"/>
  ${lit ? '<circle cx="0" cy="-124" r="6" fill="#fff"/>' : '<path d="M0-132v16" stroke="#1f2a44" stroke-width="2"/>'}
  <path d="M-14-134l14-12 14 12z" fill="#E8504A" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/>`;
// la bannière du menu : la nuit, le phare allumé, la mer, et ton canard au pied du phare
function drawArt() {
  const stars = [
    [24, 20, 1.6],
    [70, 44, 1.1],
    [112, 14, 1.3],
    [150, 52, 1],
    [196, 22, 1.5],
    [40, 70, 1],
    [338, 64, 1.2],
    [214, 60, 1]
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/>`)
    .join('');
  $('art').innerHTML = `${window.Duck ? Duck.DEFS : ''}${stars}
    <defs>
      <linearGradient id="abeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".85"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></linearGradient>
      <radialGradient id="aglow"><stop offset="0" stop-color="#FFE27A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M262 39L380 6V72Z" fill="url(#abeam)"/>
    <circle cx="262" cy="39" r="26" fill="url(#aglow)"/>
    <path d="M224 134q8-20 28-20h22q20 0 28 20z" fill="#2a3552"/>
    <g transform="translate(262 122) scale(.62)">${tower(true)}</g>
    ${window.Duck ? `<g transform="translate(300 114) scale(.42)">${Duck.body(Duck.skin())}</g>` : ''}
    <path d="M0 116q22-9 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" fill="#2f6fd0"/>
    <path d="M0 124q22-8 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" fill="#244f9e"/>`;
}
drawArt();

// la scène : la nuit, la mer, le phare et ton canard qui grimpe (un palier par grand calcul, à gauche puis à droite)
const BX = 180,
  BY = 172; // le pied du phare
const LEDGE = [0, 1, 2, 3, 4, 5].map(i => {
  if (i === 0) return { x: 214, y: BY, r: 1 };
  if (i === 5) return { x: BX + 22, y: BY - 114, r: 1 }; // la galerie, tout en haut
  const y = BY - 8 - i * 22,
    r = i % 2 === 0,
    w = tw(y - BY);
  return { x: r ? BX + w + 11 : BX - w - 11, y, r, w };
});
function drawScene() {
  const stars = Array.from(
    { length: 26 },
    (_, i) =>
      `<circle cx="${(i * 137) % 360}" cy="${(i * 53) % 110}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`
  ).join('');
  const LY = BY - 124; // la lampe
  $('scene').innerHTML = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1838"/><stop offset="1" stop-color="#2b4388"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#FFE27A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
      <linearGradient id="bl" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".8"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></linearGradient>
      <linearGradient id="br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".8"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></linearGradient>
    </defs>${Duck.DEFS}
    <rect width="360" height="200" fill="url(#sky)"/>${stars}
    <circle cx="300" cy="34" r="13" fill="#F4EFE3"/><circle cx="306" cy="30" r="12" fill="#1a2a5c" opacity=".55"/>
    <g class="beams" style="transform-origin:${BX}px ${LY}px"><path d="M${BX} ${LY}L-20 ${LY - 34}v68z" fill="url(#bl)"/><path d="M${BX} ${LY}L380 ${LY - 34}v68z" fill="url(#br)"/></g>
    <circle class="halo" cx="${BX}" cy="${LY}" r="46" fill="url(#glow)"/>
    <path d="M112 200q10-30 42-30h52q32 0 42 30z" fill="#2a3552"/>
    <g transform="translate(${BX} ${BY})">${tower(false)}</g>
    <g class="lamp" transform="translate(${BX} ${BY})">${tower(true)}</g>
    ${LEDGE.slice(1, 5)
      .map(
        l =>
          `<rect x="${l.r ? BX + l.w - 2 : BX - l.w - 24}" y="${l.y}" width="26" height="4" rx="2" fill="#1f2a44"/>`
      )
      .join('')}
    <g id="duck" class="duck"><g transform="scale(.6)">${Duck.body(Duck.skin())}</g></g>
    <path d="M0 184q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V200H0z" fill="#1c4f8a"/>
    <path class="wv" d="M-30 190q15-5 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V200H-30z" fill="#2f6fd0" opacity=".8"/>`;
}
function moveDuck(i, hop) {
  const l = LEDGE[Math.min(i, 5)],
    d = $('duck');
  d.style.transform = `translate(${l.x}px,${l.y}px) scaleX(${l.r ? 1 : -1})`;
  if (hop) {
    d.classList.remove('hop');
    void d.getBBox();
    d.classList.add('hop');
  }
}

// ---------- menu ----------
let LV = 1;
// « Comment jouer » : un exemple dans l'opération choisie
const HOW = {
  x: ['49 × 3', '40 × 3, puis 9 × 3, puis on additionne'],
  '+': ['47 + 38', '47 + 30, puis 77 + 8'],
  '-': ['83 − 47', '83 − 40, puis 43 − 7'],
  ':': ['84 ÷ 4', '80 ÷ 4, puis 4 ÷ 4, puis on additionne']
};
const nb = t => t.replace(/ /g, '&nbsp;');
const LOCK = `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="9" width="11" height="8" rx="2" fill="currentColor"/><path d="M7 9V7a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="2" fill="none"/></svg>`;
function renderMenu() {
  prefs();
  const M = my(),
    S = appLoad();
  LV = Math.min(LV > 1 ? LV : M.top, 6);
  $('sub').textContent = `${OPNAME[OP]} : un grand calcul, une marche après l'autre.`;
  $('how1').innerHTML = `Un grand calcul s'affiche : ${nb(HOW[OP][0])}`;
  $('how2').innerHTML = `Fais-le en petites étapes : ${HOW[OP][1].split(', puis ').map(nb).join(', puis ')}`;
  // les phares : 1 à 6, les étoiles gagnées, un cadenas tant qu'il n'est pas débloqué
  $('lvls').innerHTML = LVLS[OP].map((l, i) => {
    const n = i + 1,
      open = n <= M.top,
      s = M.st[n] || 0;
    return `<button data-l="${n}" class="${n === LV ? 'on' : ''} ${s ? 'done' : ''}" ${open ? '' : 'disabled'} aria-label="Phare ${n}, ${l.ex}${open ? (s ? `, ${s} étoile${s > 1 ? 's' : ''}` : '') : ', verrouillé'}"><b>${n}</b><span>${l.ex}</span><i>${open ? [1, 2, 3].map(k => `<em class="${k <= s ? 'y' : ''}">★</em>`).join('') : LOCK}</i></button>`;
  }).join('');
  $('play').textContent = `Allumer le phare ${LV}`;
  // les chiffres : phares allumés, étoiles, parties de la semaine (bilan de l'app)
  const lit = Object.values(M.st).filter(Boolean).length,
    stars = Object.values(M.st).reduce((a, b) => a + (b || 0), 0),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.phare || 0;
  $('stLit').textContent = lit;
  $('stLitT').textContent = lit > 1 ? 'phares allumés' : 'phare allumé';
  $('stStars').textContent = stars;
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
$('lvls').onclick = e => {
  const b = e.target.closest('[data-l]');
  if (!b || b.disabled) return;
  audioOn();
  sfx('tap');
  LV = +b.dataset.l;
  renderMenu();
};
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
// la barre du navigateur : blanche (ou noire) sur le menu, couleur de la nuit pendant la partie
function themeBar() {
  const m = $('menu').classList.contains('on');
  document.querySelector('meta[name="theme-color"]').content = m
    ? themeDark()
      ? '#000000'
      : '#ffffff'
    : '#0d1838';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
// la fin de partie s'affiche un peu après le dernier calcul : relancer entre-temps l'annule (audit v93 :
// sinon la fin de la partie d'avant s'affichait par-dessus la nouvelle)
let overT = 0;
function start() {
  clearTimeout(overT);
  appCoinStart(); // pour dire à la fin ce que la partie a rapporté
  $('over').classList.remove('on');
  audioOn();
  prefs();
  G = { lv: LV, n: 0, err: 0, ok: 0, c: null, si: 0, inp: '', lock: false, t0: 0 };
  $('over').classList.remove('on');
  show('game');
  drawScene();
  $('scene').classList.remove('lit');
  moveDuck(0);
  $('lvlName').innerHTML = `Phare ${LV}<span class="sr"> · ${OPNAME[OP].toLowerCase()}</span>`;
  nextCalc();
}
function nextCalc() {
  G.c = makeCalc(G.lv);
  G.si = 0;
  G.inp = '';
  G.cerr = 0;
  $('cnt').textContent = `Calcul ${G.n + 1} sur ${N_CALC}`;
  phDots();
  const c = G.c;
  $('bigQ').innerHTML = `${fmt(c.a)} ${OPSYM[OP]} ${fmt(c.b)} = <i>?</i>`;
  $('bigQ').classList.toggle('long', `${c.a}${c.b}`.length > 7);
  $('tip').textContent =
    G.n === 0 && G.lv === 1 && !my().st[1] ? 'Commence par la première étape, en jaune.' : '';
  renderSteps();
  G.t0 = performance.now();
}
function renderSteps() {
  const c = G.c;
  $('steps').innerHTML = c.steps
    .map((s, i) => {
      const st = i < G.si ? (s.bad ? 'done bad' : 'done') : i === G.si ? 'cur' : 'wait',
        // une étape dont on ne connaît pas encore les nombres (la somme) reste cachée
        // (et on ne montre pas le résultat de l'étape en cours dans la suivante)
        txt =
          s.sum && i > G.si
            ? 'on additionne'
            : i > G.si && OP !== 'x' && OP !== ':'
              ? `… ${OPSYM[OP]} ${fmt(s.b)}`
              : s.t,
        v = i < G.si ? (s.bad ? fixV(s) : fmt(s.v)) : i === G.si ? G.inp || '' : '';
      return `<li class="${st}"><span class="t">${txt}</span><span class="eq">=</span><span class="v">${v}</span></li>`;
    })
    .join('');
}
function key(k) {
  if (!G || G.lock) return;
  const s = G.c.steps[G.si];
  if (k === 'del') {
    if (G.inp) sfx('del');
    G.inp = G.inp.slice(0, -1);
  } else if (k === 'ok') {
    if (G.inp) check();
    return;
  } else if (G.inp.length < String(s.v).length) G.inp += k;
  renderSteps(); // les touches sont muettes : seuls juste / faux font un son
  // la réponse a le nombre de chiffres attendu : on valide, juste ou faux (audit v93 : on pouvait essayer des réponses
  // jusqu'à tomber sur la bonne)
  if (G.inp.length >= String(s.v).length) check();
}
// après une erreur : ta réponse barrée, la bonne à côté, en vert (audit v93)
const fixV = s => `<s>${s.mine || '?'}</s> <b>${fmt(s.v)}</b>`;
function check() {
  const s = G.c.steps[G.si],
    ok = +G.inp === s.v,
    ms = performance.now() - G.t0;
  G.lock = true;
  record(s, ok, ms);
  if (ok) {
    G.ok++;
    sfx('ok', G.si);
    vibrate(12, PREF.noVibe);
    stepOn();
  } else {
    // une erreur : la bonne réponse s'affiche avec l'astuce, et on continue
    s.bad = true;
    s.mine = G.inp;
    G.err++;
    G.cerr++;
    sfx('bad');
    vibrate([60, 40, 60], PREF.noVibe);
    const tp = stepTip(s);
    $('tip').innerHTML = `<b>${s.t} = ${fmt(s.v)}</b>${tp ? '<br>' + tp : ''}`;
    const li = $('steps').children[G.si];
    li.classList.add('shake');
    li.querySelector('.v').innerHTML = fixV(s);
    gLater(stepOn, 1800);
  }
}
function stepOn() {
  const prev = G.c.steps[G.si];
  if (prev && !prev.bad) $('tip').textContent = ''; // après une erreur, l'astuce reste pendant l'étape suivante
  G.si++;
  G.inp = '';
  G.lock = false;
  G.t0 = performance.now();
  if (G.si >= G.c.steps.length) return calcDone();
  renderSteps();
}
// les étapes d'addition et de soustraction nourrissent ton parcours ; les grandes multiplications, ton bilan
function record(s, ok, ms) {
  if (s.sum || OP === 'x') {
    if (s.sum) return;
    const S = appLoad();
    wkLog(S, s.a, s.b, ok, ms, 'x');
    appSave(S);
    return;
  }
  appRec(OP, s.a, s.b, ok, ms, 'Le Phare');
}
function calcDone() {
  G.n++;
  G.lock = true;
  $('bigQ').innerHTML = `${fmt(G.c.a)} ${OPSYM[OP]} ${fmt(G.c.b)} = <b>${fmt(G.c.ans)}</b>`;
  renderSteps();
  sfx('climb');
  moveDuck(G.n, true);
  $('cnt').textContent = `Calcul ${Math.min(G.n + 1, N_CALC)} sur ${N_CALC}`;
  phDots();
  if (G.n >= N_CALC) {
    phWin(); // la victoire est gardée tout de suite, même si on quitte avant la fin de l'animation
    return gLater(lightUp, 900);
  }
  gLater(() => {
    G.lock = false;
    nextCalc();
  }, 1300);
}
// les 5 calculs sont faits : étoiles, phare suivant, série, pièces (une seule fois par partie)
function phWin() {
  if (G.win) return G.win;
  const M = my(),
    stars = G.err <= 1 ? 3 : G.err <= 3 ? 2 : 1,
    better = stars > (M.st[G.lv] || 0);
  if (better) M.st[G.lv] = stars;
  if (G.lv >= M.top && G.lv < 6) M.top = G.lv + 1;
  saveST();
  appDay('phare');
  // pièces : ses calculs, et 2 pour un jeu différent du jour
  return (G.win = { stars, coins: appCoins('phare') });
}
function lightUp() {
  const { stars, coins } = phWin();
  $('scene').classList.add('lit');
  sfx('light');
  clearTimeout(overT);
  overT = setTimeout(() => {
    $('resStars').innerHTML = [1, 2, 3]
      .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
      .join('');
    $('resT').textContent = stars === 3 ? 'Le phare brille fort !' : 'Le phare brille !';
    $('resR').textContent =
      `Phare ${G.lv} · ` +
      (G.err === 0
        ? 'aucune erreur, chapeau.'
        : stars === 3
          ? 'presque parfait.'
          : 'les astuces sont là pour ça.');
    $('stOk').textContent = G.ok;
    $('stOkT').textContent = G.ok > 1 ? 'étapes justes' : 'étape juste';
    $('stBad').textContent = G.err;
    $('stBadT').textContent = G.err > 1 ? 'erreurs' : 'erreur';
    $('resC').innerHTML = coins ? `${Duck.coinSVG(18)} +${coins} pièces pour ton canard` : '';
    $('again').textContent = G.lv < 6 ? 'Phare suivant' : 'Rejouer';
    $('over').classList.add('on');
  }, 1600);
}
function toMenu() {
  clearTimeout(overT);
  G = null;
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').onclick = start;
$('again').onclick = () => {
  if (G && G.lv < 6) LV = G.lv + 1;
  start();
};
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

// les 5 traits en haut à droite : faits en blanc, celui en cours en jaune
function phDots() {
  $('dots').innerHTML = Array.from(
    { length: N_CALC },
    (_, i) => `<i class="${i < G.n ? 'ok' : i === G.n ? 'cur' : ''}"></i>`
  ).join('');
}
