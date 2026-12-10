// Effets (poussière, étincelles, secousses) et sons synthétisés.

function dust(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.28),
      v = rand(20, 60);
    G.parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v * 0.45,
      life: 0.6,
      max: 0.6,
      col: '#EADFC6',
      r: rand(3, 6),
      smoke: 1
    });
  }
}
function float(x, y, txt, col, life, size, local) {
  G.floats.push({ x, y, txt, col, life, max: life, size });
  if (G.net === 'host' && !local && G.outfx.length < 24)
    G.outfx.push([Math.round(x), Math.round(y), txt, col, life, size]);
}
function fx(dt) {
  for (const p of G.parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.g || 0) * dt;
    if (p.smoke) {
      p.r += dt * 8;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
    p.life -= dt;
  }
  G.parts = G.parts.filter(p => p.life > 0);
  for (const f of G.floats) {
    f.y -= dt * 22;
    f.life -= dt;
  }
  G.floats = G.floats.filter(f => f.life > 0);
  for (const b of G.bolts) b.life -= dt;
  G.bolts = G.bolts.filter(b => b.life > 0);
  for (const t of G.troops)
    if (t.moving && !t.foe && spdOf(t.hp) >= 38 && Math.random() < dt * 16)
      G.parts.push({
        x: t.x + rand(-4, 4),
        y: t.y + t.r * 0.55,
        vx: rand(-8, 8),
        vy: (t.side === 'p' ? 1 : -1) * rand(10, 24),
        life: 0.5,
        max: 0.5,
        col: '#C9B488',
        r: rand(3, 5),
        smoke: 1
      });
  for (const j of G.javs) {
    j.t += dt;
    if (j.t >= j.dur && !j.hit) {
      j.hit = true;
      javHit(j);
    }
  }
  G.javs = G.javs.filter(j => !j.hit);
  G.shake = Math.max(0, G.shake - dt * 28);
  for (const o of G.towers)
    if (!o.alive && Math.random() < dt * 1.2)
      G.parts.push({
        x: o.x + rand(-10, 10),
        y: o.y - 6,
        vx: rand(-6, 6),
        vy: rand(-26, -12),
        life: 1.6,
        max: 1.6,
        col: '#DCD6CB',
        r: rand(4, 7),
        smoke: 1
      });
}
function banner(t) {
  const b = $('banner');
  b.textContent = t;
  b.classList.remove('on');
  void b.offsetWidth;
  b.classList.add('on');
}

// ---------- son ----------
let AC = null;
function sfx(n) {
  if (ST.muted || !AC || (G && G.demo)) return;
  const t0 = AC.currentTime;
  const o = (f, d, type, v, f2, at = 0) => {
    const g = AC.createGain(),
      s = AC.createOscillator(),
      t = t0 + at;
    s.type = type;
    s.frequency.setValueAtTime(f, t);
    if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(g).connect(AC.destination);
    s.start(t);
    s.stop(t + d + 0.02);
  };
  ({
    tap: () => o(700, 0.05, 'triangle', 0.06),
    ok: () => {
      o(660, 0.1, 'triangle', 0.12);
      o(990, 0.16, 'triangle', 0.12, 0, 0.07);
    },
    bad: () => o(180, 0.28, 'sawtooth', 0.07, 110),
    spawn: () => o(300, 0.14, 'sine', 0.12, 620),
    pop: () => o(500, 0.08, 'square', 0.04, 240),
    clash: () => o(1400, 0.04, 'triangle', 0.05, 700),
    zap: () => {
      o(1500, 0.18, 'sawtooth', 0.06, 200);
    },
    boom: () => {
      o(120, 0.5, 'sine', 0.25, 40);
      o(80, 0.4, 'square', 0.05, 30);
    },
    perfect: () => [784, 988, 1319].forEach((f, i) => o(f, 0.2, 'triangle', 0.11, 0, i * 0.07)),
    series: () => {
      o(880, 0.12, 'triangle', 0.1);
      o(1175, 0.2, 'triangle', 0.1, 0, 0.09);
    },
    x2: () => {
      o(520, 0.1, 'triangle', 0.1);
      o(780, 0.18, 'triangle', 0.1, 0, 0.1);
    },
    jav: () => o(500, 0.32, 'triangle', 0.05, 1300),
    thud: () => {
      o(150, 0.2, 'square', 0.07, 60);
      o(900, 0.06, 'triangle', 0.05);
    },
    win: () => [523, 659, 784, 1047].forEach((f, i) => o(f, 0.22, 'triangle', 0.12, 0, i * 0.12)),
    lose: () => [392, 330, 262].forEach((f, i) => o(f, 0.3, 'triangle', 0.1, 0, i * 0.16))
  })[n]?.();
}
function audioOn() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {}
}
