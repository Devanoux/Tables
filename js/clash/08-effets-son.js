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
// Le moteur (AudioContext, tone) est dans js/commun/son.js ; ici, les sons de Clash.
// ST.muted suit le réglage « Son » de l'app (voir syncMute).
function sfx(n, k) {
  if ((G && G.demo) || !soundReady(ST.muted)) return;
  const o = tone;
  ({
    tap: () => sTick(800, 0.06),
    // bonne réponse : deux clochettes qui montent
    ok: () => {
      bell(NT.C5, 0.24, 0.09);
      bell(NT.G5, 0.36, 0.085, 0.075);
    },
    bad: () => {
      o(NT.E4, 0.17, 'triangle', 0.085);
      o(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
    },
    spawn: () => {
      o(300, 0.14, 'sine', 0.12, 620);
      noise(0.08, 0.05, 1600);
    },
    pop: () => sDrop(300, 0.06),
    clash: () => {
      o(1400, 0.04, 'triangle', 0.05, 700);
      noise(0.03, 0.03, 4200);
    },
    zap: () => {
      o(1500, 0.18, 'triangle', 0.05, 300);
      sWhoosh(0.18, 0.035, 4000, 1200);
    },
    boom: () => {
      o(120, 0.5, 'sine', 0.22, 40);
      noise(0.45, 0.11, 380);
    },
    perfect: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.06, 0.3, 0.07),
    series: () => arp([NT.C5, NT.E5, NT.G5], 0.07, 0.3, 0.07),
    x2: () => {
      o(520, 0.1, 'triangle', 0.1);
      o(780, 0.18, 'triangle', 0.1, 0, 0.1);
      bell(NT.G5, 0.3, 0.05, 0.18);
    },
    jav: () => {
      o(500, 0.32, 'triangle', 0.05, 1300);
      noise(0.25, 0.04, 2600);
    },
    thud: () => {
      o(150, 0.2, 'sine', 0.12, 60);
      noise(0.08, 0.05, 700);
    },
    win: () => {
      arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
      sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
    },
    lose: () => [NT.G4, NT.E4, NT.C4].forEach((f, i) => o(f, 0.32, 'triangle', 0.075, 0, i * 0.15)),
    // carte : le saut du canard (un « boing » qui monte un peu à chaque case)
    hop: (k = 0) => {
      o(330 * Math.pow(2, Math.min(k, 12) / 12), 0.16, 'sine', 0.09, 660 * Math.pow(2, Math.min(k, 12) / 12));
      noise(0.05, 0.03, 900, 0.12);
    },
    // carte : un nouveau secteur se dévoile
    unlock: () => {
      noise(0.7, 0.05, 700);
      o(220, 0.6, 'sine', 0.05, 440);
      arp([NT.C5, NT.E5, NT.G5, NT.C6, NT.E6], 0.07, 0.45, 0.06, 0.2);
    },
    // résultat : une étoile gagnée (k = 0, 1, 2 : de plus en plus aigu)
    star: (k = 0) => bell([NT.E5, NT.G5, NT.C6][k] || NT.C6, 0.45, 0.085),
    coin: () => {
      bell(NT.G5, 0.12, 0.06);
      bell(NT.C6, 0.4, 0.06, 0.075);
    }
  })[n]?.(k);
}
function syncMute() {
  ST.muted = !!appLoad().muted;
}
