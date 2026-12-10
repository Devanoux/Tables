// Arène 1 : la Crique des Pirates (secteur 1 du mode histoire).
// Les objets dessinés (coffre, barque, canons, crabes…) puis ART.pirate : décor fixe et animations.

function barrel(c, x, y, r) {
  c.fillStyle = 'rgba(90,60,20,.28)';
  ell(c, x + 3, y + 3, r * 1.05, r * 0.8);
  c.fill();
  c.fillStyle = '#8A5530';
  ell(c, x, y, r, r);
  c.fill();
  c.fillStyle = '#B9783E';
  ell(c, x, y - 0.5, r * 0.82, r * 0.82);
  c.fill();
  c.strokeStyle = 'rgba(70,40,15,.45)';
  c.lineWidth = 0.6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(x + i * r * 0.3, y - r * 0.75);
    c.lineTo(x + i * r * 0.3, y + r * 0.7);
    c.stroke();
  }
  c.strokeStyle = '#5D6570';
  c.lineWidth = 1.4;
  ell(c, x, y - 0.5, r * 0.82, r * 0.82);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(x, y - 0.5, r * 0.6, 3.6, 4.6);
  c.stroke();
}
function crate(c, x, y, s, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = 'rgba(90,60,20,.28)';
  c.fillRect(-s / 2 + 3, -s / 2 + 3, s, s);
  c.fillStyle = '#C8914F';
  c.fillRect(-s / 2, -s / 2, s, s);
  c.strokeStyle = '#8A5530';
  c.lineWidth = 1.6;
  c.strokeRect(-s / 2 + 0.8, -s / 2 + 0.8, s - 1.6, s - 1.6);
  c.beginPath();
  c.moveTo(-s / 2 + 1, -s / 2 + 1);
  c.lineTo(s / 2 - 1, s / 2 - 1);
  c.stroke();
  c.lineWidth = 0.6;
  c.strokeStyle = 'rgba(90,55,20,.4)';
  for (const f of [-0.17, 0.17]) {
    c.beginPath();
    c.moveTo(-s / 2, s * f);
    c.lineTo(s / 2, s * f);
    c.stroke();
  }
  c.restore();
}
function cannon(c, x, y, a) {
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(60,40,20,.3)';
  ell(c, 3, 4, 16, 7);
  c.fill();
  c.rotate(a);
  c.fillStyle = '#7A4A22';
  rr(c, -9, -7, 16, 14, 3);
  c.fill();
  c.fillStyle = '#5A3416';
  for (const sy of [-1, 1]) {
    rr(c, -6, sy * 7 - 2.2, 9, 4.4, 2);
    c.fill();
  }
  c.fillStyle = lin(c, 0, -5, 0, 5, ['#7C8794', '#3B424C', '#22272E']);
  rr(c, -12, -4.6, 30, 9.2, 4.6);
  c.fill();
  c.fillStyle = '#2A3038';
  rr(c, 15, -5.6, 5, 11.2, 2);
  c.fill();
  c.fillStyle = '#14171C';
  ell(c, 20, 0, 1.6, 3.6);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)';
  c.fillRect(-9, -3.4, 22, 1.4);
  c.restore();
}
function balls(c, x, y) {
  for (const [dx, dy] of [
    [0, 0],
    [5.2, 0],
    [2.6, -4],
    [-2.6, -4],
    [7.8, -4],
    [2.6, 4.2]
  ]) {
    c.fillStyle = 'rgba(40,30,20,.25)';
    ell(c, x + dx + 1, y + dy + 1.5, 2.7, 1.4);
    c.fill();
  }
  for (const [dx, dy] of [
    [2.6, 4.2],
    [0, 0],
    [5.2, 0],
    [-2.6, -4],
    [2.6, -4],
    [7.8, -4]
  ]) {
    c.fillStyle = '#2A2F36';
    ell(c, x + dx, y + dy, 2.7, 2.7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    ell(c, x + dx - 0.9, y + dy - 0.9, 0.9, 0.7);
    c.fill();
  }
}
function chest(c, x, y) {
  c.fillStyle = '#B68A4E';
  ell(c, x, y + 7, 30, 12);
  c.fill();
  c.fillStyle = '#9C7240';
  ell(c, x, y + 6, 24, 8.5);
  c.fill(); // le trou creusé
  c.fillStyle = '#6E4220';
  rr(c, x - 17, y - 21, 34, 13, 4);
  c.fill();
  c.fillStyle = '#3E2410';
  rr(c, x - 14.5, y - 18.5, 29, 9, 3);
  c.fill();
  c.fillStyle = '#E0B030';
  c.fillRect(x - 12, y - 21, 3.4, 13);
  c.fillRect(x + 8.6, y - 21, 3.4, 13);
  seed = 77;
  for (let i = 0; i < 34; i++) {
    const px = x + (srnd() - 0.5) * 30,
      py = y - 6 - srnd() * 9 + Math.abs(px - x) * 0.22;
    c.fillStyle = GOLD[i % 3];
    ell(c, px, py, 2.7, 1.9);
    c.fill();
    c.strokeStyle = 'rgba(150,100,10,.6)';
    c.lineWidth = 0.5;
    c.stroke();
  }
  for (const [gx, gy, col] of [
    [x - 7, y - 12, '#E8384F'],
    [x + 5, y - 14, '#34C46E'],
    [x + 11, y - 9, '#3F8EF0'],
    [x - 12, y - 8, '#B46CF0']
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(gx, gy - 3);
    c.lineTo(gx + 2.6, gy);
    c.lineTo(gx, gy + 3);
    c.lineTo(gx - 2.6, gy);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.fillRect(gx - 1, gy - 1.6, 1.2, 1.2);
  }
  c.fillStyle = lin(c, 0, y - 7, 0, y + 10, ['#B06E33', '#7A4A22']);
  rr(c, x - 18, y - 7, 36, 17, 3);
  c.fill();
  c.strokeStyle = 'rgba(60,30,10,.45)';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x - 17, y + 1.5);
  c.lineTo(x + 17, y + 1.5);
  c.stroke();
  c.fillStyle = '#E0B030';
  c.fillRect(x - 13, y - 7, 3.6, 17);
  c.fillRect(x + 9.4, y - 7, 3.6, 17);
  rr(c, x - 3.4, y - 5, 6.8, 8, 1.5);
  c.fill();
  c.fillStyle = '#3E2410';
  ell(c, x, y - 2.4, 1, 1);
  c.fill();
  c.fillRect(x - 0.5, y - 2, 1, 2.6);
  c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    ell(c, x - 16 + t * 14, y - 6 + Math.sin(t * Math.PI) * 9, 1.3, 1.3);
    c.fill();
  }
  // des pièces tombées tout autour
  seed = 78;
  for (let i = 0; i < 14; i++) {
    const a = srnd() * 6.28,
      d = 24 + srnd() * 16,
      px = x + Math.cos(a) * d,
      py = y + 6 + Math.sin(a) * d * 0.5;
    c.fillStyle = 'rgba(120,80,20,.3)';
    ell(c, px + 0.8, py + 0.8, 2.6, 1.6);
    c.fill();
    c.fillStyle = GOLD[i % 3];
    ell(c, px, py, 2.6, 1.7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fillRect(px - 1, py - 0.8, 1.2, 0.6);
  }
  sparkle(c, x - 6, y - 16, 3.2);
  sparkle(c, x + 12, y - 14, 2.4);
  sparkle(c, x + 2, y - 9, 2);
}
function shovel(c, x, y) {
  c.fillStyle = '#E6C98E';
  ell(c, x, y, 14, 8);
  c.fill();
  c.fillStyle = '#F3DDAE';
  ell(c, x - 2, y - 2, 10, 5.5);
  c.fill();
  c.strokeStyle = '#8A5530';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + 1, y - 2);
  c.lineTo(x + 8, y - 26);
  c.stroke();
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + 4.5, y - 27);
  c.lineTo(x + 11.5, y - 25);
  c.stroke();
  c.fillStyle = '#8E99A6';
  c.beginPath();
  c.moveTo(x - 4, y - 3);
  c.lineTo(x + 5, y - 1);
  c.lineTo(x + 3.5, y + 4);
  c.quadraticCurveTo(x - 1, y + 5, x - 4.5, y + 2);
  c.closePath();
  c.fill();
}
function rowboat(c, x, y, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = 'rgba(90,60,20,.3)';
  ell(c, 4, 6, 40, 13);
  c.fill();
  const hull = s => {
    c.beginPath();
    c.moveTo(-34 * s, -10 * s);
    c.quadraticCurveTo(10 * s, -18 * s, 38 * s, 0);
    c.quadraticCurveTo(10 * s, 18 * s, -34 * s, 10 * s);
    c.quadraticCurveTo(-36 * s, 0, -34 * s, -10 * s);
    c.closePath();
  };
  hull(1);
  c.fillStyle = '#7A4A22';
  c.fill();
  hull(0.84);
  c.fillStyle = '#C98F52';
  c.fill();
  c.strokeStyle = 'rgba(110,65,25,.45)';
  c.lineWidth = 0.7;
  for (const f of [-0.45, 0, 0.45]) {
    c.beginPath();
    c.moveTo(-28, f * 14);
    c.quadraticCurveTo(4, f * 20, 30, f * 3);
    c.stroke();
  }
  c.fillStyle = '#9C6A38';
  for (const sx of [-14, 9]) {
    c.fillRect(sx, -12.5 + Math.abs(sx) * 0.08, 5, 25 - Math.abs(sx) * 0.16);
  }
  c.strokeStyle = '#5E3A1C';
  c.lineWidth = 1.6;
  hull(1);
  c.stroke();
  c.strokeStyle = '#D9B27A';
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-24, -5);
  c.lineTo(22, 5);
  c.stroke();
  c.fillStyle = '#D9B27A';
  c.save();
  c.translate(-24, -5);
  c.rotate(0.21);
  ell(c, -3, 0, 7, 2.6);
  c.fill();
  c.restore();
  c.restore();
}
function anchor(c, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(0.5);
  c.strokeStyle = 'rgba(60,40,20,.25)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(1.5, -11);
  c.lineTo(1.5, 10);
  c.stroke();
  c.strokeStyle = '#5D6570';
  c.lineWidth = 2.6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -12);
  c.lineTo(0, 9);
  c.moveTo(-6, -7);
  c.lineTo(6, -7);
  c.stroke();
  c.beginPath();
  c.arc(0, 1, 9, 0.35, Math.PI - 0.35);
  c.stroke();
  c.fillStyle = '#5D6570';
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.moveTo(sx * 8.6, 4);
    c.lineTo(sx * 11, 1);
    c.lineTo(sx * 6.5, 1.5);
    c.fill();
  }
  c.lineWidth = 1.6;
  ell(c, 0, -14.5, 2.6, 2.6);
  c.stroke();
  c.restore();
}
function rope(c, x, y, r) {
  c.strokeStyle = '#C9A46A';
  c.lineWidth = 2.2;
  c.beginPath();
  for (let t = 0; t < 18; t += 0.25) {
    const rr2 = (r * t) / 18;
    c.lineTo(x + Math.cos(t) * rr2, y + Math.sin(t) * rr2 * 0.7);
  }
  c.stroke();
  c.strokeStyle = 'rgba(120,85,40,.5)';
  c.lineWidth = 0.6;
  c.setLineDash([1.2, 1.6]);
  c.stroke();
  c.setLineDash([]);
}
function prints(c, pts) {
  c.fillStyle = 'rgba(160,115,55,.32)';
  pts.forEach(([x, y, a], i) => {
    c.save();
    c.translate(x + (i % 2 ? 3 : -3), y);
    c.rotate(a);
    for (const ta of [-0.5, 0, 0.5]) {
      c.save();
      c.rotate(ta);
      ell(c, 0, -3, 0.8, 2.6);
      c.fill();
      c.restore();
    }
    c.restore();
  });
}
function crab(c, x, y, T, ph) {
  const st = Math.sin(T * 9 + ph);
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(90,40,20,.25)';
  ell(c, 1.5, 3, 9, 3);
  c.fill();
  c.strokeStyle = '#C8412F';
  c.lineWidth = 1.2;
  c.lineCap = 'round';
  for (const sx of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const yy = -1 + i * 2,
        kk = (i % 2 ? st : -st) * 1.2;
      c.beginPath();
      c.moveTo(sx * 5, yy);
      c.lineTo(sx * 8.5, yy - 1.5 + kk);
      c.lineTo(sx * 10, yy + 1.5 + kk);
      c.stroke();
    }
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.moveTo(sx * 4, -3);
    c.lineTo(sx * 7, -7);
    c.stroke();
    c.fillStyle = '#E8574A';
    c.save();
    c.translate(sx * 8, -8.5);
    c.rotate(sx * (0.4 + st * 0.15));
    ell(c, 0, 0, 3, 2.2);
    c.fill();
    c.fillStyle = '#F7E9D8';
    c.fillRect(-0.6, -2.6, 1.2, 2);
    c.restore();
  }
  c.fillStyle = '#E8574A';
  ell(c, 0, 0, 6, 4.4);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)';
  ell(c, -1.5, -1.6, 2.5, 1.2);
  c.fill();
  c.strokeStyle = '#C8412F';
  c.lineWidth = 0.9;
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.moveTo(sx * 1.8, -3.5);
    c.lineTo(sx * 2.2, -6);
    c.stroke();
    c.fillStyle = '#fff';
    ell(c, sx * 2.2, -6.6, 1.3, 1.3);
    c.fill();
    c.fillStyle = '#14171F';
    ell(c, sx * 2.3, -6.7, 0.6, 0.6);
    c.fill();
  }
  c.restore();
}
function wreck(c, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.7);
  c.fillStyle = 'rgba(90,60,20,.3)';
  ell(c, 4, 6, 34, 13);
  c.fill();
  c.fillStyle = '#6E4220';
  c.beginPath();
  c.moveTo(-30, -12);
  c.quadraticCurveTo(14, -18, 34, 0);
  c.quadraticCurveTo(14, 18, -30, 12);
  c.lineTo(-22, 4);
  c.lineTo(-30, 0);
  c.lineTo(-22, -5);
  c.closePath();
  c.fill();
  c.fillStyle = '#9C6A38';
  c.beginPath();
  c.moveTo(-24, -8);
  c.quadraticCurveTo(12, -13, 27, 0);
  c.quadraticCurveTo(12, 13, -24, 8);
  c.lineTo(-17, 3);
  c.lineTo(-24, 0);
  c.lineTo(-17, -3);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(60,30,10,.45)';
  c.lineWidth = 0.8;
  for (let i = -12; i < 24; i += 6) {
    c.beginPath();
    c.moveTo(i, -10 + Math.abs(i) * 0.1);
    c.lineTo(i, 10 - Math.abs(i) * 0.1);
    c.stroke();
  }
  c.fillStyle = '#E6C98E';
  ell(c, -18, 6, 12, 5);
  c.fill();
  ell(c, -24, -6, 8, 4);
  c.fill();
  c.strokeStyle = '#5E3A1C';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(4, 0);
  c.lineTo(10, -26);
  c.stroke();
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(1, -18);
  c.lineTo(18, -15);
  c.stroke();
  c.fillStyle = '#2A2F36';
  c.beginPath();
  c.moveTo(10, -26);
  c.lineTo(22, -23);
  c.lineTo(17, -20);
  c.lineTo(21, -16);
  c.lineTo(10, -18);
  c.closePath();
  c.fill();
  c.fillStyle = '#FFFFFF';
  ell(c, 15, -21, 1.8, 1.6);
  c.fill();
  c.fillRect(14.2, -19.8, 1.6, 1.2);
  c.restore();
}
function skullRock(c, x, y) {
  c.fillStyle = 'rgba(90,60,20,.3)';
  ell(c, x + 4, y + 16, 22, 7);
  c.fill();
  c.fillStyle = '#9C9384';
  c.beginPath();
  c.moveTo(x - 20, y + 14);
  c.quadraticCurveTo(x - 24, y - 16, x, y - 20);
  c.quadraticCurveTo(x + 24, y - 16, x + 20, y + 14);
  c.closePath();
  c.fill();
  c.fillStyle = '#B8AF9F';
  c.beginPath();
  c.moveTo(x - 16, y + 12);
  c.quadraticCurveTo(x - 19, y - 13, x - 2, y - 17);
  c.quadraticCurveTo(x + 12, y - 14, x + 12, y - 4);
  c.quadraticCurveTo(x, y + 2, x - 16, y + 12);
  c.fill();
  c.fillStyle = '#3A332C';
  ell(c, x - 7, y - 3, 5, 5.6);
  c.fill();
  ell(c, x + 7, y - 3, 5, 5.6);
  c.fill();
  c.beginPath();
  c.moveTo(x, y + 3);
  c.lineTo(x - 2.4, y + 8);
  c.lineTo(x + 2.4, y + 8);
  c.fill();
  c.fillStyle = '#FFFFFF';
  ell(c, x - 6, y - 4, 1.3, 1.3);
  c.fill();
  ell(c, x + 8, y - 4, 1.3, 1.3);
  c.fill();
  c.strokeStyle = '#3A332C';
  c.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(x + i * 3.4, y + 10);
    c.lineTo(x + i * 3.4, y + 14);
    c.stroke();
  }
  c.fillStyle = '#4F9A4A';
  ell(c, x - 16, y + 12, 5, 3);
  c.fill();
  ell(c, x + 17, y + 11, 4, 2.6);
  c.fill();
}
function coral(c, x, y, col) {
  c.strokeStyle = col;
  c.lineCap = 'round';
  c.lineWidth = 1.6;
  const br2 = (x, y, a, l, d) => {
    const ex = x + Math.cos(a) * l,
      ey = y + Math.sin(a) * l;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(ex, ey);
    c.stroke();
    if (d) for (const s of [-0.5, 0.5]) br2(ex, ey, a + s, l * 0.7, d - 1);
  };
  br2(x, y, -1.57, 4, 2);
}

ART.pirate = {
  sea(c) {
    for (const [x, y, s] of [
      [-12, 210, 9],
      [W + 12, 330, 10],
      [-10, 470, 7],
      [W + 10, 110, 8]
    ]) {
      c.fillStyle = 'rgba(255,255,255,.55)';
      ell(c, x, y + 2, s * 1.5, s * 0.6);
      c.fill();
      c.fillStyle = '#8C8070';
      blobPath(c, x, y, s, s * 0.7, 7, 0.4);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)';
      ell(c, x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.25);
      c.fill();
    }
  },
  ground(c) {
    const g = c.createLinearGradient(0, RIVER - 70, 0, RIVER + 70);
    g.addColorStop(0, 'rgba(180,135,70,0)');
    g.addColorStop(0.4, 'rgba(180,135,70,.22)');
    g.addColorStop(0.6, 'rgba(180,135,70,.22)');
    g.addColorStop(1, 'rgba(180,135,70,0)');
    c.fillStyle = g;
    c.fillRect(0, RIVER - 70, W, 140);
    const P = [];
    for (let i = 0; i < 7; i++) P.push([182 + Math.sin(i * 0.9) * 6, 342 - i * 7, 0]);
    for (let i = 0; i < 6; i++) P.push([176 + Math.sin(i) * 5, 250 - i * 8, 0]);
    prints(c, P);
  },
  center(c) {
    c.strokeStyle = 'rgba(200,65,47,.75)';
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    c.setLineDash([5, 5]);
    c.beginPath();
    c.moveTo(232, 246);
    c.bezierCurveTo(200, 250, 150, 250, 148, 222);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = 'rgba(120,30,20,.25)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(140, 206);
    c.lineTo(156, 220);
    c.moveTo(156, 206);
    c.lineTo(140, 220);
    c.stroke();
    c.strokeStyle = '#D2412F';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(140, 204);
    c.lineTo(156, 218);
    c.moveTo(156, 204);
    c.lineTo(140, 218);
    c.stroke();
    shovel(c, 232, 174);
    chest(c, 192, 172);
    rope(c, 128, 402, 9);
    barrel(c, 232, 334, 8);
    barrel(c, 222, 320, 6.5);
    c.strokeStyle = '#C9A46A';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(208, 388);
    c.quadraticCurveTo(222, 410, 226, 402);
    c.stroke();
    anchor(c, 228, 404);
    rowboat(c, 172, 368, -0.3);
    c.strokeStyle = '#D9B27A';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(124, 348);
    c.lineTo(150, 330);
    c.stroke();
    c.fillStyle = '#D9B27A';
    ell(c, 121, 350, 5, 2.2);
    c.fill();
  },
  props(c) {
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
    ];
    cannon(c, 40, 322, -1.25);
    balls(c, 50, 340);
    cannon(c, 322, 238, 1.85);
    balls(c, 304, 222);
    crate(c, 318, 330, 13, 0.2);
    crate(c, 330, 342, 11, -0.3);
    barrel(c, 306, 346, 6);
    crate(c, 44, 232, 12, -0.25);
    barrel(c, 30, 244, 7);
    barrel(c, 26, 226, 5.5);
    for (const [x, y, s] of [
      [56, 186, 9],
      [304, 402, 8],
      [40, 512, 7]
    ]) {
      c.fillStyle = 'rgba(90,60,20,.25)';
      ell(c, x + 2, y + 2, s, s * 0.45);
      c.fill();
      c.fillStyle = '#A89C88';
      blobPath(c, x, y, s, s * 0.6, 7, 0.35);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)';
      ell(c, x - s * 0.3, y - s * 0.25, s * 0.35, s * 0.2);
      c.fill();
    }
    wreck(c, 34, 522);
    skullRock(c, 328, 52);
    for (const [x, y, h] of BIG)
      if (!(x === 334 && y === 90) && !(x === 28 && y === 64) && !(x === 318 && y === 520)) palm(c, x, y, h);
    palm(c, 40, 92, 30);
  },
  river(c, y0, y1) {
    defWater(c, y0, y1);
    seed = 71;
    c.fillStyle = 'rgba(240,220,170,.18)';
    for (let i = 0; i < 9; i++) {
      ell(c, srnd() * W, y0 + 8 + srnd() * 16, 10 + srnd() * 12, 3);
      c.fill();
    }
    for (let i = 0; i < 10; i++) {
      const x = srnd() * W;
      if (LANES.some(l => Math.abs(x - l) < 26)) continue;
      coral(c, x, y1 - 1, ['#FF8A7A', '#FFB36B', '#F27CB0'][i % 3]);
    }
  },
  bridge(b, x) {
    defBridge(b, x);
    const yt = RIVER - 27,
      h = 54;
    for (const sx of [-1, 1]) {
      const px = x + sx * 21;
      b.strokeStyle = '#8A6A3A';
      b.lineWidth = 2.4;
      b.beginPath();
      b.moveTo(px, yt - 3);
      b.quadraticCurveTo(px + sx * 4, yt + h / 2, px, yt + h + 1);
      b.stroke();
      b.strokeStyle = '#D9B57A';
      b.lineWidth = 1.6;
      b.setLineDash([2, 1.5]);
      b.beginPath();
      b.moveTo(px, yt - 3);
      b.quadraticCurveTo(px + sx * 4, yt + h / 2, px, yt + h + 1);
      b.stroke();
      b.setLineDash([]);
    }
  },
  aRiver(c, T) {
    defRefl(c, T);
    for (let i = 0; i < 2; i++) {
      const x = ((T * (7 + i * 3) + i * 190) % (W + 60)) - 30,
        y = RIVER - 4 + i * 9 + Math.sin(T * 2 + i) * 1.5;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(T * 1.6 + i) * 0.35);
      c.fillStyle = 'rgba(255,255,255,.3)';
      ell(c, 0, 3, 9, 2);
      c.fill();
      c.fillStyle = 'rgba(120,200,150,.85)';
      rr(c, -7, -2.6, 12, 5.2, 2.4);
      c.fill();
      c.fillRect(4, -1.3, 4, 2.6);
      c.fillStyle = '#B9783E';
      c.fillRect(8, -1.3, 2, 2.6);
      c.fillStyle = '#FFF4D6';
      c.fillRect(-4.5, -1.4, 7, 2.8);
      c.fillStyle = 'rgba(255,255,255,.6)';
      c.fillRect(-6, -2, 8, 0.8);
      c.restore();
    }
  },
  aGround(c, T) {
    crab(c, 40 + Math.sin(T * 0.5) * 12, 192, T, 0);
    crab(c, 318 + Math.sin(T * 0.45 + 2) * 10, 388, T, 1.3);
    crab(c, 150 + Math.sin(T * 0.4 + 1) * 10, 446, T, 2.1);
    const f = (T % 5.5) / 1.1;
    if (f < 1) {
      const x = 60 + ((Math.floor(T / 5.5) * 137) % 240),
        y = RIVER - Math.sin(f * Math.PI) * 16;
      c.save();
      c.translate(x + f * 20, y);
      c.rotate(-1 + f * 2);
      c.fillStyle = '#FF9A3D';
      ell(c, 0, 0, 5, 2.4);
      c.fill();
      c.beginPath();
      c.moveTo(-4, 0);
      c.lineTo(-8, -3);
      c.lineTo(-8, 3);
      c.fill();
      c.fillStyle = '#14171F';
      ell(c, 2.6, -0.6, 0.6, 0.6);
      c.fill();
      c.restore();
    }
    if (f < 1.6) {
      const x = 60 + ((Math.floor(T / 5.5) * 137) % 240),
        a = Math.max(0, 1.6 - f) / 1.6;
      c.strokeStyle = `rgba(255,255,255,${a})`;
      c.lineWidth = 1.2;
      for (const dx of [0, 20]) {
        ell(c, x + dx, RIVER + 2, 3 + (1.6 - a * 1.6) * 6, 1.5 + (1.6 - a * 1.6) * 2);
        c.stroke();
      }
    }
  },
  aAir(c, T) {
    for (let i = 0; i < 2; i++) {
      const x = ((T * 14 + i * 220) % (W + 120)) - 60,
        y = 150 + i * 230 + Math.sin(T * 0.6 + i) * 20,
        fl = Math.sin(T * 6 + i) * 2.5;
      c.strokeStyle = 'rgba(60,50,40,.13)';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - 9, y - fl);
      c.quadraticCurveTo(x - 4, y - 3, x, y + 1);
      c.quadraticCurveTo(x + 4, y - 3, x + 9, y - fl);
      c.stroke();
    }
  }
};
