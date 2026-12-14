// Sauvegarde du jeu (clash-tables-v1), niveau du bot, lien avec les calculs de l'app et tirage des cartes.

const STK = 'clash-tables-v1';
let ST = {
  diff: 'adapt',
  muted: false,
  wins: 0,
  played: 0,
  miss: {},
  lvl: 0.35,
  rh: 2.6,
  v: 2,
  ow: 0,
  op: 0,
  boss: 1,
  story: null
};
try {
  const o = JSON.parse(localStorage.getItem(STK)) || {};
  if (!o.v) o.diff = 'adapt';
  Object.assign(ST, o, { v: 2 });
} catch (e) {}
if (!DIFF[ST.diff]) ST.diff = 'adapt';
// mode histoire : top = dernier niveau débloqué ; l'ancien « niveau du boss » sert de point de départ
if (!ST.story || typeof ST.story !== 'object') ST.story = { top: Math.max(1, ST.boss | 0), stars: {} };
if (!ST.story.stars) ST.story.stars = {};
const lerp = (a, b, t) => a + (b - a) * t;
// Bot « à ton rythme » : L va de 0 (apprenti) à 1 (champion) ; il met à peu près ton temps de réponse pour calculer
function tuneBot(cfg, L) {
  const A = DIFF.apprenti,
    C = DIFF.champion;
  for (const k of ['smart', 'perfect', 'think', 'regen', 'err', 'react']) cfg[k] = lerp(A[k], C[k], L);
  const d = Math.max(0.5, Math.min(3.2, ST.rh * lerp(1.3, 0.8, L)));
  cfg.delay = [d * 0.75, d * 1.25];
  return cfg;
}
const saveST = () => {
  try {
    localStorage.setItem(STK, JSON.stringify(ST));
  } catch (e) {}
};
// ---------- lien avec l'app Tables : mêmes niveaux de calculs et même streak ----------

// mêmes règles que l'app : juste et rapide = +1 niveau (une fois par jour), juste mais lent = niveau 1 au moins, erreur = niveau 0
function appRecord(a, b, ok, ms) {
  if (!(a >= 1 && b >= 1 && a <= 15 && b <= 15)) return;
  const S = appLoad(),
    T = dkey();
  S.facts = S.facts || {};
  wkLog(S, a, b, ok, ms); // pour le bilan de la semaine
  const f = S.facts[ck(a, b)] || (S.facts[ck(a, b)] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    if (f.up !== T) {
      const lv = ms > 6000 ? Math.max(f.box ?? 0, 1) : Math.min(5, (f.box ?? 0) + 1);
      f.box = lv;
      f.up = T;
      f.next = dkey(IV[lv]);
    }
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = T;
    f.src = 'Clash des Tables';
    f.eday = T;
  }
  appSave(S);
}

// Les cartes tombent plus souvent sur les chiffres de tes calculs fragiles
function weights(flat, cmax = 9) {
  const w = {};
  for (let d = 2; d <= cmax; d++) w[d] = d > 9 ? 1.3 : 1; // les grandes cartes, toutes neuves, sortent un peu plus souvent
  if (flat) return w;
  const add = (k, v) => {
    const [a, b] = k.split('x').map(Number);
    if (a >= 2 && a <= cmax && b >= 2 && b <= cmax) {
      w[a] += v;
      w[b] += v;
    }
  };
  let app = null;
  try {
    app = JSON.parse(localStorage.getItem('tables-du-jour-v1'));
  } catch (e) {}
  if (app && app.facts)
    for (const [k, f] of Object.entries(app.facts))
      add(k, (f.box == null ? 0.15 : Math.max(0, 3 - f.box) * 0.2) + Math.min(f.w || 0, 6) * 0.12);
  for (const [k, n] of Object.entries(ST.miss)) add(k, Math.min(n, 5) * 0.35);
  return w;
}
function pick(w) {
  let tot = 0;
  for (const d in w) tot += w[d];
  let r = Math.random() * tot;
  for (const d in w) {
    r -= w[d];
    if (r <= 0) return +d;
  }
  return 9;
}
// cartes spéciales (joueur seulement) : Joker = 0, Miroir = -1, une seule de chaque à la fois
function drawFor(s) {
  if (s.joker) {
    const has = v => s.hand.includes(v) || s.next === v;
    if (s.jok && Math.random() < 0.3 && s.hand.filter(v => v === 0).length < 2) return 0;
    if (!has(0) && Math.random() < 0.08) return 0;
    if (!has(MIR) && Math.random() < 0.08) return MIR;
  }
  let d;
  for (let i = 0; i < 6; i++) {
    d = pick(s.w);
    if (s.hand.filter(x => x === d).length + (s.next === d ? 1 : 0) < 2) break;
  }
  return d;
}
function mkSide(w, joker) {
  const s = { el: 8, hand: [], next: null, w, crowns: 0, joker };
  for (let i = 0; i < 4; i++) s.hand.push(drawFor(s));
  s.next = drawFor(s);
  return s;
}
function useCards(s, ...ix) {
  for (const x of ix) {
    s.hand[x] = s.next;
    s.next = drawFor(s);
  }
}
const hv = (s, i) => s.hand[i]; // le Joker, une fois choisi, devient pour de bon une carte de ce chiffre
// Miroir : les façons d'écrire N avec deux cartes (2 à 9), la moins chère d'abord
const facs = N => {
  const r = [];
  for (let a = 2; a <= 9; a++) if (N % a === 0 && N / a >= a && N / a <= 9) r.push([a, N / a]);
  return r.sort((x, y) => x[0] + x[1] - y[0] - y[1]);
};
