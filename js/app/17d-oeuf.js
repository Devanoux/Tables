// L'éclosion : juste après les questions du premier lancement (et le test de départ, s'il a été fait), un œuf
// attend. Chaque toucher le fait bouger et le fend un peu plus ; au cinquième, il tombe sur le côté, le caneton
// pousse la coquille et sort. « Voici ton mini toi » : c'est ton canard, unique (son ADN, js/duck.js), qui grandit
// avec tes jours de séance.
// Pour revoir la scène : index.html#oeuf (ton canard, rien n'est changé) ou #oeuf-hasard (un canard au hasard).

let eggHold = false; // pendant le test de départ, l'œuf attend la fin du test (17c-bienvenue.js)
const EGG = { n: 0, busy: false, k: null, preview: false, idle: 0 };
const EGG_TAPS = 5;
const eggRM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- le dessin ----------
// repère : le bas de l'œuf en 0,0 ; l'œuf mesure 54 de large et 66 de haut ; la fente du chapeau suit EGG_LINE
const EGG_PATH = 'M0-66C17-66 27-40 27-24C27-9 15 0 0 0C-15 0-27-9-27-24C-27-40-17-66 0-66Z';
const EGG_LINE = 'L27-40 18-35 10-41 2-35-6-42-14-35-22-41-27-36';
const EGG_CRACKS = [
  'M-3-55L0-50-4-46-1-41',
  'M9-29L5-33 8-37 4-43 7-48',
  'M-1-41L-8-37-6-33M4-43L11-45',
  'M-27-36L-22-41-14-35-6-42 2-35 10-41 18-35 27-40'
];
// un petit œuf pour les écrans du premier lancement (taches neutres)
function eggSVG(spot = '#E2B65C') {
  return `<svg viewBox="-34 -72 68 78" aria-hidden="true"><path d="${EGG_PATH}" fill="#FFF8EA" stroke="#E2C9A0" stroke-width="1.6"/><g fill="${spot}" opacity=".45"><circle cx="-9" cy="-44" r="3.2"/><circle cx="8" cy="-52" r="2.2"/><circle cx="12" cy="-22" r="3.6"/><circle cx="-12" cy="-16" r="2"/></g><ellipse cx="-9" cy="-50" rx="5" ry="8" transform="rotate(20 -9 -50)" fill="#fff" opacity=".7"/></svg>`;
}
// la coquille, en deux morceaux découpés le long de la fente (le chapeau et le bas)
function eggShell(spot) {
  const body = `<path d="${EGG_PATH}" fill="url(#egShell)" stroke="#DDBF8E" stroke-width="1.4"/>
    <g fill="${spot}" opacity=".38"><circle cx="-11" cy="-46" r="3.6"/><circle cx="9" cy="-55" r="2.4"/><circle cx="14" cy="-24" r="4"/><circle cx="-13" cy="-17" r="2.3"/><circle cx="1" cy="-10" r="2.8"/><circle cx="-2" cy="-60" r="1.6"/><circle cx="19" cy="-40" r="1.8"/></g>
    <ellipse cx="-10" cy="-50" rx="5" ry="9" transform="rotate(20 -10 -50)" fill="#fff" opacity=".75"/>
    ${EGG_CRACKS.map((d, i) => `<path class="egk" data-k="${i}" d="${d}" fill="none" stroke="#A88452" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}`;
  return `<g id="egBot" clip-path="url(#egBotC)">${body}</g><g id="egTop"><g clip-path="url(#egTopC)">${body}</g></g>`;
}
function eggScene(k) {
  const G = Duck.genes(k.d),
    spot = G ? G.col.d : '#E2B65C';
  return `<svg id="egSvg" viewBox="-80 -104 160 124" aria-hidden="true">
  <defs>
    <radialGradient id="egGlowG"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".9"/><stop offset=".6" stop-color="#FFE7A0" stop-opacity=".25"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>
    <linearGradient id="egShell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#F1DFBD"/></linearGradient>
    <clipPath id="egTopC"><path d="M-40-110H40V-40${EGG_LINE}H-40Z"/></clipPath>
    <clipPath id="egBotC"><path d="M-40 10H40V-40${EGG_LINE}H-40Z"/></clipPath>
  </defs>
  <circle id="egGlow" cx="0" cy="-36" r="64" fill="url(#egGlowG)"/>
  <ellipse cx="0" cy="3" rx="44" ry="6" fill="#000" opacity=".07"/>
  <path d="M-34-2Q0-14 34-2" fill="none" stroke="#C99A5B" stroke-width="7" stroke-linecap="round"/>
  <g id="egDuck"><g id="egDuckIn">${Duck.body(k, true)}</g></g>
  <g id="egEgg">${eggShell(spot)}</g>
  <path id="egNest" d="M-38 0Q0 12 38 0" fill="none" stroke="#B5844A" stroke-width="7" stroke-linecap="round"/>
  <path d="M-30 1l7 4M-16 4l5 4M2 5l4 4M18 3l6 4M-24-1l-4 5M10 5l-3 4" stroke="#8F6532" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
  <g id="egBits"></g>
</svg>`;
}

// ---------- les mouvements ----------
// Chaque pièce a une position (x, y), un angle r autour de son pivot (px, py), une taille s et un sens f (−1 : tourné
// vers la gauche). On les anime à la main (requestAnimationFrame) : l'attribut transform marche partout.
const egPose = new Map();
function egSet(el, p) {
  const o = Object.assign(egPose.get(el) || { x: 0, y: 0, r: 0, s: 1, f: 1, px: 0, py: 0, o: 1 }, p);
  egPose.set(el, o);
  el.setAttribute(
    'transform',
    `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) rotate(${o.r.toFixed(2)} ${o.px} ${o.py}) scale(${(o.s * o.f).toFixed(3)} ${o.s.toFixed(3)})`
  );
  el.style.opacity = o.o;
}
const ease = {
  io: t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  out: t => 1 - (1 - t) ** 3,
  in: t => t * t * t,
  lin: t => t,
  // retombe avec un petit rebond
  bounce: t => {
    const n = 7.5625,
      d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  }
};
// de la pose actuelle à la pose p, en ms millisecondes
function egTo(el, p, ms, e = ease.io) {
  const a = { ...egPose.get(el) };
  if (eggRM()) ms = Math.min(ms, 120);
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / ms),
        k = e(t),
        o = {};
      for (const key of Object.keys(p)) o[key] = a[key] + (p[key] - a[key]) * k;
      egSet(el, o);
      if (t < 1) requestAnimationFrame(step);
      else res();
    };
    requestAnimationFrame(step);
  });
}
const egWait = ms => new Promise(r => setTimeout(r, eggRM() ? Math.min(ms, 150) : ms));
// une suite de poses
async function egSeq(el, list) {
  for (const [p, ms, e] of list) await egTo(el, p, ms, e);
}
// l'œuf se balance sur sa base (a : l'angle le plus grand)
function egWobble(a) {
  const el = $('egEgg');
  return egSeq(el, [
    [{ r: -a }, 90, ease.out],
    [{ r: a * 0.8 }, 150],
    [{ r: -a * 0.5 }, 130],
    [{ r: a * 0.25 }, 110],
    [{ r: 0 }, 100, ease.out]
  ]);
}
// une fente se dessine
function egCrack(i) {
  document.querySelectorAll(`#egEgg .egk[data-k="${i}"]`).forEach(p => {
    p.style.transition = eggRM() ? 'none' : 'stroke-dashoffset .35s ease-out';
    p.setAttribute('stroke-dashoffset', '0');
  });
}
// des éclats de coquille (ou des étincelles) qui partent d'un point
function egBurst(x, y, n, kind = 'chip') {
  if (eggRM()) return;
  const box = $('egBits');
  for (let i = 0; i < n; i++) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'),
      a = -Math.PI / 2 + (Math.random() - 0.5) * (kind === 'star' ? 6.28 : 2.4),
      d = (kind === 'star' ? 26 : 14) + Math.random() * 16;
    el.setAttribute(
      'd',
      kind === 'star'
        ? 'M0-3.2L.9-.9 3.2 0 .9.9 0 3.2-.9.9-3.2 0-.9-.9z'
        : `M0 0l${(2 + Math.random() * 2).toFixed(1)} ${(-1 - Math.random()).toFixed(1)}l${(-1 + Math.random() * 2).toFixed(1)} 3z`
    );
    el.setAttribute(
      'fill',
      kind === 'star' ? ['#FFC933', '#FFE27A', '#FF8FB8', '#9CCBFF'][i % 4] : '#FFF6E2'
    );
    if (kind !== 'star') el.setAttribute('stroke', '#DDBF8E');
    el.setAttribute('stroke-width', '.5');
    box.appendChild(el);
    egSet(el, { x, y, s: kind === 'star' ? 0.4 : 1 });
    egTo(
      el,
      {
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d + (kind === 'star' ? 0 : 10),
        r: (Math.random() - 0.5) * 300,
        s: kind === 'star' ? 1.3 : 1,
        o: 0
      },
      kind === 'star' ? 900 : 650,
      ease.out
    ).then(() => el.remove());
  }
}
// petits sons de la scène (dans la gamme de do, doux)
const eggSfx = {
  crack: i => {
    if (S.muted) return;
    audioOn();
    sTick(1500 + i * 120, 0.07);
    noise(0.05, 0.04, 3200);
  },
  peep: (at = 0) => {
    if (S.muted) return;
    audioOn();
    tone(NT.E6, 0.07, 'sine', 0.05, NT.G6, at);
    tone(NT.G6, 0.08, 'sine', 0.045, NT.C6 * 2, at + 0.09);
  },
  thud: () => {
    if (S.muted) return;
    audioOn();
    noise(0.12, 0.06, 500);
    sDrop(200, 0.08);
  },
  knock: () => {
    if (S.muted) return;
    audioOn();
    sTick(900, 0.06);
  }
};

// ---------- la scène ----------
// preview : on ne touche pas à la sauvegarde (#oeuf, #oeuf-hasard) ; k : le canard montré
function startEgg(preview = false, k = null) {
  EGG.preview = preview;
  if (!preview) Duck.hatch(); // son ADN est tiré tout de suite : la scène reprend le même canard si on la quitte
  EGG.k = Object.assign({}, k || Duck.skin(), { g: 0 }); // il sort de l'œuf en caneton
  if (!k && !preview) EGG.k.c = 'nat';
  Object.assign(EGG, { n: 0, busy: false });
  $('egArt').innerHTML = eggScene(EGG.k);
  for (const el of $('egArt').querySelectorAll('#egEgg, #egTop, #egDuck')) egPose.delete(el);
  egSet($('egEgg'), {});
  egSet($('egTop'), { px: 0, py: -52 });
  // caché dans l'œuf : tourné vers la gauche, prêt à sortir par le chapeau quand l'œuf sera couché
  egSet($('egDuck'), { x: -4, y: -6, s: 1.5, f: 1, o: 0 });
  $('egArt').classList.remove('done');
  $('egTxt').innerHTML = `<h2>Ton œuf est prêt</h2><p>Touche-le pour l'aider à éclore.</p>`;
  $('egEnd').hidden = true;
  $('egg').classList.remove('out');
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'egg'));
  $('tabs').classList.add('hide');
  window.scrollTo(0, 0);
  egIdle();
}
// sans toucher, l'œuf bouge un peu tout seul, pour inviter à le faire
function egIdle() {
  clearTimeout(EGG.idle);
  EGG.idle = setTimeout(() => {
    if (!$('egg').classList.contains('on') || EGG.busy || EGG.n >= EGG_TAPS) return;
    egWobble(4).then(egIdle);
  }, 3200);
}
async function eggTap() {
  if (EGG.busy || EGG.n >= EGG_TAPS) return;
  const n = ++EGG.n;
  egIdle();
  if (n < EGG_TAPS) {
    EGG.busy = n >= 4; // les premiers touchers peuvent s'enchaîner vite
    buzz(12 + n * 6);
    eggSfx.crack(n);
    egCrack(n - 1);
    egBurst(n === 4 ? -4 : 2, n === 4 ? -40 : -46, 2 + n);
    if (n === 2) eggSfx.peep(0.25);
    if (n === 4) {
      $('egGlow').classList.add('on');
      $('egTxt').innerHTML = `<h2>Il arrive&nbsp;!</h2><p>Encore une fois.</p>`;
    } else if (n === 2) $('egTxt').innerHTML = `<h2>Ça bouge&nbsp;!</h2><p>Continue.</p>`;
    await egWobble(5 + n * 2.5);
    EGG.busy = false;
    return;
  }
  EGG.busy = true;
  clearTimeout(EGG.idle);
  await eggHatch();
}
async function eggHatch() {
  const egg = $('egEgg'),
    top = $('egTop'),
    dk = $('egDuck');
  $('egTxt').innerHTML = '';
  buzz(30);
  // 1. il hésite, puis tombe sur le côté (le chapeau vers la gauche)
  await egSeq(egg, [
    [{ r: 10 }, 140, ease.out],
    [{ r: -16 }, 260],
    [{ r: -6 }, 200]
  ]);
  egSet(dk, { o: 1 }); // le caneton est derrière la coquille, prêt
  await egTo(egg, { x: 18, y: -26, r: -90 }, 520, ease.bounce);
  eggSfx.thud();
  buzz(25);
  egBurst(-20, -8, 4);
  await egWait(650);
  // 2. ça pousse de l'intérieur : deux petits coups contre le chapeau
  eggSfx.peep();
  for (const d of [6, 9]) {
    await Promise.all([egTo(top, { y: -d }, 120, ease.out), egTo(dk, { x: -4 - d }, 120, ease.out)]);
    eggSfx.knock();
    buzz(10);
    await Promise.all([egTo(top, { y: -2 }, 180), egTo(dk, { x: -6 }, 180)]);
    await egWait(380);
  }
  // 3. le chapeau saute et roule par terre ; la tête sort
  eggSfx.crack(6);
  buzz(20);
  egBurst(-22, -30, 5);
  egTo(dk, { x: -16 }, 240, ease.out);
  await egSeq(top, [
    [{ x: 8, y: -12, r: -25 }, 220, ease.out],
    [{ x: -18, y: -20, r: -80 }, 460, ease.bounce]
  ]);
  eggSfx.thud();
  await egWait(450);
  eggSfx.peep();
  // 4. il sort en se dandinant, s'ébroue, puis se tourne vers toi
  for (const [x, r] of [
    [-26, -8],
    [-36, 8],
    [-44, 0]
  ])
    await egSeq(dk, [
      [{ x: x + 4, y: -9, r }, 150, ease.out],
      [{ x, y: 0, r: 0 }, 160, ease.in]
    ]);
  $('egSvg').appendChild(dk); // devant le nid et la coquille, maintenant qu'il est dehors
  await egWait(250);
  await egSeq(dk, [
    [{ r: -10 }, 70],
    [{ r: 10 }, 70],
    [{ r: -8 }, 70],
    [{ r: 8 }, 70],
    [{ r: 0 }, 80]
  ]);
  egBurst(-44, -22, 5, 'star');
  await egWait(300);
  await egTo(dk, { f: -1 }, 200); // il se retourne : il regarde à droite, vers le milieu
  await egWait(200);
  // 5. un saut jusqu'au milieu, il grandit à l'écran ; la coquille s'efface derrière
  $('egArt').classList.add('done');
  if (!S.muted) {
    audioOn();
    sfx('perfect');
    sQuack(0.55, 1.6);
  }
  buzz([20, 40, 30]);
  egTo(egg, { o: 0.55 }, 700);
  egTo(top, { o: 0.55 }, 700);
  await egSeq(dk, [
    [{ x: -24, y: -22, s: 1.8 }, 260, ease.out],
    [{ x: 0, y: 4, s: 2.3 }, 320, ease.in]
  ]);
  egBurst(0, -40, 12, 'star');
  await egSeq(dk, [
    [{ y: -2, s: 2.4 }, 120, ease.out],
    [{ y: 4, s: 2.3 }, 160, ease.out]
  ]);
  eggPresent();
}
// « Voici ton mini toi » : son numéro et ce qui le rend unique
function eggPresent() {
  const G = Duck.genes(EGG.k.d);
  $('egTxt').innerHTML =
    `<h2>Voici ton mini toi</h2><p>Il t'accompagne pendant tout ton apprentissage. Plus tu avances, plus il grandit.</p>`;
  $('egId').innerHTML = G
    ? `<b>n°&nbsp;${String(G.no).replace(/(\d{2})(\d{3})/, '$1&nbsp;$2')}</b>${G.traits.map(t => `<span>${esc(t)}</span>`).join('')}`
    : '';
  $('egEnd').hidden = false;
  $('egGo').focus({ preventScroll: true });
}
$('egArt').addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault();
  eggTap();
});
$('egArt').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    eggTap();
  }
});
$('egGo').onclick = () => {
  sfx('tap');
  clearTimeout(EGG.idle);
  if (!EGG.preview) {
    delete S.egg;
    save();
  }
  go('home');
};
