// État d'une partie (G) : nouvelle partie, châteaux, mains de cartes, pose d'une troupe.

let CO = null,
  G = null,
  mode = 'menu',
  sel = [],
  selSlot = -1,
  jpick = -1,
  mirMode = -1,
  pad = null,
  paused = false,
  last = 0,
  k = 1,
  ox = 0,
  oy = 0,
  cw = 1,
  ch = 1,
  dpr = 1,
  handKey = '',
  U = {};
const cv = $('cv'),
  cx = cv.getContext('2d'),
  bg = document.createElement('canvas'),
  br = document.createElement('canvas');

function newGame(demo, net) {
  if (!demo) appCoinStart(); // pour dire à la fin ce que la partie a rapporté
  sel = [];
  selSlot = -1;
  jpick = -1;
  mirMode = -1;
  handKey = '';
  U = {};
  showJk();
  const adapt = !demo && !net && ST.diff === 'adapt';
  G = {
    t: DUR,
    demo,
    net: net || null,
    adapt,
    L: ST.lvl,
    tuneT: 5,
    seq: 0,
    snapT: 0,
    lastSnap: performance.now(),
    byId: new Map(),
    think: { p: null, e: null },
    outfx: [],
    ended: false,
    troops: [],
    towers: [],
    parts: [],
    floats: [],
    bolts: [],
    javs: [],
    run: { p: 0, e: 0 },
    pend: [],
    wait: [],
    shake: 0,
    x2: false,
    log: [],
    streak: 0,
    boost: 0,
    maxBoost: 0,
    series: 0,
    perfect: 0,
    bar: [null, null, null],
    id: 0,
    clashT: 0,
    p: null,
    e: null,
    ai: {
      p: demo ? { cfg: DIFF.chevalier, cd: 1.5 } : null,
      e: net
        ? null
        : { cfg: demo ? DIFF.chevalier : adapt ? tuneBot({}, ST.lvl) : DIFF[ST.diff], cd: demo ? 0.8 : 3 }
    }
  };
  // mode Boss : pas de bot adverse, des vagues puis un boss ; à deux, chacun son couloir
  // mode histoire : un bot qui joue avec ses cartes et SON élixir (visible), puis le boss ; à deux, chacun son couloir
  const inf = !demo && CO ? lvInfo(CO.lvl) : null;
  G.co = inf
    ? {
        lvl: inf.l,
        inf,
        solo: !net,
        boss: null,
        bmax: 0,
        weak: net ? 0 : helpOf(inf.l), // coup de pouce après plusieurs défaites (seul)
        res: null,
        seen: false,
        powT: 8,
        pw: 0,
        pwn: '',
        bel: 0
      }
    : null;
  G.myLane = inf && inf.mod === 'pont' ? 0 : G.co && net ? (net === 'host' ? 0 : 1) : -1;
  MAXE = inf ? inf.maxe : 20;
  G.p = mkSide(weights(demo, inf ? inf.cmax : 9), !demo);
  G.e = mkSide(weights(true, inf ? inf.cmax : 9), false);
  if (inf) {
    G.t = COT;
    G.adapt = false;
    G.preg = inf.regen;
    G.p.el = inf.start;
    G.e.el = 6;
    if (inf.mod === 'joker') {
      G.p.jok = true;
      G.p.hand = G.p.hand.map((d, i) => (i < 2 ? 0 : d));
    }
    const cfg = tuneBot({}, inf.L);
    if (net) {
      cfg.regen *= 1.5;
      cfg.think *= 0.75;
    }
    G.ai.e = net === 'guest' ? null : { cfg, cd: 4 };
  }
  const th = inf ? THEMES[SECT[inf.i >> 1].th] : THEMES.plage;
  for (const s of ['p', 'e']) {
    const top = s === 'e';
    LANES.forEach((x, l) =>
      G.towers.push({
        side: s,
        lane: l,
        x,
        y: top ? 120 : 446,
        r: 22,
        h: 26,
        hp: 200,
        max: 200,
        king: false,
        alive: true,
        hit: 0,
        seed: l * 7 + (top ? 3 : 1)
      })
    );
    G.towers.push({
      side: s,
      lane: -1,
      x: 180,
      y: top ? 72 : 512,
      r: 28,
      h: 30,
      hp: 300,
      max: 300,
      king: true,
      alive: true,
      hit: 0,
      seed: top ? 5 : 9
    });
  }
  if (th !== TH) {
    TH = th;
    if (cv.width > 2) buildBG();
  } // le décor de l'arène suit le secteur
  if (demo) {
    // un instant de jeu déjà en cours derrière le menu
    put('p', 0, 7, 8, 250);
    put('e', 0, 6, 7, 214);
    put('e', 1, 9, 4, 350);
    put('p', 1, 5, 6, 402);
    put('e', 1, 3, 8, 160);
    put('p', 0, 4, 4, 330);
  }
}
function put(side, lane, a, b, y) {
  const t = spawn(side, lane, a, b, true);
  t.y = y;
  t.born = 1;
}
