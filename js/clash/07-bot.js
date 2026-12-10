// Le bot : choix des cartes et du couloir selon le niveau.

function bestPair(S, need, limit, exact) {
  let best = null;
  const h = S.hand;
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      const a = h[i],
        b = h[j],
        P = a * b,
        c = a + b;
      if (c > limit) continue;
      const sc = P === exact ? 3000 - c : need > 0 ? (P >= need ? 1000 - c * 10 + P * 0.01 : P) : P * 10 - c;
      if (!best || sc > best.sc) best = { i, j, a, b, P, cost: c, sc };
    }
  return best;
}
function ai(s, dt) {
  const A = G.ai[s];
  if (!A || G.ended) return;
  A.cd -= dt;
  if (A.cd > 0) return;
  const cfg = A.cfg;
  A.cd = cfg.think * rand(0.7, 1.3);
  if (G.pend.some(q => q.side === s)) return;
  const S = G[s],
    foe = s === 'p' ? 'e' : 'p',
    home = y => (s === 'e' ? y < RIVER + 50 : y > RIVER - 50),
    thr = [0, 0],
    def = [0, 0],
    cnt = [0, 0],
    one = [0, 0];
  for (const t of G.troops) {
    const l = t.x < W / 2 ? 0 : 1;
    if (t.side === foe && home(t.y)) {
      thr[l] += t.hp;
      cnt[l]++;
      one[l] = Math.round(t.hp) === t.max ? t.max : 0;
    } else if (t.side === s && home(t.y)) def[l] += t.hp;
  }
  let lane = -1,
    need = 0;
  for (const l of [0, 1]) {
    const n = thr[l] - def[l];
    if (n > need) {
      need = n;
      lane = l;
    }
  }
  // temps avant que la menace arrive : un gros soldat lent laisse le temps de jouer ailleurs
  let eta = 99;
  if (lane >= 0) {
    const ty = s === 'e' ? 120 : 446;
    for (const t of G.troops)
      if (t.side === foe && (t.x < W / 2 ? 0 : 1) === lane && home(t.y))
        eta = Math.min(eta, Math.abs(t.y - ty) / spdOf(t.hp));
  }
  if (!(lane >= 0 && eta < 4) && Math.random() < (cfg.smart || 0) && smartMove(s, A, S, lane, eta)) return;
  if (lane >= 0 && Math.random() < cfg.react) {
    const ex = cnt[lane] === 1 && !def[lane] && Math.random() < (cfg.perfect || 0) ? one[lane] : 0;
    const p = bestPair(S, need + 1, S.el, ex);
    if (p && (p.P >= need || S.el >= MAXE - 3)) aiPlay(s, p, lane);
    return;
  }
  if (S.el >= Math.min(MAXE - 1, rand(11, 19))) {
    const p = bestPair(S, 0, S.el);
    if (p) {
      const l = pickLane(s);
      aiPlay(s, p, l);
      if (p.P >= 40) A.push = { lane: l, at: G.t - rand(1.2, 2.5) };
    }
  }
}
// ---------- le bot joue avec la vitesse (petits = rapides, gros = lents) ----------
function pairWhere(S, lim, ok, score) {
  let best = null;
  const h = S.hand;
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      const a = h[i],
        b = h[j];
      if (!(a > 0 && b > 0)) continue;
      const P = a * b,
        c = a + b;
      if (c > lim || !ok(P, c)) continue;
      const sc = score(P, c);
      if (!best || sc > best.sc) best = { i, j, a, b, P, cost: c, sc };
    }
  return best;
}
function laneTarget(s, l) {
  const foe = s === 'p' ? 'e' : 'p',
    tw = G.towers.find(o => o.side === foe && o.lane === l);
  return tw && tw.alive ? tw : G.towers.find(o => o.side === foe && o.king && o.alive);
}
// soldats adverses qui gardent leur moitié de terrain dans ce couloir
function guard(s, l) {
  const foe = s === 'p' ? 'e' : 'p';
  return G.troops
    .filter(
      t =>
        t.side === foe && (t.x < W / 2 ? 0 : 1) === l && (foe === 'p' ? t.y > RIVER - 30 : t.y < RIVER + 30)
    )
    .reduce((a, t) => a + t.hp, 0);
}
function smartMove(s, A, S, thrLane, eta) {
  // 1. achever un château presque détruit avec un petit soldat rapide, juste assez fort
  for (const l of [0, 1]) {
    const tw = laneTarget(s, l);
    if (!tw || tw.hp > 45 || guard(s, l) > 4) continue;
    const p = pairWhere(
      S,
      S.el,
      P => P >= tw.hp + 2,
      P => -P
    );
    if (p) {
      aiPlay(s, p, l);
      return true;
    }
  }
  // 2. escorte : des soldats rapides juste derrière un gros soldat lent
  if (A.push) {
    if (G.t < A.push.at - 6) A.push = null;
    else if (G.t <= A.push.at) {
      const p = pairWhere(
        S,
        S.el,
        P => P >= 8 && P <= 30,
        (P, c) => P - c
      );
      if (p) {
        aiPlay(s, p, A.push.lane);
        A.push = null;
        return true;
      }
    }
  }
  // 3. contre-attaque : la menace est lente et encore loin, on frappe vite dans l'autre couloir
  if (thrLane >= 0 && eta > 7 && S.el >= 14 && guard(s, 1 - thrLane) < 10) {
    const p = pairWhere(
      S,
      9,
      P => P >= 10 && P <= 30,
      (P, c) => P - c * 2
    );
    if (p) {
      aiPlay(s, p, 1 - thrLane);
      return true;
    }
  }
  return false;
}
function aiPlay(s, p, lane) {
  const S = G[s];
  if (G.co && G.co.inf.mod === 'pont') lane = 0;
  S.el -= p.cost;
  useCards(S, p.i, p.j);
  G.pend.push({ side: s, kind: 'troop', lane, a: p.a, b: p.b, t: rand(...G.ai[s].cfg.delay) });
}
function pickLane(s) {
  const L = G.towers.filter(o => o.side !== s && !o.king && o.alive);
  if (!L.length || Math.random() < 0.3) return (Math.random() * 2) | 0;
  L.sort((a, b) => a.hp - b.hp);
  return L[0].lane;
}
