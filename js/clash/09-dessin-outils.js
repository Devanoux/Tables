// Outils de dessin sur le canvas, palettes des 4 thèmes (THEMES) et petits décors réutilisables.

let seed = 1;
const srnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function ell(c, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), 0, 0, Math.PI * 2);
}
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function lin(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
const WOOD = ['#D9A86A', '#CF9B5C', '#E2B57A', '#C98F52', '#DDAE70'],
  SAND = ['#F6DFA8', '#E8C688', '#CDA265'];
// ----- les décors de l'arène : un par secteur du mode histoire (la plage pour les parties normales) -----
const THEMES = {
  plage: {
    sea: ['#6ED0E2', '#3AA8CF', '#2C8FBE'],
    shal: ['rgba(170,240,232,.5)', 'rgba(205,248,236,.55)'],
    rim: '#EED9A6',
    cliff: ['#D9B97E', '#B8955C'],
    ground: ['#F8E6B9', '#F1D79F', '#E9CA8C'],
    blot: ['rgba(255,252,232,.3)', 'rgba(190,140,70,.12)'],
    rip: 'rgba(190,145,80,.22)',
    grain: ['rgba(255,255,255,.55)', 'rgba(170,120,60,.35)', 'rgba(215,165,95,.5)'],
    plaza: ['rgba(150,100,40,.16)', '#DDBB7C', '#E9CC92', 'rgba(170,125,60,.35)'],
    bank: ['rgba(150,100,40,.18)', '#D8B57A', '#C9A266'],
    water: ['#2A8BB3', '#3DB7CB', '#2FA3C2', '#1E7FA8'],
    waterTop: 'rgba(8,50,70,.3)',
    foam: 'rgba(255,255,255,.75)',
    wood: WOOD,
    woodE: '#8E6236',
    post: ['#E2B57A', '#C98F52', '#9B6A38'],
    postD: ['#C98F52', '#8E6236'],
    postL: '#E2B57A',
    tw: SAND,
    top: '#F8E6B8',
    base: ['#D6B072', '#ECCF95'],
    speck: 'rgba(150,105,50,.35)',
    ring: 'rgba(150,105,50,.3)',
    door: '#8A6236',
    shade: 'rgba(120,80,30,.25)',
    light: 'rgba(255,245,210,.16)',
    deco: 'plage'
  },
  neige: {
    sea: ['#9FD3EE', '#6FB3DD', '#4C93C6'],
    shal: ['rgba(220,244,255,.55)', 'rgba(240,250,255,.6)'],
    rim: '#E6F1FA',
    cliff: ['#B9D3E8', '#8FB2CF'],
    ground: ['#FBFDFF', '#EEF5FC', '#DDEAF6'],
    blot: ['rgba(255,255,255,.5)', 'rgba(120,160,200,.12)'],
    rip: 'rgba(140,180,215,.28)',
    grain: ['rgba(255,255,255,.9)', 'rgba(150,190,225,.35)', 'rgba(190,215,240,.5)'],
    plaza: ['rgba(70,120,170,.14)', '#CFE2F2', '#E4F0FA', 'rgba(110,160,200,.35)'],
    bank: ['rgba(70,120,170,.18)', '#E6F1FA', '#C9DDEE'],
    water: ['#3E8FC2', '#6CC3E6', '#58B2DB', '#2F7FB4'],
    waterTop: 'rgba(20,60,100,.3)',
    foam: 'rgba(255,255,255,.9)',
    wood: ['#9FC9E6', '#B4D7EE', '#8DBDE0', '#C6E2F4', '#A8D0EA'],
    woodE: '#6A9CC2',
    post: ['#F4FAFF', '#CFE2F2', '#9FBFDA'],
    postD: ['#CFE2F2', '#8FB2CF'],
    postL: '#FFFFFF',
    tw: ['#FFFFFF', '#E3EEF8', '#B8CFE3'],
    top: '#FFFFFF',
    base: ['#C4D9EC', '#E6F1FA'],
    speck: 'rgba(120,160,200,.35)',
    ring: 'rgba(120,160,200,.35)',
    door: '#5B86AD',
    shade: 'rgba(40,80,120,.2)',
    light: 'rgba(235,248,255,.2)',
    deco: 'neige'
  },
  bonbon: {
    sea: ['#FFC2D4', '#FF9EBB', '#F07FA3'],
    shal: ['rgba(255,225,236,.55)', 'rgba(255,240,246,.6)'],
    rim: '#FFE9D2',
    cliff: ['#E9B98A', '#C9915E'],
    ground: ['#FFF4E2', '#FDE8CC', '#F7DAB6'],
    blot: ['rgba(255,255,255,.35)', 'rgba(230,140,170,.12)'],
    rip: 'rgba(225,160,120,.2)',
    grain: ['rgba(255,255,255,.6)', 'rgba(240,150,170,.3)', 'rgba(215,165,95,.35)'],
    plaza: ['rgba(160,80,60,.14)', '#F7C9D8', '#FFDDE7', 'rgba(220,120,150,.35)'],
    bank: ['rgba(120,60,30,.18)', '#F2C79A', '#E0A874'],
    water: ['#5A2E16', '#8A4F2A', '#7A4322', '#4A2410'],
    waterTop: 'rgba(40,15,5,.35)',
    foam: 'rgba(255,235,210,.7)',
    wood: ['#F2C79A', '#EDBA86', '#F7D3AA', '#E8B07A', '#F4CC9F'],
    woodE: '#B9804C',
    post: ['#FF9EBB', '#F07FA3', '#C95A80'],
    postD: ['#F07FA3', '#B44A70'],
    postL: '#FFFFFF',
    tw: ['#FFE3EC', '#FFC2D4', '#E98CAA'],
    top: '#FFF8F2',
    base: ['#E9B98A', '#F7DAB6'],
    speck: 'rgba(255,255,255,.6)',
    ring: 'rgba(200,90,130,.3)',
    door: '#7A4322',
    shade: 'rgba(150,60,80,.2)',
    light: 'rgba(255,240,245,.18)',
    deco: 'bonbon'
  },
  ciel: {
    sea: ['#5E6FD8', '#8DA4F2', '#BCD0FF'],
    shal: ['rgba(255,255,255,.4)', 'rgba(255,255,255,.5)'],
    rim: '#F4F1FF',
    cliff: ['#D6D0F2', '#AFA6DE'],
    ground: ['#FFFFFF', '#F3F1FF', '#E6E2FA'],
    blot: ['rgba(255,255,255,.55)', 'rgba(150,140,220,.12)'],
    rip: 'rgba(170,160,230,.25)',
    grain: ['rgba(255,255,255,.9)', 'rgba(200,190,250,.35)', 'rgba(255,230,160,.4)'],
    plaza: ['rgba(90,80,170,.14)', '#E2DCFA', '#F1EEFF', 'rgba(150,140,220,.35)'],
    bank: ['rgba(60,50,140,.18)', '#E2DCFA', '#C9C0F0'],
    water: ['#1F2459', '#3D4590', '#2E3478', '#171B48'],
    waterTop: 'rgba(10,10,40,.35)',
    foam: 'rgba(255,255,255,.7)',
    wood: ['#FFD36B', '#FFC933', '#FFE08A', '#F2B820', '#FFD873'],
    woodE: '#C48619',
    post: ['#FFFFFF', '#E2DCFA', '#B9AFE8'],
    postD: ['#E2DCFA', '#9E93D6'],
    postL: '#FFFFFF',
    tw: ['#FFFFFF', '#ECE8FF', '#C9C0F0'],
    top: '#FFFFFF',
    base: ['#D6D0F2', '#F1EEFF'],
    speck: 'rgba(255,215,110,.6)',
    ring: 'rgba(150,140,220,.35)',
    door: '#5E54A8',
    shade: 'rgba(60,50,140,.2)',
    light: 'rgba(255,250,220,.2)',
    deco: 'ciel'
  }
};
THEMES.pirate = { ...THEMES.plage, sea: ['#4FC3D9', '#2B97C4', '#1F74A8'], deco: 'pirate' };
THEMES.neige.pv = 'ice';
THEMES.bonbon.pv = 'choc';
THEMES.ciel.pv = 'gold';
THEMES.ciel.sea = ['#141640', '#2B2268', '#46307E'];
THEMES.ciel.light = 'rgba(255,250,220,.1)';
THEMES.neige.sea = ['#86C2E6', '#4F94C8', '#33719F'];
THEMES.bonbon.rim = '#FF9EBB';
let TH = THEMES.plage;
function pave(c, pts, half) {
  // ponton : des planches de bois le long d'un tracé
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const line = (w, col) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  line(half * 2 + 6, 'rgba(120,80,30,.16)');
  line(half * 2 + 1, TH.woodE);
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i],
      a = pts[Math.max(i - 1, 0)],
      b = pts[Math.min(i + 1, pts.length - 1)],
      ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / (i > 0 && i < pts.length - 1 ? 2 : 1),
      w = Math.max(3, Math.min(sp, 9.5) - 1.3);
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    const pv = TH.pv,
      tone = TH.wood[(seed = (seed * 16807) % 2147483647) % 5];
    if (pv === 'ice') {
      c.fillStyle = tone;
      rr(c, -w / 2, -half + 0.6, w, half * 2 - 1.2, 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.fillRect(-w / 2 + 0.8, -half + 1.4, 1.1, half * 2 - 2.8);
      if (srnd() < 0.3) {
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 0.6;
        c.beginPath();
        const y0 = -half + 3 + srnd() * (half * 2 - 6);
        c.moveTo(-w / 2 + 1, y0);
        c.lineTo(0, y0 + 3);
        c.lineTo(w / 2 - 1, y0 - 1);
        c.stroke();
      }
    } else if (pv === 'choc') {
      for (let j = 0; j < 3; j++) {
        const h3 = (half * 2 - 1.2) / 3,
          yy = -half + 0.6 + j * h3;
        c.fillStyle = '#5A2E16';
        rr(c, -w / 2, yy, w, h3 - 0.4, 1.4);
        c.fill();
        c.fillStyle = j % 2 ? '#7A4322' : '#83492A';
        rr(c, -w / 2 + 0.9, yy + 0.9, w - 1.8, h3 - 2.2, 1);
        c.fill();
        c.fillStyle = 'rgba(255,230,200,.22)';
        c.fillRect(-w / 2 + 0.9, yy + 0.9, w - 1.8, 0.8);
      }
    } else if (pv === 'gold') {
      c.fillStyle = tone;
      rr(c, -w / 2, -half + 0.6, w, half * 2 - 1.2, 1.5);
      c.fill();
      c.strokeStyle = 'rgba(180,120,10,.55)';
      c.lineWidth = 0.6;
      const yy = -half + 0.6 + (half * 2 - 1.2) * (seed % 2 ? 0.4 : 0.6);
      c.beginPath();
      c.moveTo(-w / 2, yy);
      c.lineTo(w / 2, yy);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.fillRect(-w / 2 + 0.6, -half + 1.2, w - 1.2, 0.9);
      if (srnd() < 0.12) sparkle(c, 0, -half + 4 + srnd() * (half * 2 - 8), 2.2);
    } else {
      c.fillStyle = tone;
      rr(c, -w / 2, -half + 0.6, w, half * 2 - 1.2, 1.3);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)';
      c.fillRect(-w / 2 + 0.6, -half + 1.2, w - 1.2, 0.9);
      c.fillStyle = 'rgba(90,55,20,.4)';
      ell(c, 0, -half + 3, 0.7, 0.7);
      c.fill();
      ell(c, 0, half - 3, 0.7, 0.7);
      c.fill();
    }
    c.restore();
  }
}
function sample(fn, n) {
  const r = [];
  for (let i = 0; i <= n; i++) r.push(fn(i / n));
  return r;
}
const qpt = (a, b, c2) => t => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c2[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c2[1]
];
function palm(c, x, y, h) {
  // palmier un peu penché
  c.fillStyle = 'rgba(120,80,30,.22)';
  ell(c, x + h * 0.38, y + 1, h * 0.5, h * 0.13);
  c.fill();
  const mx = x - h * 0.07,
    my = y - h * 0.55,
    tx = x + h * 0.18,
    ty = y - h;
  c.strokeStyle = '#9B7043';
  c.lineWidth = 3.4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mx, my, tx, ty);
  c.stroke();
  c.strokeStyle = 'rgba(70,45,20,.45)';
  c.lineWidth = 1;
  for (let i = 1; i < 7; i++) {
    const t = i / 7,
      px = (1 - t) ** 2 * x + 2 * (1 - t) * t * mx + t * t * tx,
      py = (1 - t) ** 2 * y + 2 * (1 - t) * t * my + t * t * ty;
    c.beginPath();
    c.moveTo(px - 1.7, py);
    c.lineTo(px + 1.7, py + 0.7);
    c.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28 + 0.35,
      L = h * (0.44 + 0.08 * (i % 2)),
      ex = tx + Math.cos(a) * L,
      ey = ty + Math.sin(a) * L * 0.55 + L * 0.2;
    c.fillStyle = i % 2 ? '#3F9A4A' : '#5BB85E';
    c.beginPath();
    c.moveTo(tx, ty);
    c.quadraticCurveTo((tx + ex) / 2 - Math.sin(a) * L * 0.22, (ty + ey) / 2 - L * 0.22, ex, ey);
    c.quadraticCurveTo((tx + ex) / 2 + Math.sin(a) * L * 0.1, (ty + ey) / 2 + L * 0.04, tx, ty);
    c.fill();
  }
  c.fillStyle = '#7A5228';
  ell(c, tx - 1.6, ty + 1.6, 1.9, 1.9);
  c.fill();
  ell(c, tx + 1.7, ty + 1.1, 1.9, 1.9);
  c.fill();
}
function parasol(c, x, y, s, col) {
  // parasol rayé vu d'en haut
  c.fillStyle = 'rgba(120,80,30,.2)';
  ell(c, x + s * 0.45, y + s * 0.4, s * 1.05, s * 0.5);
  c.fill();
  c.strokeStyle = '#8A6A44';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(x, y + s * 0.3);
  c.lineTo(x, y - s * 0.5);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * 6.283,
      a1 = ((i + 1) / 8) * 6.283;
    c.fillStyle = i % 2 ? '#FFFFFF' : col;
    c.beginPath();
    c.moveTo(x, y - s * 0.5);
    c.ellipse(x, y - s * 0.5, s, s * 0.62, 0, a0, a1);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = 'rgba(0,0,0,.12)';
  c.lineWidth = 0.8;
  ell(c, x, y - s * 0.5, s, s * 0.62);
  c.stroke();
  c.fillStyle = '#FFFFFF';
  ell(c, x, y - s * 0.5, 1.6, 1.2);
  c.fill();
}
function towel(c, x, y, rot, col) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = 'rgba(120,80,30,.2)';
  rr(c, -13, -6, 28, 15, 2);
  c.fill();
  c.fillStyle = '#FFFFFF';
  rr(c, -14, -8, 28, 15, 2);
  c.fill();
  c.fillStyle = col;
  for (let i = 0; i < 4; i++) c.fillRect(-14 + i * 7, -8, 3.5, 15);
  c.restore();
}
function bucket(c, x, y, col) {
  // seau et pelle
  c.fillStyle = 'rgba(120,80,30,.22)';
  ell(c, x + 3, y + 1, 7, 2.4);
  c.fill();
  c.strokeStyle = '#E8504A';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(x + 5, y - 1);
  c.lineTo(x + 11, y - 11);
  c.stroke();
  c.fillStyle = '#E8504A';
  ell(c, x + 11.5, y - 12.5, 2.2, 3);
  c.fill();
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - 5, y - 9);
  c.lineTo(x + 5, y - 9);
  c.lineTo(x + 3.8, y);
  c.lineTo(x - 3.8, y);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)';
  c.fillRect(x - 4.2, y - 8.4, 1.8, 7.6);
  c.fillStyle = 'rgba(0,0,0,.22)';
  ell(c, x, y - 9, 5, 1.5);
  c.fill();
  c.strokeStyle = 'rgba(40,40,40,.55)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(x, y - 9, 5, Math.PI, 0);
  c.stroke();
}
function ball(c, x, y, r) {
  c.fillStyle = 'rgba(120,80,30,.22)';
  ell(c, x + 2, y + r * 0.8, r, r * 0.35);
  c.fill();
  const col = ['#E8504A', '#FFFFFF', '#2F6FD0', '#FFFFFF', '#FFC933', '#FFFFFF'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = col[i];
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r, (i / 6) * 6.283, ((i + 1) / 6) * 6.283);
    c.closePath();
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.6)';
  ell(c, x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.18);
  c.fill();
}
function star(c, x, y, s, col) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 - 1.57,
      r = i % 2 ? s * 0.42 : s;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  ell(c, x, y, s * 0.22, s * 0.22);
  c.fill();
}
function shell(c, x, y, s, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y + s * 0.45);
  c.arc(x, y, s, Math.PI * 1.05, Math.PI * 1.95);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(120,70,60,.35)';
  c.lineWidth = 0.6;
  for (let i = 1; i < 5; i++) {
    const a = Math.PI * (1.05 + (0.9 * i) / 5);
    c.beginPath();
    c.moveTo(x, y + s * 0.45);
    c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    c.stroke();
  }
}

// ---------- décor (calculé une fois par taille d'écran) ----------
// petits décors des autres secteurs
function pine(c, x, y, h) {
  c.fillStyle = 'rgba(40,80,120,.2)';
  ell(c, x + h * 0.3, y + 1, h * 0.42, h * 0.12);
  c.fill();
  c.fillStyle = '#7A5228';
  c.fillRect(x - 1.6, y - h * 0.2, 3.2, h * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1),
      yb = y - h * 0.15 - i * h * 0.24;
    c.fillStyle = i % 2 ? '#2E8B57' : '#3FA36A';
    c.beginPath();
    c.moveTo(x - w, yb);
    c.lineTo(x, yb - h * 0.36);
    c.lineTo(x + w, yb);
    c.closePath();
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.moveTo(x - w * 0.45, yb - h * 0.2);
    c.lineTo(x, yb - h * 0.36);
    c.lineTo(x + w * 0.45, yb - h * 0.2);
    c.quadraticCurveTo(x, yb - h * 0.15, x - w * 0.45, yb - h * 0.2);
    c.fill();
  }
}
function snowman(c, x, y, s) {
  c.fillStyle = 'rgba(40,80,120,.2)';
  ell(c, x + s * 0.5, y + 1, s * 0.9, s * 0.3);
  c.fill();
  for (const [dy, r] of [
    [-s * 0.6, s * 0.62],
    [-s * 1.5, s * 0.45]
  ]) {
    c.fillStyle = '#FFFFFF';
    ell(c, x, y + dy, r, r);
    c.fill();
    c.strokeStyle = '#C9DDEE';
    c.lineWidth = 0.8;
    c.stroke();
  }
  c.fillStyle = '#14171F';
  ell(c, x - 1.4, y - s * 1.6, 0.8, 0.8);
  c.fill();
  ell(c, x + 1.4, y - s * 1.6, 0.8, 0.8);
  c.fill();
  c.fillStyle = '#FF9A3D';
  c.beginPath();
  c.moveTo(x, y - s * 1.45);
  c.lineTo(x + s * 0.5, y - s * 1.38);
  c.lineTo(x, y - s * 1.3);
  c.fill();
  c.fillStyle = '#E8504A';
  c.fillRect(x - s * 0.42, y - s * 1.12, s * 0.84, s * 0.18);
}
function flake(c, x, y, s, col) {
  c.strokeStyle = col;
  c.lineWidth = 1;
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    c.beginPath();
    c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
    c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    c.stroke();
  }
}
function igloo(c, x, y, s) {
  c.fillStyle = 'rgba(40,80,120,.2)';
  ell(c, x + 3, y + 1, s * 1.1, s * 0.35);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.ellipse(x, y, s, s * 0.8, 0, Math.PI, 0);
  c.fill();
  c.strokeStyle = '#B8D3EA';
  c.lineWidth = 0.8;
  c.stroke();
  for (const f of [0.35, 0.65]) {
    c.beginPath();
    c.ellipse(x, y, s, s * 0.8 * f + 0.1, 0, Math.PI, 0);
    c.stroke();
  }
  c.fillStyle = '#5B86AD';
  c.beginPath();
  c.ellipse(x + s * 0.35, y, s * 0.26, s * 0.34, 0, Math.PI, 0);
  c.fill();
}
function lolly(c, x, y, h, col) {
  c.fillStyle = 'rgba(150,60,80,.2)';
  ell(c, x + h * 0.25, y + 1, h * 0.3, h * 0.1);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h * 0.62);
  c.stroke();
  const r = h * 0.3,
    cy = y - h * 0.75;
  c.fillStyle = col;
  ell(c, x, cy, r, r);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 2;
  c.beginPath();
  for (let t = 0; t < 12; t += 0.3) {
    const rr = (r * t) / 12;
    c.lineTo(x + Math.cos(t) * rr, cy + Math.sin(t) * rr);
  }
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)';
  ell(c, x - r * 0.4, cy - r * 0.45, r * 0.25, r * 0.15);
  c.fill();
}
function cupcake(c, x, y, s, col) {
  c.fillStyle = 'rgba(150,60,80,.2)';
  ell(c, x + 3, y + 1, s, s * 0.3);
  c.fill();
  c.fillStyle = '#F2C79A';
  c.beginPath();
  c.moveTo(x - s * 0.8, y - s * 0.9);
  c.lineTo(x + s * 0.8, y - s * 0.9);
  c.lineTo(x + s * 0.6, y);
  c.lineTo(x - s * 0.6, y);
  c.closePath();
  c.fill();
  c.strokeStyle = '#D9A370';
  c.lineWidth = 0.7;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(x + i * s * 0.3, y - s * 0.9);
    c.lineTo(x + i * s * 0.24, y);
    c.stroke();
  }
  c.fillStyle = col;
  ell(c, x, y - s * 1.1, s * 0.9, s * 0.5);
  c.fill();
  ell(c, x, y - s * 1.45, s * 0.6, s * 0.4);
  c.fill();
  c.fillStyle = '#E8504A';
  ell(c, x, y - s * 1.85, s * 0.25, s * 0.25);
  c.fill();
}
function cane(c, x, y, h) {
  c.lineCap = 'round';
  c.lineWidth = 3.2;
  c.strokeStyle = '#FFFFFF';
  const path = () => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - h * 0.7);
    c.arc(x + h * 0.18, y - h * 0.7, h * 0.18, Math.PI, 0);
    c.stroke();
  };
  path();
  c.strokeStyle = '#E8504A';
  c.setLineDash([3, 3]);
  path();
  c.setLineDash([]);
}
function donut(c, x, y, s) {
  c.fillStyle = 'rgba(150,60,80,.2)';
  ell(c, x + 2, y + 2, s, s * 0.6);
  c.fill();
  c.fillStyle = '#E0A874';
  ell(c, x, y, s, s * 0.7);
  c.fill();
  c.fillStyle = '#FF8FB8';
  ell(c, x, y - 1, s * 0.85, s * 0.56);
  c.fill();
  c.fillStyle = '#FDE8CC';
  ell(c, x, y - 1, s * 0.3, s * 0.2);
  c.fill();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28;
    c.fillStyle = ['#FFFFFF', '#8EE3C0', '#FFC933', '#9CCBFF'][i % 4];
    c.fillRect(x + Math.cos(a) * s * 0.58, y - 1 + Math.sin(a) * s * 0.38, 1.6, 1);
  }
}
function puff(c, x, y, s) {
  c.fillStyle = 'rgba(90,80,170,.15)';
  ell(c, x + 2, y + 3, s * 1.3, s * 0.45);
  c.fill();
  c.fillStyle = '#FFFFFF';
  for (const [dx, dy, r] of [
    [-s * 0.6, 0, s * 0.55],
    [0, -s * 0.3, s * 0.7],
    [s * 0.65, 0, s * 0.5]
  ]) {
    ell(c, x + dx, y + dy, r, r * 0.8);
    c.fill();
  }
}
function planet(c, x, y, s, col) {
  c.fillStyle = 'rgba(60,50,140,.18)';
  ell(c, x + 3, y + s + 2, s * 1.3, s * 0.35);
  c.fill();
  c.fillStyle = col;
  ell(c, x, y, s, s);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  ell(c, x - s * 0.35, y - s * 0.35, s * 0.3, s * 0.22);
  c.fill();
  c.strokeStyle = '#FFD873';
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(x, y, s * 1.6, s * 0.45, -0.3, 0, 7);
  c.stroke();
}
function moon(c, x, y, s) {
  c.fillStyle = '#FFE7A6';
  ell(c, x, y, s, s);
  c.fill();
  c.fillStyle = '#F2D27A';
  ell(c, x + s * 0.3, y - s * 0.2, s * 0.22, s * 0.22);
  c.fill();
  ell(c, x - s * 0.35, y + s * 0.3, s * 0.16, s * 0.16);
  c.fill();
}
function rainbow(c, x, y, s) {
  c.lineWidth = 2.2;
  ['#FF8FB8', '#FFC933', '#8EE3C0', '#9CCBFF'].forEach((col, i) => {
    c.strokeStyle = col;
    c.beginPath();
    c.arc(x, y, s - i * 2.4, Math.PI, 0);
    c.stroke();
  });
  puff(c, x - s, y, s * 0.35);
  puff(c, x + s, y, s * 0.35);
}
