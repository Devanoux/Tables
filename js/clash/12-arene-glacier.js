// Arène 2 : le Glacier (secteur 2 du mode histoire).
// Les objets dessinés (cristaux, lac gelé, fort de neige, pingouin…) puis ART.neige : décor fixe et animations.

function crystal(c, x, y, s) {
  glow(c, x, y - s * 0.6, s * 2.4, 'rgba(140,225,255,.5)');
  c.fillStyle = 'rgba(40,90,140,.22)';
  ell(c, x + s * 0.3, y + 1, s * 1.1, s * 0.32);
  c.fill();
  for (const [dx, an, len, wd] of [
    [-s * 0.55, -0.5, s * 1.15, s * 0.27],
    [s * 0.6, 0.55, s * 1.25, s * 0.27],
    [s * 0.25, 0.22, s * 0.8, s * 0.2],
    [0, 0, s * 1.75, s * 0.34],
    [-s * 0.25, -0.18, s * 0.85, s * 0.22]
  ]) {
    c.save();
    c.translate(x + dx, y);
    c.rotate(an);
    c.beginPath();
    c.moveTo(-wd, 0);
    c.lineTo(-wd, -len);
    c.lineTo(0, -len - wd * 1.4);
    c.lineTo(wd, -len);
    c.lineTo(wd, 0);
    c.closePath();
    c.fillStyle = lin(c, -wd, 0, wd, 0, ['#F2FCFF', '#9FE6FB', '#55BDEB']);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 0.7;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.beginPath();
    c.moveTo(-wd * 0.2, -2);
    c.lineTo(-wd * 0.2, -len);
    c.lineTo(0, -len - wd * 1.3);
    c.stroke();
    c.restore();
  }
}
function rockSnow(c, x, y, s) {
  c.fillStyle = 'rgba(40,80,120,.22)';
  ell(c, x + 2, y + 2, s * 1.1, s * 0.45);
  c.fill();
  c.fillStyle = '#8FA3B8';
  blobPath(c, x, y - s * 0.3, s, s * 0.6, 7, 0.3);
  c.fill();
  c.fillStyle = '#FFFFFF';
  blobPath(c, x - s * 0.1, y - s * 0.55, s * 0.8, s * 0.38, 7, 0.3);
  c.fill();
}
function pond(c, x, y, rx, ry) {
  c.fillStyle = 'rgba(80,130,180,.22)';
  ell(c, x + 2, y + 3, rx + 10, ry + 8);
  c.fill();
  c.fillStyle = '#FFFFFF';
  ell(c, x, y, rx + 9, ry + 7);
  c.fill();
  c.fillStyle = '#CFE4F4';
  ell(c, x, y + 1.5, rx + 2, ry + 2);
  c.fill();
  const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 4, x, y, rx);
  g.addColorStop(0, '#DDF4FF');
  g.addColorStop(0.6, '#9ED5F0');
  g.addColorStop(1, '#6FB6E0');
  c.fillStyle = g;
  ell(c, x, y, rx, ry);
  c.fill();
  c.save();
  ell(c, x, y, rx, ry);
  c.clip();
  c.strokeStyle = 'rgba(255,255,255,.7)';
  c.lineWidth = 2;
  c.lineCap = 'round';
  for (const [dx, dy, l] of [
    [-30, -14, 16],
    [-20, -20, 10],
    [14, 10, 20],
    [26, 4, 9]
  ]) {
    c.beginPath();
    c.moveTo(x + dx, y + dy);
    c.lineTo(x + dx + l, y + dy - l * 0.45);
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = 0.8;
  seed = 55;
  for (let k2 = 0; k2 < 4; k2++) {
    let px = x + (srnd() - 0.5) * rx,
      py = y + (srnd() - 0.5) * ry;
    c.beginPath();
    c.moveTo(px, py);
    for (let i = 0; i < 5; i++) {
      px += (srnd() - 0.5) * 16;
      py += (srnd() - 0.5) * 10;
      c.lineTo(px, py);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,255,255,.4)';
  c.lineWidth = 0.9;
  c.beginPath();
  for (let t = 0; t <= 6.3; t += 0.1)
    c.lineTo(x + Math.sin(t) * rx * 0.78, y + Math.sin(t) * Math.cos(t) * ry * 1.3);
  c.stroke();
  c.restore();
  seed = 56;
  for (let i = 0; i < 18; i++) {
    const a = srnd() * 6.28,
      px = x + Math.cos(a) * (rx + 6),
      py = y + Math.sin(a) * (ry + 5);
    c.fillStyle = '#FFFFFF';
    ell(c, px, py, 4 + srnd() * 4, 2.4 + srnd() * 2);
    c.fill();
  }
  // un trou de pêche avec sa canne
  const hx = x + rx * 0.55,
    hy = y - ry * 0.35;
  c.fillStyle = '#2F6FA6';
  ell(c, hx, hy, 5, 3);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 1.4;
  ell(c, hx, hy, 5.5, 3.4);
  c.stroke();
  c.strokeStyle = '#8A5530';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(hx + 18, hy + 10);
  c.lineTo(hx + 4, hy - 10);
  c.stroke();
  c.strokeStyle = 'rgba(40,60,80,.6)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(hx + 4, hy - 10);
  c.quadraticCurveTo(hx - 1, hy - 6, hx, hy);
  c.stroke();
  c.fillStyle = '#E8504A';
  ell(c, hx, hy, 1.2, 1.2);
  c.fill();
}
function snowFort(c, x, y) {
  c.fillStyle = 'rgba(60,110,160,.2)';
  ell(c, x + 3, y + 6, 50, 22);
  c.fill();
  c.fillStyle = 'rgba(220,235,248,.9)';
  ell(c, x, y + 4, 42, 16);
  c.fill();
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.05 + (0.9 * (i + (row ? 0.5 : 0))) / 9),
        px = x + Math.cos(a) * 44,
        py = y + 2 + Math.sin(a) * 22 - row * 6;
      if (row && i === 8) continue;
      c.fillStyle = 'rgba(60,110,160,.25)';
      rr(c, px - 6, py - 3, 13, 8, 2.5);
      c.fill();
      c.fillStyle = lin(c, 0, py - 5, 0, py + 4, ['#FFFFFF', '#E3EEF8']);
      rr(c, px - 6.5, py - 5, 13, 8, 2.5);
      c.fill();
      c.strokeStyle = '#B8CFE3';
      c.lineWidth = 0.6;
      c.stroke();
    }
  // la pyramide de boules de neige
  for (const [dx, dy] of [
    [-8, 8],
    [0, 8],
    [8, 8],
    [-4, 2],
    [4, 2],
    [0, -4]
  ]) {
    c.fillStyle = 'rgba(60,110,160,.22)';
    ell(c, x + dx + 1, y + dy + 2, 4.2, 2.2);
    c.fill();
    c.fillStyle = '#FFFFFF';
    ell(c, x + dx, y + dy, 4, 4);
    c.fill();
    c.strokeStyle = '#C4D9EC';
    c.lineWidth = 0.6;
    c.stroke();
  }
  c.strokeStyle = '#8A5530';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(x + 34, y - 10);
  c.lineTo(x + 34, y - 30);
  c.stroke();
  c.fillStyle = '#4FB3E8';
  c.beginPath();
  c.moveTo(x + 34, y - 30);
  c.lineTo(x + 45, y - 26);
  c.lineTo(x + 34, y - 22);
  c.fill();
  flake(c, x + 38, y - 26, 2.4, '#fff');
}
function sled(c, x, y, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = 'rgba(60,110,160,.22)';
  rr(c, -13, -5, 28, 13, 3);
  c.fill();
  c.strokeStyle = '#C8412F';
  c.lineWidth = 1.8;
  c.lineCap = 'round';
  for (const sy of [-5, 5]) {
    c.beginPath();
    c.moveTo(-12, sy);
    c.lineTo(10, sy);
    c.quadraticCurveTo(15, sy, 14, sy - 4);
    c.stroke();
  }
  c.fillStyle = '#B9783E';
  for (let i = 0; i < 4; i++) (rr(c, -11 + i * 5.5, -6, 4.4, 12, 1), c.fill());
  c.strokeStyle = '#E8504A';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(14, -4);
  c.quadraticCurveTo(24, -2, 22, 8);
  c.stroke();
  c.restore();
}
function iceberg(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,.35)';
  ell(c, x, y + s * 0.25, s * 1.3, s * 0.45);
  c.fill();
  c.fillStyle = '#E9F6FF';
  c.beginPath();
  c.moveTo(x - s, y);
  c.lineTo(x - s * 0.5, y - s * 0.9);
  c.lineTo(x - s * 0.1, y - s * 0.6);
  c.lineTo(x + s * 0.3, y - s * 1.2);
  c.lineTo(x + s, y);
  c.closePath();
  c.fill();
  c.fillStyle = '#A9D3EE';
  c.beginPath();
  c.moveTo(x + s * 0.3, y - s * 1.2);
  c.lineTo(x + s, y);
  c.lineTo(x + s * 0.1, y);
  c.closePath();
  c.fill();
}
function icicles(c, x0, x1, y, len, dir) {
  seed = Math.round(x0 * 7 + y);
  for (let x = x0; x < x1; x += 4 + srnd() * 5) {
    const l = len * (0.4 + srnd() * 0.8);
    c.fillStyle = 'rgba(225,245,255,.95)';
    c.beginPath();
    c.moveTo(x - 1.8, y);
    c.lineTo(x, y + l * dir);
    c.lineTo(x + 1.8, y);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(120,190,230,.6)';
    c.beginPath();
    c.moveTo(x + 0.2, y);
    c.lineTo(x, y + l * dir * 0.9);
    c.lineTo(x + 1.8, y);
    c.closePath();
    c.fill();
  }
}
function penguin(c, x, y, dir, T) {
  const st = Math.sin(T * 8);
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(60,110,160,.25)';
  ell(c, 1, 1, 6.5, 2);
  c.fill();
  c.scale(dir, 1);
  c.rotate(0.12 * st);
  c.fillStyle = '#FF9A3D';
  ell(c, -2.5, 0, 2.2, 1.2);
  c.fill();
  ell(c, 2.5, 0, 2.2, 1.2);
  c.fill();
  c.fillStyle = '#1F2633';
  ell(c, 0, -7, 5.2, 7);
  c.fill();
  c.fillStyle = '#FFFFFF';
  ell(c, 1.3, -6, 3.4, 5.4);
  c.fill();
  c.fillStyle = '#1F2633';
  ell(c, -4.5, -7, 1.6, 4);
  c.fill();
  ell(c, 0, -14, 4, 3.8);
  c.fill();
  c.fillStyle = '#fff';
  ell(c, 1.8, -14.6, 1.3, 1.4);
  c.fill();
  c.fillStyle = '#14171F';
  ell(c, 2.2, -14.6, 0.6, 0.7);
  c.fill();
  c.fillStyle = '#FF9A3D';
  c.beginPath();
  c.moveTo(3.2, -13.4);
  c.lineTo(6.6, -12.8);
  c.lineTo(3.2, -12);
  c.fill();
  c.fillStyle = '#E8504A';
  rr(c, -3.6, -11, 7.4, 2, 1);
  c.fill();
  c.fillRect(-4, -10, 1.8, 4.5);
  c.restore();
}

ART.neige = {
  sea(c) {
    for (const [x, y, s] of [
      [-14, 180, 12],
      [W + 14, 300, 14],
      [-12, 430, 10],
      [W + 12, 90, 10],
      [W + 10, 500, 9]
    ])
      iceberg(c, x, y, s);
  },
  ground(c) {
    seed = 51;
    for (let i = 0; i < 40; i++) {
      const x = srnd() * W,
        y = srnd() * H,
        l = 20 + srnd() * 34;
      c.strokeStyle = 'rgba(120,165,210,.22)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l / 2, y - 5, x + l, y);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x, y + 1.6);
      c.quadraticCurveTo(x + l / 2, y - 3.4, x + l, y + 1.6);
      c.stroke();
    }
    for (let i = 0; i < 60; i++) sparkle(c, srnd() * W, srnd() * H, 1.4 + srnd() * 1.4, 0.95);
    c.fillStyle = 'rgba(140,180,215,.35)';
    for (let i = 0; i < 8; i++) {
      const x = 232 + i * 6,
        y = 226 - i * 7 + (i % 2) * 2;
      ell(c, x - 2, y, 1.2, 1.8);
      c.fill();
      ell(c, x + 2, y - 3, 1.2, 1.8);
      c.fill();
    }
  },
  center(c) {
    pond(c, 180, 190, 58, 38);
    snowFort(c, 180, 380);
    sled(c, 226, 410, -0.5);
    rockSnow(c, 126, 330, 7);
    rockSnow(c, 236, 336, 6);
  },
  props(c) {
    for (const [x, y, h] of [
      [22, 148, 36],
      [38, 160, 26],
      [338, 138, 36],
      [324, 150, 26],
      [24, 386, 34],
      [336, 408, 36],
      [348, 420, 24],
      [20, 450, 30],
      [342, 470, 32],
      [28, 64, 32],
      [44, 78, 24],
      [334, 90, 34]
    ])
      pine(c, x, y, h);
    crystal(c, 40, 246, 13);
    crystal(c, 320, 330, 14);
    crystal(c, 326, 530, 9);
    igloo(c, 46, 336, 14);
    snowman(c, 318, 240, 9);
    snowman(c, 36, 510, 8);
    snowman(c, 140, 476, 7);
    rockSnow(c, 60, 200, 7);
    rockSnow(c, 300, 190, 6);
    rockSnow(c, 304, 456, 7);
  },
  river(c, y0, y1) {
    c.fillStyle = lin(c, 0, y0, 0, y1, ['#1F5E92', '#3C86BE', '#2F78B0', '#1D5688']);
    c.fillRect(0, y0, W, y1 - y0);
    seed = 52;
    c.strokeStyle = 'rgba(255,255,255,.14)';
    c.lineWidth = 0.9;
    for (let i = 0; i < 50; i++) {
      const x = srnd() * W,
        y = y0 + 4 + srnd() * (y1 - y0 - 7);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 4, y - 2, x + 8, y + 2, x + 13, y);
      c.stroke();
    }
    c.fillStyle = 'rgba(225,245,255,.9)';
    for (let x = 0; x < W; x += 9) {
      ell(c, x, y0 + 1, 5, 2.2);
      c.fill();
      ell(c, x + 4.5, y1 - 1, 5, 2);
      c.fill();
    }
    icicles(c, 2, W - 2, y0 + 1.5, 7, 1);
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.fillRect(0, y1 - 1, W, 1.8);
  },
  bridge(b, x) {
    const yt = RIVER - 27,
      h = 54;
    b.fillStyle = 'rgba(10,40,80,.3)';
    rr(b, x - 20, yt + 7, 48, h, 6);
    b.fill();
    seed = 40 + x;
    pave(
      b,
      sample(t => [x, yt + 3 + t * (h - 6)], 6),
      16
    );
    b.fillStyle = 'rgba(255,255,255,.95)';
    for (const sx of [-1, 1]) {
      const px = x + sx * 19;
      rr(b, px - 3.5, yt - 3, 7, h + 6, 3.5);
      b.fill();
      b.strokeStyle = '#A9CDEA';
      b.lineWidth = 0.8;
      b.stroke();
      icicles(b, px - 3, px + 3.2, yt + h + 3, 6, 1);
      for (const py of [yt - 4, yt + h + 2]) {
        b.fillStyle = '#FFFFFF';
        ell(b, px, py, 5.5, 4);
        b.fill();
        b.strokeStyle = '#C4DDF0';
        b.stroke();
        sparkle(b, px - 1.5, py - 1, 1.8);
      }
    }
  },
  tower(c, o, R, ry, et, b0, h) {
    c.fillStyle = '#FFFFFF';
    ell(c, 0, et - 3, R * 0.55, ry * 0.5);
    c.fill();
    seed = o.seed * 13;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + (0.84 * i) / 8),
        px = Math.cos(a) * R * 0.97,
        py = et + Math.sin(a) * ry * 0.97 + 1,
        l = 3 + srnd() * 6;
      c.fillStyle = 'rgba(225,245,255,.95)';
      c.beginPath();
      c.moveTo(px - 1.7, py);
      c.lineTo(px, py + l);
      c.lineTo(px + 1.7, py);
      c.fill();
      c.fillStyle = 'rgba(120,190,230,.55)';
      c.beginPath();
      c.moveTo(px + 0.2, py);
      c.lineTo(px, py + l * 0.9);
      c.lineTo(px + 1.7, py);
      c.fill();
    }
  },
  aRiver(c, T) {
    for (let i = 0; i < 7; i++) {
      const sp = 5 + (i % 3) * 2.2,
        x = ((T * sp + i * 61) % (W + 50)) - 25,
        y = RIVER - 6 + ((i * 7.3) % 13),
        s = 6 + (i % 3) * 2.4;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(T * 0.5 + i) * 0.2 + (i % 2 ? 0.3 : -0.2));
      c.fillStyle = 'rgba(10,40,80,.3)';
      ell(c, 1, 1.5, s * 1.1, s * 0.6);
      c.fill();
      seed = 200 + i;
      c.fillStyle = '#EAF7FF';
      blobPath(c, 0, 0, s, s * 0.62, 6, 0.35);
      c.fill();
      c.fillStyle = 'rgba(160,210,240,.7)';
      ell(c, s * 0.2, s * 0.15, s * 0.5, s * 0.22);
      c.fill();
      c.restore();
    }
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const x = ((i * 41 + T * 12) % (W + 30)) - 15,
        y = RIVER - 6 + ((i * 5.3) % 14);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 7, y);
      c.stroke();
    }
  },
  aGround(c, T) {
    const t = T * 0.55,
      x = 180 + Math.sin(t) * 44,
      y = 192 + Math.sin(t) * Math.cos(t) * 24,
      vx = Math.cos(t);
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 1; i < 6; i++) {
      const tt = t - i * 0.08;
      sparkle(
        c,
        180 + Math.sin(tt) * 44,
        192 + Math.sin(tt) * Math.cos(tt) * 24 + 1,
        2.4 - i * 0.3,
        0.9 - i * 0.14
      );
    }
    penguin(c, x, y + 2, vx >= 0 ? 1 : -1, T);
    for (const [cx2, cy2, s] of [
      [40, 232, 13],
      [320, 316, 14],
      [326, 524, 9]
    ]) {
      const a = (Math.sin(T * 2.4 + cx2) + 1) / 2;
      sparkle(c, cx2 + s * 0.2, cy2 - s * 1.3, 2 + a * 2.4, a);
    }
  },
  aAir(c, T) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 34; i++) {
      const sp = 10 + (i % 4) * 4,
        x = (((i * 53 + Math.sin(T * 0.8 + i) * 12) % W) + W) % W,
        y = ((i * 97 + T * sp) % (H + 20)) - 10;
      ell(c, x, y, 1 + (i % 3) * 0.45, 1 + (i % 3) * 0.45);
      c.fill();
    }
  }
};
