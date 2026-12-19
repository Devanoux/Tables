// Dessin de chaque image : châteaux, canards, étiquettes, puis render() qui assemble tout.

function turret(c, x, b0, R, h) {
  const ry = R * 0.42,
    et = b0 - h;
  c.fillStyle = lin(c, x - R, 0, x + R, 0, TH.tw);
  c.beginPath();
  c.moveTo(x - R, et);
  c.lineTo(x - R, b0);
  c.ellipse(x, b0, R, ry, 0, Math.PI, 0, true);
  c.lineTo(x + R, et);
  c.closePath();
  c.fill();
  c.fillStyle = TH.top;
  ell(c, x, et, R, ry);
  c.fill();
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * (i + 0.5)) / 4,
      px = x + Math.cos(a) * R * 0.82,
      py = et + Math.sin(a) * ry * 0.82,
      w = R * 0.42;
    c.fillStyle = lin(c, px - w / 2, 0, px + w / 2, 0, TH.tw);
    c.fillRect(px - w / 2, py - 4, w, 4.6);
    c.fillStyle = TH.top;
    c.fillRect(px - w / 2, py - 5, w, 1.4);
  }
}
function drawTower(c, o, T) {
  if (FLAT()) return flatTower(c, o, T);
  const C = TEAM[o.side],
    { x, y, r, h } = o,
    R = r * 0.9,
    ry = R * 0.42;
  if (!o.alive) {
    seed = o.seed * 97 + 3; // tas de sable et drapeau tombé
    c.fillStyle = 'rgba(120,80,30,.22)';
    ell(c, x + 3, y + 3, r * 1.25, r * 0.5);
    c.fill();
    for (let i = 0; i < 6; i++) {
      const a = srnd() * 6.28,
        d = srnd() * r * 0.6,
        px = x + Math.cos(a) * d,
        py = y + Math.sin(a) * d * 0.45,
        sz = r * (0.32 + srnd() * 0.28);
      c.fillStyle = lin(c, px - sz, 0, px + sz, 0, TH.tw);
      ell(c, px, py - sz * 0.3, sz, sz * 0.55);
      c.fill();
    }
    c.strokeStyle = '#8C6A2E';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x - r * 0.3, y + 3);
    c.lineTo(x + r * 0.55, y - 4);
    c.stroke();
    c.fillStyle = C.c;
    c.beginPath();
    c.moveTo(x + r * 0.55, y - 4);
    c.lineTo(x + r * 0.55 + 9, y - 1);
    c.lineTo(x + r * 0.5, y + 2);
    c.closePath();
    c.fill();
    return;
  }
  const sh = o.hit > 0 && !reduce ? Math.sin(T * 90) * 1 : 0;
  c.save();
  c.translate(x + sh, y);
  c.fillStyle = TH.shade;
  c.beginPath();
  c.ellipse(r * 0.45, r * 0.1, r * 1.5, r * 0.55, 0.18, 0, 7);
  c.fill();
  c.fillStyle = TH.base[0];
  ell(c, 0, 4, r * 1.22, r * 0.5);
  c.fill();
  c.fillStyle = TH.base[1];
  ell(c, 0, 1, r * 1.2, r * 0.48);
  c.fill();
  const b0 = -3,
    et = b0 - h;
  if (o.king) for (const sx of [-1, 1]) turret(c, sx * R * 0.92, b0 - 3, R * 0.42, h * 0.78);
  // la tour : un pâté de sable
  c.fillStyle = lin(c, -R, 0, R, 0, TH.tw);
  c.beginPath();
  c.moveTo(-R, et);
  c.lineTo(-R, b0);
  c.ellipse(0, b0, R, ry, 0, Math.PI, 0, true);
  c.lineTo(R, et);
  c.closePath();
  c.fill();
  c.strokeStyle = TH.ring;
  c.lineWidth = 1;
  for (const f of [0.34, 0.67]) {
    c.beginPath();
    c.ellipse(0, b0 - h * f, R, ry, 0, 0.1, Math.PI - 0.1);
    c.stroke();
  }
  seed = o.seed * 31 + 7;
  c.fillStyle = TH.speck;
  for (let i = 0; i < 30; i++) {
    const a = srnd() * Math.PI,
      px = Math.cos(a) * R * 0.95,
      py = b0 - srnd() * h + Math.sin(a) * ry * 0.8;
    c.fillRect(px, py, 1, 1);
  }
  // coquillages aux couleurs de l'équipe
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * (i + 0.5)) / 5,
      px = Math.cos(a) * R * 0.86,
      py = b0 - h * 0.5 + Math.sin(a) * ry * 0.86;
    c.fillStyle = i % 2 ? C.l : C.c;
    ell(c, px, py, 2, 1.7);
    c.fill();
  }
  // porte
  const dw = R * 0.24,
    dy = b0 + ry * 0.92;
  c.fillStyle = TH.door;
  c.beginPath();
  c.moveTo(-dw, dy);
  c.lineTo(-dw, dy - h * 0.3);
  c.arc(0, dy - h * 0.3, dw, Math.PI, 0);
  c.lineTo(dw, dy);
  c.closePath();
  c.fill();
  // sommet et créneaux
  c.fillStyle = TH.top;
  ell(c, 0, et, R, ry);
  c.fill();
  c.fillStyle = TH.ring;
  ell(c, 0, et, R * 0.68, ry * 0.68);
  c.fill();
  const n = o.king ? 8 : 6,
    mer = a => {
      const px = Math.cos(a) * R * 0.86,
        py = et + Math.sin(a) * ry * 0.86,
        w = R * 0.32;
      c.fillStyle = lin(c, px - w / 2, 0, px + w / 2, 0, TH.tw);
      c.fillRect(px - w / 2, py - 5.5, w, 6);
      c.fillStyle = TH.top;
      c.fillRect(px - w / 2, py - 6.6, w, 1.6);
    };
  for (let i = 0; i < n; i++) mer(Math.PI + (Math.PI * (i + 0.5)) / n);
  for (let i = 0; i < n; i++) mer((Math.PI * (i + 0.5)) / n);
  const TD = ART[TH.deco];
  if (TD && TD.tower) TD.tower(c, o, R, ry, et, b0, h);
  const top = et - 6;
  if (o.king) {
    c.fillStyle = '#F4C24D';
    c.strokeStyle = '#9A6A12';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-8, top + 2);
    c.lineTo(-9, top - 8);
    c.lineTo(-4.5, top - 3.5);
    c.lineTo(0, top - 11);
    c.lineTo(4.5, top - 3.5);
    c.lineTo(9, top - 8);
    c.lineTo(8, top + 2);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = C.c;
    ell(c, 0, top - 2, 1.8, 1.8);
    c.fill();
  } else {
    c.strokeStyle = '#8C6A2E';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, top + 1);
    c.lineTo(0, top - 14);
    c.stroke();
    c.fillStyle = '#F4C24D';
    ell(c, 0, top - 14.5, 1.8, 1.8);
    c.fill();
    const w = Math.sin(T * 4 + o.seed) * 1.8;
    c.fillStyle = C.c;
    c.beginPath();
    c.moveTo(0, top - 13);
    c.quadraticCurveTo(7, top - 12 + w, 13, top - 10 + w);
    c.quadraticCurveTo(7, top - 6.5 + w, 0, top - 6);
    c.closePath();
    c.fill();
    if (TH.deco === 'pirate') {
      c.fillStyle = '#FFFFFF';
      ell(c, 6, top - 10 + w * 0.8, 2, 1.8);
      c.fill();
      c.fillRect(5, top - 8.6 + w * 0.8, 2, 1.4);
      c.fillStyle = C.c;
      ell(c, 5.3, top - 10.2 + w * 0.8, 0.5, 0.5);
      c.fill();
      ell(c, 6.7, top - 10.2 + w * 0.8, 0.5, 0.5);
      c.fill();
    }
  }
  if (o.hit > 0) {
    c.globalAlpha = Math.min(0.4, o.hit * 3);
    c.fillStyle = '#FFF6DC';
    ell(c, 0, top / 2, R + 4, -top / 2 + 4);
    c.fill();
    c.globalAlpha = 1;
  }
  c.restore();
}
function drawPlate(c, o) {
  if (FLAT()) return flatPlate(c, o);
  if (!o.alive) return;
  const C = TEAM[o.side],
    y = o.y + o.r * 0.52 + 13,
    N = String(Math.ceil(o.hp));
  c.font = '800 13px Nunito';
  const w = Math.max(40, c.measureText(N).width + 20);
  c.fillStyle = 'rgba(20,30,40,.22)';
  rr(c, o.x - w / 2, y - 7.5, w, 18, 9);
  c.fill();
  c.fillStyle = '#fff';
  rr(c, o.x - w / 2, y - 9.5, w, 18, 9);
  c.fill();
  c.strokeStyle = C.ui;
  c.lineWidth = 1.8;
  c.stroke();
  c.fillStyle = 'rgba(30,42,58,.18)';
  rr(c, o.x - w / 2 + 6, y + 11, w - 12, 3.5, 1.75);
  c.fill();
  c.fillStyle = C.ui;
  rr(c, o.x - w / 2 + 6, y + 11, ((w - 12) * o.hp) / o.max, 3.5, 1.75);
  c.fill();
  c.fillStyle = C.ink;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(N, o.x, y);
}
function drawTroop(c, t, T) {
  const K = skinData(troopSkin(t)),
    C = K,
    s = t.r / 8.2,
    face = t.side === 'e',
    big = t.max >= 49,
    huge = t.max >= 64,
    pop = t.born < 0.3 ? 1 + Math.sin((t.born / 0.3) * Math.PI) * 0.2 - (1 - t.born / 0.3) * 0.5 : 1;
  const stp = t.moving ? Math.sin(t.ph) : 0,
    bob = t.moving ? Math.abs(Math.cos(t.ph)) * 1.2 : 0,
    wob = t.foe && !reduce ? Math.sin(T * 38 + t.id) * 1.1 : 0,
    peck = t.foe ? Math.max(0, Math.sin(T * 10 + t.id)) * 2.6 : 0,
    fx = face ? -1 : 1;
  c.save();
  c.translate(t.x + wob, t.y + 9 * s);
  c.scale(s * pop, s * pop);
  c.fillStyle = 'rgba(120,80,30,.28)';
  c.beginPath();
  c.ellipse(0, 0, 12, 3.8, 0, 0, 7);
  c.fill();
  if (t.fly > 0) c.translate(0, -Math.sin(Math.min(1, t.fly / 1.6) * Math.PI) * 16); // le Roi Ailé s'envole
  // petites pattes orange qui se dandinent
  for (const sx of [-1, 1]) {
    const l = Math.min(0, sx * stp * 2.2);
    c.fillStyle = '#FF9A3D';
    ell(c, sx * 4 + fx * 1.5, -1.2 + l, 3.2, 1.8);
    c.fill();
  }
  c.translate(0, -bob);
  c.rotate(stp * 0.07);
  if (K && K.back) {
    c.save();
    c.scale(fx, 1);
    skImg(c, K.back);
    c.restore();
  }
  c.lineJoin = 'round';
  c.strokeStyle = C.ink;
  c.lineWidth = 0.9;
  // corps tout rond avec la petite queue relevée
  const body = new Path2D();
  body.moveTo(fx * 10.5, -9);
  body.bezierCurveTo(fx * 11, -1.5, fx * 4, 0, 0, 0);
  body.bezierCurveTo(-fx * 8, 0, -fx * 12.5, -3, -fx * 12.5, -9);
  body.bezierCurveTo(-fx * 12.5, -12, -fx * 13, -15, -fx * 14, -17.5);
  body.quadraticCurveTo(-fx * 12.5, -19.3, -fx * 10.5, -18);
  body.bezierCurveTo(-fx * 8, -16.4, -fx * 6, -15.8, -fx * 3.5, -15.5);
  body.bezierCurveTo(fx * 3, -17, fx * 10, -15, fx * 10.5, -9);
  body.closePath();
  c.fillStyle = lin(c, 0, -18, 0, 0, C.stops || [C.l, C.c, C.d]);
  c.fill(body);
  c.stroke(body);
  // aile
  c.fillStyle = C.d;
  c.globalAlpha = 0.55;
  c.beginPath();
  c.moveTo(-fx * 7.5, -10);
  c.quadraticCurveTo(-fx * 2, -14.5, fx * 2.5, -9.5);
  c.quadraticCurveTo(-fx * 2, -6.5, -fx * 7.5, -10);
  c.fill();
  c.globalAlpha = 1;
  // grosse tête ronde : elle avance d'un coup de bec quand il se bat
  const hx = fx * (4.2 + peck),
    hy = -21.5;
  c.fillStyle = lin(c, 0, hy - 8, 0, hy + 8, C.stops || [C.l, C.c, C.d]);
  ell(c, hx, hy, 7.8, 7.4);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)';
  ell(c, hx - fx * 2.6, hy - 4.4, 2.4, 1.3);
  c.fill();
  // bec plat et souriant
  c.fillStyle = '#FF9A3D';
  c.strokeStyle = '#C2611C';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(hx + fx * 5.2, hy - 0.6);
  c.bezierCurveTo(hx + fx * 9.5, hy - 2.6, hx + fx * 12.6, hy - 0.8, hx + fx * 12, hy + 1.4);
  c.bezierCurveTo(hx + fx * 11.4, hy + 3.6, hx + fx * 7.5, hy + 4.4, hx + fx * 5, hy + 3);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(hx + fx * 6, hy + 1.3);
  c.quadraticCurveTo(hx + fx * 9, hy + 2.2, hx + fx * 11.6, hy + 1.2);
  c.stroke();
  // grand œil brillant et joue rose
  const ex = hx + fx * 2.3,
    ey = hy - 1.6;
  c.fillStyle = '#fff';
  ell(c, ex, ey, 2.7, 3.1);
  c.fill();
  c.fillStyle = C.eye || '#14171F';
  ell(c, ex + fx * 0.6, ey + 0.3, 1.9, 2.3);
  c.fill();
  c.fillStyle = '#fff';
  ell(c, ex + fx * 0.1, ey - 0.6, 0.8, 0.8);
  c.fill();
  ell(c, ex + fx * 1.2, ey + 1.2, 0.4, 0.4);
  c.fill();
  c.fillStyle = 'rgba(255,120,140,.55)';
  ell(c, hx + fx * 0.8, hy + 3, 2, 1.2);
  c.fill();
  // une mèche sur le dessus (cachée par le chapeau s'il y en a un), puis les accessoires de son canard
  const hat = K && K.hat;
  if (K && (K.neck || K.head)) {
    c.save();
    c.scale(fx, 1);
    skImg(c, K.neck);
    c.translate(peck, 0);
    skImg(c, K.head);
    c.restore();
  }
  if (!hat) {
    c.strokeStyle = C.d;
    c.lineWidth = 1.3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(hx - fx * 0.5, hy - 7);
    c.quadraticCurveTo(hx + fx * 0.5, hy - 10.5, hx + fx * 2.6, hy - 9.6);
    c.stroke();
  }
  // les gros canards ont un bandeau, les très gros une couronne
  if (hat);
  else if (huge) {
    c.fillStyle = '#FFD45E';
    c.strokeStyle = '#B88A23';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(hx - 4.8, hy - 5.8);
    c.lineTo(hx - 5, hy - 11.8);
    c.lineTo(hx - 2.4, hy - 8.8);
    c.lineTo(hx, hy - 12.8);
    c.lineTo(hx + 2.4, hy - 8.8);
    c.lineTo(hx + 5, hy - 11.8);
    c.lineTo(hx + 4.8, hy - 5.8);
    c.closePath();
    c.fill();
    c.stroke();
  } else if (big) {
    c.strokeStyle = '#E8504A';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(hx, hy, 7.2, Math.PI * 1.14, Math.PI * 1.86);
    c.stroke();
  }
  // le nombre du canard (sa force)
  // brouillard : nombre caché avant la rivière ; ninja : on montre le calcul tant que le canard n'a pas combattu
  const inf = G.co && G.co.inf,
    full = Math.round(t.hp) === t.max,
    N =
      t.side === 'e' && !t.boss && inf && inf.mod === 'brume' && t.y < RIVER - 6
        ? '?'
        : t.side === 'e' && !t.boss && inf && inf.pow === 'ninja' && full
          ? `${t.a}×${t.b}`
          : String(Math.max(0, Math.round(t.hp))),
    bw = N.length > 3 ? N.length * 5 + 6 : N.length > 2 ? 20 : N.length > 1 ? 16 : 13,
    bx = fx * 1.5,
    by = hat ? -49 : huge ? -42 : -37,
    fill = t.mirror ? '#E4EEF4' : t.boss ? '#7C4DC4' : t.side === 'e' ? TEAM.e.c : TEAM.p.c;
  // le nombre sur une pastille posée au-dessus de la tête : jaune pour toi, noire pour le bot
  c.fillStyle = fill;
  rr(c, bx - bw / 2, by - 6.4, bw, 12.8, 6.4);
  c.fill();
  c.strokeStyle = t.mirror ? '#AFC0CC' : '#fff';
  c.lineWidth = 1.4;
  c.stroke();
  c.font = `900 ${N.length > 3 ? 7.8 : N.length > 2 ? 8.8 : 10}px Nunito`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = t.mirror ? '#35536B' : t.side === 'p' && !t.boss ? TEAM.p.ink : '#fff';
  c.fillText(N, bx, by + 0.4);
  if (t.flash > 0) {
    c.globalAlpha = t.flash * 0.75;
    c.fillStyle = '#FFF6C8';
    ell(c, 0, -14, 14, 17);
    c.fill();
    c.globalAlpha = 1;
  }
  c.restore();
}
function bubble(c, x, y, txt, gold) {
  c.font = '800 14px Nunito';
  const w = c.measureText(txt).width + 18;
  c.fillStyle = 'rgba(20,30,40,.12)';
  rr(c, x - w / 2 + 1, y - 11, w, 24, 12);
  c.fill();
  c.fillStyle = gold ? '#FFE7A6' : '#fff';
  rr(c, x - w / 2, y - 13, w, 24, 12);
  c.fill();
  c.beginPath();
  c.moveTo(x - 5, y + 10);
  c.lineTo(x, y + 16);
  c.lineTo(x + 5, y + 10);
  c.fill();
  if (gold) {
    c.strokeStyle = '#D99A1F';
    c.lineWidth = 1.2;
    rr(c, x - w / 2, y - 13, w, 24, 12);
    c.stroke();
  }
  c.fillStyle = '#1c1c1e';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, x, y);
}
function render(T) {
  const c = cx,
    S = G.shake ? [rand(-G.shake, G.shake), rand(-G.shake, G.shake)] : [0, 0],
    L = () => c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (ox + S[0]), dpr * (oy + S[1]));
  c.setTransform(dpr, 0, 0, dpr, dpr * S[0], dpr * S[1]);
  c.drawImage(bg, 0, 0, cw, ch);
  L();
  // l'eau qui bouge, puis les ponts et la vie de l'arène
  const AR = ART[TH.deco] || {};
  c.save();
  c.beginPath();
  c.rect(0, RIVER - 14, W, 28);
  c.clip();
  (AR.aRiver || defRefl)(c, reduce ? 0 : T);
  c.restore();
  c.setTransform(dpr, 0, 0, dpr, dpr * S[0], dpr * S[1]);
  c.drawImage(br, 0, 0, cw, ch);
  L();
  if (AR.aGround) AR.aGround(c, reduce ? 0 : T);
  const MI = G.co && G.co.inf;
  if (MI && MI.mod === 'maree') {
    c.fillStyle = 'rgba(70,170,230,.35)';
    c.fillRect(0, RIVER - 24, W, 48);
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.lineWidth = 2;
    for (const y of [RIVER - 24, RIVER + 24]) {
      c.beginPath();
      for (let x = 0; x <= W; x += 6) c.lineTo(x, y + Math.sin(x / 14 + T * 3) * 2);
      c.stroke();
    }
  }
  if (MI && MI.mod === 'pont') {
    const x = LANES[1];
    c.fillStyle = TH.deco === 'plage' || TH.deco === 'pirate' ? '#5BBDE8' : TH.water[1];
    c.fillRect(x - 30, RIVER - 15, 60, 30);
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(x - 24 + i * 16, RIVER - 6 + i * 5);
      c.quadraticCurveTo(x - 19 + i * 16, RIVER - 9 + i * 5, x - 14 + i * 16, RIVER - 6 + i * 5);
      c.stroke();
    }
    c.fillStyle = '#A87B4A';
    c.save();
    c.translate(x - 14, RIVER + 2);
    c.rotate(0.5);
    c.fillRect(-9, -3, 18, 6);
    c.restore();
    c.save();
    c.translate(x + 12, RIVER - 4);
    c.rotate(-0.35);
    c.fillRect(-8, -3, 16, 6);
    c.restore();
    c.strokeStyle = '#E8504A';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 9, RIVER - 36);
    c.lineTo(x + 9, RIVER - 20);
    c.moveTo(x + 9, RIVER - 36);
    c.lineTo(x - 9, RIVER - 20);
    c.stroke();
  }
  if (mode === 'play' && (sel.length === 2 || selSlot >= 0) && !pad) {
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.fillRect(0, RIVER + 24, W, H - RIVER - 24);
    for (const x of LANES.filter((_, li) => G.myLane < 0 || G.myLane === li)) {
      c.fillStyle = 'rgba(46,111,216,.16)';
      rr(c, x - 38, RIVER + 34, 76, 128, 16);
      c.fill();
      c.setLineDash([7, 6]);
      c.lineDashOffset = -T * 24;
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = 2.5;
      rr(c, x - 38, RIVER + 34, 76, 128, 16);
      c.stroke();
      c.setLineDash([]);
      c.strokeStyle = '#fff';
      c.lineWidth = 3.5;
      c.lineCap = 'round';
      for (let j = 0; j < 3; j++) {
        const yy = RIVER + 140 - ((T * 34 + j * 30) % 90);
        c.globalAlpha = Math.max(0, Math.min(1, (yy - RIVER - 40) / 30));
        c.beginPath();
        c.moveTo(x - 10, yy + 6);
        c.lineTo(x, yy - 4);
        c.lineTo(x + 10, yy + 6);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  [...G.towers].sort((a, b) => a.y - b.y).forEach(o => drawTower(c, o, T));
  for (const w of G.wait) {
    const p = spawnPos('p', w.lane),
      r = rOf(w.a * w.b + (w.bo || 0));
    c.setLineDash([4, 4]);
    c.strokeStyle = '#fff';
    c.lineWidth = 2;
    ell(c, p.x, p.y + 6, r, r * 0.5);
    c.stroke();
    c.setLineDash([]);
    bubble(c, p.x, p.y - 12, `${w.a * w.b + (w.bo || 0)} · attend ${w.cost}`);
  }
  if (MI && MI.mod === 'brume') {
    const g = c.createLinearGradient(0, 40, 0, RIVER);
    g.addColorStop(0, 'rgba(236,240,246,.55)');
    g.addColorStop(1, 'rgba(236,240,246,0)');
    c.fillStyle = g;
    c.fillRect(0, 40, W, RIVER - 40);
    for (let i = 0; i < 6; i++) {
      const x = ((i * 71 + T * 9) % (W + 80)) - 40,
        y = 110 + (i % 3) * 50;
      c.fillStyle = 'rgba(255,255,255,.35)';
      ell(c, x, y, 46, 14);
      c.fill();
    }
  }
  [...G.troops].sort((a, b) => a.y - b.y).forEach(t => drawTroop(c, t, T));
  if (AR.aAir && !reduce) AR.aAir(c, T);
  if (G.co)
    for (const t of G.troops)
      if (t.boss) {
        c.font = '900 14px Nunito,system-ui,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.strokeStyle = '#1E0F33';
        c.lineWidth = 4;
        const y = t.y - t.r * 2.35;
        c.strokeText(bossName(G.co.lvl), t.x, y);
        c.fillStyle = '#E9D2FF';
        c.fillText(bossName(G.co.lvl), t.x, y);
      }
  if (mirMode >= 0)
    for (const t of G.troops)
      if (t.side === 'e' && facs(Math.round(t.hp)).length) {
        const rx = t.r + 9 + Math.sin(T * 8) * 1.5;
        c.strokeStyle = 'rgba(40,70,95,.45)';
        c.lineWidth = 5;
        ell(c, t.x, t.y - 2, rx, t.r + 12);
        c.stroke();
        c.strokeStyle = '#F4FAFF';
        c.lineWidth = 2.5;
        c.setLineDash([5, 4]);
        c.lineDashOffset = -T * 20;
        ell(c, t.x, t.y - 2, rx, t.r + 12);
        c.stroke();
        c.setLineDash([]);
      }
  G.towers.forEach(o => drawPlate(c, o));
  for (const p of G.parts) {
    c.globalAlpha = Math.max(0, p.life / p.max) * (p.smoke ? 0.55 : 1);
    c.fillStyle = p.col;
    ell(c, p.x, p.y, p.r, p.r);
    c.fill();
  }
  c.globalAlpha = 1;
  for (const j of G.javs) {
    const u = Math.min(1, j.t / j.dur),
      x1 = j.tw.x,
      y1 = j.tw.y - 30,
      x = j.x0 + (x1 - j.x0) * u,
      y = j.y0 + (y1 - j.y0) * u - Math.sin(u * Math.PI) * 70,
      dx = x1 - j.x0,
      dy = y1 - j.y0 - Math.cos(u * Math.PI) * Math.PI * 70,
      a = Math.atan2(dy, dx),
      L = 40;
    c.fillStyle = 'rgba(30,42,58,.18)';
    ell(c, j.x0 + (x1 - j.x0) * u, j.y0 + (y1 - j.y0) * u + 18, 7, 2.5);
    c.fill();
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.strokeStyle = '#7A5A2E';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-L / 2, 0);
    c.lineTo(L / 2 - 6, 0);
    c.stroke();
    c.fillStyle = '#F2C55C';
    c.strokeStyle = '#9A6A12';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(L / 2 + 4, 0);
    c.lineTo(L / 2 - 7, -3.6);
    c.lineTo(L / 2 - 7, 3.6);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = j.side === 'p' ? TEAM.p.c : TEAM.e.c;
    c.beginPath();
    c.moveTo(-L / 2, 0);
    c.lineTo(-L / 2 + 6, -3.4);
    c.lineTo(-L / 2 + 4, 0);
    c.lineTo(-L / 2 + 6, 3.4);
    c.closePath();
    c.fill();
    c.restore();
  }
  for (const b of G.bolts) {
    c.globalAlpha = b.life / 0.35;
    c.strokeStyle = '#FFF6C8';
    c.lineWidth = 4;
    c.shadowColor = '#F7C04A';
    c.shadowBlur = 12;
    c.beginPath();
    let y = -10,
      x = b.x + rand(-20, 20);
    c.moveTo(x, y);
    while (y < b.y) {
      y += rand(14, 26);
      x += rand(-12, 12);
      c.lineTo(y > b.y ? b.x : x, Math.min(y, b.y));
    }
    c.stroke();
    c.shadowBlur = 0;
    c.globalAlpha = 1;
  }
  const th = G.think.e;
  if (th) {
    const p = spawnPos('e', th.lane);
    bubble(c, p.x, p.y + 10, clMul(th.a, th.b, ' = ?'));
  }
  for (const q of G.pend) {
    if (q.kind === 'troop') {
      const p = spawnPos(q.side, q.lane);
      bubble(c, p.x, p.y + (q.side === 'e' ? 10 : -8), clMul(q.a, q.b, ' = ?'));
    }
  }
  for (const f of G.floats) {
    c.globalAlpha = Math.min(1, (f.life / f.max) * 2.5);
    c.font = `800 ${f.size}px Nunito`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.strokeStyle = '#1E2A3A';
    c.lineWidth = 4;
    c.strokeText(f.txt, f.x, f.y);
    c.fillStyle = f.col;
    c.fillText(f.txt, f.x, f.y);
  }
  c.globalAlpha = 1;
}
