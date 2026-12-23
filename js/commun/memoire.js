// La mémoire de la personne qui apprend (lot B) : pour chaque calcul, combien de temps il tient en tête, et pourquoi on se trompe.
// Chargé par l'app et par tous les jeux, juste après operations.js. opRecord (operations.js) appelle memNote.
//
// B2 · Une mémoire par calcul (modèle de type FSRS, simplifié et local) :
//   - s (stabilité, en jours) : le temps au bout duquel on a encore 90 % de chances de retrouver le calcul ;
//   - df (difficulté, 1 à 10) : monte à chaque erreur, baisse un peu à chaque réussite rapide ;
//   - lr : le dernier jour où on l'a revu.
//   La chance de s'en souvenir aujourd'hui (memR) baisse avec le temps : R = 1 / (1 + jours / (9 s)).
//   Une réussite rapide un autre jour fait grandir s, d'autant plus que le calcul était près d'être oublié.
//   Juste mais lent : s grandit peu (on le revoit plus tôt). Une erreur : s retombe, on le revoit aujourd'hui.
//   On garde les anciens champs box (0 à 5) et next (jour de la prochaine révision), calculés à partir de s :
//   le parcours, les étoiles, la carte des calculs et les jeux continuent de les lire.
//
// B1 · Chaque erreur est classée (memType) et gardée avec le calcul (f.et : nombre d'erreurs par type, f.lt :
//   le dernier type) et dans le journal S.errs (calcul, réponse donnée, type, temps, jeu, jour ; 300 au plus).
//
// B3 · Les calculs liés : 7 × 8 et 8 × 7 ont la même clé (ck), donc la même mémoire ; dans La Pêche, 56 ÷ 8 est
//   noté sur 7 × 8. La division (lot C) a ses propres calculs (« 56:8 ») : celui dont la multiplication est déjà
//   bien sue démarre avec une meilleure mémoire (memNote). On garde le sens de chaque réponse (f.or) pour repérer le calcul miroir pas fait,
//   et les confusions entre deux calculs (S.conf) pour repérer les paires qui se gênent.

const MEM = {
  K: 2, // force de la croissance après une réussite rapide
  GMAX: 4, // au plus ×4 d'un coup
  SLOW: 0.3, // juste mais lent : 30 % de la croissance
  SMAX: 180, // jours
  PAIR: 2 // une paire se gêne à partir de 2 confusions
};
// les types d'erreur, en mots simples (Progrès, atelier, canard) : n = le nom, kid = ce qui se passe, aide = ce qui aide
const ERRT = {
  voisine: {
    n: 'Table voisine',
    kid: 'Tu prends le résultat juste à côté dans la table.',
    aide: 'Compare les deux calculs côte à côte : 7 × 9, c’est 7 × 8 plus 7.'
  },
  signe: {
    n: 'Opération confondue',
    kid: 'Tu as fait une autre opération.',
    aide: 'Regarde bien le signe avant de répondre : ×, + ou −.'
  },
  inverse: {
    n: 'Chiffres inversés',
    kid: 'Les deux chiffres de la réponse sont échangés.',
    aide: 'Dis le nombre dans ta tête : cinquante-six, c’est 5 dizaines et 6 unités.'
  },
  miroir: {
    n: 'Calcul miroir',
    kid: 'Tu le sais dans un sens, pas encore dans l’autre.',
    aide: '7 × 8 et 8 × 7, c’est le même rectangle tourné : la réponse est la même.'
  },
  retenue: {
    n: 'Retenue oubliée',
    kid: 'La retenue est passée à la trappe.',
    aide: 'Quand les unités dépassent 10, la dizaine bouge de 1.'
  },
  unpres: {
    n: 'À 1 près',
    kid: 'Tu t’arrêtes une case trop tôt ou trop tard.',
    aide: 'Pars d’un calcul que tu connais bien, puis avance pas à pas.'
  },
  reste: {
    n: 'Le reste',
    kid: 'Le reste est trop grand, ou le nombre de fois est faux.',
    aide: 'Le reste est toujours plus petit que le nombre qui divise : sinon, il rentre encore une fois.'
  },
  paire: {
    n: 'Calculs qui se mélangent',
    kid: 'Deux calculs se mélangent dans ta tête.',
    aide: 'On les travaille ensemble, l’un après l’autre, jusqu’à bien les séparer.'
  },
  lent: {
    n: 'Juste mais lent',
    kid: 'Tu trouves, mais en comptant.',
    aide: 'Rejoue-les souvent et vite : ils finiront par venir tout seuls.'
  },
  autre: {
    n: 'Pas encore su',
    kid: 'Ce calcul n’est pas encore bien rangé.',
    aide: 'Il reviendra dans tes révisions.'
  }
};

const memDay = d => Math.round(Date.parse(d + 'T12:00:00Z') / 864e5);
const memDays = (a, b) => memDay(b) - memDay(a);
const memClamp = (x, a, b) => Math.max(a, Math.min(b, x));
const memRev = v =>
  v >= 10 && v < 100 && v % 10 && Math.floor(v / 10) !== v % 10 ? (v % 10) * 10 + Math.floor(v / 10) : -1;

// niveau 0 à 5 à partir de la stabilité (mêmes paliers que les anciennes boîtes : 1, 2, 4, 7, 14 jours)
const memBox = s => (s < 0.85 ? 0 : s < 1.8 ? 1 : s < 3.5 ? 2 : s < 6.5 ? 3 : s < 13 ? 4 : 5);

// un calcul noté avec l'ancien système (boîtes) reçoit une mémoire qui lui correspond
function memInit(f, T) {
  if (f.s != null || f.box == null) return f;
  f.s = [0.5, 1.2, 2.5, 5, 9, 16][f.box];
  f.lr = f.up || (f.next ? wkAdd(f.next, -IV[f.box]) : T);
  if (memDays(f.lr, T) < 0) f.lr = T;
  f.df = memClamp(5 + Math.min(f.w || 0, 6) * 0.4, 1, 10);
  return f;
}
// la chance de retrouver ce calcul aujourd'hui (0 à 1) ; 0 s'il n'a jamais été su
function memR(f, T) {
  if (!f || f.s == null) return 0;
  const r = 1 / (1 + Math.max(0, memDays(f.lr || T, T)) / (9 * f.s));
  return f.box === 0 ? Math.min(r, 0.3) : r;
}
// une révision : res = 'fast' (juste et rapide), 'slow' (juste mais lent, ou découverte guidée), 'err'
function memReview(f, res, T) {
  const D = f.df ?? 5;
  if (res === 'err') {
    // un calcul bien su (8 jours et plus) : une faute, c'est souvent un moment d'inattention. Il retombe à quelques
    // jours (3 au plus) et revient demain, au lieu de repartir de zéro (audit v93 : « une seule faute efface tout »).
    const well = f.s != null && f.s >= 8;
    f.df = memClamp(D + (well ? 0.6 : 1.2), 1, 10);
    f.s = f.s == null ? 0.4 : well ? Math.min(3, f.s * 0.25) : memClamp(f.s * 0.25, 0.3, 0.8);
    f.lr = T;
    f.up = null; // une réussite plus tard dans la journée le remet en route
    f.box = well ? 1 : 0;
    f.next = well ? wkAdd(T, 1) : T;
    return;
  }
  if (f.s == null) {
    // première réussite
    f.s = res === 'fast' ? 1.2 : 0.9;
    f.df = res === 'fast' ? 4.5 : 5.5;
  } else if (f.up === T)
    return; // une seule révision compte par jour (c'est l'espacement qui fait retenir)
  else if (memDays(f.lr || T, T) <= 0) {
    f.s = Math.max(f.s, 0.9); // rattrapé le jour même de l'erreur : on le revoit demain
  } else {
    const R = memR(Object.assign({}, f, { box: 1 }), T),
      g = Math.min(MEM.GMAX, MEM.K * (11 - D) * Math.pow(f.s, -0.15) * (Math.exp(1.06 * (1 - R)) - 1));
    f.s = Math.min(MEM.SMAX, f.s * (1 + (res === 'fast' ? g : g * MEM.SLOW)));
    f.df = memClamp(D + (res === 'fast' ? -0.3 : 0.3), 1, 10);
  }
  f.lr = T;
  f.up = T;
  f.box = memBox(f.s);
  f.next = wkAdd(T, Math.max(1, Math.round(f.s)));
}

// ---------- B1 : le type d'une erreur ----------
// op, a, b : le calcul dans le sens où il était affiché ; g : la réponse donnée (null si on ne la connaît pas) ;
// ori : 0 si affiché petit × grand, 1 sinon (-1 : sans objet)
// rest : la division avec un reste (rp : c'est le reste qui était demandé)
function memType(op, a, b, g, f, ori, rest, rp) {
  if (op === 'x' && f && f.or && ori >= 0 && f.or[1 - ori] === 1 && f.or[ori] !== 1 && f.ok > 0)
    return 'miroir';
  if (g == null || isNaN(g)) return 'autre';
  const v = opCalc(op, a, b);
  if (op === ':') {
    if (rest) {
      if (rp) return g >= b ? 'reste' : Math.abs(g - (a % b)) === 1 ? 'unpres' : 'autre';
      return g === v - 1 || g === v + 1 ? 'reste' : 'autre';
    }
    if (g === v - 1 || g === v + 1) return 'voisine'; // 56 ÷ 8 = 6 : c'est 48 ÷ 8
    if (g === a - b || g === a + b || g === a * b) return 'signe';
    if (g === memRev(v)) return 'inverse';
    return 'autre';
  }
  if (op === 'x') {
    if (g === a + b || g === Math.abs(a - b)) return 'signe';
    if (g === memRev(v)) return 'inverse';
    if ([(a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1)].includes(g)) return 'voisine';
    return 'autre';
  }
  if ((op === '+' && g === Math.abs(a - b)) || (op === '-' && g === a + b)) return 'signe';
  if (g === memRev(v)) return 'inverse';
  if ([10, 100, 1000].includes(Math.abs(g - v)) && opCarry(op, a, b, Math.abs(g - v))) return 'retenue';
  if (Math.abs(g - v) === 1) return 'unpres';
  return 'autre';
}
// la multiplication confondue avec a × b (même table, autre ligne), ou null
function memOther(a, b, g) {
  if (a < 2 || b < 2) return null; // × 1 : pas de vraie confusion entre deux lignes de table
  for (const [x, y] of [
    [a, b],
    [b, a]
  ])
    if (x >= 2 && g % x === 0 && g / x !== y && g / x >= 2 && g / x <= 15) return ck(x, g / x);
  return null;
}
// « 7 × 8 », « 47 + 38 », « 63 − 28 » → { a, b, op } (pour retrouver la bonne réponse d'une erreur du journal)
function opParse(q) {
  const m = String(q).match(/^(\d+) ([×+−÷]) (\d+)$/);
  return m
    ? { a: +m[1], b: +m[3], op: { '×': 'x', '+': '+', '−': '-', '÷': ':' }[m[2]] }
    : { a: 0, b: 0, op: 'x' };
}
const memPairKey = (k1, k2) => [k1, k2].sort().join('|');
// le journal de la partie en cours (D2, memRunStart) : chaque réponse notée y est ajoutée, sinon null
let MEM_RUN = null;

// ---------- noter une réponse : appelé par opRecord ----------
// it : comment le calcul était montré ({ rest, rp } pour une division avec un reste)
function memNote(S, f, k, op, a, b, ok, ms, src, slowAll, g, T, it = {}) {
  memInit(f, T);
  const fresh = f.s == null;
  const ori = op === 'x' && a !== b ? (a < b ? 0 : 1) : -1,
    slow = slowAll || ms > opSlow(k) * 1000;
  if (ok) {
    if (!slowAll && ms) f.sl = slow ? (f.sl || 0) + 1 : 0; // juste mais lent, plusieurs fois de suite
    memReview(f, slow ? 'slow' : 'fast', T);
    // B3 : 56 ÷ 8 s'appuie sur 7 × 8 ; si la multiplication est bien sue, la division démarre plus solide
    if (fresh && !slow && op === ':' && !isSkill(k)) {
      const m = S.facts[ck(b, a / b)];
      if (m && m.box >= 3) {
        f.s = 2;
        f.box = memBox(f.s);
        f.next = wkAdd(T, 2);
      }
    }
    // une réussite rapide un autre jour que la confusion : la paire se démêle
    if (!slow && S.conf)
      for (const [pk, c] of Object.entries(S.conf))
        if (c.d < T && pk.split('|').includes(k) && (c.n -= 0.5) <= 0) delete S.conf[pk];
    if (MEM_RUN) MEM_RUN.push({ k, op, a, b, ok, slow, rp: !!it.rp });
  } else {
    let ty = memType(op, a, b, g, f, ori, it.rest, it.rp);
    if (op === 'x' && g != null && !isNaN(g)) {
      const o = memOther(a, b, g);
      if (o) {
        S.conf = S.conf || {};
        const pk = memPairKey(k, o),
          c = S.conf[pk] || (S.conf[pk] = { n: 0, d: T });
        c.n++;
        c.d = T;
        if (c.n >= MEM.PAIR && ty === 'autre') ty = 'paire';
      }
    }
    f.et = f.et || {};
    f.et[ty] = (f.et[ty] || 0) + 1;
    f.lt = ty;
    S.errs = (S.errs || []).concat({
      k,
      q: `${a} ${OPSYM[op]} ${b}`, // le calcul tel qu'il était affiché
      g: g == null || isNaN(g) ? null : g,
      v: it.rp ? a % b : opCalc(op, a, b), // la bonne réponse
      ty,
      ms: Math.round(ms || 0),
      src,
      d: T
    });
    if (S.errs.length > 300) S.errs = S.errs.slice(-300);
    if (MEM_RUN) MEM_RUN.push({ k, op, a, b, ok, g: g == null || isNaN(g) ? null : g, ty, rp: !!it.rp });
    memReview(f, 'err', T);
  }
  if (ori >= 0) (f.or = f.or || [])[ori] = ok ? 1 : 0;
}

// ---------- pour le programme du jour ----------
// les paires qui se gênent encore : [[clé1, clé2, n], …], les plus fréquentes d'abord
const memPairs = S =>
  Object.entries(S.conf || {})
    .filter(([, c]) => c.n >= MEM.PAIR)
    .sort((x, y) => y[1].n - x[1].n)
    .map(([pk, c]) => [...pk.split('|'), c.n]);
// les types d'erreur des 14 derniers jours (ou des 14 d'avant : from = 14) : [[type, nombre], …], les plus fréquents
// d'abord ; keep(clé) choisit les calculs (ceux de l'opération choisie, par exemple)
function memTypes(S, T, days = 14, keep = () => true, from = 0) {
  const n = {};
  for (const e of S.errs || []) {
    const d = memDays(e.d, T);
    if (d >= from && d < from + days && e.ty !== 'autre' && keep(e.k)) n[e.ty] = (n[e.ty] || 0) + 1;
  }
  return Object.entries(n).sort((x, y) => y[1] - x[1]);
}

// ---------- D1 · le jeu qui aide, selon ce qui coince ----------
// Chaque jeu vise un ou plusieurs types d'erreur (cahier des charges, lot D). ops : les opérations où il les travaille.
// mis : il sait jouer une partie confiée par le programme du jour (lien-app.js).
const JEUX = {
  rect: {
    n: 'Rectangles',
    href: 'rectangles.html',
    ops: ['x', ':'],
    mis: true,
    aide: 'Rectangles montre chaque calcul en cases : on le tourne, on le coupe, on lui ajoute une rangée.'
  },
  bulles: {
    n: 'Bulles',
    href: 'bulles.html',
    ops: ['x', '+', '-', ':'],
    mis: true,
    aide: 'Bulles cache la bonne réponse parmi celles qui lui ressemblent : tu apprends à ne plus t’y faire prendre.'
  },
  peche: {
    n: 'La Pêche',
    href: 'peche.html',
    ops: ['x', ':'],
    mis: true,
    aide: 'La Pêche fait retrouver vite les deux nombres d’un résultat, dans un sens comme dans l’autre.'
  },
  cache: {
    n: 'Le nombre caché',
    href: 'cache.html',
    ops: ['x', '+', '-', ':'],
    mis: true,
    aide: 'Le nombre caché pose chaque calcul à l’envers : 7 × ? = 56, puis 56 ÷ 7.'
  },
  mur: {
    n: 'Le mur',
    href: 'mur.html',
    ops: ['x', ':'],
    mis: true,
    aide: 'Le mur range chaque résultat à sa place dans sa table : on voit la table comme une suite.'
  },
  vf: {
    n: 'Vrai ou faux',
    href: 'vraifaux.html',
    ops: ['x', '+', '-', ':'],
    mis: true,
    aide: 'Vrai ou faux montre des résultats presque justes : tu apprends à repérer le piège.'
  },
  qop: {
    n: 'Quelle opération ?',
    href: 'operation.html',
    ops: ['x', '+', '-', ':'],
    aide: 'Quelle opération ? fait choisir l’opération avant de calculer : on ne mélange plus + et ×.'
  },
  chasse: {
    n: 'La chasse au nombre',
    href: 'chasse.html',
    ops: ['x', ':'],
    aide: 'La chasse au nombre cherche tous les calculs d’un même résultat : 7 × 8 et 8 × 7 vont ensemble.'
  },
  race: {
    n: 'Canard Race',
    ops: ['x', '+', '-', ':'],
    aide: 'Canard Race fait taper la réponse vite : ce que tu sais devient automatique.'
  },
  phare: {
    n: 'Le Phare',
    href: 'phare.html',
    ops: ['x', '+', '-', ':'],
    aide: 'Le Phare découpe les grands calculs en étapes, retenue comprise.'
  }
};
// pour chaque type d'erreur, les jeux qui aident, du plus utile au moins utile
const JEU_POUR = {
  miroir: ['rect', 'chasse', 'peche'],
  voisine: ['rect', 'mur', 'bulles'],
  paire: ['mur', 'rect', 'bulles'],
  inverse: ['vf', 'bulles'],
  signe: ['vf', 'qop', 'bulles'],
  lent: ['race', 'peche', 'bulles'],
  retenue: ['phare', 'vf', 'bulles'],
  unpres: ['bulles', 'vf', 'phare'],
  reste: ['phare', 'bulles']
};
// dans une opération, un autre ordre quand un jeu y aide mieux : en division, Le nombre caché passe par la
// multiplication (56 ÷ 8, c'est 8 × ? = 56) ; en + et −, il montre le bond et le relie à l'opération inverse
const JEU_POUR_OP = {
  ':': { voisine: ['cache', 'mur', 'rect', 'bulles'], signe: ['cache', 'qop', 'bulles'] },
  '+': { unpres: ['cache', 'bulles', 'phare'], signe: ['cache', 'qop', 'bulles'] },
  '-': { unpres: ['cache', 'bulles', 'phare'], signe: ['cache', 'qop', 'bulles'] }
};
// ce qui coince le plus en ce moment, pour l'opération op (« * » : toutes) : { ty, n, g } ou null.
// Dans l'ordre : les paires qui se mélangent, puis le type d'erreur le plus fréquent des 14 derniers jours
// (2 fois au moins), puis les calculs justes mais lents. g : le premier jeu qui aide et qui marche dans cette opération.
// ok(g) : pour ne garder que certains jeux (ceux qui savent jouer une mission, par exemple).
function memDiag(S, T, op = '*', ok = () => true) {
  const mine = k => op === '*' || keyOp(k) === op,
    pairs = op === '*' || op === 'x' ? memPairs(S).filter(([a, b]) => mine(a) && mine(b)) : [];
  let ty = null,
    n = 0;
  if (pairs.length) [ty, n] = ['paire', pairs.length];
  else {
    const top = memTypes(S, T, 14, mine)[0];
    if (top && top[1] >= 2) [ty, n] = top;
    else {
      const slow = Object.entries(S.facts || {}).filter(([k, f]) => mine(k) && (f.sl || 0) >= 2).length;
      if (slow >= 3) [ty, n] = ['lent', slow];
    }
  }
  if (!ty) return null;
  const g = ((JEU_POUR_OP[op] || {})[ty] || JEU_POUR[ty] || []).find(
    g => (op === '*' || JEUX[g].ops.includes(op)) && ok(g)
  );
  return g ? { ty, n, g } : null;
}

// ---------- D2 · après un jeu : ce qui a progressé ----------
// memRunStart(S) au début d'une partie : une photo de la mémoire, et le journal de la partie (MEM_RUN) se remplit
// à chaque réponse notée (memNote). memLesson(photo, S) à la fin : une phrase qui dit ce que la partie a fait
// progresser (« Tu ne confonds plus 7 × 8 et 7 × 9 »), sinon ce qu'il faut retenir de l'erreur la plus fréquente.
// Rien à dire (aucune erreur, rien qui coinçait avant) : null.
function memRunStart(S) {
  MEM_RUN = [];
  return JSON.parse(JSON.stringify({ conf: S.conf || {}, facts: S.facts || {} }));
}
// ce que la partie a fait progresser sur un calcul qui coinçait (son dernier type d'erreur)
const LESSON = {
  voisine: 'la table voisine ne t’a pas piégé',
  inverse: 'les chiffres sont dans le bon ordre',
  signe: 'la bonne opération, du premier coup',
  retenue: 'la retenue est bien là',
  unpres: 'pile le bon nombre',
  reste: 'le bon reste',
  paire: 'sans le mélanger avec un autre',
  miroir: 'dans les deux sens',
  autre: 'tu l’as retrouvé'
};
function memLesson(B, S) {
  const run = MEM_RUN || [];
  MEM_RUN = null;
  if (!run.length || !B) return null;
  const F = S.facts || {},
    conf = S.conf || {},
    played = new Set(run.map(r => r.k)),
    lab = k => opLabel(k, F[k]),
    win = t => ({ h: 'Ce qui a progressé', t });
  // 1. une paire qui se mélangeait : démêlée, ou en train de l'être
  for (const [pk, c] of Object.entries(B.conf || {})) {
    if (c.n < MEM.PAIR) continue;
    const [k1, k2] = pk.split('|');
    if (!played.has(k1) && !played.has(k2)) continue;
    if (!conf[pk] || conf[pk].n < MEM.PAIR) return win(`Tu ne confonds plus ${lab(k1)} et ${lab(k2)}.`);
    if (conf[pk].n < c.n)
      return win(
        `${lab(k1)} et ${lab(k2)} se mélangent moins : encore une partie un autre jour, et c’est réglé.`
      );
  }
  // 2. les calculs qui coinçaient avant la partie, tous justes pendant la partie
  const good = [];
  for (const k of played) {
    const rs = run.filter(r => r.k === k),
      fb = (B.facts || {})[k],
      fa = F[k];
    if (!fb || !fa || rs.some(r => !r.ok)) continue;
    const fast = rs.some(r => !r.slow);
    // le calcul miroir : su dans un sens avant, dans les deux maintenant
    if (fb.or && fb.or.includes(0) && fb.or.includes(1) && fa.or && fa.or[0] === 1 && fa.or[1] === 1)
      good.push({ k, w: 3 + (fb.err || 0), t: `Tu sais ${lab(k)} dans les deux sens maintenant.` });
    else if (fast && fb.lt && (fb.box ?? 0) <= 1)
      good.push({ k, w: 2 + (fb.err || 0), t: `${cap1(lab(k))} : ${LESSON[fb.lt] || LESSON.autre}.` });
    else if (fast && (fb.sl || 0) >= 2)
      good.push({ k, w: 1, t: `${cap1(lab(k))} est venu vite, sans compter.` });
  }
  if (good.length) {
    good.sort((x, y) => y.w - x.w);
    const more = good.length - 1;
    return win(
      good[0].t +
        (more
          ? ` Et ${more === 1 ? 'un autre calcul' : `${more} autres calculs`} qui coinçai${more === 1 ? 't' : 'ent'} : juste${more === 1 ? '' : 's'} aussi.`
          : '')
    );
  }
  // 3. sinon, ce qu'il faut retenir de l'erreur la plus fréquente de la partie
  const n = {};
  for (const r of run) if (!r.ok && r.ty && r.ty !== 'autre') n[r.ty] = (n[r.ty] || 0) + 1;
  const ty = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
  if (!ty) return null;
  const r = run.find(r => !r.ok && r.ty === ty),
    o = r.op === 'x' && ty === 'voisine' && r.g != null ? memOther(r.a, r.b, r.g) : null;
  if (o)
    return {
      h: 'À retenir',
      t: `${r.a} × ${r.b} = ${r.a * r.b}. ${r.g}, c’est ${lab(o)} : la table voisine.`
    };
  // une division des tables : on repasse par la multiplication (56 ÷ 8 = 7, car 8 × 7 = 56)
  if (r.op === ':' && !r.rp && r.g != null && r.a % r.b === 0)
    return {
      h: 'À retenir',
      t: `${r.a} ÷ ${r.b} = ${r.a / r.b}, car ${r.b} × ${r.a / r.b} = ${r.a}${r.g > 0 ? ` (et ${r.b} × ${r.g} = ${r.b * r.g})` : ''}.`
    };
  return { h: 'À retenir', t: ERRT[ty].aide };
}
const cap1 = s => s[0].toUpperCase() + s.slice(1);
