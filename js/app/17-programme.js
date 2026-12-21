// Le programme du jour : environ 15 minutes, choisies chaque matin selon ce que ta mémoire dit de toi (lot B).
// Un seul programme pour les quatre opérations (lot C) : sa leçon est la prochaine étape de « Mon programme »
// (le fil par niveaux, 17b-mon-programme.js), quelle que soit son opération ; les révisions mélangent tes opérations.
// Tes choix (S.pref, premier lancement et Réglages) l'adaptent : il ne prend que les opérations que tu as choisies
// (myOps : filCur, stepOp) et la séance remplit ton temps par jour (BUDGET).
//
// Deux règles :
//  - le programme choisit QUELS calculs travailler (la mémoire de chaque calcul, memoire.js), le jeu choisit COMMENT.
//    Les révisions et le mélange se jouent dans Canard Race, Bulles et La Pêche, chargés avec les calculs choisis
//    (une « mission », S.mis, lien-app.js). Le quiz ne sert plus qu'aux leçons et à l'atelier, là où l'on explique.
//  - on n'apprend pas du nouveau sur des bases fragiles : une nouvelle table attend que tout soit compris (gateFor).
//
// La séance, dans l'ordre :
// 1. Échauffement (après une pause de 3 jours ou plus) : Bulles avec des calculs bien sus, pour reprendre confiance.
// 2. Révisions : Canard Race avec les calculs les plus près d'être oubliés (on tape la réponse : c'est le plus efficace).
// 3. Leçon du parcours, si la porte est ouverte. Débutant : jusqu'à 3 leçons d'affilée.
//    Porte fermée : la séance travaille ce qui la ferme (paires qui se mélangent, erreurs, table d'avant).
// 4. Atelier « ce qui coince » (quiz avec astuces) : les paires qui se gênent, en alternance, puis les erreurs récentes,
//    chacune annoncée par son type (table voisine, chiffres inversés…).
// 5. Mélange : la table du moment avec les anciennes, dans Bulles ou La Pêche (un jour sur deux).
// 6. Le jeu du jour : Clash le week-end, sinon un jeu pas encore joué dans la séance.
// Tout fini : le coffre du jour (des pièces, plus si ta série est longue).
// Le programme est fixé pour la journée (S.prog) : il ne change pas pendant que tu le fais.

const PV = 9, // version du programme : un programme d'une ancienne version est refait (s'il n'est pas fini)
  SEC = 6; // secondes par calcul, en comptant la correction : pour estimer la durée
const GAMES = {
  race: { n: 'Canard Race', why: n => `${n} courses en solo : 20 calculs le plus vite possible.` },
  bulles: {
    n: 'Bulles',
    why: n => `${n} parties de 60 secondes pour gagner en vitesse.`,
    href: 'bulles.html'
  },
  peche: {
    n: 'La Pêche',
    why: n => `${n} parties de 60 secondes pour réviser les divisions.`,
    href: 'peche.html'
  },
  clash: {
    n: 'Clash',
    why: () => 'Une partie (le mode histoire, par exemple).',
    href: 'clash.html'
  },
  phare: {
    n: 'Le Phare',
    why: () => '1 phare : 5 grands calculs à faire étape par étape.',
    href: 'phare.html'
  },
  rect: {
    n: 'Rectangles',
    why: () => '1 partie : 8 calculs vus en rectangles.',
    href: 'rectangles.html'
  },
  cache: {
    n: 'Le nombre caché',
    why: () => '1 partie : 8 nombres cachés à retrouver.',
    href: 'cache.html'
  },
  vf: {
    n: 'Vrai ou faux',
    why: () => '1 partie : 12 cartes, vrai ou faux ?',
    href: 'vraifaux.html'
  },
  mur: {
    n: 'Le mur',
    why: () => '1 mur : 12 briques à poser dans leur table.',
    href: 'mur.html'
  },
  qop: {
    n: 'Quelle opération ?',
    why: () => '1 partie : 8 petits problèmes, choisis la bonne opération.',
    href: 'operation.html'
  },
  chasse: {
    n: 'La chasse au nombre',
    why: () => '1 partie : 6 nombres, trouve tous leurs calculs.',
    href: 'chasse.html'
  }
};
const PK = () => 'prog'; // où est rangé le programme du jour (le même pour les quatre opérations)
const uIsOf = (op, t) => (op === 'x' ? `la table de\u00a0${t}` : `«\u00a0${uNameOf(op, t)}\u00a0»`);
const uIs = t => uIsOf(OP(), t);
// le nom court d'une unité, avec son opération quand ce n'est pas une table : « passer la dizaine (addition) »
const uShort = (op, t) =>
  op === 'x' ? `table de ${t}` : `${uNameOf(op, t).toLowerCase()} (${OPNAME[op].toLowerCase()})`;
// le même, sans l'opération : sur la carte de la séance, elle est dans une pastille de couleur devant (tb, op)
const uBare = (op, t) => (op === 'x' ? `table de ${t}` : uNameOf(op, t).toLowerCase());
// les unités découvertes, toutes opérations confondues
const unitsSeen = () =>
  OPLIST.reduce(
    (n, o) =>
      n + Array.from({ length: umaxOf(o) }, (_, i) => i + 1).filter(t => isDone(`${OPPRE[o]}${t}-d`)).length,
    0
  );
const daysSince = d => (d ? Math.round((new Date(TODAY()) - new Date(d)) / 864e5) : null);
const cap = s => s[0].toUpperCase() + s.slice(1);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dayNo = () => memDay(TODAY()); // un numéro par jour : pour faire tourner les jeux d'un jour à l'autre
const recall = k => memR(S.facts[k], TODAY()); // chance de retrouver ce calcul aujourd'hui (memoire.js)
// Tes choix (premier lancement, puis Réglages) : ce que tu veux travailler et ton temps par jour.
// S.pref = { ops : les opérations choisies (x, +, -, :), min : 5, 10, 15 ou 20 }
const PREF_MIN = [5, 10, 15, 20];
const prefOp = () => (myOps().length === 1 ? myOps()[0] : null); // une seule opération choisie, ou null
const prefMin = () => (S.pref && PREF_MIN.includes(S.pref.min) ? S.pref.min : 15);
// « Le chrono, ça me stresse » (premier lancement, Réglages) : pas de chrono, ni course ni Pêche dans la séance
const calm = () => !!(S.pref && S.pref.calm);
// ce que tu veux faire (premier lancement) : tables, vite, bases ou forme
const prefGoal = () => (S.pref && S.pref.goal) || null;

// le jeu du mélange (lot D, D1) : celui qui aide pour ce qui coince en ce moment (memDiag, memoire.js), s'il sait
// jouer les calculs choisis par le programme ; sinon Bulles, La Pêche, Rectangles, Le nombre caché, Vrai ou faux
// express et Le mur à tour de rôle.
// La Pêche (? × ? = 36), Rectangles et Le mur ne jouent que des tables de × et de ÷ (pas une compétence comme « avec un reste ») ;
// Le nombre caché joue aussi les additions et soustractions jusqu'à 20 (les étapes qui ont une liste de calculs) ;
// Vrai ou faux joue tout, sauf la division avec un reste.
// { g : le jeu, ty : le type d'erreur visé, s'il y en a un }
function mixGame(op, t) {
  const tab = (op === 'x' && t > 1) || (op === ':' && !!OPU[':'][t - 1].f),
    small = tab || ((op === '+' || op === '-') && !!OPU[op][t - 1].f),
    all = op === 'x' ? t > 1 : OPU[op][t - 1].sk !== 'r',
    can = g => g === 'bulles' || (g === 'cache' ? small : g === 'vf' ? all : tab),
    d = memDiag(S, TODAY(), op, g => !!JEUX[g].mis && can(g) && !(calm() && (g === 'peche' || g === 'race')));
  if (d) return { g: d.g, ty: d.ty };
  const l = ['bulles', 'peche', 'rect', 'cache', 'vf', 'mur'].filter(
    g => can(g) && !(calm() && g === 'peche')
  );
  return { g: l[dayNo() % l.length] };
}
const SPEED = ['peche', 'vf', 'bulles', 'race'];
// le jeu du jour, pour le plaisir : Clash le week-end, sinon un jeu que la séance n'a pas encore utilisé
function pickGame(used) {
  const day = new Date().getDay(); // 0 = dimanche
  // débutant : la course n'utilise que ce qu'on a vu ; un jeu que la séance n'a pas déjà pris (version 118 : les
  // parties de l'étape d'avant, dans le même jeu, cochaient aussi le jeu du jour)
  if (unitsSeen() < 3)
    return (calm() ? ['bulles', 'vf'] : ['race', 'bulles', 'vf']).find(g => !used.includes(g)) || 'bulles';
  // Le Phare (grands calculs en étapes) : seulement à partir du niveau 3 de Mon programme ;
  // La Pêche : une fois quelques tables de × vues
  if (day === 0 || day === 6) return 'clash';
  const list = ['phare', 'peche', 'rect', 'cache', 'vf', 'mur', 'qop', 'chasse', 'bulles', 'race'].filter(
    g =>
      !used.includes(g) &&
      // sans chrono : ni course ni Pêche ; « plus vite de tête » : les jeux de vitesse (premier lancement)
      !(calm() && (g === 'race' || g === 'peche')) &&
      !(prefGoal() === 'vite' && !calm() && !SPEED.includes(g)) &&
      JEUX[g].ops.some(isMine) &&
      !(g === 'phare' && filNiv() < 2) &&
      !(['peche', 'rect', 'mur', 'chasse'].includes(g) && !isDone('t3-d')) &&
      // Quelle opération ? : des problèmes qui mélangent les quatre opérations, une fois quelques tables vues
      !(g === 'qop' && unitsSeen() < 4) &&
      // Le nombre caché : en × et ÷, après la table de 3 ; en + et −, tout de suite
      !(g === 'cache' && !isDone('t3-d') && !isMine('+') && !isMine('-'))
  );
  return list[dayNo() % list.length] || 'bulles';
}
// l'unité la plus fragile parmi celles vues, toutes opérations (chance moyenne de s'en souvenir la plus basse)
function weakUnit() {
  let best = null,
    low = 2;
  for (const op of myOps())
    for (let t = op === 'x' ? 2 : 1; t <= umaxOf(op); t++) {
      if (!isDone(`${OPPRE[op]}${t}-d`)) continue;
      const ks = (op === 'x' ? Array.from({ length: 9 }, (_, n) => ck(t, n + 2)) : uKeysOf(op, t)).filter(
        k => S.facts[k] && S.facts[k].s != null
      );
      if (!ks.length) continue;
      const m = ks.reduce((a, k) => a + recall(k), 0) / ks.length;
      if (m < low) {
        low = m;
        best = { op, t };
      }
    }
  return best;
}
// les paires de calculs qui se mélangent encore (des multiplications : op x, ou « * » pour le programme)
const pairsNow = (op = OP()) =>
  op === 'x' || op === '*' ? memPairs(S).filter(([a, b]) => mine(a, 'x') && mine(b, 'x')) : [];

// La porte avant une nouvelle table : on n'apprend pas du nouveau sur des bases fragiles.
// Elle s'ouvre quand tout est vrai (cahier des charges, lot B) :
//  1. aucune paire de calculs ne se gêne encore (en × et en ÷ seulement : ce sont des multiplications) ;
//  2. au plus 3 grosses difficultés (calculs ratés, pas encore rattrapés), ou 6 % des calculs appris de l'opération ;
//  3. la table d'avant tient : 80 % de ses calculs réussis vite un autre jour que celui où on les a appris (niveau 2) ;
//  4. ce qu'on sait déjà tient : 85 % des calculs vus ont 80 % de chances ou plus d'être retrouvés aujourd'hui.
// Tout se compte dans l'opération de la nouvelle unité, sur ce qui a été appris dans le parcours (audit v93 : trois
// additions ratées fermaient la table de 3, et les ratés d'une table jamais vue fermaient la suivante). Pour une
// division, ses tables de × comptent aussi. Et une porte ne reste jamais fermée plus de 3 jours (GATE_DAYS).
// (Après une vraie pause, pas de nouvelle table ce jour-là : voir buildProgram. Et chaque jour, une leçon qui fait
// avancer, même porte fermée : l'entraînement de la porte d'abord, voir pickLessons.)
const GATE_DIFF = 3,
  GATE_DIFFP = 0.06,
  GATE_SOLID = 0.8,
  GATE_KEEP = 0.85,
  GATE_R = 0.8,
  GATE_DAYS = 3;
// les calculs qui comptent pour la porte d'une unité de l'opération op : ceux des unités apprises de cette opération
// (et des tables de × pour la division) ; op « * » : toutes tes opérations
function gateKeys(op) {
  const s = new Set(known(op));
  if (op === ':' && isMine('x')) for (const k of known('x')) s.add(k);
  return s;
}
const gateHard = op => {
  const ks = gateKeys(op);
  return hardFacts(op === ':' || op === '*' ? '*' : op).filter(k => ks.has(k));
};
const bigDiffs = (op = '*') => gateHard(op).filter(k => (S.facts[k].box ?? 0) <= 1);
const gatePairs = op => (op === 'x' || op === ':' || op === '*' ? pairsNow('*') : []);
// op, T : la nouvelle unité (la table d'avant est celle de la même opération)
function gateFor(op, T) {
  const diff = bigDiffs(op).length,
    // au plus 3 grosses difficultés, ou 6 % de ce qui a été appris dans l'opération (version 109 : avec 15 % d'erreurs,
    // il y en avait presque toujours plus de 2, et la porte restait fermée)
    dmax = Math.max(GATE_DIFF, Math.round(gateKeys(op).size * GATE_DIFFP)),
    pairs = gatePairs(op),
    prev = T - 1,
    keys =
      op === 'x'
        ? prev >= 2
          ? Array.from({ length: 9 }, (_, n) => ck(prev, n + 2))
          : []
        : prev >= 1
          ? uKeysOf(op, prev)
          : [],
    solid = keys.filter(k => S.facts[k] && S.facts[k].box >= 2).length,
    need = Math.ceil(keys.length * GATE_SOLID),
    seen = [...gateKeys(op)].filter(k => S.facts[k] && S.facts[k].s != null),
    held = seen.filter(k => recall(k) >= GATE_R).length,
    keep = seen.length ? held / seen.length : 1;
  return {
    op,
    T,
    prev,
    diff,
    pairs,
    solid,
    tot: keys.length,
    need,
    keep,
    dmax,
    ok: !pairs.length && diff <= dmax && solid >= need && keep >= GATE_KEEP
  };
}
// depuis combien de jours la leçon id attend (S.wait = { id, d : le premier jour où elle a attendu }) ;
// on : elle attend encore aujourd'hui. Une autre leçon, ou plus d'attente : on repart de zéro.
function waitDays(id, on) {
  if (!on || !id) {
    delete S.wait;
    return 0;
  }
  if (!S.wait || S.wait.id !== id) S.wait = { id, d: TODAY() };
  return daysSince(S.wait.d) || 0;
}
function buildProgram() {
  const pool = trainPool('*'),
    hard = hardFacts('*'),
    pairs = pairsNow('*'),
    cur = filCur(),
    gap = daysSince(S.lastDay),
    ni = progNext(cur), // la prochaine leçon de Mon programme (dans tes opérations)
    next = ni < FIL.length ? FIL[ni] : null,
    nop = next ? next.op : '*', // le rattrapage et la porte se comptent dans l'opération de cette leçon
    gk = gateKeys(nop),
    weak = [...gk].filter(k => S.facts[k] && S.facts[k].box === 0).length,
    known = pool.filter(k => S.facts[k] && S.facts[k].box >= 3).length,
    // retour après quelques jours : un échauffement d'abord ; après une vraie pause (7 jours et plus), pas de nouvelle
    // unité ce jour-là (version 110 : avec « 3 jours », qui jouait tous les 3 jours n'apprenait plus jamais rien)
    pause = gap != null && gap >= 3,
    back = gap != null && gap >= 7,
    gate = next && next.type === 'd' && ni > 0 ? gateFor(next.op, next.t) : null, // elle ouvre une nouvelle unité
    due = pool.filter(k => S.facts[k] && S.facts[k].s != null && recall(k) < 0.9).length,
    old = S[PK()],
    mode = progMode(old && old.d !== TODAY() ? old.mode : null),
    steps = [];
  // trop de fragiles (dans ce qui a été appris) : on consolide avant tout, même la table en cours ; seulement quand on
  // consolide (version 109 : un élève à 85 % de bonnes réponses passait 3 jours sur 4 à rattraper, sans rien de nouveau)
  let heavy = mode === 'doux' && (gateHard(nop).length >= 10 || weak >= 12);
  // une leçon qui attend depuis 3 jours (porte fermée ou rattrapage) s'ouvre quand même, après le rattrapage
  // (en rattrapage, elle n'attend qu'un jour : un jour pour consolider, le suivant on avance, version 110)
  const late = waitDays(next && next.id, heavy || (gate && !gate.ok)) >= (heavy ? 1 : GATE_DAYS);
  if (late && gate) gate.ok = true;
  const shut = gate && !gate.ok; // porte fermée
  const B = budget(mode),
    stepsOf = k => steps.filter(st => st.k === k);
  // 1. révisions : les calculs les plus près d'être oubliés, en course (après une pause : un échauffement d'abord)
  if (pause && known >= 8) steps.push({ k: 'warm', play: 'bulles', n: 12, min: 1 });
  if (pool.length >= 6) {
    const m = Math.max(1, B.rev - (pause && known >= 8 ? 1 : 0));
    // (sans chrono : en calculs, à ton rythme, plutôt qu'en course)
    steps.push({ k: 'rev', play: calm() ? null : 'race', n: calcs(m), min: m, due, back: pause });
  }
  // 2. leçon, ou ce qui bloque (débutant : le temps des révisions va aux leçons)
  let mixT = null,
    mixKind = null;
  const lesB = B.les + (pool.length < 6 ? B.rev : 0);
  // trop de fragiles : un rattrapage, et seulement les leçons des unités déjà commencées (pratique, défi,
  // révision) : on apprend encore, sur ce qui est vu. Une leçon qui attend depuis 3 jours vient quand même.
  // (version 110 : le rattrapage vient juste après la leçon, plus avant : qui s'arrête après 2 étapes a appris quelque
  // chose)
  let hm = 0;
  if (heavy) hm = late ? lesB / 2 : lesB * 0.6;
  const heavyStep = () => heavy && steps.push({ k: 'hard', n: calcs(hm, 3), min: hm, heavy: true, op: nop });
  if (next) {
    // les leçons du jour : la suite du fil, tant que le temps des leçons le permet (pickLessons) ; porte fermée : un
    // moment pour l'ouvrir (les calculs qui la bloquent), et on avance ailleurs dans le fil en attendant
    const gs = shut && !heavy;
    let gm = gs ? (lesB - hm) * 0.4 : 0;
    const plan = pickLessons(ni, lesB - hm - gm, { mode, back, late, noNew: heavy && !late });
    if (gs && !plan.length) gm = lesB - hm;
    // la table de 1 se fait en une leçon : la table de 2 suit le même jour, et c'est elle qu'on joue
    // (dans le fil mixte, d'autres opérations passent entre les deux : on la prend dans le parcours des ×)
    const i1 = plan.findIndex(e => e.id === 't1-d'),
      t2 = LOF.x.find(l => l.id === 't2-d');
    if (
      i1 >= 0 &&
      t2 &&
      !isDone('t2-d') &&
      !plan.some(e => e.id === 't2-d') &&
      LOF.x.some(l => l.id === 't2-d')
    )
      plan.splice(
        i1 + 1,
        0,
        LOF.x.find(l => l.id === 't2-d')
      );
    const forced = gs && plan.some(e => e.id === next.id);
    if (forced) {
      steps.push({ k: 'hard', n: calcs(gm || 1.5, 3), min: gm || 1.5, gate: [gate.op, gate.T] });
      gate.ok = true; // la carte ne dit plus « … attend » : elle vient aujourd'hui, après l'entraînement
    }
    for (const e of plan) {
      // une leçon qui coince depuis 2 jours : d'abord ses calculs, avec les astuces
      if (stuckL(e)) steps.push({ k: 'hard', n: calcs(1.5, 3), min: 1.5, before: [e.op || 'x', e.id] });
      steps.push({ k: 'lesson', op: e.op || 'x', id: e.id });
    }
    if (gs && !forced) steps.push({ k: 'hard', n: calcs(gm, 3), min: gm, gate: [gate.op, gate.T] });
    heavyStep();
    // le jeu : la plus nouvelle unité apprise aujourd'hui ; sinon, porte fermée : la table d'avant, pour l'ouvrir
    const nw =
      [...plan].reverse().find(e => e.type === 'd') || [...plan].reverse().find(e => e.type !== 'cp');
    if (nw) [mixT, mixKind] = [{ op: nw.op || 'x', t: nw.t }, pool.length < 6 ? 'first' : 'own'];
    else if (shut && gate.tot && gate.solid < gate.need)
      [mixT, mixKind] = [{ op: gate.op, t: gate.prev }, 'fix'];
  }
  if (!next) heavyStep();
  // 3. le jeu sur la table du moment (ou la plus fragile)
  if (!mixT && pool.length >= 10) [mixT, mixKind] = [weakUnit(), 'weak'];
  const mg = mixT && mixGame(mixT.op, mixT.t);
  if (mixT)
    steps.push({
      k: 'mix',
      op: mixT.op,
      t: mixT.t,
      play: mg.g,
      ty: mg.ty || null,
      n: 14,
      min: B.mix,
      fix: mixKind === 'fix',
      weak: mixKind === 'weak',
      first: mixKind === 'first'
    });
  // 4. l'atelier : ce qui coince (pas besoin s'il vient déjà d'être fait au 2)
  if (B.hard && !heavy && !stepsOf('hard').length && (hard.length >= 3 || pairs.length))
    steps.push({ k: 'hard', n: calcs(B.hard, 3), min: B.hard });
  // 5. le mélange des anciennes (15 et 20 minutes) : les plus fragiles de ce que tu sais, en jeu, plusieurs parties
  const wu = B.old && pool.length >= 10 ? weakUnit() : null;
  if (wu) {
    const og = mixGame(wu.op, wu.t),
      g = og.g === (mg && mg.g) ? ['vf', 'bulles', ...(calm() ? [] : ['race'])].find(x => x !== og.g) : og.g;
    steps.push({ k: 'old', op: wu.op, t: wu.t, play: g, n: 16, r: rounds(g, B.old), min: B.old });
  }
  // 6. le jeu du jour, pour le plaisir (pas à 5 minutes)
  if (B.game) {
    const g = pickGame(steps.map(st => st.play).filter(Boolean));
    steps.push({ k: 'game', g, n: g === 'clash' ? 1 : rounds(g, B.game), min: B.game });
  }
  // trop long (une leçon dure plus que son temps, à 5 minutes surtout) : on enlève le mélange des anciennes, puis le
  // jeu sur la table du moment (pas celui d'une première table), puis on raccourcit les révisions
  const tot = () => steps.reduce((x, st) => x + stepInfo(st).min, 0);
  for (const k of ['old', 'mix'])
    for (let i = steps.length - 1; i >= 0 && tot() > B.tot + 0.5; i--)
      if (steps[i].k === k && !steps[i].first && !steps[i].fix) steps.splice(i, 1);
  const rv = stepsOf('rev')[0];
  if (rv && tot() > B.tot + 0.5) {
    rv.min = Math.max(1, rv.min - (tot() - B.tot));
    rv.n = calcs(rv.min);
  }
  // encore bien trop long (version 118) : on garde la première leçon, les suivantes attendent demain (avec leur
  // entraînement « avant »)
  for (let i = steps.length - 1; i >= 0 && tot() > B.tot + 1.5; i--) {
    const st = steps[i];
    if (st.k !== 'lesson' || steps.findIndex(x => x.k === 'lesson') === i) continue;
    steps.splice(i, 1);
    const h = steps.findIndex(x => x.k === 'hard' && x.before && x.before[1] === st.id);
    if (h >= 0) {
      steps.splice(h, 1);
      i--;
    }
  }
  // ce qui n'a pas trouvé sa place (pas d'atelier, pas encore d'anciennes : au début surtout) va pour moitié au jeu
  // sur la table du moment (plus de parties), le reste au jeu du jour ou aux révisions
  let left = B.tot - tot();
  const mx = stepsOf('mix')[0],
    sink = stepsOf('game')[0] || stepsOf('rev')[0];
  if (left >= 2 && mx && sink) {
    const h = Math.floor(left / 2);
    mx.min += h;
    mx.r = rounds(mx.play, mx.min);
    left -= h;
  }
  if (left >= 1 && (sink || mx)) {
    const k = sink || mx;
    k.min += left;
    if (k.k === 'game' && k.g !== 'clash') k.n = rounds(k.g, k.min);
    else if (k.k === 'rev') k.n = calcs(k.min);
    else if (k.k === 'mix') k.r = rounds(k.play, k.min);
  }
  // la phrase sous le bouton : d'après ce qui est vraiment prévu aujourd'hui
  // (après une vraie pause, même avec une leçon commencée : pas de « on avance plus vite », version 119)
  const why = back
    ? 'back'
    : !steps.some(st => st.k === 'lesson')
      ? !next
        ? 'fin'
        : 'tenir'
      : mode === 'doux' && (progForme().acc ?? 0) >= MODE.doux
        ? 'neuf'
        : mode;
  return {
    v: PV,
    d: TODAY(),
    mode,
    why,
    steps,
    chest: false,
    gate: gate && { op: gate.op, T: gate.T, ok: !!(gate.ok && !back) }
  };
}
// la prochaine leçon : celle du fil, parmi les opérations que tu as choisies (filCur s'en charge)
const progNext = (cur = filCur()) => cur;

// ---------- la forme du moment (version 109) ----------
// « Le but de l'app, c'est que chaque jour tu apprennes » : la séance règle la part du nouveau selon ta forme, mesurée
// sur tes 3 derniers jours d'activité (S.jr, semaine.js) et sur ce qui est fragile dans ce que tu as appris :
//   vite   : 90 % de bonnes réponses ou plus, et peu de calculs fragiles → la moitié du temps pour du nouveau ;
//   normal : entre les deux (ou pas encore assez de réponses : moins de 20) → un bon tiers ;
//   doux   : moins de 78 % de bonnes réponses, ou beaucoup de fragiles (15 et 30 % de ce que tu as vu) → un quart, et
//            on consolide ce qui est vu (trop de fragiles : le rattrapage d'abord, et seulement les leçons des unités
//            déjà commencées ; pas plus d'une nouvelle unité par jour).
const MODE = { vite: 0.9, doux: 0.78, n: 20, jours: 3, frag: 0.3, fragVite: 0.15 };
// la phrase sous le bouton de la séance : pourquoi elle est faite comme ça aujourd'hui
const MODE_TXT = {
  vite: 'Tu fais peu d’erreurs : on avance plus vite.',
  normal: 'Du nouveau chaque jour, et de quoi le retenir.',
  doux: 'Pas mal d’erreurs ces jours-ci : on consolide, et on avance doucement.',
  neuf: 'Beaucoup de calculs tout neufs : on les fait tenir, et on avance doucement.',
  // les jours sans leçon (P.why, buildProgram) : la phrase dit ce qui se passe vraiment
  back: 'Tu reviens après une pause : on réveille ce que tu sais.',
  fin: 'Tu as fini tout le programme : on garde tout en tête.',
  tenir: 'Aujourd’hui, on fait tenir ce que tu as appris.'
};
function progForme() {
  const J = (S.jr || []).filter(e => e[0] < TODAY()).slice(-MODE.jours),
    n = J.reduce((a, e) => a + e[1], 0),
    ok = J.reduce((a, e) => a + e[2], 0),
    seen = trainPool('*').filter(k => S.facts[k] && S.facts[k].s != null).length,
    hard = gateHard('*').length;
  return { n, acc: n ? ok / n : null, seen, hard, frag: seen ? hard / seen : 0 };
}
// prev : le mode de la veille. Pour sortir du mode doux, il faut un peu mieux que pour y entrer (82 %), sinon la
// séance changerait d'un jour à l'autre. Les fragiles ne comptent qu'à partir de 40 calculs vus (au début, tout est
// encore fragile : un élève à 85 % passait en doux dès le 3e jour).
function progMode(prev) {
  const f = progForme();
  if (f.n < MODE.n) return 'normal';
  const neuf = f.seen >= 40 && f.hard >= 15 && f.frag > MODE.frag;
  if (f.acc < MODE.doux + (prev === 'doux' ? 0.04 : 0) || neuf) return 'doux';
  if (f.acc >= MODE.vite && f.frag <= MODE.fragVite) return 'vite';
  return 'normal';
}
// Les leçons du jour : on suit le fil (Mon programme) à partir de la prochaine leçon, tant que le temps des leçons le
// permet (la première vient toujours). Une nouvelle unité (une découverte) ne vient que si sa porte est ouverte
// (gateFor) ; fermée, on continue plus loin dans le fil, dans une autre opération, au lieu de s'arrêter là. Pas de
// nouvelle unité après une pause, ni plus d'une quand on consolide. LOOK : jusqu'où on regarde dans le fil.
const LOOK = 12;
function pickLessons(ni, lesB, { mode, back, late, noNew }) {
  const plan = [],
    on = new Set(),
    // la leçon d'avant est faite, ou prévue aujourd'hui (pas une leçon qui coince : elle risque de rester bloquée)
    ready = e => {
      const i = LOF[e.op].findIndex(l => l.id === e.id),
        pr = i > 0 && LOF[e.op][i - 1];
      return !pr || isDone(pr.id) || (on.has(pr.id) && !stuckL(pr));
    };
  // les LOOK prochaines cases du fil dans TES opérations (version 118 : les cases des opérations non choisies
  // comptaient aussi, et une leçon prête un peu plus loin restait hors de vue derrière un défi raté)
  const near = [];
  for (let j = ni, c = 0; j < FIL.length && c <= LOOK; j++) if (isMine(FIL[j].op)) (near.push(j), c++);
  let used = 0,
    news = 0;
  for (const j of near) {
    const e = FIL[j],
      m = lesMin(e);
    if (isDone(e.id) || on.has(e.id) || !ready(e)) continue;
    if (plan.length && used + m / 2 > lesB) break;
    if (e.type === 'd') {
      if (back || noNew || (news && mode === 'doux')) continue;
      if (j > 0 && !(j === ni && late) && !gateFor(e.op, e.t).ok) continue;
      news++;
    }
    plan.push(e);
    on.add(e.id);
    used += m;
  }
  // Chaque jour, au moins une leçon qui fait avancer (« le but de l'app, c'est que chaque jour tu apprennes ») : si le
  // plan est vide (portes fermées) ou ne contient qu'une leçon qui coince depuis 2 jours (lfN, un défi raté), on prend
  // la suivante dans le fil, même porte fermée (l'entraînement de la porte vient alors avant). Pas après une vraie
  // pause, ni quand on rattrape (noNew) : alors seulement les leçons des unités déjà commencées.
  if (!plan.some(e => !stuckL(e)))
    for (const j of near) {
      const e = FIL[j];
      if (isDone(e.id) || on.has(e.id) || !ready(e) || stuckL(e)) continue;
      if (e.type === 'd' && (back || noNew)) continue;
      plan.push(e);
      break;
    }
  return plan;
}
// le nom de la leçon qui coince, dans « T'entraîner · avant … »
const beforeName = e =>
  e.type === 'cp' ? 'la révision' : `${e.type === 'c' ? 'le défi' : 'la pratique'} · ${uBare(e.op, e.t)}`;
// une leçon (pratique, défi, révision) ratée 2 jours au moins : elle ne doit plus bloquer la séance
const stuckL = e => e.type !== 'd' && lfN(e.id) >= 2;
// les calculs d'une leçon (pour s'entraîner avant de la retenter)
const lessonKeys = e =>
  e.type === 'cp'
    ? [...new Set(Array.from({ length: e.to - e.from + 1 }, (_, i) => uKeysOf(e.op, e.from + i)).flat())]
    : uKeysOf(e.op, e.t);
// Le temps de la séance (audit v93 : réglée sur 15 minutes, elle en durait 5). Des étapes plus longues, pas plus
// nombreuses, en minutes réelles, selon ton temps par jour (S.pref.min) :
//              rev  les  mix  hard  old  game
//   5 minutes  2    1,5  1,5   –     –    –
//  10 minutes  3    2,5  1,5   1     –    2
//  15 minutes  3,5  2,5  1,5   1,5  2,5  3,5
//  20 minutes  4,5  2,5  1,5   2    4,5   5
// rev : révisions ; les : la leçon, ou ce qui bloque ; mix : le jeu sur la table du moment ; hard : l'atelier ;
// old : le mélange des anciennes ; game : le jeu du jour. (Version 117 : plus d'étape « erreurs du jour » à la fin :
// un contrôle en fin de séance n'avait pas de sens ; son temps va aux révisions, et les erreurs reviennent dans les
// révisions des jours suivants et dans le retour du soir.)
const BUDGET = {
  5: { rev: 2, les: 1.5, mix: 1.5, hard: 0, old: 0, game: 0 },
  10: { rev: 3, les: 2.5, mix: 1.5, hard: 1, old: 0, game: 2 },
  15: { rev: 3.5, les: 2.5, mix: 1.5, hard: 1.5, old: 2.5, game: 3.5 },
  20: { rev: 4.5, les: 2.5, mix: 1.5, hard: 2, old: 4.5, game: 5 }
};
// la part du temps pour les leçons selon ta forme (progMode) ; le reste garde ses proportions. On consolide : la moitié
// du jeu du jour va à l'atelier.
const LES_PART = { vite: 0.5, normal: 0.35, doux: 0.25 };
function budget(mode = 'normal') {
  const B = Object.assign({ tot: prefMin() }, BUDGET[prefMin()]),
    les = Math.max(B.les, B.tot * LES_PART[mode]),
    f = (B.tot - les) / (B.tot - B.les);
  for (const k of ['rev', 'mix', 'hard', 'old', 'game']) B[k] *= f;
  B.les = les;
  if (mode === 'doux') {
    B.hard += B.game / 2;
    B.game /= 2;
  }
  // « Garder la forme » (premier lancement) : dès 10 minutes, la moitié du jeu du jour va au mélange des anciennes
  if (prefGoal() === 'forme' && !B.old && B.game) {
    B.old = B.game / 2;
    B.game /= 2;
  }
  return B;
}
// combien de calculs tiennent en m minutes, à ton rythme (S.rh : ta vitesse moyenne, mesurée en course), avec le temps
// de lire la correction ; plus (secondes) : un calcul expliqué prend plus de temps (atelier, rattrapage)
const pace = () => clamp((S.rh || 3) + 1.5, 3, 9);
const calcs = (m, plus = 0) => clamp(Math.round((m * 60) / (pace() + plus)), 4, 45);
// combien de parties d'un jeu tiennent en m minutes (une partie de jeu : environ 1,5 minute, une course : 1)
const rounds = (g, m) => Math.max(1, Math.round(m / (g === 'race' ? 1 : g === 'phare' ? 2.5 : 1.5)));
// la durée d'une leçon (découverte avec ses astuces, pratique, défi, révision)
const lesMin = l => ({ d: 3, p: 2.5, c: 2, cp: 3.5 })[l.type] || 2.5;
function prog() {
  const k = PK();
  if (!S[k] || S[k].d !== TODAY() || (S[k].v !== PV && !S[k].chest)) {
    S[k] = buildProgram();
    delete S.proga; // les anciens programmes par opération (avant le lot C)
    delete S.progs;
    save();
  }
  // une opération retirée de « Ma séance » en pleine séance (audit v93 : « Continuer » ne faisait plus rien jusqu'au
  // lendemain) : le programme est refait, en gardant les étapes déjà faites
  const gone = st => !stepDone(st) && ((st.op && !isMine(st.op)) || (st.gate && !isMine(st.gate[0])));
  if (!S[k].chest && S[k].steps.some(gone)) {
    const kept = S[k].steps.filter(stepDone),
      same = (a, b) => a.k === b.k && (a.id || a.play || a.g) === (b.id || b.play || b.g),
      fresh = buildProgram();
    fresh.steps = kept.concat(fresh.steps.filter(st => !kept.some(d => same(d, st))));
    S[k] = fresh;
    save();
  }
  // l'étape « erreurs du jour » n'existe plus (version 117) : retirée d'un programme déjà fixé aujourd'hui
  if (S[k].steps.some(st => st.k === 'errs')) {
    S[k].steps = S[k].steps.filter(st => st.k !== 'errs');
    save();
  }
  // jeux retirés (La Mosaïque, Le Radeau) : un programme déjà fixé aujourd'hui passe à Bulles
  for (const s of S[k].steps) if (s.k === 'game' && !GAMES[s.g]) Object.assign(s, { g: 'bulles', n: 1 });
  return S[k];
}
// une étape est faite quand on a fini sa séance ou sa partie ; une leçon aussi si on l'a réussie ailleurs ;
// le jeu du jour si on y a joué aujourd'hui
function stepDone(s) {
  if (s.done) return true;
  if (s.k === 'lesson' && isDone(s.id)) return (s.done = true);
  // une leçon qui attend une leçon ratée aujourd'hui (le défi raté, puis la révision du chapitre) : elle ne peut pas
  // se faire, on la passe (avant : « Continuer » ne faisait plus rien, et pas de coffre ce jour-là)
  if (s.k === 'lesson' && !unlockedOf(s.op, s.id)) {
    const P = S[PK()];
    if (P && P.steps.some(x => x.k === 'lesson' && x.miss && x !== s)) return (s.done = s.skip = true);
  }
  if (s.k === 'game' && S.gd && S.gd.d === TODAY() && S.gd.g && (S.gd.g[s.g] || 0) >= (s.n || 1))
    return (s.done = true);
  return false;
}
// un jeu (Canard Race, ou une page de jeu via appMissionDone) a fini l'étape i du programme
function progStepDone(i) {
  const P = S[PK()];
  const st = P && P.d === TODAY() && P.steps[i];
  // une étape en plusieurs parties (r) : chaque course compte
  if (st) st.pl = (st.pl || 0) + 1;
  if (st && st.pl >= (st.r || 1)) st.done = true;
  save();
}
const qmin = n => Math.max(1, Math.round((n * SEC) / 60));
const inGame = s => (s.play ? ' · ' + GAMES[s.play].n : '');
// Le titre de chaque étape commence par un des quatre verbes (audit v93 : échauffement, révisions, rattrapage, renfort,
// consolidation, mélange, atelier, c'était trop de mots pour « réviser ») : Apprendre (les leçons gardent leur nom :
// Découverte, Pratique, Défi), Réviser, T'entraîner, Jouer. min : la durée prévue de l'étape, en minutes.
function stepInfo(s) {
  const m = d => (s.min != null ? s.min : d);
  if (s.k === 'warm')
    return {
      t: 'Réviser · ce que tu sais bien' + inGame(s),
      x: 'Content de te revoir ! Des calculs que tu connais bien, pour te remettre en route.',
      min: m(1)
    };
  if (s.k === 'rev')
    return {
      t: 'Réviser' + inGame(s),
      x: !s.play
        ? `Les calculs que ta mémoire doit revoir aujourd'hui, à ton rythme. ${s.n || GOAL} calculs.`
        : (s.back
            ? `Une course pour te remettre en route, avec les calculs qui en ont le plus besoin.`
            : s.due
              ? `Une course avec les calculs que ta mémoire doit revoir aujourd'hui, juste avant de les oublier.`
              : `Une course pour garder en tête ce que tu sais.`) + ` ${s.n || GOAL} bonnes réponses.`,
      min: m(2)
    };
  if (s.k === 'lesson') {
    const l = filEntry(s.op, s.id);
    return {
      t:
        l.type === 'cp'
          ? l.op === 'x'
            ? `Révision des tables ${l.from} à ${l.to}`
            : `Révision · ${OPCH[l.op][l.ch].toLowerCase()} (${OPNAME[l.op].toLowerCase()})`
          : `${KIND[l.type].name} · ${uShort(l.op, l.t)}`,
      tb:
        l.type === 'cp'
          ? l.op === 'x'
            ? null
            : `Révision · ${OPCH[l.op][l.ch].toLowerCase()}`
          : `${KIND[l.type].name} · ${uBare(l.op, l.t)}`,
      op: l.op,
      x:
        stepDone(s) || unlockedOf(s.op, s.id)
          ? `Niveau ${l.niv + 1} de Mon programme : ${nivName(l.niv).toLowerCase()}.`
          : "Après la leçon d'avant.",
      min: lesMin(l)
    };
  }
  if (s.k === 'mix')
    return {
      t: 'Jouer · ' + uShort(s.op, s.t) + inGame(s),
      tb: 'Jouer · ' + uBare(s.op, s.t) + inGame(s),
      op: s.op,
      x:
        (s.fix
          ? `${cap(uIsOf(s.op, s.t))} doit bien tenir avant d'apprendre du nouveau : une partie avec elle et les anciennes.`
          : s.weak
            ? `Ce qui est le plus fragile en ce moment, mélangé avec le reste, en jeu.`
            : s.first
              ? `${cap(uIsOf(s.op, s.t))} en jeu, pour la retenir en t'amusant.`
              : `${cap(uIsOf(s.op, s.t))} mélangée avec les anciennes : c'est ce qui la fait tenir.`) +
        (s.ty && ERRT[s.ty]
          ? ` ${GAMES[s.play].n} aide pour ce qui coince : ${ERRT[s.ty].n.toLowerCase()}.`
          : '') +
        (s.r > 1 ? ` ${s.r} parties.` : ''),
      min: m(2)
    };
  if (s.k === 'old')
    return {
      t: 'Réviser · les anciennes' + inGame(s),
      x: `Ce que tu as appris avant, en commençant par le plus fragile. ${s.r > 1 ? `${s.r} parties.` : ''}`.trim(),
      min: m(2.5)
    };
  if (s.k === 'hard') {
    const pr = pairsNow('*')[0];
    return {
      t: s.before
        ? `T'entraîner · avant ${beforeName(filEntry(...s.before))}`
        : s.heavy
          ? "T'entraîner · ce qui est fragile"
          : s.gate
            ? `T'entraîner · avant ${uIsOf(...s.gate)}`
            : "T'entraîner · ce qui coince",
      x: s.before
        ? `Cette leçon a coincé : on retravaille ses calculs avant de la retenter.`
        : s.gate
          ? `On règle ce qui coince avant ${uIsOf(...s.gate)}, avec les astuces.`
          : s.heavy
            ? `Beaucoup de calculs sont encore fragiles : on les consolide avant d'apprendre du nouveau.`
            : pr
              ? `${opLabel(pr[0])} et ${opLabel(pr[1])} se mélangent : on les travaille ensemble, avec les astuces.`
              : `Tes calculs ratés récemment, avec les astuces.`,
      min: m(qmin(s.n))
    };
  }
  const g = GAMES[s.g] || GAMES.bulles;
  return {
    t: 'Jouer · ' + g.n,
    x: `Pour le plaisir${s.n > 1 ? ` : ${s.n} parties` : ''}, ça compte aussi.`,
    min: m(s.g === 'clash' ? 4 : 2)
  };
}
// les erreurs du jour : les calculs ratés aujourd'hui et pas encore réussis depuis (dans tes opérations)
const errsToday = () =>
  Object.entries(S.facts)
    .filter(([k, f]) => f.eday === TODAY() && f.up !== TODAY() && mine(k, '*'))
    .map(([k]) => k);
// Le retour du soir (audit v93, première idée) : dès 17 h, les calculs ratés aujourd'hui et pas encore réussis
// depuis, une minute pour les reprendre avant de dormir (on retient mieux ce qu'on revoit le soir). Sans pièces, et
// rien si tout était juste. Une fois fait (S.eve = le jour), la carte ne revient que le lendemain.
const EVE = { h: 17, n: 8 };
function eveOn() {
  return new Date().getHours() >= EVE.h;
}
function eveHTML() {
  if (!eveOn() || S.eve === TODAY()) return '';
  const e = errsToday();
  if (!e.length) return '';
  const n = Math.min(EVE.n, e.length),
    ch = e
      .slice(0, n) // autant de calculs montrés qu'annoncés (avant : « 7 calculs » et 6 montrés)
      .map(k => `<span>${nbOp(opQ(opItem(k)))}</span>`)
      .join('');
  return `<div class="eve"><small>Retour du soir</small><svg class="eve-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor"/></svg>
    <div class="eve-n"><b>${n}</b><span>calcul${n > 1 ? 's' : ''}</span></div>
    <p>Raté${n > 1 ? 's' : ''} aujourd’hui. Une minute pour ${n > 1 ? 'les' : 'le'} retrouver avant de dormir.</p>
    <div class="eve-ch">${ch}</div>
    <button class="btn" id="eveGo">${n > 1 ? 'Les rattraper' : 'Le rattraper'}</button></div>`;
}
function startEve() {
  sfx('tap');
  const e = errsToday().slice(0, EVE.n);
  if (!e.length) return renderProgram();
  startQuiz({
    title: 'Retour du soir',
    src: 'Retour du soir',
    eve: true,
    // sans pièces (nopay) : c'est un rattrapage, pas une séance de plus
    items: shuffle(e.map(k => Object.assign(item(k, 'Raté aujourd’hui'), { nopay: true }))),
    hints: true,
    retry: true
  });
}
// l'icône d'une étape, sur la ligne « prochaine étape »
function stepIcon(s) {
  if (s.k === 'lesson') return svg(filEntry(s.op, s.id).type);
  if (s.k === 'hard') return svg('bulb');
  if (s.play === 'race') return svg('flag');
  if (s.k === 'rev' && !s.play) return svg('p');
  return svg('game');
}
// combien de parties demande une étape de jeu (dit dans la liste : « Partie suivante » n'est pas une surprise)
const stepParts = s => (s.k === 'game' ? (s.g === 'clash' ? 1 : s.n || 1) : s.play ? s.r || 1 : 1);
// La carte de la séance (accueil repensé, version 106 : « je suis perdu ») : le temps qu'il reste, un seul bouton, puis
// les étapes en clair, une par ligne, la prochaine encadrée. Plus de gros chiffre ni de liste à déplier : on voit
// tout de suite ce qu'on va faire. Le bouton vient juste sous le temps : il reste visible sur un petit écran, même avec
// beaucoup d'étapes. Ton canard ouvre « Mon canard ». Sous les étapes, si besoin : la porte et le test.
// des minutes entières qui font, ensemble, le total arrondi (1 au moins par étape) : les plus gros restes d'abord
function minParts(l) {
  const tot = Math.round(l.reduce((a, x) => a + x, 0)),
    out = l.map(x => Math.max(1, Math.floor(x))),
    ord = l.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, sum = out.reduce((a, x) => a + x, 0); sum < tot && k < ord.length; k++, sum++)
    out[ord[k][1]]++;
  return out;
}
function renderProgram() {
  const P = prog(),
    st = P.steps,
    done = st.filter(stepDone).length,
    all = done === st.length,
    next = st.findIndex(s => !stepDone(s)),
    left = st.filter(s => !stepDone(s)),
    // les minutes de chaque étape, arrondies pour que leur somme fasse le total affiché (version 119 : 3 + 3 + 3 + 1
    // + 1 + 2 + 3 = 16 sous « 15 min »)
    per = minParts(left.map(s => stepInfo(s).min)),
    mins = Math.max(
      1,
      per.reduce((a, x) => a + x, 0)
    ),
    dk = `<button class="sc-dk" id="scDk" aria-label="Mon canard : l'habiller">${Duck.icon(Duck.skin())}</button>`;
  if (P.chest) {
    // séance finie et coffre ouvert : une petite carte, pour laisser la place au parcours
    $('prog').innerHTML =
      `<div class="sc fin"><small>Séance du jour</small><b>Faite&nbsp;! Bravo.</b><p>Reviens demain pour la suivante.</p>${dk}</div>${eveHTML()}`;
    return save();
  }
  const list = st
    .map((s, k) => {
      const f = stepInfo(s),
        ok = stepDone(s),
        nx = k === next,
        mn = ok ? 0 : per[left.indexOf(s)];
      return `<li><button class="sc-st${ok ? ' ok' : nx ? ' nx' : ''}" data-ps="${k}"${nx ? ' aria-current="step"' : ''}><span class="ic">${ok ? svg('ok') : s.k === 'lesson' && !unlockedOf(s.op, s.id) ? svg('lock') : stepIcon(s)}</span><b>${f.op && (f.op !== 'x' || myOps().length > 1) ? `<i class="ch-op" style="--c:${OPCOL[f.op]}" aria-label="${OPNAME[f.op]}">${OPSYM[f.op]}</i>` : ''}${nbOp(f.tb || f.t)}${stepParts(s) > 1 ? ` · ${stepParts(s)} parties` : ''}</b><small>${ok ? (s.k === 'lesson' && !isDone(s.id) ? 'Demain' : 'Fait') : `${mn} min`}</small></button></li>`;
    })
    .join('');
  const place = placeable()
    ? `<button class="porte place" id="placeGo"><span class="gi">${svg('skip')}</span><span><b>Tu sais déjà calculer&nbsp;?</b><small>Un test de 5 minutes te place au bon niveau.</small></span></button>`
    : '';
  const head = all ? 'Tout est fait&nbsp;!' : done ? `Encore ${mins}&nbsp;min` : `${mins}&nbsp;min`;
  $('prog').innerHTML = `<div class="sc"><small>Séance du jour</small>
    <p class="sc-h"><b>${head}</b><span>${all ? 'Ton coffre t’attend.' : `${done ? `${done} étape${done > 1 ? 's' : ''} sur ${st.length} faite${done > 1 ? 's' : ''}` : `${st.length} étapes, dans l’ordre`}`}</span></p>${dk}
    ${
      all
        ? `<button class="btn chest" id="progChest">${chestSVG()} Ouvrir le coffre du jour</button>`
        : `<button class="btn" id="progGo" data-ps="${next}">${done ? 'Continuer' : 'Commencer'}</button>`
    }${all ? '' : `<p class="sc-why">${MODE_TXT[P.why || P.mode] || MODE_TXT.normal}</p>`}<ol class="sc-list">${list}</ol>${gateHTML(P)}${place}</div>${eveHTML()}`;
  save();
}
// toucher ton canard (dans la carte de la séance) : il saute, fait coin-coin, puis ouvre « Mon canard »
function duckHop(b) {
  if (b.classList.contains('hop')) return;
  sfx('neigh');
  buzz(15);
  b.classList.add('hop');
  setTimeout(
    () => {
      b.classList.remove('hop');
      go('duck');
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380
  );
}
// la porte de la nouvelle table : ce qu'il reste à faire pour l'ouvrir, ou « nouvelle table aujourd'hui »
function gateHTML(P) {
  if (!P.gate || !P.gate.op) return '';
  const { op, T } = P.gate,
    uIs = t => uIsOf(op, t);
  if (P.gate.ok) return ''; // une nouvelle unité aujourd'hui : la ligne « prochaine étape » le dit déjà
  const g = gateFor(op, T),
    li = (ok, txt) => `<li class="${ok ? 'ok' : ''}">${svg(ok ? 'ok' : 'lock')}<span>${txt}</span></li>`,
    pr = g.pairs[0];
  return `<details class="porte"><summary><span class="gi">${svg('lock')}</span><span><b>${cap(uIs(T))} attend</b><small>${gateLeft()} D'abord, on règle ce qui coince. Tu peux aussi l'ouvrir dans le parcours.</small></span></summary><ul>${
    g.pairs.length || isDone('t3-d')
      ? li(
          !pr,
          pr
            ? `${opLabel(pr[0])} et ${opLabel(pr[1])} se mélangent encore${g.pairs.length > 1 ? ` (et ${g.pairs.length - 1} autre${g.pairs.length > 2 ? 's' : ''})` : ''}`
            : 'Aucun calcul ne se mélange avec un autre'
        )
      : ''
  }${li(
    g.diff <= g.dmax,
    g.diff <= g.dmax
      ? 'Grosses difficultés réglées'
      : `Calculs qui coincent : ${g.diff} (il en faut ${g.dmax} au plus)`
  )}${
    g.tot
      ? li(
          g.solid >= g.need,
          g.tot > 1
            ? `${cap(uIs(g.prev))} bien en tête : ${g.solid}/${g.tot} calculs solides (il en faut ${g.need})`
            : `${cap(uIs(g.prev))} bien en tête : réussie vite au moins 2 jours`
        )
      : ''
  }${li(
    g.keep >= GATE_KEEP,
    `Ce que tu sais tient en mémoire : ${Math.round(g.keep * 100)} %${g.keep >= GATE_KEEP ? '' : ` (il faut ${Math.round(GATE_KEEP * 100)} %)`}`
  )}</ul></details>`;
}
// « Elle s'ouvre dans 2 jours au plus. » : la porte s'ouvre seule au bout de GATE_DAYS jours d'attente
function gateLeft() {
  const n = Math.max(1, GATE_DAYS - (S.wait ? daysSince(S.wait.d) || 0 : 0));
  return n > 1 ? `Elle s'ouvre dans ${n} jours au plus.` : 'Elle s’ouvre demain au plus tard.';
}
const chestSVG = () =>
  `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M3 12h26v13H3z" fill="#C98F52" stroke="#7A5228" stroke-width="1.6"/><path d="M3 12a13 8 0 0 1 26 0z" fill="#E0A86A" stroke="#7A5228" stroke-width="1.6"/><path d="M14 11h4v6h-4z" fill="#FFC933" stroke="#7A5228" stroke-width="1.4"/></svg>`;

$('prog').addEventListener('click', e => {
  if (e.target.closest('#progChest')) return openChest();
  if (e.target.closest('#placeGo')) return startPlace();
  if (e.target.closest('#scDk')) return duckHop(e.target.closest('#scDk'));
  if (e.target.closest('#eveGo')) return startEve();
  const b = e.target.closest('[data-ps]');
  if (!b) return;
  const i = +b.dataset.ps,
    s = prog().steps[i];
  if (!s || (stepDone(s) && s.k !== 'game')) return;
  // une leçon pas encore ouverte (la leçon d'avant est plus haut dans la liste) : on le dit, au lieu de ne rien faire
  if (s.k === 'lesson' && !unlockedOf(s.op, s.id)) {
    const pr = prog().steps.find(x => x.k === 'lesson' && x.op === s.op && !stepDone(x) && x !== s),
      t = $('ctoast');
    t.innerHTML = `${svg('lock')}<span>D'abord : ${pr ? esc(stepInfo(pr).t) : 'la leçon d’avant, dans le parcours'}</span>`;
    t.classList.add('on');
    clearTimeout(ctT);
    ctT = setTimeout(() => t.classList.remove('on'), 2600);
    return;
  }
  sfx('tap');
  runStep(s, i);
});
// les calculs vus, du plus près d'être oublié au plus solide (les jamais réussis d'abord)
const byForget = keys =>
  keys
    .map(k => [k, recall(k) + Math.random() * 0.04])
    .sort((a, b) => a[1] - b[1])
    .map(x => x[0]);
// une étape jouée dans un jeu : le programme choisit les calculs, le jeu les fait jouer
// op : l'opération de l'étape (le jeu s'ouvre dans cette opération), ou « * » pour un mélange des quatre
function playStep(s, i, keys, title, op = '*') {
  keys = [...new Set(keys)];
  if (keys.length < 4)
    keys = [
      ...new Set([...keys, ...trainPool(op), ...(s.op ? uKeysOf(s.op, Math.max(1, s.t || 1)) : [])])
    ].slice(0, 14);
  // toujours pas assez de calculs différents dans cette opération : on mélange les quatre
  if (keys.length < 4 && op !== '*') {
    keys = [...new Set([...keys, ...byForget(trainPool('*'))])].slice(0, 14);
    op = '*';
  }
  // tout au début (rien de vu, ÷ seule par exemple) : les calculs des premières unités de tes opérations
  if (keys.length < 4) {
    const first = (s.op ? [s.op] : myOps()).flatMap(o => [1, 2].flatMap(t => uKeysOf(o, t)));
    keys = [...new Set([...keys, ...first.filter(k => !/^1x|x1$/.test(k))])].slice(0, 14);
  }
  if (op !== '*') switchOp(op);
  if (s.play === 'race') return startSolo({ i, keys, n: s.n });
  S.mis = { d: TODAY(), pk: PK(), i, g: s.play, op, keys, t: title, ty: s.ty || null };
  save();
  location.href = GAMES[s.play].href + '?prog=' + i;
}
// change d'opération sans quitter l'écran (le programme du jour passe d'une opération à l'autre)
function switchOp(op) {
  if (op === OP()) return;
  S.op = op;
  L = buildL(op);
  save();
  renderOpSw();
}
// l'atelier : les paires qui se gênent en alternance (7 × 8, 7 × 9, 7 × 8, 7 × 9), puis les erreurs récentes,
// chacune annoncée par son type d'erreur (memoire.js) ; op « * » : les quatre opérations (programme du jour)
function atelierItems(n, op = '*') {
  const out = [],
    lab = k => {
      const f = S.facts[k];
      return f && f.lt && f.lt !== 'autre' ? ERRT[f.lt].n : 'Calcul difficile';
    };
  for (const [a, b] of pairsNow(op).slice(0, 2))
    for (const k of [a, b, a, b]) out.push(item(k, 'Paire qui se mélange'));
  const hard = hardFacts(op).slice(0, Math.max(0, n - out.length)),
    rest = pickWeak(
      trainPool(op).filter(k => !hard.includes(k)),
      Math.max(0, n - out.length - hard.length)
    );
  return out.concat(shuffle(hard.map(k => item(k, lab(k))).concat(rest.map(k => item(k, 'Révision')))));
}
// l'atelier « ce qui bloque » : ce qui ferme la porte de l'unité T de l'opération op, et seulement ça (audit v93) :
// les paires qui se mélangent (× et ÷), les calculs ratés appris dans cette opération, puis la table d'avant
function gateItems(n, op, T) {
  const out = [],
    lab = k => {
      const f = S.facts[k];
      return f && f.lt && f.lt !== 'autre' ? ERRT[f.lt].n : 'Calcul difficile';
    };
  for (const [a, b] of gatePairs(op).slice(0, 2))
    for (const k of [a, b, a, b]) out.push(item(k, 'Paire qui se mélange'));
  const hard = gateHard(op).slice(0, Math.max(0, n - out.length)),
    prev =
      T > 1
        ? (op === 'x' ? Array.from({ length: 9 }, (_, n) => ck(T - 1, n + 2)) : uKeysOf(op, T - 1)).filter(
            k => !hard.includes(k) && !(S.facts[k] && S.facts[k].box >= 2)
          )
        : [],
    pk = pickWeak(prev, Math.max(0, n - out.length - hard.length)),
    rest = pickWeak(
      [...gateKeys(op)].filter(k => !hard.includes(k) && !pk.includes(k)),
      Math.max(0, n - out.length - hard.length - pk.length)
    );
  return out.concat(
    shuffle(
      hard
        .map(k => item(k, lab(k)))
        .concat(
          pk.map(k => item(k, 'Avant ' + uIsOf(op, T))),
          rest.map(k => item(k, 'Révision'))
        )
    )
  );
}
// L'échauffement, les révisions, les anciennes et l'atelier se jouent dans ton opération (une seule choisie dans
// Réglages), sinon dans celle du bouton du milieu (en ALL IN : toutes), telle qu'elle était au début de la séance
// (P.sop). Avant : une leçon de + changeait le bouton, et « les anciennes » prévues en × se jouaient en additions.
// Ils ne mélangent les opérations que s'il n'y a encore rien à revoir dans celle-ci.
const stepOp = () => {
  const P = S[PK()];
  if (P && P.d === TODAY() && !P.sop) P.sop = POOL();
  const o = prefOp() || (P && P.sop) || POOL();
  // assez de calculs vus dans cette opération (6, comme pour prévoir les révisions) ; sinon les quatre. Avant (v115),
  // un seul suffisait : un 60 ÷ 6 raté dans un jeu, et la course des révisions ne posait que lui, 80 fois.
  return o === '*' || trainPool(o).filter(k => S.facts[k] && S.facts[k].s != null).length >= 6 ? o : '*';
};
function runStep(s, i) {
  progRun = i; // lancée depuis la séance : sa fin proposera « Étape suivante »
  // l'opération ouverte au début de la séance : les leçons et les jeux passent dans la leur, le jeu du jour et la fin
  // de la séance y reviennent (version 119 : Clash jouait l'opération de la dernière leçon, et le bouton du milieu
  // changeait d'un jour à l'autre)
  const P0 = S[PK()];
  if (P0 && P0.op0 == null) P0.op0 = OP();
  const op = stepOp(),
    pool = trainPool(op),
    seen = pool.filter(k => S.facts[k] && S.facts[k].s != null);
  if (s.k === 'warm') {
    const ok = seen.filter(k => S.facts[k].box >= 3 && recall(k) >= 0.8);
    return playStep(s, i, shuffle(ok.length >= 6 ? ok : seen).slice(0, s.n), 'Réviser', op);
  }
  if (s.k === 'rev') {
    // les plus près d'être oubliés ; s'il en manque, les plus fragiles du reste
    const keys = byForget(seen).slice(0, s.n);
    if (keys.length < 8)
      keys.push(
        ...pickWeak(
          pool.filter(k => !keys.includes(k)),
          8 - keys.length
        )
      );
    if (!s.play)
      return startQuiz({
        title: 'Réviser',
        src: 'Programme du jour',
        prog: i,
        items: shuffle(keys).map(k => item(k, 'Réviser')),
        hints: true,
        retry: true
      });
    return playStep(s, i, keys, 'Réviser', op);
  }
  if (s.k === 'mix') {
    // la table du jour (6 calculs) mélangée avec les plus fragiles des autres tables de la même opération
    const own = s.op === 'x' ? uKeysOf(s.op, s.t).filter(k => !/^1x/.test(k)) : uKeysOf(s.op, s.t),
      mineK = own.length > 1 ? pickWeak(own, s.first ? own.length : 6) : own,
      rest = s.first
        ? []
        : // les calculs vus de l'opération de l'étape (version 118 : pris dans l'opération du début de séance, souvent
          // vide quand la leçon était dans une autre opération)
          byForget(
            trainPool(s.op).filter(k => S.facts[k] && S.facts[k].s != null && !mineK.includes(k))
          ).slice(0, s.n - mineK.length);
    return playStep(s, i, [...mineK, ...rest], 'Jouer · ' + uShort(s.op, s.t), s.op);
  }
  if (s.k === 'old') {
    // ce que tu as appris avant, le plus près d'être oublié d'abord (sans la table du moment, déjà jouée)
    const mx = (S[PK()] || { steps: [] }).steps.find(x => x.k === 'mix'),
      own = mx ? uKeysOf(mx.op, mx.t) : [],
      // le jeu a été choisi pour l'opération de l'étape (s.op) : ses calculs viennent d'elle (version 118 : la Pêche
      // recevait des soustractions et jouait alors d'autres tables)
      so = s.op || op,
      sSeen = so === op ? seen : trainPool(so).filter(k => S.facts[k] && S.facts[k].s != null),
      ks = sSeen.filter(k => !own.includes(k));
    return playStep(s, i, byForget(ks.length >= 8 ? ks : sSeen).slice(0, s.n), 'Les anciennes', so);
  }
  if (s.k === 'hard') {
    // la porte d'une nouvelle unité : les calculs de son opération ; sinon, ceux de l'opération choisie
    const items = s.before
      ? itemsFor(lessonKeys(filEntry(...s.before)), s.n, 'Avant de retenter la leçon')
      : s.gate
        ? gateItems(s.n, ...s.gate)
        : atelierItems(s.n, s.heavy && s.op ? s.op : op);
    return startQuiz({
      title: "T'entraîner",
      src: 'Programme du jour',
      prog: i,
      items: items.length ? items : atelierItems(s.n),
      hints: true,
      retry: true
    });
  }
  if (s.k === 'lesson') {
    // une leçon de Mon programme : on passe dans son opération, puis elle se joue comme dans le parcours
    switchOp(s.op);
    return startLesson(L.findIndex(l => l.id === s.id));
  }
  // le jeu du jour : ouvert avec « ?suite », sa fin de partie propose l'étape suivante (lien-app.js) ; la course part
  // tout de suite
  const g = GAMES[s.g] || GAMES.bulles;
  if (P0 && P0.op0 && isMine(P0.op0)) switchOp(P0.op0);
  if (g.href) location.href = g.href + '?suite';
  else startSolo();
}
// La séance enchaînée (version 108 : « faut pas revenir cliquer à chaque fois sur Continuer ») : à la fin d'une étape
// lancée depuis la séance, le bouton principal lance la suivante, sans repasser par l'accueil (leçon et quiz :
// l'écran de fin ; course : le podium ; jeux : leur fin de partie, puis l'app s'ouvre sur « #suite »). Plus rien à
// faire : l'accueil, avec le coffre. progRun (06-navigation.js) : l'étape lancée depuis la séance.
const progLeft = () => {
  const P = S[PK()];
  return P && P.d === TODAY() && !P.chest ? P.steps.findIndex(st => !stepDone(st)) : -1;
};
// le texte du bouton : la même étape demande encore une partie, l'étape d'après, ou c'est fini
function suiteTxt() {
  const i = progLeft();
  return i < 0 ? 'Finir la séance' : i === progRun ? 'Partie suivante' : 'Étape suivante';
}
function progSuite() {
  const P = prog(),
    i = progLeft(),
    s = i >= 0 && P.steps[i];
  if (!s && P.op0 && isMine(P.op0)) switchOp(P.op0); // séance finie : l'opération du début
  if (!s || (s.k === 'lesson' && !unlockedOf(s.op, s.id))) return go('home');
  sfx('tap');
  runStep(s, i);
}
// une leçon ratée pendant la séance, « Passer à la suite » : l'étape est passée (elle reviendra demain)
function progSkip(li) {
  const P = S[PK()],
    s = P && P.d === TODAY() && P.steps.find(x => x.k === 'lesson' && L[li] && x.id === L[li].id);
  if (s) {
    s.miss = s.miss || 1;
    s.done = true;
    save();
  }
  progSuite();
}
// appelé à la fin d'une séance (11-quiz.js) : coche l'étape du programme qui correspond
function progAfterQuiz(q) {
  if (q.eve) {
    S.eve = TODAY(); // le retour du soir est fait
    save();
  }
  const P = S[PK()];
  if (!P || P.d !== TODAY()) return;
  for (const [i, s] of P.steps.entries()) {
    if (q.prog === i && s.k !== 'lesson') s.done = true;
    // une leçon : faite si elle est réussie ; ratée deux fois, on passe à la suite (elle revient demain)
    if (s.k === 'lesson' && q.lesson != null && L[q.lesson].id === s.id) {
      if (isDone(s.id)) s.done = true;
      else if ((s.miss = (s.miss || 0) + 1) >= 2) s.done = true;
    }
  }
  save();
}
// un jeu de l'app (Canard Race) note qu'on y a joué aujourd'hui, comme le font les autres jeux (lien-app.js)
// mis : une partie jouée pour une autre étape de la séance, qui ne coche pas le jeu du jour (version 118)
function playedGame(g, mis) {
  if (!S.gd || S.gd.d !== TODAY()) S.gd = { d: TODAY(), g: {} };
  if (!mis) S.gd.g[g] = (S.gd.g[g] || 0) + 1;
  wkGame(S, g);
  save();
}
function openChest() {
  const P = prog();
  if (P.chest || !P.steps.every(stepDone)) return;
  P.chest = true;
  S.progDays = (S.progDays || [])
    .filter(d => d !== TODAY())
    .concat(TODAY())
    .slice(-120);
  dayDone();
  // 10 pièces, +1 par jour de série (jusqu'à +5), une fois par jour (audit v93 : rater exprès le test de départ
  // refaisait une séance, donc un 2e coffre)
  const n = S.chestDay === TODAY() ? 0 : Duck.earn(10 + Math.min(5, S.streak || 0));
  S.chestDay = TODAY();
  save();
  sfx('perfect');
  if (n) coinToast(n, 'Coffre du jour');
  renderProgram();
  renderCoins();
}
