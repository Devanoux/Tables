// Simulation : déplacement des troupes, combats, dégâts aux châteaux, fin de partie.

function step(dt) {
  G.t -= dt;
  if (!G.x2 && G.t <= 60) {
    G.x2 = true;
    if (!G.demo) {
      banner('Élixir ×2 !');
      sfx('x2');
    }
  }
  const rain = G.co && G.co.inf.mod === 'pluie' ? 1.6 : 1;
  for (const s of ['p', 'e']) {
    const A = G.ai[s],
      m = (G.x2 ? 2 : 1) * rain * (A ? A.cfg.regen : s === 'p' ? BOOST[G.boost] * (G.preg || 1) : 1);
    G[s].el = Math.min(MAXE, G[s].el + (dt / REGEN) * m);
  }
  if (G.p.ice && (G.p.ice.t -= dt) <= 0) {
    G.p.ice = null;
    handKey = '';
  }
  if (G.wait.length && G.p.el >= G.wait[0].cost) {
    const w = G.wait.shift();
    G.p.el -= w.cost;
    launch(w.lane, w.a, w.b, w.mir);
  }
  if (G.adapt && (G.tuneT -= dt) <= 0) {
    G.tuneT = 5; // si tu mènes, le bot accélère un peu ; s'il mène, il ralentit
    const hp = s => G.towers.filter(o => o.side === s).reduce((a, o) => a + o.hp / o.max, 0) / 3,
      sc = hp('p') - hp('e') + (G.p.crowns - G.e.crowns) * 0.25;
    G.L = Math.max(0, Math.min(1, G.L + Math.max(-0.06, Math.min(0.06, sc * 0.3)) + (sc >= 0 ? 0.003 : 0)));
    tuneBot(G.ai.e.cfg, G.L);
  }
  for (const q of G.pend) {
    q.t -= dt;
    if (q.t > 0) continue;
    q.done = true;
    const miss = Math.random() < G.ai[q.side].cfg.err;
    if (miss) G.run[q.side] = 0;
    else if (++G.run[q.side] % 3 === 0) javelin(q.side); // le bot a aussi droit au javelot
    if (q.kind === 'troop') {
      const p = spawnPos(q.side, q.lane);
      miss ? fizzle(p.x, p.y, `${q.a} × ${q.b}`) : spawn(q.side, q.lane, q.a, q.b);
    }
  }
  G.pend = G.pend.filter(q => !q.done);
  if (G.co) coopStep(dt);
  const T = G.troops;
  for (const t of T) {
    t.foe = null;
    t.flash = Math.max(0, t.flash - dt * 4);
    t.r += (rOfT(t) - t.r) * Math.min(1, dt * 6);
  }
  // duels : chaque troupe se bat contre une seule autre, les deux perdent la même quantité
  const pairs = [];
  for (const a of T)
    if (a.side === 'p')
      for (const b of T)
        if (b.side === 'e') {
          const d = dist(a, b);
          if (d < a.r + b.r + 3) pairs.push([d, a, b]);
        }
  pairs.sort((x, y) => x[0] - y[0]);
  for (const [, a, b] of pairs)
    if (!a.foe && !b.foe) {
      a.foe = b;
      b.foe = a;
      if (a.pf !== b.id) {
        a.pf = b.id;
        b.pf = a.id;
        a.fs = Math.round(a.hp);
        b.fs = Math.round(b.hp);
        if (a.fs === b.fs) {
          const late = a.id > b.id ? a : b;
          if (Math.round(late.hp) === late.max && !late.mirror) perfect(a, b, late);
        }
      }
    }
  for (const a of T)
    if (a.side === 'p' && a.foe) {
      const b = a.foe,
        d = Math.min(RATE * dt, a.hp, b.hp);
      a.hp -= d;
      b.hp -= d;
      if (Math.random() < dt * 14) {
        const mx = (a.x + b.x) / 2,
          my = (a.y + b.y) / 2 - 6;
        for (let i = 0; i < 3; i++)
          G.parts.push({
            x: mx,
            y: my,
            vx: rand(-110, 110),
            vy: rand(-130, 30),
            life: 0.35,
            max: 0.35,
            col: Math.random() < 0.5 ? '#FFF6D0' : '#F7C04A',
            r: rand(1.2, 2.4),
            g: 300
          });
      }
      if (G.clashT <= 0) {
        sfx('clash');
        G.clashT = 0.16;
      }
    }
  G.clashT -= dt;
  for (const t of T) {
    t.ph += (dt * 9 * spdOf(t.hp)) / 26;
    t.born += dt;
    t.moving = false;
    if (t.rush > 0) t.rush -= dt;
    if (t.slow > 0) t.slow -= dt;
    if (t.fly > 0) t.fly -= dt;
    if (t.foe || t.hp <= 0.01) continue;
    if (T.some(o => o.side !== t.side && dist(o, t) < o.r + t.r + 3)) continue;
    const tw = targetTower(t),
      crossed = t.side === 'p' ? t.y < RIVER - 24 : t.y > RIVER + 24;
    let gx = LANES[t.lane],
      gy = t.side === 'p' ? RIVER - 30 : RIVER + 30;
    if (crossed && tw) {
      gx = tw.x;
      gy = tw.y - tw.h * 0.5;
      if (tw.alive && Math.hypot(t.x - gx, t.y - gy) < tw.r + t.r + 4) {
        const d = t.boss ? Math.min(RATE * BAL.bossAtk * dt, tw.hp) : Math.min(RATE * dt, t.hp, tw.hp);
        t.hp -= t.boss ? d * BAL.recoil : d;
        tw.hp -= d;
        t.dealt += d;
        t.atk = tw;
        tw.hit = 0.14;
        if (Math.random() < dt * 8)
          for (let i = 0; i < 2; i++)
            G.parts.push({
              x: gx + rand(-8, 8),
              y: gy + rand(-6, 6),
              vx: rand(-60, 60),
              vy: rand(-90, -20),
              life: 0.45,
              max: 0.45,
              col: '#F2EDE2',
              r: rand(1.5, 3),
              g: 260
            });
        if (tw.hp <= 0.01) destroy(tw, t.side);
        continue;
      }
    }
    let near = null,
      nd = 72;
    for (const o of T)
      if (o.side !== t.side) {
        const d = dist(o, t);
        if (d < nd) {
          nd = d;
          near = o;
        }
      }
    if (near && (Math.abs(near.y - RIVER) > 20 || Math.abs(near.x - t.x) < 24)) {
      gx = near.x;
      gy = near.y;
    }
    const dx = gx - t.x,
      dy = gy - t.y,
      L = Math.hypot(dx, dy) || 1,
      sp =
        (t.boss ? 10 : spdOf(t.hp)) *
        dt *
        (t.rush > 0 ? 1.9 : 1) *
        (t.slow > 0 ? 0.5 : 1) *
        (t.fly > 0 ? 7 : 1) *
        (G.co && G.co.inf.mod === 'maree' && Math.abs(t.y - RIVER) < 30 ? 0.45 : 1),
      nx = t.x + (dx / L) * sp,
      ny = t.y + (dy / L) * sp;
    if (
      T.some(
        o =>
          o !== t &&
          o.side === t.side &&
          Math.hypot(o.x - nx, o.y - ny) < o.r + t.r - 3 &&
          (o.x - t.x) * dx + (o.y - t.y) * dy > 0
      )
    )
      continue;
    t.x = nx;
    t.y = ny;
    t.dx = dx / L;
    t.moving = true;
  }
  for (const t of T)
    if (t.hp <= 0.01) {
      t.dead = true;
      const f = t.foe;
      if (t.boss && G.co && !G.co.res) {
        G.co.res = 'win';
        G.shake = reduce ? 0 : 12;
        float(t.x, t.y - 50, `${G.co.inf.foe.n} est vaincu !`, '#FFD873', 2.2, 20);
        for (let i = 0; i < 40; i++)
          G.parts.push({
            x: t.x,
            y: t.y - 10,
            vx: rand(-170, 170),
            vy: rand(-220, -30),
            life: 1,
            max: 1,
            col: i % 2 ? '#B48BE6' : '#FFE08A',
            r: rand(2, 4),
            g: 300
          });
      }
      if (f && f.hp > 0.01) {
        f.hp = Math.round(f.hp);
        float(f.x, f.y - f.r - 34, `${f.fs} − ${t.fs} = ${f.hp}`, '#fff', 1.6, 14);
      } else if (f && t.side === 'p' && f.hp <= 0.01 && !t.perfect)
        float((t.x + f.x) / 2, t.y - 30, 'égalité !', '#fff', 1.3, 14, true);
      if (t.atk && !t.foe)
        float(t.atk.x, t.atk.y - t.atk.h - 40, '−' + Math.round(t.dealt), '#FFD2CC', 1.3, 16);
      dust(t.x, t.y + t.r * 0.6, 10);
      for (let i = 0; i < 6; i++)
        G.parts.push({
          x: t.x,
          y: t.y,
          vx: rand(-60, 60),
          vy: rand(-90, -20),
          life: 0.5,
          max: 0.5,
          col: TEAM[t.side].c,
          r: rand(1.5, 3),
          g: 240
        });
      sfx('pop');
    }
  G.troops = T.filter(t => !t.dead);
  for (const o of G.towers) o.hit = Math.max(0, o.hit - dt);
  if (G.co && G.co.res && !G.ended) end();
  if (G.t <= 0 && !G.ended) {
    if (G.co && !G.co.res) G.co.res = 'lose';
    end();
  }
}
// Contre parfait : la troupe posée pile à la même valeur annule l'autre et rembourse son élixir
function perfect(a, b, late) {
  a.hp = b.hp = 0;
  a.perfect = b.perfect = true;
  const c = late.a + late.b,
    S = G[late.side];
  if (late.own === 'g') netSend('refund', { c });
  else S.el = Math.min(MAXE, S.el + c);
  if (G.net === 'host' && late.side === 'e' && !G.co) netSend('refund', { c });
  if (late.side === 'p') G.perfect++;
  const mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2;
  for (let i = 0; i < 26; i++) {
    const an = rand(0, 6.28),
      v = rand(60, 170);
    G.parts.push({
      x: mx,
      y: my - 8,
      vx: Math.cos(an) * v,
      vy: Math.sin(an) * v * 0.7,
      life: 0.7,
      max: 0.7,
      col: i % 2 ? '#FFE08A' : '#FFFFFF',
      r: rand(1.5, 3.2),
      g: 120
    });
  }
  float(mx, my - 40, 'Contre parfait !', '#FFD873', 1.9, 18);
  float(mx, my - 20, `${a.fs} = ${b.fs} · +${c} élixir`, '#fff', 1.9, 14);
  sfx('perfect');
}
function destroy(tw, by) {
  tw.alive = false;
  tw.hp = 0;
  const w = G[by];
  w.crowns = tw.king ? 3 : Math.min(3, w.crowns + 1);
  towerFx(tw);
  if (G.co) {
    if (tw.side === 'e') weaken(tw);
    else if (tw.king) {
      G.co.res = 'lose';
      end();
    }
    return;
  }
  if (tw.king) end();
}
function towerFx(tw) {
  G.shake = reduce ? 0 : 9;
  sfx('boom');
  for (let i = 0; i < 34; i++)
    G.parts.push({
      x: tw.x + rand(-14, 14),
      y: tw.y - rand(0, 40),
      vx: rand(-150, 150),
      vy: rand(-220, -40),
      life: rand(0.6, 1.1),
      max: 1.1,
      col: i % 3 ? '#EFE9DC' : TEAM[tw.side].c,
      r: rand(2, 4.5),
      g: 420
    });
  for (let i = 0; i < 12; i++)
    G.parts.push({
      x: tw.x + rand(-16, 16),
      y: tw.y - rand(0, 30),
      vx: rand(-20, 20),
      vy: rand(-50, -15),
      life: 1.4,
      max: 1.4,
      col: '#E9E4DA',
      r: rand(7, 12),
      smoke: 1
    });
  float(tw.x, tw.y - 56, tw.king ? 'Château du roi !' : 'Château détruit !', '#FFD873', 1.8, 17, true);
}
function end() {
  if (G.ended) return;
  G.ended = true;
  if (G.net === 'host') {
    G.outfx = [];
    netSend('end', { s: snap() });
  }
  if (G.demo)
    setTimeout(() => {
      if (mode === 'menu') newGame(true);
    }, 2600);
  else {
    closePad();
    setTimeout(showOver, 1300);
  }
}
