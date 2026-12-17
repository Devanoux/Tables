// Le programme du jour : environ 15 minutes, choisies chaque matin selon ce que ta mémoire dit de toi (lot B).
// Un seul programme pour les quatre opérations (lot C) : sa leçon est la prochaine étape de « Mon programme »
// (le fil par niveaux, 17b-mon-programme.js), quelle que soit son opération ; les révisions mélangent tes opérations.
// Tes choix (S.pref, premier lancement et Réglages) l'adaptent : il ne prend que les opérations que tu as choisies
// (myOps : filCur, stepOp) et la séance tient dans ton temps par jour (fitTime).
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

const PV = 6, // version du programme : un programme d'une ancienne version est refait (s'il n'est pas fini)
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
    n: 'Clash des Tables',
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
    n: 'Vrai ou faux express',
    why: () => '1 partie : 12 cartes, vrai ou faux ?',
    href: 'vraifaux.html'
  },
  mur: {
    n: 'Le mur',
    why: () => '1 mur : 12 briques à poser dans leur table.',
    href: 'mur.html'
  }
};
const PK = () => 'prog'; // où est rangé le programme du jour (le même pour les quatre opérations)
const uIsOf = (op, t) => (op === 'x' ? `la table de ${t}` : `« ${uNameOf(op, t)} »`);
const uIs = t => uIsOf(OP(), t);
// le nom court d'une unité, avec son opération quand ce n'est pas une table : « passer la dizaine (addition) »
const uShort = (op, t) =>
  op === 'x' ? `table de ${t}` : `${uNameOf(op, t).toLowerCase()} (${OPNAME[op].toLowerCase()})`;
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

// le jeu du mélange (lot D, D1) : celui qui aide pour ce qui coince en ce moment (memDiag, memoire.js), s'il sait
// jouer les calculs choisis par le programme ; sinon Bulles, La Pêche, Rectangles, Le nombre caché, Vrai ou faux
// express et Le mur à tour de rôle.
// La Pêche (? × ? = 36), Rectangles et Le mur ne jouent que des tables de × et de ÷ (pas une compétence comme « avec un reste ») ;
// Le nombre caché joue aussi les additions et soustractions jusqu'à 20 (les étapes qui ont une liste de calculs) ;
// Vrai ou faux express joue tout, sauf la division avec un reste.
// { g : le jeu, ty : le type d'erreur visé, s'il y en a un }
function mixGame(op, t) {
  const tab = (op === 'x' && t > 1) || (op === ':' && !!OPU[':'][t - 1].f),
    small = tab || ((op === '+' || op === '-') && !!OPU[op][t - 1].f),
    all = op === 'x' ? t > 1 : OPU[op][t - 1].sk !== 'r',
    can = g => g === 'bulles' || (g === 'cache' ? small : g === 'vf' ? all : tab),
    d = memDiag(S, TODAY(), op, g => !!JEUX[g].mis && can(g));
  if (d) return { g: d.g, ty: d.ty };
  const l = ['bulles', 'peche', 'rect', 'cache', 'vf', 'mur'].filter(can);
  return { g: l[dayNo() % l.length] };
}
// le jeu du jour, pour le plaisir : Clash le week-end, sinon un jeu que la séance n'a pas encore utilisé
function pickGame(used) {
  const day = new Date().getDay(); // 0 = dimanche
  if (unitsSeen() < 3) return 'race'; // débutant : la course n'utilise que ce qu'on a vu
  // Le Phare (grands calculs en étapes) : seulement à partir du niveau 3 de Mon programme ;
  // La Pêche : une fois quelques tables de × vues
  if ((day === 0 || day === 6) && isMine('x')) return 'clash';
  const list = ['phare', 'peche', 'rect', 'cache', 'vf', 'mur', 'bulles', 'race'].filter(
    g =>
      !used.includes(g) &&
      JEUX[g].ops.some(isMine) &&
      !(g === 'phare' && filNiv() < 2) &&
      !(['peche', 'rect', 'cache', 'mur'].includes(g) && !isDone('t3-d'))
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
//  2. au plus 2 grosses difficultés (calculs ratés, pas encore rattrapés) ;
//  3. la table d'avant tient : 80 % de ses calculs réussis vite un autre jour que celui où on les a appris (niveau 2) ;
//  4. ce qu'on sait déjà tient : 85 % des calculs vus ont 80 % de chances ou plus d'être retrouvés aujourd'hui.
// Tout se compte dans l'opération de la nouvelle unité, sur ce qui a été appris dans le parcours (audit v93 : trois
// additions ratées fermaient la table de 3, et les ratés d'une table jamais vue fermaient la suivante). Pour une
// division, ses tables de × comptent aussi. Et une porte ne reste jamais fermée plus de 3 jours (GATE_DAYS).
// (Après une pause, pas de nouvelle table ce jour-là : voir buildProgram.)
const GATE_DIFF = 2,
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
    ok: !pairs.length && diff <= GATE_DIFF && solid >= need && keep >= GATE_KEEP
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
    back = gap != null && gap >= 3, // retour après une pause
    gate = next && next.type === 'd' && ni > 0 ? gateFor(next.op, next.t) : null, // elle ouvre une nouvelle unité
    due = pool.filter(k => S.facts[k] && S.facts[k].s != null && recall(k) < 0.9).length,
    steps = [];
  // trop de fragiles (dans ce qui a été appris) : on consolide avant tout, même la table en cours
  let heavy = gateHard(nop).length >= 10 || weak >= 12;
  // une leçon qui attend depuis 3 jours (porte fermée ou rattrapage) s'ouvre quand même, après le rattrapage
  const late = waitDays(next && next.id, !back && (heavy || (gate && !gate.ok))) >= GATE_DAYS;
  if (late && gate) gate.ok = true;
  const newTable = gate && gate.ok && (!heavy || late) && !back,
    shut = gate && !gate.ok; // porte fermée
  // 1. après une pause : un échauffement en douceur, avec ce que tu sais bien (B7)
  if (back && known >= 8) steps.push({ k: 'warm', play: 'bulles', n: 12 });
  // 2. révisions : les calculs les plus près d'être oubliés, en course
  if (pool.length >= 6) steps.push({ k: 'rev', play: 'race', n: back ? 20 : clamp(due, 12, 20), due, back });
  // 3. leçon, ou ce qui ferme la porte
  let mixT = null,
    mixKind = null;
  if (heavy) {
    steps.push({ k: 'hard', n: late ? 12 : 20, heavy: true, op: nop });
    if (late) heavy = false; // la leçon vient quand même, juste après
  }
  if (heavy) {
    // rien d'autre : le rattrapage d'abord
  } else if (shut) {
    steps.push({
      k: 'hard',
      n: clamp(gate.diff + 2 * gate.pairs.length + (gate.solid < gate.need ? 4 : 0), 8, 16),
      gate: [gate.op, gate.T]
    });
    if (gate.tot && gate.solid < gate.need) [mixT, mixKind] = [{ op: gate.op, t: gate.prev }, 'fix'];
  } else if (next && !(back && next.type === 'd')) {
    steps.push({ k: 'lesson', op: next.op, id: next.id });
    if (pool.length < 6 || newTable) {
      // débutant, ou nouvelle unité : découverte puis pratique le même jour (sans entamer l'unité suivante)
      for (
        let j = ni + 1;
        j < Math.min(FIL.length, ni + (pool.length < 6 ? 3 : 2)) &&
        FIL[j].type !== 'd' &&
        FIL[j].op === next.op;
        j++
      )
        steps.push({ k: 'lesson', op: FIL[j].op, id: FIL[j].id });
    }
    // la table de 1 se fait en une leçon : la table de 2 suit le même jour, et c'est elle qu'on joue
    const t2 = next.id === 't1-d' && FIL[ni + 1] && FIL[ni + 1].id === 't2-d' ? FIL[ni + 1] : null;
    if (t2) steps.push({ k: 'lesson', op: 'x', id: 't2-d' });
    if (next.type !== 'cp')
      [mixT, mixKind] = [{ op: next.op, t: t2 ? 2 : next.t }, pool.length < 6 ? 'first' : 'own'];
  }
  // 4. l'atelier : ce qui coince (pas besoin s'il vient déjà d'être fait au 3)
  if (!heavy && !shut && !steps.some(s => s.k === 'hard') && (hard.length >= 3 || pairs.length))
    steps.push({ k: 'hard', n: clamp(Math.min(hard.length, 8) + 2 * pairs.length, 4, 12) });
  // 5. le mélange, en jeu
  if (!mixT && pool.length >= 10) [mixT, mixKind] = [weakUnit(), 'weak'];
  // (la table de 1 n'a pas de poisson dans La Pêche : elle se joue dans Bulles)
  const mg = mixT && mixGame(mixT.op, mixT.t);
  if (mixT)
    steps.push({
      k: 'mix',
      op: mixT.op,
      t: mixT.t,
      play: mg.g,
      ty: mg.ty || null,
      n: 14,
      fix: mixKind === 'fix',
      weak: mixKind === 'weak',
      first: mixKind === 'first'
    });
  // 6. le jeu du jour, pour le plaisir
  const g = pickGame(steps.map(s => s.play).filter(Boolean));
  steps.push({ k: 'game', g, n: 1 });
  fitTime(steps);
  return { v: PV, d: TODAY(), steps, chest: false, gate: gate && { op: gate.op, T: gate.T, ok: !!newTable } };
}
// la prochaine leçon : celle du fil, parmi les opérations que tu as choisies (filCur s'en charge)
const progNext = (cur = filCur()) => cur;
// La séance tient dans ton temps par jour (S.pref.min). 15 minutes : la séance complète. Moins : on retire
// d'abord le jeu du jour, l'échauffement, le mélange, l'atelier, les révisions, puis les leçons en plus
// (la première leçon, ou ce qui ferme la porte d'une nouvelle unité, reste toujours). 20 minutes : un 2e jeu.
function fitTime(steps) {
  const B = prefMin(),
    tot = () => steps.reduce((a, s) => a + stepInfo(s).min, 0);
  if (B >= 20) {
    const used = steps.map(s => s.play || s.g).filter(Boolean),
      g = [pickGame(used), 'bulles', 'vf', 'race'].find(x => !steps.some(s => s.k === 'game' && s.g === x));
    if (tot() < B - 2) steps.push({ k: 'game', g, n: 1 });
    return;
  }
  if (B >= 15) return;
  const keep = s => s.k === 'lesson' || (s.k === 'hard' && (s.heavy || s.gate));
  for (const k of ['game', 'warm', 'mix', 'hard', 'rev']) {
    for (let i = steps.length - 1; i >= 0 && tot() > B; i--)
      if (steps[i].k === k && !keep(steps[i]) && steps.length > 1) steps.splice(i, 1);
  }
  for (let i = steps.length - 1; i > 0 && tot() > B; i--)
    if (steps[i].k === 'lesson' && steps.slice(0, i).some(s => s.k === 'lesson')) steps.splice(i, 1);
}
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
  // jeux retirés (La Mosaïque, Le Radeau) : un programme déjà fixé aujourd'hui passe à Bulles
  for (const s of S[k].steps) if (s.k === 'game' && !GAMES[s.g]) Object.assign(s, { g: 'bulles', n: 1 });
  return S[k];
}
// une étape est faite quand on a fini sa séance ou sa partie ; une leçon aussi si on l'a réussie ailleurs ;
// le jeu du jour si on y a joué aujourd'hui
function stepDone(s) {
  if (s.done) return true;
  if (s.k === 'lesson' && isDone(s.id)) return (s.done = true);
  if (s.k === 'game' && S.gd && S.gd.d === TODAY() && S.gd.g && (S.gd.g[s.g] || 0) >= (s.n || 1))
    return (s.done = true);
  return false;
}
// un jeu (Canard Race, ou une page de jeu via appMissionDone) a fini l'étape i du programme
function progStepDone(i) {
  const P = S[PK()];
  if (P && P.d === TODAY() && P.steps[i]) P.steps[i].done = true;
  save();
}
const qmin = n => Math.max(1, Math.round((n * SEC) / 60));
const inGame = s => (s.play ? ' · ' + GAMES[s.play].n : '');
function stepInfo(s) {
  if (s.k === 'warm')
    return {
      t: 'Échauffement' + inGame(s),
      x: 'Content de te revoir ! Des calculs que tu connais bien, pour te remettre en route.',
      min: 1
    };
  if (s.k === 'rev')
    return {
      t: 'Révisions' + inGame(s),
      x: s.back
        ? `Une course pour te remettre en route, avec les calculs qui en ont le plus besoin.`
        : s.due
          ? `Une course avec les calculs que ta mémoire doit revoir aujourd'hui, juste avant de les oublier.`
          : `Une course pour garder en tête ce que tu sais.`,
      min: 2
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
      x:
        stepDone(s) || unlockedOf(s.op, s.id)
          ? `Niveau ${l.niv + 1} de Mon programme : ${NIV[l.niv].n.toLowerCase()}.`
          : "Après la leçon d'avant.",
      min: 3
    };
  }
  if (s.k === 'mix')
    return {
      t:
        (s.fix ? 'Consolidation · ' : s.weak ? 'Renfort · ' : s.first ? 'On joue · ' : 'Mélange · ') +
        uShort(s.op, s.t) +
        inGame(s),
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
          : ''),
      min: 2
    };
  if (s.k === 'hard') {
    const pr = pairsNow('*')[0];
    return {
      t: s.heavy ? 'Rattrapage' : s.gate ? 'Atelier · ce qui bloque' : 'Atelier · ce qui coince',
      x: s.gate
        ? `On règle ce qui coince avant ${uIsOf(...s.gate)}, avec les astuces.`
        : s.heavy
          ? `Beaucoup de calculs sont encore fragiles : on les consolide avant d'apprendre du nouveau.`
          : pr
            ? `${opLabel(pr[0])} et ${opLabel(pr[1])} se mélangent : on les travaille ensemble, avec les astuces.`
            : `Tes calculs ratés récemment, avec les astuces.`,
      min: qmin(s.n)
    };
  }
  const g = GAMES[s.g] || GAMES.bulles;
  return {
    t: 'Le jeu du jour · ' + g.n,
    x: 'Pour le plaisir : une partie, ça compte aussi.',
    min: s.g === 'clash' ? 4 : 2
  };
}
// l'icône d'une étape, sur la ligne « prochaine étape »
function stepIcon(s) {
  if (s.k === 'lesson') return svg(filEntry(s.op, s.id).type);
  if (s.k === 'hard') return svg('bulb');
  if (s.play === 'race') return svg('flag');
  return svg('game');
}
// la carte de la séance : le gros chiffre des étapes faites, le temps, ton canard (il ouvre « Mon canard »), une barre,
// une phrase sur ce qui t'attend et un seul bouton. « Voir les étapes » déplie la liste, la porte, le test et ton niveau.
let scOpen = false;
// « Révisions, rattrapage et le jeu du jour » : les étapes qui restent, en une phrase
function progSum(left) {
  const n = [...new Set(left.map(s => stepInfo(s).t.split(' · ')[0].toLowerCase()))];
  if (!n.length) return '';
  const t = n.length > 1 ? n.slice(0, -1).join(', ') + ' et ' + n[n.length - 1] : n[0];
  return cap(t) + '.';
}
function renderProgram() {
  const P = prog(),
    st = P.steps,
    done = st.filter(stepDone).length,
    all = done === st.length,
    next = st.findIndex(s => !stepDone(s)),
    left = st.filter(s => !stepDone(s)),
    mins = left.reduce((a, s) => a + stepInfo(s).min, 0),
    dk = `<button class="sc-dk" id="scDk" aria-label="Mon canard : l'habiller">${Duck.icon(Duck.skin())}</button>`;
  if (P.chest) {
    // séance finie et coffre ouvert : une petite carte, pour laisser la place au parcours
    $('prog').innerHTML =
      `<div class="sc fin"><small>Séance du jour</small><b>Faite&nbsp;! Bravo.</b><p>Reviens demain pour la suivante.</p>${dk}</div>`;
    return save();
  }
  // ton niveau dans Mon programme : une simple ligne (dans le détail)
  const i = filCur(),
    niv = filNiv(i),
    nv = NIV[niv],
    dn = nv ? nv.u.filter(([op, ref]) => unitDone(op, refT(op, ref))).length : 0,
    lv = nv
      ? `<button class="sc-lv" id="filGo"><span><b>Niveau ${niv + 1} · ${nv.n}</b><small>${dn} ${dn > 1 ? 'étapes' : 'étape'} sur ${nv.u.length} · Mon programme</small></span><i class="sc-mini"><i style="width:${Math.round((dn / nv.u.length) * 100)}%"></i></i>${svg('chev').replace('<svg', '<svg class="chev"')}</button>`
      : '';
  const list = st
    .map((s, k) => {
      const f = stepInfo(s),
        ok = stepDone(s);
      return `<button class="sc-st${ok ? ' ok' : k === next ? ' nx' : ''}" data-ps="${k}"><span class="ic">${ok ? svg('ok') : stepIcon(s)}</span><b>${nbOp(f.t)}</b><small>${f.min} min</small></button>`;
    })
    .join('');
  const more = scOpen
    ? `<div class="sc-more">${list}${gateHTML(P)}${
        placeable()
          ? `<button class="porte place" id="placeGo"><span class="gi">${svg('skip')}</span><span><b>Tu sais déjà calculer&nbsp;?</b><small>Un test de 5 minutes te place au bon niveau.</small></span></button>`
          : ''
      }${lv}</div>`
    : '';
  $('prog').innerHTML = `<div class="sc${scOpen ? ' open' : ''}"><small>Séance du jour</small>
    <div class="sc-n"><b>${done}</b><span>/ ${st.length} étapes</span></div>
    <p>${all ? 'Tout est fait&nbsp;! Ton coffre t’attend.' : `${done ? 'Encore ' : ''}${mins} minute${mins > 1 ? 's' : ''} environ`}</p>${dk}
    <div class="sc-bar" aria-hidden="true">${st.map(s => `<i class="${stepDone(s) ? 'on' : ''}"></i>`).join('')}</div>
    ${all ? '' : `<p class="sc-sum">${nbOp(progSum(left))}</p>`}
    <button class="sc-tog" id="scTog" aria-expanded="${scOpen}">${scOpen ? 'Masquer les étapes' : 'Voir les étapes'}${svg('chev').replace('<svg', '<svg class="chev"')}</button>
    ${more}${
      all
        ? `<button class="btn chest" id="progChest">${chestSVG()} Ouvrir le coffre du jour</button>`
        : `<button class="btn" id="progGo" data-ps="${next}">${done ? 'Continuer' : 'Commencer'}</button>`
    }</div>`;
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
  return `<details class="porte"><summary><span class="gi">${svg('lock')}</span><span><b>${cap(uIs(T))} attend</b><small>D'abord, on règle ce qui coince, ${gateLeft()}. Tu peux aussi l'ouvrir dans le parcours.</small></span></summary><ul>${
    g.pairs.length || isDone('t3-d')
      ? li(
          !pr,
          pr
            ? `${opLabel(pr[0])} et ${opLabel(pr[1])} se mélangent encore${g.pairs.length > 1 ? ` (et ${g.pairs.length - 1} autre${g.pairs.length > 2 ? 's' : ''})` : ''}`
            : 'Aucun calcul ne se mélange avec un autre'
        )
      : ''
  }${li(
    g.diff <= GATE_DIFF,
    g.diff <= GATE_DIFF
      ? 'Grosses difficultés réglées'
      : `Calculs qui coincent : ${g.diff} (il en faut ${GATE_DIFF} au plus)`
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
// « 2 jours au plus » : la porte s'ouvre seule au bout de GATE_DAYS jours d'attente
function gateLeft() {
  const n = Math.max(1, GATE_DAYS - (S.wait ? daysSince(S.wait.d) || 0 : 0));
  return n > 1 ? `${n} jours au plus` : "aujourd'hui seulement";
}
const chestSVG = () =>
  `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M3 12h26v13H3z" fill="#C98F52" stroke="#7A5228" stroke-width="1.6"/><path d="M3 12a13 8 0 0 1 26 0z" fill="#E0A86A" stroke="#7A5228" stroke-width="1.6"/><path d="M14 11h4v6h-4z" fill="#FFC933" stroke="#7A5228" stroke-width="1.4"/></svg>`;

$('prog').addEventListener('click', e => {
  if (e.target.closest('#progChest')) return openChest();
  if (e.target.closest('#placeGo')) return startPlace();
  if (e.target.closest('#scDk')) return duckHop(e.target.closest('#scDk'));
  if (e.target.closest('#scTog')) {
    sfx('tap');
    scOpen = !scOpen;
    return renderProgram();
  }
  if (e.target.closest('#filGo')) {
    // ton niveau : le parcours passe en ALL IN (Mon programme), et on descend jusqu'à la leçon en cours
    sfx('tap');
    if (!ALL()) setOp('all');
    requestAnimationFrame(() =>
      $('pathBox').querySelector('.ch-n.cur')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    );
    return;
  }
  const b = e.target.closest('[data-ps]');
  if (!b) return;
  const i = +b.dataset.ps,
    s = prog().steps[i];
  if (!s || (stepDone(s) && s.k !== 'game') || (s.k === 'lesson' && !unlockedOf(s.op, s.id))) return;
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
  if (op !== '*') switchOp(op);
  if (s.play === 'race') return startSolo({ i, keys });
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
// L'échauffement, les révisions et l'atelier se jouent dans ton opération (une seule choisie dans Réglages), sinon dans
// l'opération choisie (en − : des soustractions ; en ALL IN : les quatre) ; ils ne mélangent les quatre
// opérations que s'il n'y a encore rien à revoir dans celle-ci.
const stepOp = () => {
  const o = prefOp() || POOL();
  return o === '*' || trainPool(o).some(k => S.facts[k] && S.facts[k].s != null) ? o : '*';
};
function runStep(s, i) {
  const op = stepOp(),
    pool = trainPool(op),
    seen = pool.filter(k => S.facts[k] && S.facts[k].s != null);
  if (s.k === 'warm') {
    const ok = seen.filter(k => S.facts[k].box >= 3 && recall(k) >= 0.8);
    return playStep(s, i, shuffle(ok.length >= 6 ? ok : seen).slice(0, s.n), 'Échauffement', op);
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
    return playStep(s, i, keys, 'Révisions', op);
  }
  if (s.k === 'mix') {
    // la table du jour (6 calculs) mélangée avec les plus fragiles des autres tables de la même opération
    const own = s.op === 'x' ? uKeysOf(s.op, s.t).filter(k => !/^1x/.test(k)) : uKeysOf(s.op, s.t),
      mineK = own.length > 1 ? pickWeak(own, s.first ? own.length : 6) : own,
      rest = s.first
        ? []
        : byForget(seen.filter(k => !mineK.includes(k) && keyOp(k) === s.op)).slice(0, s.n - mineK.length);
    return playStep(
      s,
      i,
      [...mineK, ...rest],
      s.fix ? 'Consolidation' : s.weak ? 'Renfort' : 'Mélange',
      s.op
    );
  }
  if (s.k === 'hard') {
    // la porte d'une nouvelle unité : les calculs de son opération ; sinon, ceux de l'opération choisie
    const items = s.gate ? gateItems(s.n, ...s.gate) : atelierItems(s.n, s.heavy && s.op ? s.op : op);
    return startQuiz({
      title: s.heavy ? 'Rattrapage' : 'Atelier',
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
  const g = GAMES[s.g] || GAMES.bulles;
  if (g.href) location.href = g.href;
  else go('raceHome');
}
// appelé à la fin d'une séance (11-quiz.js) : coche l'étape du programme qui correspond
function progAfterQuiz(q) {
  const P = S[PK()];
  if (!P || P.d !== TODAY()) return;
  for (const [i, s] of P.steps.entries()) {
    if (
      (q.prog === i && s.k !== 'lesson') ||
      (s.k === 'lesson' && q.lesson != null && L[q.lesson].id === s.id)
    )
      s.done = true;
  }
  save();
}
// un jeu de l'app (Canard Race) note qu'on y a joué aujourd'hui, comme le font les autres jeux (lien-app.js)
function playedGame(g) {
  if (!S.gd || S.gd.d !== TODAY()) S.gd = { d: TODAY(), g: {} };
  S.gd.g[g] = (S.gd.g[g] || 0) + 1;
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
