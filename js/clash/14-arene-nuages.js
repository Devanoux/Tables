// Arène 4 : le Royaume des Nuages (secteur 4 du mode histoire).
// Les objets dessinés (constellation, fontaine d'étoiles, îles volantes…) puis ART.ciel : décor fixe et animations.

const DUCK_STARS = [
  [-30, -16],
  [-18, -6],
  [2, -10],
  [6, -24],
  [16, -30],
  [24, -24],
  [34, -20],
  [24, -14],
  [20, -2],
  [10, 10],
  [-8, 12],
  [-24, 4]
];
function constel(c, x, y, R) {
  c.fillStyle = 'rgba(30,30,90,.25)';
  ell(c, x + 3, y + 4, R + 6, R * 0.72 + 5);
  c.fill();
  c.fillStyle = '#F2B320';
  ell(c, x, y, R + 5, R * 0.72 + 4);
  c.fill();
  c.fillStyle = '#FFE58A';
  ell(c, x, y - 1, R + 3.5, R * 0.72 + 2.5);
  c.fill();
  const g = c.createRadialGradient(x, y, 4, x, y, R);
  g.addColorStop(0, '#3A3590');
  g.addColorStop(1, '#17164A');
  c.fillStyle = g;
  ell(c, x, y, R, R * 0.72);
  c.fill();
  c.save();
  ell(c, x, y, R, R * 0.72);
  c.clip();
  seed = 61;
  for (let i = 0; i < 60; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + srnd() * 0.5})`;
    c.fillRect(x + (srnd() - 0.5) * 2 * R, y + (srnd() - 0.5) * 1.44 * R, 1, 1);
  }
  c.strokeStyle = 'rgba(255,215,110,.35)';
  c.lineWidth = 0.6;
  for (const f of [0.55, 0.85]) {
    ell(c, x, y, R * f, R * 0.72 * f);
    c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * R * 0.88, y + Math.sin(a) * R * 0.72 * 0.88);
    c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.72);
    c.stroke();
  }
  c.beginPath();
  DUCK_STARS.forEach(([sx, sy], i) => {
    const px = x + sx * 1.2,
      py = y + sy * 0.9 + 4;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  });
  c.closePath();
  c.fillStyle = 'rgba(255,220,120,.14)';
  c.fill();
  c.strokeStyle = 'rgba(255,236,170,.75)';
  c.lineWidth = 1;
  c.stroke();
  c.beginPath();
  c.moveTo(x + 24 * 1.2, y - 19 * 0.9 + 4);
  c.lineTo(x + 34 * 1.2, y - 20 * 0.9 + 4);
  c.stroke();
  c.restore();
  for (const [a, l] of [
    [-1.57, 1],
    [0, 1],
    [1.57, 1],
    [3.14, 1]
  ]) {
    const px = x + Math.cos(a) * (R + 4.5),
      py = y + Math.sin(a) * (R * 0.72 + 3.5);
    star(c, px, py, 3.4, '#FFFFFF');
  }
}
function constelTwinkle(c, x, y, T) {
  DUCK_STARS.forEach(([sx, sy], i) => {
    const px = x + sx * 1.2,
      py = y + sy * 0.9 + 4,
      tw = 0.55 + 0.45 * Math.sin(T * 2.2 + i * 1.7);
    glow(c, px, py, 7, `rgba(255,240,180,${0.45 * tw})`);
    sparkle(c, px, py, 2.2 + tw * 1.4, 0.95);
  });
  const ex = x + 17 * 1.2,
    ey = y - 23 * 0.9 + 4;
  c.fillStyle = '#FFFFFF';
  ell(c, ex, ey, 1.2, 1.2);
  c.fill();
}
function fountain(c, x, y) {
  c.fillStyle = 'rgba(60,50,140,.22)';
  ell(c, x + 3, y + 5, 46, 20);
  c.fill();
  c.fillStyle = '#E2DCFA';
  ell(c, x, y + 3, 44, 18);
  c.fill();
  c.fillStyle = '#FFFFFF';
  ell(c, x, y, 44, 17);
  c.fill();
  c.fillStyle = '#F2B320';
  ell(c, x, y, 40, 15);
  c.fill();
  const g = c.createRadialGradient(x, y, 2, x, y, 38);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.4, '#BFE8FF');
  g.addColorStop(1, '#8C7BEA');
  c.fillStyle = g;
  ell(c, x, y, 38, 13.5);
  c.fill();
  seed = 63;
  for (let i = 0; i < 22; i++) {
    const a = srnd() * 6.28,
      d = srnd() * 0.9;
    star(c, x + Math.cos(a) * 34 * d, y + Math.sin(a) * 12 * d, 1 + srnd() * 1.4, 'rgba(255,240,180,.95)');
  }
  c.fillStyle = '#FFFFFF';
  rr(c, x - 4, y - 14, 8, 15, 3);
  c.fill();
  c.fillStyle = '#F2B320';
  ell(c, x, y - 14, 6, 2.6);
  c.fill();
  c.fillStyle = '#FFE58A';
  ell(c, x, y - 14.5, 4, 1.6);
  c.fill();
}
function lantern(c, x, y, h) {
  c.fillStyle = 'rgba(60,50,140,.2)';
  ell(c, x + 3, y + 1, 6, 2);
  c.fill();
  c.strokeStyle = '#C48619';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h);
  c.quadraticCurveTo(x, y - h - 4, x + 5, y - h - 4);
  c.stroke();
  glow(c, x + 6, y - h + 2, 14, 'rgba(255,225,130,.6)');
  star(c, x + 6, y - h + 2, 5, '#FFD34D');
}
function floatIsle(c, x, y, s, kind) {
  c.fillStyle = '#D6D0F2';
  c.beginPath();
  c.moveTo(x - s, y);
  c.quadraticCurveTo(x - s * 0.4, y + s * 1.1, x, y + s * 1.4);
  c.quadraticCurveTo(x + s * 0.4, y + s * 1.1, x + s, y);
  c.fill();
  c.fillStyle = '#AFA6DE';
  c.beginPath();
  c.moveTo(x, y + s * 1.4);
  c.quadraticCurveTo(x + s * 0.4, y + s * 1.1, x + s, y);
  c.lineTo(x + s * 0.3, y);
  c.fill();
  for (const [dx, dy, r] of [
    [-s * 0.6, 0, s * 0.5],
    [0, -s * 0.15, s * 0.62],
    [s * 0.6, 0, s * 0.48]
  ]) {
    c.fillStyle = '#FFFFFF';
    ell(c, x + dx, y + dy, r, r * 0.7);
    c.fill();
  }
  if (kind === 0) {
    c.fillStyle = '#8A5530';
    c.fillRect(x - 1, y - s * 0.9, 2, s * 0.7);
    c.fillStyle = '#8EE3C0';
    ell(c, x, y - s * 1.05, s * 0.42, s * 0.36);
    c.fill();
    c.fillStyle = '#FF8FB8';
    ell(c, x - s * 0.15, y - s * 1.15, 1.2, 1.2);
    c.fill();
    ell(c, x + s * 0.18, y - s * 0.98, 1.2, 1.2);
    c.fill();
  } else if (kind === 1) {
    c.fillStyle = '#FFE7A6';
    c.fillRect(x - s * 0.35, y - s * 0.85, s * 0.7, s * 0.6);
    c.fillStyle = '#E8504A';
    c.beginPath();
    c.moveTo(x - s * 0.48, y - s * 0.82);
    c.lineTo(x, y - s * 1.3);
    c.lineTo(x + s * 0.48, y - s * 0.82);
    c.fill();
    c.fillStyle = '#5E54A8';
    c.fillRect(x - 1.5, y - s * 0.55, 3, s * 0.3);
  } else {
    star(c, x, y - s * 0.75, s * 0.5, '#FFD34D');
  }
}
function balloon(c, x, y, T) {
  const b = Math.sin(T * 1.3) * 3;
  c.strokeStyle = 'rgba(120,100,60,.7)';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + 6, y - 10, x + 2, y - 20 + b);
  c.stroke();
  c.fillStyle = '#8A5530';
  ell(c, x, y, 1.6, 1);
  c.fill();
  const bx = x + 2,
    by = y - 34 + b;
  c.fillStyle = '#A8763E';
  rr(c, bx - 3.5, by + 9, 7, 5, 1.2);
  c.fill();
  c.strokeStyle = 'rgba(90,60,30,.7)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(bx - 3, by + 9);
  c.lineTo(bx - 6, by + 3);
  c.moveTo(bx + 3, by + 9);
  c.lineTo(bx + 6, by + 3);
  c.stroke();
  const cols = ['#FF5A8A', '#FFFFFF', '#FFC933', '#FFFFFF', '#5BB8F0', '#FFFFFF'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = cols[i];
    c.beginPath();
    c.moveTo(bx, by + 5);
    c.ellipse(bx, by - 3, 10, 11, 0, Math.PI * (0.75 + i * 0.25), Math.PI * (1 + i * 0.25));
    c.closePath();
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.4)';
  ell(c, bx - 4, by - 8, 2.4, 3.4);
  c.fill();
}
function cloudEdge(c, x0, x1, y, r, col, dir) {
  seed = Math.round(y * 3 + x0);
  c.fillStyle = col;
  for (let x = x0; x <= x1; x += r * 1.1) {
    const rr2 = r * (0.75 + srnd() * 0.5);
    ell(c, x, y, rr2, rr2 * 0.8);
    c.fill();
  }
}

ART.ciel = {
  sky(c) {
    for (const [fx, fy, r, col] of [
      [0.15, 0.2, 0.5, 'rgba(255,120,200,.28)'],
      [0.9, 0.55, 0.55, 'rgba(90,200,255,.22)'],
      [0.2, 0.85, 0.45, 'rgba(180,120,255,.3)']
    ]) {
      glow(c, cw * fx, ch * fy, Math.max(cw, ch) * r, col);
    }
    seed = 6;
    for (let i = 0; i < (cw * ch) / 1400; i++) {
      const s = srnd();
      if (s < 0.85) {
        c.fillStyle = `rgba(255,255,255,${0.3 + srnd() * 0.6})`;
        c.fillRect(srnd() * cw, srnd() * ch, 1.2, 1.2);
      } else star(c, srnd() * cw, srnd() * ch, 1.6 + srnd() * 2, 'rgba(255,245,210,.9)');
    }
  },
  sea(c) {
    moon(c, -6, 40, 11);
    planet(c, W + 8, 250, 7, '#FF8FB8');
    planet(c, -8, 470, 6, '#8EE3C0');
  },
  rim(c) {
    cloudEdge(c, -4, W + 4, H + 8, 13, '#AFA6DE');
    cloudEdge(c, -4, W + 4, H + 2, 13, '#D6D0F2');
    cloudEdge(c, -2, W + 2, -1, 12, '#FFFFFF');
    for (const sx of [-1, W + 1]) {
      seed = sx + 9;
      for (let y = 6; y < H; y += 13) {
        const r = 10 + srnd() * 4;
        c.fillStyle = '#D6D0F2';
        ell(c, sx, y + 4, r, r * 0.8);
        c.fill();
        c.fillStyle = '#FFFFFF';
        ell(c, sx, y, r, r * 0.8);
        c.fill();
      }
    }
    cloudEdge(c, -2, W + 2, H - 2, 12, '#FFFFFF');
    c.fillStyle = '#FFFFFF';
    rr(c, 0, 0, W, H, 24);
    c.fill();
  },
  ground(c) {
    seed = 64;
    for (let i = 0; i < 46; i++) {
      const x = srnd() * W,
        y = srnd() * H,
        r = 10 + srnd() * 18;
      c.strokeStyle = 'rgba(170,160,230,.2)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(x, y, r, 0.2, Math.PI - 0.2);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, y - 2, r, 3.5, 5.9);
      c.stroke();
    }
    for (let i = 0; i < 70; i++) {
      c.fillStyle = GOLD[i % 3];
      c.fillRect(srnd() * W, srnd() * H, 1.4, 1.4);
    }
  },
  center(c) {
    constel(c, 180, 190, 54);
    fountain(c, 180, 380);
  },
  props(c) {
    rainbow(c, 40, 336, 15);
    moon(c, 318, 530, 8);
    for (const [x, y, h] of [
      [44, 236, 22],
      [318, 322, 22],
      [30, 506, 18],
      [150, 474, 16],
      [210, 92, 14]
    ])
      lantern(c, x, y, h);
    for (const [x, y] of [
      [28, 150],
      [332, 142],
      [26, 400],
      [334, 414],
      [32, 64],
      [326, 86]
    ]) {
      c.fillStyle = 'rgba(60,50,140,.16)';
      ell(c, x + 3, y + 14, 16, 4.5);
      c.fill();
    }
    c.fillStyle = 'rgba(60,50,140,.16)';
    ell(c, 324, 238, 8, 3);
    c.fill();
    for (const [x, y] of [
      [20, 450],
      [342, 470]
    ])
      puff(c, x, y - 10, 12);
  },
  river(c, y0, y1) {
    c.fillStyle = lin(c, 0, y0, 0, y1, ['#0B0D2A', '#1D1550', '#251A62', '#0B0D2A']);
    c.fillRect(0, y0, W, y1 - y0);
    glow(c, 90, RIVER, 40, 'rgba(255,120,200,.25)');
    glow(c, 250, RIVER, 46, 'rgba(90,200,255,.2)');
    seed = 65;
    for (let i = 0; i < 70; i++) {
      c.fillStyle = `rgba(255,255,255,${0.3 + srnd() * 0.6})`;
      c.fillRect(srnd() * W, y0 + 2 + srnd() * (y1 - y0 - 4), 1, 1);
    }
    cloudEdge(c, -2, W + 2, y0 - 1, 6, '#FFFFFF');
    cloudEdge(c, -2, W + 2, y1 + 2, 6, '#D6D0F2');
    cloudEdge(c, -2, W + 2, y1 + 1, 6, '#FFFFFF');
  },
  bridge(b, x) {
    const yt = RIVER - 27,
      h = 54,
      cols = ['#FF6B8B', '#FFA94D', '#FFE066', '#69DB7C', '#4DABF7', '#9775FA'];
    b.fillStyle = 'rgba(10,10,40,.3)';
    rr(b, x - 20, yt + 7, 46, h, 6);
    b.fill();
    cols.forEach((col, i) => {
      b.fillStyle = col;
      b.fillRect(x - 15 + i * 5, yt, 5.2, h);
    });
    b.fillStyle = 'rgba(255,255,255,.3)';
    b.fillRect(x - 15, yt, 30, h * 0.25);
    for (const py of [yt - 2, yt + h + 2]) {
      for (const [dx, r] of [
        [-14, 7],
        [0, 9],
        [14, 7]
      ]) {
        b.fillStyle = '#D6D0F2';
        ell(b, x + dx, py + 3, r, r * 0.7);
        b.fill();
        b.fillStyle = '#FFFFFF';
        ell(b, x + dx, py, r, r * 0.7);
        b.fill();
      }
    }
  },
  tower(c, o, R, ry, et, b0, h) {
    c.strokeStyle = '#F2B320';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, et + 4, R, ry, 0, 0.05, Math.PI - 0.05);
    c.stroke();
    c.strokeStyle = '#FFE58A';
    c.lineWidth = 0.8;
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * (0.18 + (0.64 * i) / 3);
      star(c, Math.cos(a) * R * 0.8, b0 - h * 0.25 + Math.sin(a) * ry * 0.8, 2.2, '#FFD34D');
    }
  },
  aRiver(c, T) {
    for (let i = 0; i < 14; i++) {
      const a = 0.5 + 0.5 * Math.sin(T * 3 + i * 2.1);
      sparkle(c, (i * 53 + 11) % W, RIVER - 9 + ((i * 7.7) % 18), 1 + a * 1.8, a);
    }
    const px = ((T * 5) % (W + 40)) - 20;
    c.fillStyle = '#FFB36B';
    ell(c, px, RIVER + 3, 4, 4);
    c.fill();
    c.strokeStyle = 'rgba(255,230,160,.8)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(px, RIVER + 3, 7, 2, -0.3, 0, 7);
    c.stroke();
    const cp = (T % 7) / 1.4;
    if (cp < 1) {
      const x = W + 20 - cp * (W + 60),
        y = RIVER - 8 + cp * 10;
      const g = c.createLinearGradient(x, y, x + 30, y - 8);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 30, y - 8);
      c.stroke();
    }
  },
  aGround(c, T) {
    constelTwinkle(c, 180, 190, T);
    for (let i = 0; i < 12; i++) {
      const ph = (T * 0.8 + i / 12) % 1,
        a = i * 2.4,
        x = 180 + Math.cos(a) * ph * 26,
        y = 366 - Math.sin(ph * Math.PI) * 24 + ph * 8;
      sparkle(c, x, y, 1.4 + 2 * (1 - ph), 1 - ph * 0.8);
    }
    glow(c, 180, 368, 24, `rgba(200,230,255,${0.3 + 0.15 * Math.sin(T * 2)})`);
    [
      [28, 136, 13, 0],
      [332, 126, 14, 1],
      [26, 386, 13, 2],
      [334, 398, 14, 0],
      [32, 50, 11, 1],
      [326, 72, 11, 2]
    ].forEach(([x, y, s, kd], i) => floatIsle(c, x, y + Math.sin(T * 1.2 + i * 1.7) * 3, s, kd));
    balloon(c, 324, 238, T);
  },
  aAir(c, T) {
    const cp = (T % 6) / 1.2;
    if (cp < 1) {
      const x = -20 + cp * (W + 40),
        y = 40 + cp * 60;
      const g = c.createLinearGradient(x, y, x - 40, y - 14);
      g.addColorStop(0, 'rgba(255,250,220,.9)');
      g.addColorStop(1, 'rgba(255,250,220,0)');
      c.strokeStyle = g;
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 40, y - 14);
      c.stroke();
      sparkle(c, x, y, 3);
    }
  }
};
