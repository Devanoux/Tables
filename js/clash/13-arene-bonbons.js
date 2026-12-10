// Arène 3 : la Vallée Gourmande (secteur 3 du mode histoire).
// Les objets dessinés (cookie, gelée, oursons, glaces…) puis ART.bonbon : décor fixe et animations.

function cookie(c, x, y, r) {
  c.save();
  c.beginPath();
  c.rect(x - r - 20, y - r - 20, 2 * r + 40, 2 * r + 40);
  for (const [a, br2] of [
    [-0.7, 12],
    [-0.35, 10],
    [-1.05, 9.5]
  ]) {
    const bx = x + Math.cos(a) * r,
      by = y + Math.sin(a) * r * 0.72;
    c.moveTo(bx + br2, by);
    c.arc(bx, by, br2, 0, 6.283, true);
  }
  c.clip('evenodd');
  c.fillStyle = 'rgba(120,60,30,.25)';
  ell(c, x + 4, y + 5, r, r * 0.72);
  c.fill();
  c.fillStyle = '#B97A35';
  ell(c, x, y + 2, r, r * 0.72);
  c.fill();
  c.fillStyle = lin(c, x - r, y - r, x + r, y + r, ['#F0BE72', '#E0A458', '#CF8F45']);
  ell(c, x, y, r - 1.5, r * 0.72 - 1.5);
  c.fill();
  seed = 91;
  c.fillStyle = 'rgba(150,90,30,.35)';
  for (let i = 0; i < 60; i++) {
    const a = srnd() * 6.28,
      d = srnd() * r * 0.9;
    c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72, 1.2, 1.2);
  }
  c.strokeStyle = 'rgba(150,90,30,.3)';
  c.lineWidth = 0.8;
  for (let i = 0; i < 7; i++) {
    const a = srnd() * 6.28,
      d = srnd() * r * 0.7,
      px = x + Math.cos(a) * d,
      py = y + Math.sin(a) * d * 0.72;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + 6, py + 2);
    c.stroke();
  }
  for (let i = 0; i < 13; i++) {
    const a = srnd() * 6.28,
      d = srnd() * r * 0.8,
      px = x + Math.cos(a) * d,
      py = y + Math.sin(a) * d * 0.72;
    c.fillStyle = '#4A2410';
    blobPath(c, px, py, 4, 3, 5, 0.6);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)';
    ell(c, px - 1, py - 1, 1.2, 0.8);
    c.fill();
  }
  c.restore();
  seed = 92;
  for (let i = 0; i < 10; i++) {
    const px = x + r * 0.8 + srnd() * 22,
      py = y - r * 0.75 + srnd() * 18;
    c.fillStyle = i % 2 ? '#E0A458' : '#B97A35';
    ell(c, px, py, 1.2 + srnd() * 1.6, 1 + srnd());
    c.fill();
  }
}
function gummy(c, x, y, a, col, s) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s || 1, s || 1);
  c.fillStyle = 'rgba(150,60,80,.22)';
  ell(c, 1.5, 2, 6, 9);
  c.fill();
  c.fillStyle = col;
  for (const [dx, dy, r] of [
    [-4.5, -9.5, 1.9],
    [4.5, -9.5, 1.9],
    [-5.5, -1, 2],
    [5.5, -1, 2],
    [-4, 7, 2.3],
    [4, 7, 2.3]
  ]) {
    ell(c, dx, dy, r, r);
    c.fill();
  }
  ell(c, 0, -7, 4.6, 4);
  c.fill();
  ell(c, 0, 2.5, 5.4, 6.4);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)';
  ell(c, -1.6, -8.4, 1.6, 1);
  c.fill();
  ell(c, -2, 0, 1.4, 3);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,.25)';
  ell(c, -1.6, -7, 0.6, 0.6);
  c.fill();
  ell(c, 1.6, -7, 0.6, 0.6);
  c.fill();
  c.restore();
}
function jelly(c, x, y, rx, ry) {
  c.fillStyle = 'rgba(150,60,80,.22)';
  ell(c, x + 3, y + 4, rx + 4, ry + 3);
  c.fill();
  c.fillStyle = '#2FA36E';
  ell(c, x, y + 2, rx + 2, ry + 2);
  c.fill();
  const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 3, x, y, rx);
  g.addColorStop(0, '#B5F5CF');
  g.addColorStop(0.5, '#5FD39A');
  g.addColorStop(1, '#3BB57F');
  c.fillStyle = g;
  ell(c, x, y, rx, ry);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)';
  ell(c, x - rx * 0.4, y - ry * 0.45, rx * 0.28, ry * 0.14);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)';
  ell(c, x + rx * 0.35, y + ry * 0.4, rx * 0.18, ry * 0.08);
  c.fill();
  gummy(c, x + 10, y - 2, 0.4, 'rgba(255,90,110,.8)', 0.9);
  gummy(c, x - rx - 8, y - 10, -0.3, '#FFC933', 0.9);
  gummy(c, x + rx + 6, y + 12, 0.5, '#FF7A3D', 0.9);
  gummy(c, x - rx + 4, y + ry + 6, 1.3, '#E8384F', 0.9);
}
function gumtree(c, x, y, h) {
  c.fillStyle = 'rgba(150,60,80,.22)';
  ell(c, x + h * 0.3, y + 1, h * 0.4, h * 0.12);
  c.fill();
  c.strokeStyle = '#8A4F2A';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h * 0.5);
  c.stroke();
  seed = Math.round(x * 3 + y);
  const cols = ['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF', '#FF9A3D'];
  c.fillStyle = '#FFFFFF';
  ell(c, x, y - h * 0.72, h * 0.36, h * 0.3);
  c.fill();
  for (let i = 0; i < 14; i++) {
    const a = srnd() * 6.28,
      d = srnd() * h * 0.28,
      px = x + Math.cos(a) * d,
      py = y - h * 0.72 + Math.sin(a) * d * 0.8,
      r = h * 0.09;
    c.fillStyle = cols[i % 6];
    c.beginPath();
    c.arc(px, py + r * 0.4, r, Math.PI, 0);
    c.lineTo(px + r, py + r * 0.4);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)';
    ell(c, px - r * 0.3, py - r * 0.1, r * 0.25, r * 0.18);
    c.fill();
  }
}
function icecream(c, x, y, s) {
  c.fillStyle = 'rgba(150,60,80,.22)';
  ell(c, x + 3, y + 1, s * 0.8, s * 0.25);
  c.fill();
  c.fillStyle = '#E0A458';
  c.beginPath();
  c.moveTo(x - s * 0.55, y - s * 1.1);
  c.lineTo(x + s * 0.55, y - s * 1.1);
  c.lineTo(x, y);
  c.closePath();
  c.fill();
  c.strokeStyle = '#B97A35';
  c.lineWidth = 0.6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(x + i * s * 0.22, y - s * 1.1);
    c.lineTo(x - i * s * 0.05 + s * 0.15, y - s * 0.3);
    c.stroke();
  }
  for (const [dy, col] of [
    [-1.2, '#FF9EBB'],
    [-1.75, '#8EE3C0']
  ]) {
    c.fillStyle = col;
    ell(c, x, y + dy * s, s * 0.62, s * 0.52);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)';
    ell(c, x - s * 0.2, y + dy * s - s * 0.2, s * 0.18, s * 0.1);
    c.fill();
  }
  c.fillStyle = '#E8384F';
  ell(c, x, y - s * 2.25, s * 0.2, s * 0.2);
  c.fill();
  c.strokeStyle = '#3F9A4A';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x, y - s * 2.4);
  c.quadraticCurveTo(x + 2, y - s * 2.7, x + 3, y - s * 2.75);
  c.stroke();
}
function macarons(c, x, y, s) {
  c.fillStyle = 'rgba(150,60,80,.22)';
  ell(c, x + 3, y + 2, s * 1.1, s * 0.4);
  c.fill();
  ['#C9B0FF', '#8EE3C0', '#FF9EBB', '#FFE08A'].forEach((col, i) => {
    const yy = y - i * s * 0.55;
    c.fillStyle = col;
    ell(c, x, yy, s, s * 0.42);
    c.fill();
    c.fillStyle = '#FFF4E2';
    c.fillRect(x - s * 0.92, yy - s * 0.32, s * 1.84, s * 0.14);
    c.fillStyle = col;
    ell(c, x, yy - s * 0.38, s * 0.96, s * 0.36);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)';
    ell(c, x - s * 0.3, yy - s * 0.48, s * 0.3, s * 0.1);
    c.fill();
  });
}
function wrapped(c, x, y, a, col) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = col;
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.moveTo(sx * 4, 0);
    c.lineTo(sx * 9, -4);
    c.lineTo(sx * 9, 4);
    c.closePath();
    c.fill();
  }
  ell(c, 0, 0, 5, 4);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)';
  ell(c, -1.5, -1.5, 1.6, 1);
  c.fill();
  c.restore();
}
function marsh(c, x, y, col) {
  c.fillStyle = 'rgba(40,15,5,.3)';
  ell(c, x + 1, y + 3, 5.5, 2.4);
  c.fill();
  c.fillStyle = col;
  rr(c, -5 + x, y - 4, 10, 7, 3);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)';
  ell(c, x, y - 3.6, 4.8, 2);
  c.fill();
}

ART.bonbon = {
  sea(c) {
    seed = 81;
    for (let i = 0; i < 10; i++) {
      const sd = i % 2,
        x = sd ? W + 6 + srnd() * 10 : -6 - srnd() * 10,
        y = 40 + srnd() * (H - 60);
      wrapped(c, x, y, srnd() * 3, ['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF'][i % 5]);
    }
  },
  rim(c) {
    c.fillStyle = TH.shal[0];
    rr(c, -18, -14, W + 36, H + 34, 42);
    c.fill();
    c.fillStyle = TH.shal[1];
    rr(c, -10, -7, W + 20, H + 22, 34);
    c.fill();
    c.fillStyle = '#7A4322';
    rr(c, -4, 4, W + 8, H + 12, 26);
    c.fill();
    c.fillStyle = '#FFF4E2';
    rr(c, -4, 4, W + 8, H + 6, 26);
    c.fill();
    c.fillStyle = '#A0602E';
    rr(c, -4, 0, W + 8, H + 3, 26);
    c.fill();
    c.fillStyle = '#FF9EBB';
    rr(c, -5, -4, W + 10, H + 5, 28);
    c.fill();
    seed = 83;
    for (let x = 8; x < W - 6; x += 8 + srnd() * 8) {
      const l = 4 + srnd() * 9;
      c.fillStyle = '#FF9EBB';
      rr(c, x - 2.6, H - 2, 5.2, l + 2, 2.6);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)';
      ell(c, x - 0.8, H + l - 3, 0.9, 1.4);
      c.fill();
    }
  },
  ground(c) {
    seed = 84;
    c.fillStyle = 'rgba(210,150,90,.22)';
    for (let i = 0; i < 260; i++) {
      ell(c, srnd() * W, srnd() * H, 0.8 + srnd() * 1.4, 0.6 + srnd());
      c.fill();
    }
    for (const [x, y, rx, col] of [
      [44, 186, 16, '#FFFFFF'],
      [318, 202, 14, '#FFC2D4'],
      [300, 460, 15, '#C9F2DE'],
      [60, 410, 13, '#FFFFFF'],
      [150, 90, 10, '#FFC2D4'],
      [214, 470, 10, '#C9F2DE']
    ]) {
      c.fillStyle = 'rgba(150,60,80,.15)';
      blobPath(c, x + 1.5, y + 2, rx, rx * 0.6, 8, 0.35);
      c.fill();
      c.fillStyle = col;
      seed = Math.round(x + y);
      blobPath(c, x, y, rx, rx * 0.6, 8, 0.35);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)';
      ell(c, x - rx * 0.35, y - rx * 0.2, rx * 0.25, rx * 0.1);
      c.fill();
    }
  },
  center(c) {
    cookie(c, 180, 190, 50);
    jelly(c, 180, 374, 48, 28);
  },
  props(c) {
    lolly(c, 22, 148, 36, '#FF5A8A');
    gumtree(c, 338, 138, 38);
    lolly(c, 336, 408, 36, '#9CCBFF');
    gumtree(c, 24, 386, 36);
    lolly(c, 20, 450, 30, '#FFC933');
    icecream(c, 342, 476, 10);
    gumtree(c, 28, 64, 32);
    lolly(c, 334, 90, 34, '#8EE3C0');
    icecream(c, 44, 246, 10);
    macarons(c, 320, 236, 9);
    cupcake(c, 318, 330, 10, '#C9B0FF');
    donut(c, 46, 336, 9);
    cupcake(c, 30, 506, 9, '#8EE3C0');
    macarons(c, 318, 524, 8);
    const ros = (x, y, col) => {
      c.fillStyle = 'rgba(150,60,80,.18)';
      ell(c, x + 1, y + 1.5, 4.6, 3.6);
      c.fill();
      c.fillStyle = col;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        ell(c, x + Math.cos(a) * 2.4, y + Math.sin(a) * 2, 2.4, 2.1);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,.6)';
      ell(c, x - 1, y - 1, 1.2, 0.9);
      c.fill();
    };
    let n = 0;
    for (let x = 26; x < W - 20; x += 15) {
      ros(x, 7, n++ % 2 ? '#FFFFFF' : '#FFB3CB');
      ros(x, H - 7, n % 2 ? '#FFFFFF' : '#FFB3CB');
    }
    for (let y = 24; y < H - 20; y += 15) {
      if (Math.abs(y - RIVER) < 26) continue;
      ros(7, y, n++ % 2 ? '#FFFFFF' : '#FFB3CB');
      ros(W - 7, y, n % 2 ? '#FFFFFF' : '#FFB3CB');
    }
  },
  river(c, y0, y1) {
    c.fillStyle = lin(c, 0, y0, 0, y1, ['#4A2410', '#7A4322', '#6A391C', '#3E1E0C']);
    c.fillRect(0, y0, W, y1 - y0);
    c.fillStyle = 'rgba(255,255,255,.12)';
    c.fillRect(0, y0 + 3, W, 2);
    seed = 85;
    for (let x = 0; x < W; x += 7 + srnd() * 9) {
      const l = 3 + srnd() * 7;
      c.fillStyle = '#4A2410';
      rr(c, x - 2.4, y0 - 3, 4.8, l + 3, 2.4);
      c.fill();
    }
    c.fillStyle = 'rgba(255,220,180,.5)';
    for (let x = 0; x < W; x += 8) {
      ell(c, x + 4, y1 - 1, 4, 1.3);
      c.fill();
    }
  },
  bridge(b, x) {
    const yt = RIVER - 27,
      h = 54;
    b.fillStyle = 'rgba(40,15,5,.35)';
    rr(b, x - 20, yt + 7, 48, h, 6);
    b.fill();
    b.fillStyle = '#D99A5E';
    rr(b, x - 17, yt, 34, h, 4);
    b.fill();
    b.fillStyle = '#F2C79A';
    rr(b, x - 16, yt + 1, 32, h - 3, 3.5);
    b.fill();
    b.strokeStyle = '#D99A5E';
    b.lineWidth = 1.2;
    for (let i = 1; i < 6; i++) {
      b.beginPath();
      b.moveTo(x - 16 + (i * 32) / 6, yt + 2);
      b.lineTo(x - 16 + (i * 32) / 6, yt + h - 3);
      b.stroke();
    }
    for (let i = 1; i < 9; i++) {
      b.beginPath();
      b.moveTo(x - 16, yt + 1 + (i * (h - 3)) / 9);
      b.lineTo(x + 16, yt + 1 + (i * (h - 3)) / 9);
      b.stroke();
    }
    b.fillStyle = 'rgba(255,255,255,.25)';
    b.fillRect(x - 16, yt + 1, 32, 2);
    for (const sx of [-1, 1]) {
      const px = x + sx * 20;
      b.lineCap = 'round';
      b.lineWidth = 5;
      b.strokeStyle = '#FFFFFF';
      b.beginPath();
      b.moveTo(px, yt + h + 2);
      b.lineTo(px, yt - 4);
      b.stroke();
      b.strokeStyle = '#E8384F';
      b.setLineDash([3, 3]);
      b.stroke();
      b.setLineDash([]);
      for (const py of [yt - 6, yt + h + 2]) {
        b.fillStyle = '#FF9EBB';
        ell(b, px, py, 4.6, 4.6);
        b.fill();
        b.fillStyle = 'rgba(255,255,255,.6)';
        ell(b, px - 1.4, py - 1.4, 1.6, 1.1);
        b.fill();
      }
    }
  },
  tower(c, o, R, ry, et, b0, h) {
    seed = o.seed * 17;
    c.fillStyle = '#FFFFFF';
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.03 + (0.94 * i) / 10),
        px = Math.cos(a) * R * 0.99,
        py = et + Math.sin(a) * ry,
        l = 3 + srnd() * h * 0.32;
      rr(c, px - 2.1, py - 2, 4.2, l, 2.1);
      c.fill();
    }
    for (let i = 0; i < 16; i++) {
      const a = srnd() * Math.PI,
        px = Math.cos(a) * R * 0.9,
        py = b0 - srnd() * h * 0.55 + Math.sin(a) * ry * 0.8;
      c.save();
      c.translate(px, py);
      c.rotate(srnd() * 3);
      c.fillStyle = ['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF'][i % 5];
      c.fillRect(-1.6, -0.6, 3.2, 1.2);
      c.restore();
    }
    if (!o.king) {
      c.fillStyle = '#E8384F';
      ell(c, -R * 0.5, et - 3, 2.6, 2.6);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)';
      ell(c, -R * 0.5 - 0.8, et - 3.8, 0.8, 0.6);
      c.fill();
    }
  },
  aRiver(c, T) {
    c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const y = RIVER - 8 + i * 4,
        ph = T * 1.6 + i * 1.3;
      c.strokeStyle = i % 2 ? 'rgba(205,140,80,.35)' : 'rgba(255,220,180,.18)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let x = -10; x <= W + 10; x += 8) c.lineTo(x, y + Math.sin(x / 22 - ph) * 1.8);
      c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const x = ((T * (8 + (i % 3) * 2) + i * 67) % (W + 40)) - 20,
        y = RIVER - 4 + ((i * 6.1) % 11) + Math.sin(T * 2.4 + i) * 1.2;
      marsh(c, x, y, i % 2 ? '#FFD3E2' : '#FFFFFF');
    }
  },
  aGround(c, T) {
    const p = (T % 2.6) / 2.6;
    c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - p)})`;
    c.lineWidth = 1.4;
    ell(c, 190, 374, 6 + p * 30, 3 + p * 17);
    c.stroke();
    const w = Math.sin(T * 3) * 0.8;
    c.fillStyle = 'rgba(255,255,255,.35)';
    ell(c, 180 - 48 * 0.4 + w, 374 - 28 * 0.45, 48 * 0.28 + w, 28 * 0.14);
    c.fill();
    for (let i = 0; i < 3; i++) {
      const ph = (T * 0.7 + i / 3) % 1,
        x = [60, 300, 46][i] + Math.sin(T + i) * 3,
        y = [110, 190, 300][i] - ph * 30;
      c.fillStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`;
      ell(c, x, y, 1.6 + ph * 1.2, 1.6 + ph * 1.2);
      c.fill();
    }
  }
};
