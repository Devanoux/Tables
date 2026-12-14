// Le décor de l'arène, dessiné une fois par taille d'écran dans deux images (bg : le sol, br : les ponts).
// Chaque arène du mode histoire se branche ici par ART[thème] (voir les fichiers arene-*.js) :
//   sky, sea, rim, ground, center, props, river, bridge, tower : le décor fixe ;
//   aRiver, aGround, aAir : les animations, redessinées à chaque image dans render().
// Sans entrée dans ART (la plage des parties normales), c'est le décor de base qui est dessiné.
const GOLD = ['#FFE58A', '#FFD34D', '#F2B320'];
function sparkle(c, x, y, s, a) {
  c.fillStyle = `rgba(255,255,255,${a == null ? 0.9 : a})`;
  c.beginPath();
  c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y);
  c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y);
  c.quadraticCurveTo(x, y, x, y - s);
  c.fill();
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function blobPath(c, x, y, rx, ry, n, j) {
  c.beginPath();
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      f = 1 + (srnd() - 0.5) * j;
    p.push([x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f]);
  }
  for (let i = 0; i < n; i++) {
    const a = p[i],
      b = p[(i + 1) % n],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]);
  }
  const a = p[0],
    m = [(a[0] + p[1][0]) / 2, (a[1] + p[1][1]) / 2];
  c.quadraticCurveTo(a[0], a[1], m[0], m[1]);
  c.closePath();
}

const ART = {};

function buildBG() {
  bg.width = br.width = cv.width;
  bg.height = br.height = cv.height;
  const c = bg.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (FLAT()) {
    // les parties contre le bot : la plage à plat (plage-plate.js)
    flatBG(c);
    const b = br.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.translate(ox, oy);
    b.scale(k, k);
    for (const x of LANES) flatBridge(b, x);
    return;
  }
  const D = TH.deco,
    A = ART[D] || {};
  c.fillStyle = lin(c, 0, 0, 0, ch, TH.sea);
  c.fillRect(0, 0, cw, ch);
  if (A.sky) A.sky(c);
  else {
    seed = 5;
    for (let i = 0; i < (cw * ch) / 700; i++) {
      const x = srnd() * cw,
        y = srnd() * ch,
        l = 4 + srnd() * 10;
      c.strokeStyle = `rgba(255,255,255,${0.1 + srnd() * 0.22})`;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l / 2, y - 2, x + l, y);
      c.stroke();
    }
  }
  c.save();
  c.translate(ox, oy);
  c.scale(k, k);
  if (A.sea) A.sea(c);
  // hauts-fonds, bord, falaise
  if (A.rim) A.rim(c);
  else {
    c.fillStyle = TH.shal[0];
    rr(c, -18, -14, W + 36, H + 34, 42);
    c.fill();
    c.fillStyle = TH.shal[1];
    rr(c, -10, -7, W + 20, H + 22, 34);
    c.fill();
    c.fillStyle = TH.rim;
    rr(c, -5, -3, W + 10, H + 16, 28);
    c.fill();
    c.fillStyle = lin(c, 0, H - 6, 0, H + 10, TH.cliff);
    rr(c, 0, 8, W, H + 3, 24);
    c.fill();
  }
  rr(c, 0, 0, W, H, 24);
  c.save();
  c.clip();
  // le sol, ses taches de lumière, ses rides et ses grains
  c.fillStyle = lin(c, 0, 0, W, H, TH.ground);
  c.fillRect(0, 0, W, H);
  seed = 9;
  for (let i = 0; i < 28; i++) {
    const x = srnd() * W,
      y = srnd() * H,
      r = 30 + srnd() * 60,
      lt = srnd() < 0.55,
      g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, lt ? TH.blot[0] : TH.blot[1]);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.strokeStyle = TH.rip;
  c.lineWidth = 1.2;
  c.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = srnd() * W,
      y = srnd() * H,
      l = 14 + srnd() * 26;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + l / 2, y - 3, x + l, y);
    c.stroke();
  }
  for (const col of TH.grain) {
    c.fillStyle = col;
    for (let i = 0; i < 1100; i++) c.fillRect(srnd() * W, srnd() * H, 1, 1);
  }
  if (A.ground) A.ground(c);
  // dallages
  seed = 3;
  for (const x of LANES)
    pave(
      c,
      sample(t => [x, 100 + t * 364], 43),
      15
    );
  for (const [y0, yc, yk] of [
    [120, 86, 72],
    [446, 482, 512]
  ]) {
    pave(c, sample(qpt([90, y0], [112, yc], [180, yk]), 12), 12);
    pave(c, sample(qpt([270, y0], [248, yc], [180, yk]), 12), 12);
  }
  // parvis des châteaux
  for (const o of G.towers) {
    const R = o.r + 15;
    c.fillStyle = TH.plaza[0];
    ell(c, o.x, o.y + 3, R + 3, R * 0.55 + 3);
    c.fill();
    c.fillStyle = TH.plaza[1];
    ell(c, o.x, o.y + 1, R, R * 0.55);
    c.fill();
    c.fillStyle = TH.plaza[2];
    ell(c, o.x, o.y, R - 2, R * 0.55 - 1.5);
    c.fill();
    c.strokeStyle = TH.plaza[3];
    c.lineWidth = 0.8;
    for (const f of [0.45, 0.72]) {
      ell(c, o.x, o.y, (R - 2) * f, (R * 0.55 - 1.5) * f);
      c.stroke();
    }
  }
  if (A.center) A.center(c);
  // les petits objets dans les zones libres, puis les grands sur les bords
  seed = 17;
  const free = (x, y) =>
    LANES.every(l => Math.abs(x - l) > 22) &&
    Math.abs(y - RIVER) > 30 &&
    !(A.center && x > 112 && x < 248 && (Math.abs(y - 190) < 62 || Math.abs(y - 376) < 50)) &&
    G.towers.every(o => Math.hypot(x - o.x, (y - o.y) * 1.8) > o.r + 22) &&
    !(y < 104 && x > 100 && x < 260) &&
    !(y > 456 && x > 100 && x < 260);
  const BIG = [
      [22, 148, 36],
      [338, 138, 36],
      [24, 386, 34],
      [336, 408, 36],
      [20, 450, 30],
      [342, 470, 32],
      [28, 64, 32],
      [334, 90, 34],
      [318, 520, 28]
    ],
    MID = [
      [44, 246, 13, '#E8504A'],
      [318, 322, 14, '#2F6FD0'],
      [160, 190, 11, '#FFC933'],
      [204, 376, 11, '#4FB06A'],
      [30, 500, 12, '#2F6FD0'],
      [332, 60, 12, '#E8504A']
    ];
  for (let i = 0; i < 170; i++) {
    const x = srnd() * W,
      y = srnd() * H;
    if (!free(x, y)) continue;
    const r = srnd();
    if (D === 'plage' || D === 'pirate') {
      if (r < 0.45) {
        c.fillStyle = ['#D9C9A8', '#C8B48E', '#EFE3CC'][i % 3];
        ell(c, x, y, 1.6 + srnd() * 1.6, 1.1 + srnd());
        c.fill();
      } else if (r < 0.75) shell(c, x, y, 2.6 + srnd() * 1.6, ['#FBD3C9', '#FFFFFF', '#F6E0B5'][i % 3]);
      else if (r < 0.82) star(c, x, y, 3.4 + srnd() * 1.4, ['#FF8A3D', '#F2A13A', '#E8504A'][i % 3]);
    } else if (D === 'neige') {
      if (r < 0.4) {
        c.fillStyle = 'rgba(255,255,255,.95)';
        ell(c, x, y, 3 + srnd() * 4, 1.6 + srnd() * 1.6);
        c.fill();
        c.fillStyle = 'rgba(150,190,225,.35)';
        ell(c, x + 1, y + 1.4, 3 + srnd() * 3, 1);
        c.fill();
      } else if (r < 0.62) flake(c, x, y, 2.4 + srnd() * 1.4, 'rgba(120,175,220,.7)');
    } else if (D === 'bonbon') {
      if (r < 0.55) {
        c.save();
        c.translate(x, y);
        c.rotate(srnd() * 3);
        c.fillStyle = ['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF', '#FFFFFF'][i % 6];
        rr(c, -2.2, -0.8, 4.4, 1.6, 0.8);
        c.fill();
        c.restore();
      } else if (r < 0.64) star(c, x, y, 3, '#FFC933');
    } else {
      if (r < 0.4) star(c, x, y, 1.8 + srnd() * 2.2, ['#FFD873', '#FFFFFF', '#C9B0FF'][i % 3]);
      else if (r < 0.5) {
        c.fillStyle = 'rgba(255,255,255,.9)';
        ell(c, x, y, 4 + srnd() * 4, 2 + srnd() * 1.5);
        c.fill();
      }
    }
  }
  if (A.props) A.props(c);
  else if (D === 'plage') {
    towel(c, 320, 232, -0.25, '#2F6FD0');
    towel(c, 46, 336, 0.4, '#E8504A');
    bucket(c, 310, 338, '#FFC933');
    bucket(c, 50, 224, '#2F6FD0');
    bucket(c, 140, 470, '#4FB06A');
    ball(c, 150, 232, 6);
    ball(c, 212, 334, 6);
    for (const [x, y, sz, col] of MID) parasol(c, x, y, sz, col);
    for (const [x, y, h] of BIG) palm(c, x, y, h);
  } else if (D === 'neige') {
    igloo(c, 318, 236, 14);
    igloo(c, 46, 330, 12);
    for (const [x, y, sz] of MID) snowman(c, x, y, sz * 0.7);
    for (const [x, y, h] of BIG) pine(c, x, y, h);
  } else if (D === 'bonbon') {
    donut(c, 320, 232, 9);
    donut(c, 46, 336, 8);
    cane(c, 310, 340, 18);
    cane(c, 140, 470, 16);
    for (const [x, y, sz] of MID)
      cupcake(c, x, y, sz * 0.75, ['#FF8FB8', '#8EE3C0', '#C9B0FF', '#FFF4E2'][Math.round(x) % 4]);
    BIG.forEach(([x, y, h], i) =>
      lolly(c, x, y, h, ['#FF5A8A', '#8EE3C0', '#FFC933', '#9CCBFF', '#C9B0FF'][i % 5])
    );
  } else {
    rainbow(c, 320, 240, 14);
    moon(c, 46, 330, 9);
    MID.forEach(([x, y, sz, col], i) =>
      planet(c, x, y - 4, sz * 0.55, ['#FF8FB8', '#8EE3C0', '#9CCBFF', '#FFC933'][i % 4])
    );
    for (const [x, y, h] of BIG) puff(c, x, y - h * 0.4, h * 0.42);
  }
  // lumière du soleil (haut gauche) et vignette
  c.fillStyle = lin(c, 0, 0, W, H, [TH.light, 'rgba(255,255,255,0)', 'rgba(10,40,60,.12)']);
  c.fillRect(0, 0, W, H);
  // canal
  const y0 = RIVER - 16,
    y1 = RIVER + 16;
  c.fillStyle = TH.bank[0];
  c.fillRect(0, y0 - 9, W, y1 - y0 + 19);
  c.fillStyle = TH.bank[1];
  c.fillRect(0, y0 - 8, W, y1 - y0 + 16);
  c.fillStyle = TH.bank[2];
  c.fillRect(0, y0 - 2, W, 2);
  c.fillRect(0, y1, W, 2);
  (A.river || defWater)(c, y0, y1);
  c.restore();
  if (D !== 'ciel') {
    c.strokeStyle = D === 'bonbon' ? 'rgba(255,255,255,.6)' : 'rgba(255,255,235,.55)';
    c.lineWidth = 2;
    rr(c, 1, 1, W - 2, H - 2, 23);
    c.stroke();
  }
  c.restore();
  // ponts de marbre (calque au-dessus de l'eau animée)
  const b = br.getContext('2d');
  b.setTransform(dpr, 0, 0, dpr, 0, 0);
  b.translate(ox, oy);
  b.scale(k, k);
  for (const x of LANES) (A.bridge || defBridge)(b, x);
}
function defWater(c, y0, y1) {
  c.fillStyle = lin(c, 0, y0, 0, y1, TH.water);
  c.fillRect(0, y0, W, y1 - y0);
  c.fillStyle = TH.waterTop;
  c.fillRect(0, y0, W, 3.5);
  c.fillStyle = TH.foam;
  for (let x = 0; x < W; x += 7) {
    ell(c, x, y0 + 1.2, 3.4, 1.3);
    c.fill();
    ell(c, x + 3.5, y1 - 1.2, 3.4, 1.3);
    c.fill();
  }
  seed = 21;
  c.strokeStyle = 'rgba(255,255,255,.16)';
  c.lineWidth = 0.9;
  for (let i = 0; i < 70; i++) {
    const x = srnd() * W,
      y = y0 + 4 + srnd() * (y1 - y0 - 7);
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 4, y - 2.5, x + 8, y + 2.5, x + 13, y);
    c.stroke();
  }
}
function defRefl(c, T) {
  c.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const v = (10 + (i % 3) * 5) * T,
      x = ((((i * 47 + v) % (W + 40)) + W + 40) % (W + 40)) - 20,
      y = RIVER - 9 + ((i * 5.3) % 19),
      a = 0.25 + 0.25 * Math.sin(T * 2 + i);
    c.strokeStyle = `rgba(255,255,255,${a})`;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 5, y - 2, x + 10, y);
    c.stroke();
  }
}
function defBridge(b, x) {
  {
    const yt = RIVER - 27,
      h = 54;
    b.fillStyle = 'rgba(6,40,60,.35)';
    rr(b, x - 20, yt + 7, 48, h, 6);
    b.fill();
    seed = 40 + x;
    pave(
      b,
      sample(t => [x, yt + 3 + t * (h - 6)], 6),
      16
    );
    for (const sx of [-1, 1]) {
      const px = x + sx * 21;
      b.fillStyle = lin(b, px - 4, 0, px + 4, 0, TH.post);
      rr(b, px - 3, yt - 2, 6, h + 4, 2.5);
      b.fill();
      b.strokeStyle = 'rgba(90,55,20,.45)';
      b.lineWidth = 0.8;
      b.stroke();
      for (const py of [yt - 7, yt + h - 2]) {
        b.fillStyle = 'rgba(30,40,30,.25)';
        ell(b, px + 1, py + 6, 5.5, 3);
        b.fill();
        b.fillStyle = lin(b, px - 5, 0, px + 5, 0, TH.postD);
        ell(b, px, py + 4.5, 5, 5);
        b.fill();
        b.fillStyle = TH.postL;
        ell(b, px, py + 3.5, 4, 2.4);
        b.fill();
      }
    }
  }
}
