// Les troupes (taille, vitesse, apparition) et le javelot après 3 bonnes réponses.

const rOf = P => 10 + Math.sqrt(Math.max(P, 1)) * 0.72;
// Vitesse : chaque nombre a la sienne, plus il est grand plus il est lent (4 file, 81 avance comme un mur).
// Elle suit le nombre actuel : un 56 qui sort d'un combat avec 14 repart bien plus vite.
const spdOf = P => Math.max(12, Math.min(72, 90 - 17.5 * Math.log(Math.max(1, P))));
const SPN = ['très rapide', 'rapide', 'moyen', 'lent', 'très lent'];
const spdK = P => (P <= 9 ? 0 : P <= 20 ? 1 : P <= 35 ? 2 : P <= 56 ? 3 : 4);
const spdTag = P => `<span class="sp s${spdK(P)}">${SPN[spdK(P)]}</span>`;
const spawnPos = (side, lane) => ({ x: LANES[lane], y: side === 'p' ? 392 : 172 });
// bo : le bonus de force d'un calcul fragile réussi (16-interface.js)
function spawn(side, lane, a, b, quiet, mirror, bo = 0) {
  const P = a * b + bo,
    pos = spawnPos(side, lane);
  let y = pos.y;
  if (G.troops.some(o => o.side === side && Math.abs(o.x - pos.x) < 30 && Math.abs(o.y - y) < 24))
    y += side === 'p' ? 14 : -14;
  const t = {
    id: ++G.id,
    side,
    lane,
    a,
    b,
    x: pos.x + rand(-3, 3),
    y,
    hp: P,
    max: P,
    r: rOf(P),
    ph: rand(0, 6),
    born: 0,
    flash: 0,
    dx: 0,
    dealt: 0,
    mirror: !!mirror
  };
  G.troops.push(t);
  // brouillard et ninja : on ne dévoile pas le nombre ennemi
  const hide = side === 'e' && G.co && (G.co.inf.mod === 'brume' || G.co.inf.pow === 'ninja');
  if (!quiet) {
    dust(t.x, t.y + t.r * 0.6, 14);
    if (!hide)
      float(
        t.x,
        t.y - t.r - 34,
        CL_OP === 'x' ? `${a} × ${b} = ${a * b}${bo ? ` +${bo}` : ''}` : `${P}`,
        '#fff',
        1.7,
        15
      );
    sfx('spawn');
  }
  return t;
}
function targetTower(t) {
  const foe = t.side === 'p' ? 'e' : 'p',
    lt = G.towers.find(o => o.side === foe && o.lane === t.lane);
  return lt && lt.alive ? lt : G.towers.find(o => o.side === foe && o.king);
}
// ---------- javelot : 3 bonnes réponses d'affilée = un javelot sur le château ennemi le plus abîmé ----------
const JAV = 12;
function javTarget(s) {
  if (G.co && s === 'p') {
    const b = G.troops.find(t => t.boss);
    if (b) return b;
  }
  const foe = s === 'p' ? 'e' : 'p',
    L = G.towers.filter(o => o.side === foe && o.alive && !o.king).sort((a, b) => a.hp - b.hp);
  return L[0] || G.towers.find(o => o.side === foe && o.king && o.alive);
}
// visual : chez l'invité en ligne, le javelot est seulement dessiné ; les dégâts viennent de l'hôte
function javelin(s, visual) {
  if (G.ended) return;
  const tw = javTarget(s),
    k = G.towers.find(o => o.side === s && o.king);
  if (!tw || !k) return;
  G.javs.push({ x0: k.x, y0: k.y - 34, tw, t: 0, dur: 0.75, side: s, visual });
  sfx('jav');
}
function javHit(j) {
  const tw = j.tw;
  sfx('thud');
  G.shake = reduce ? 0 : Math.max(G.shake, 4);
  for (let i = 0; i < 16; i++)
    G.parts.push({
      x: tw.x + rand(-8, 8),
      y: tw.y - 26,
      vx: rand(-110, 110),
      vy: rand(-150, -30),
      life: 0.55,
      max: 0.55,
      col: i % 2 ? '#FFE9A0' : '#EFE9DC',
      r: rand(1.5, 3.2),
      g: 380
    });
  if (j.visual || G.net === 'guest' || G.ended) return;
  if (tw.boss) {
    if (!G.troops.includes(tw)) return;
    tw.hp = Math.max(0, tw.hp - JAV);
    tw.flash = 1;
    float(tw.x, tw.y - tw.r * 2.2, `javelot −${JAV}`, '#FFD873', 1.4, 15);
    return;
  }
  if (!tw.alive) return;
  tw.hp = Math.max(0, tw.hp - JAV);
  tw.hit = 0.2;
  float(tw.x, tw.y - 58, `javelot −${JAV}`, '#FFD873', 1.4, 15);
  if (tw.hp <= 0.01) destroy(tw, j.side);
}
