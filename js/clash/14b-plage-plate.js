// La plage à plat : le décor des parties contre le bot, dans le style de l'app.
// Du sable uni, des chemins un peu plus clairs, un canal bleu et ses pontons, quelques palmiers et parasols,
// et des châteaux de sable vus de face, comme sur la bannière de l'accueil (drapeau jaune chez toi, noir chez le bot).
// buildBG(), drawTower() et drawPlate() passent ici quand le thème est la plage (TH.deco === 'plage').

const FLAT = () => TH.deco === 'plage';
const FL = {
  sea: '#9AD6F2',
  sand: '#FBEBC6',
  path: '#F3DCA8',
  water: '#6CBBE6',
  wave: '#BFE6F8',
  wall: '#E2B567',
  keep: '#EDC987',
  foot: '#C99648',
  door: '#8A5A24',
  crack: '#B88A4A',
  shade: 'rgba(150,105,50,.2)',
  wood: '#C9955A',
  woodD: '#A8763F'
};
// les créneaux d'un mur, de x0 à x1, posés sur la hauteur y
const cren = (x0, x1, y, h) => {
  let d = `M${x0} ${y}`;
  for (let x = x0, i = 0; x < x1; x += 7, i++) d += i % 2 ? 'h7' : `v${-h}h7v${h}`;
  return d;
};
// le château vu de face : la base est en y = 118 (le centre du pied), comme le dessin de la bannière
const CASTLE = [false, true].map(king => {
  const w = king ? 35 : 28,
    kw = king ? 14 : 12;
  return {
    wall: new Path2D(`${cren(-w, w, 86, 6)}V118H${-w}Z`),
    keep: new Path2D(`${cren(-kw, kw, 60, 6)}V86H${-kw}Z`),
    foot: new Path2D(`M${-w} 112h${2 * w}v6h${-2 * w}z`),
    door: new Path2D('M-6 118v-12a6 6 0 0 1 12 0v12z'),
    w
  };
});
const CROWN = new Path2D('M-10 44l5 5 5-8 5 8 5-5-2 11h-16z');

function flatBG(c) {
  c.fillStyle = FL.sea;
  c.fillRect(0, 0, cw, ch);
  // de petites vagues sur la mer autour de l'arène
  seed = 5;
  c.strokeStyle = 'rgba(255,255,255,.45)';
  c.lineWidth = 1.6;
  c.lineCap = 'round';
  for (let i = 0; i < (cw * ch) / 2600; i++) {
    const x = srnd() * cw,
      y = srnd() * ch;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 5, y - 3, x + 10, y);
    c.quadraticCurveTo(x + 15, y + 3, x + 20, y);
    c.stroke();
  }
  c.save();
  c.translate(ox, oy);
  c.scale(k, k);
  c.fillStyle = FL.sand;
  rr(c, 0, 0, W, H, 24);
  c.fill();
  c.save();
  rr(c, 0, 0, W, H, 24);
  c.clip();
  // les chemins : deux couloirs et les allées vers les châteaux du roi
  c.strokeStyle = FL.path;
  c.lineCap = 'round';
  c.lineWidth = 22;
  for (const [y0, yc, yk] of [
    [120, 86, 72],
    [446, 482, 512]
  ])
    for (const [x, xc] of [
      [90, 112],
      [270, 248]
    ]) {
      c.beginPath();
      c.moveTo(x, y0);
      c.quadraticCurveTo(xc, yc, 180, yk);
      c.stroke();
    }
  c.lineWidth = 30;
  for (const x of LANES) {
    c.beginPath();
    c.moveTo(x, 100);
    c.lineTo(x, 466);
    c.stroke();
  }
  // le parvis de chaque château
  c.fillStyle = FL.path;
  for (const o of G.towers) {
    ell(c, o.x, o.y + 15, o.r + 14, (o.r + 14) * 0.42);
    c.fill();
  }
  // quelques coquillages, puis les palmiers et les parasols sur les bords et au centre
  seed = 17;
  for (let i = 0; i < 40; i++) {
    const x = srnd() * W,
      y = srnd() * H;
    if (LANES.some(l => Math.abs(x - l) < 26) || Math.abs(y - RIVER) < 26) continue;
    if (G.towers.some(o => Math.hypot(x - o.x, (y - o.y) * 1.6) < o.r + 30)) continue;
    c.fillStyle = ['#F6D9A6', '#FFFFFF', '#F7C9BD'][i % 3];
    ell(c, x, y, 2.2, 1.6);
    c.fill();
  }
  for (const [x, y, s, f] of [
    [26, 200, 1, 1],
    [336, 214, 1, -1],
    [30, 400, 0.9, 1],
    [334, 380, 0.9, -1],
    [24, 520, 0.8, 1],
    [338, 56, 0.8, -1]
  ])
    flatPalm(c, x, y, s, f);
  flatParasol(c, 180, 196, '#FF7A6B');
  flatParasol(c, 180, 384, '#5BAEE0');
  // le canal
  c.fillStyle = FL.water;
  c.fillRect(0, RIVER - 16, W, 32);
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.fillRect(0, RIVER - 16, W, 2.5);
  c.restore();
  c.restore();
}
function flatPalm(c, x, y, s, f) {
  c.save();
  c.translate(x, y);
  c.scale(s * f, s);
  c.fillStyle = FL.shade;
  ell(c, 4, 1, 12, 3);
  c.fill();
  c.strokeStyle = '#B07A3C';
  c.lineWidth = 3.2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(2, -14, -2, -26);
  c.stroke();
  c.fillStyle = '#5FB05A';
  c.fill(
    new Path2D(
      'M-2-26q-12-4-18 4q8-6 18-4zM-2-26q10-8 18-2q-9-3-18 2zM-2-26q-6-10-16-10q9 3 16 10zM-2-26q4-12 14-12q-8 4-14 12z'
    )
  );
  c.restore();
}
function flatParasol(c, x, y, col) {
  c.save();
  c.translate(x, y);
  c.fillStyle = FL.shade;
  ell(c, 3, 1, 10, 2.6);
  c.fill();
  c.strokeStyle = '#8A6A3A';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, -14);
  c.stroke();
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(0, -13, 12, 7, 0, Math.PI, 0);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath();
  c.ellipse(0, -13, 4, 7, 0, Math.PI, 0);
  c.closePath();
  c.fill();
  c.restore();
}
// un ponton de bois sur le canal (dessiné au-dessus de l'eau qui bouge)
function flatBridge(b, x) {
  const yt = RIVER - 24,
    h = 48;
  b.fillStyle = FL.wood;
  rr(b, x - 20, yt, 40, h, 6);
  b.fill();
  b.fillStyle = FL.woodD;
  for (let y = yt + 7; y < yt + h - 4; y += 9) b.fillRect(x - 20, y, 40, 2);
  rr(b, x - 25, yt - 3, 6, h + 6, 3);
  b.fill();
  rr(b, x + 19, yt - 3, 6, h + 6, 3);
  b.fill();
}
// un château de sable vu de face ; il tremble quand il est touché et se fissure quand il s'abîme
function flatTower(c, o, T) {
  const C = TEAM[o.side],
    s = o.king ? 0.92 : 0.8,
    P = CASTLE[o.king ? 1 : 0];
  c.save();
  c.translate(o.x + (o.hit > 0 && !reduce ? Math.sin(T * 90) : 0), o.y + 16);
  c.scale(s, s);
  c.translate(0, -118);
  if (!o.alive) {
    // un tas de sable et le drapeau tombé
    c.fillStyle = FL.shade;
    ell(c, 0, 120, 40, 8);
    c.fill();
    c.fillStyle = FL.wall;
    c.beginPath();
    c.ellipse(0, 118, P.w + 4, 16, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = FL.keep;
    c.beginPath();
    c.ellipse(-6, 118, 16, 10, 0, Math.PI, 0);
    c.fill();
    c.strokeStyle = '#8A6A3A';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-18, 116);
    c.lineTo(12, 104);
    c.stroke();
    c.fillStyle = C.c;
    c.strokeStyle = '#fff';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(12, 104);
    c.lineTo(24, 112);
    c.lineTo(15, 116);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
    return;
  }
  c.fillStyle = FL.shade;
  ell(c, 0, 120, P.w + 12, 8);
  c.fill();
  c.fillStyle = FL.wall;
  c.fill(P.wall);
  c.fillStyle = FL.keep;
  c.fill(P.keep);
  c.fillStyle = FL.foot;
  c.fill(P.foot);
  c.fillStyle = FL.door;
  c.fill(P.door);
  c.fillStyle = FL.foot;
  for (const x of [-P.w + 11, P.w - 11]) {
    ell(c, x, 98, 2.6, 2.6);
    c.fill();
  }
  // les fissures : une sous les deux tiers de ses points, deux sous le tiers
  const f = o.hp / o.max;
  c.strokeStyle = FL.crack;
  c.lineWidth = 2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (f < 0.67) {
    c.beginPath();
    c.moveTo(P.w - 14, 88);
    c.lineTo(P.w - 9, 94);
    c.lineTo(P.w - 12, 99);
    c.lineTo(P.w - 8, 105);
    c.stroke();
  }
  if (f < 0.34) {
    c.beginPath();
    c.moveTo(-8, 62);
    c.lineTo(-4, 70);
    c.lineTo(-8, 76);
    c.lineTo(-5, 84);
    c.stroke();
  }
  if (o.king) {
    c.fillStyle = '#F4C24D';
    c.strokeStyle = '#C48A00';
    c.lineWidth = 1.6;
    c.fill(CROWN);
    c.stroke(CROWN);
  } else {
    // le drapeau de l'équipe, qui ondule un peu
    const w = reduce ? 0 : Math.sin(T * 4 + o.seed) * 1.5;
    c.strokeStyle = '#8A6A3A';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(0, 54);
    c.lineTo(0, 28);
    c.stroke();
    c.fillStyle = C.c;
    c.strokeStyle = '#fff';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, 27);
    c.lineTo(22, 35 + w);
    c.lineTo(0, 43);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (o.hit > 0) {
    c.globalAlpha = Math.min(0.55, o.hit * 4);
    c.fillStyle = '#FFFFFF';
    c.fill(P.wall);
    c.fill(P.keep);
    c.globalAlpha = 1;
  }
  c.restore();
}
// les points du château : une pastille blanche et une barre fine aux couleurs de l'équipe
function flatPlate(c, o) {
  if (!o.alive) return;
  const C = TEAM[o.side],
    y = o.y + 29,
    N = String(Math.ceil(o.hp));
  c.font = '800 12px Nunito';
  const w = Math.max(38, c.measureText(N).width + 18);
  c.fillStyle = '#fff';
  rr(c, o.x - w / 2, y - 9, w, 18, 9);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,.1)';
  rr(c, o.x - w / 2 + 6, y + 11, w - 12, 4, 2);
  c.fill();
  c.fillStyle = C.c;
  rr(c, o.x - w / 2 + 6, y + 11, Math.max(4, ((w - 12) * o.hp) / o.max), 4, 2);
  c.fill();
  c.fillStyle = '#1c1c1e';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(N, o.x, y + 0.5);
}
