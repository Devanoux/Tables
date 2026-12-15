// Le programme du jour : environ 15 minutes, choisies chaque matin selon ce que ta mémoire dit de toi (lot B).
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
// Un programme par opération : S.prog (×), S.proga (+), S.progs (−).

const PV = 4, // version du programme : un programme d'une ancienne version est refait (s'il n'est pas fini)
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
  }
};
const PK = () => (isX() ? 'prog' : 'prog' + OPPRE[OP()]); // où est rangé le programme de l'opération
const uIs = t => (isX() ? `la table de ${t}` : `« ${uName(t)} »`);
const tablesSeen = () =>
  Array.from({ length: UMAX() }, (_, i) => i + 1).filter(t => isDone(`${OPPRE[OP()]}${t}-d`)).length;
const daysSince = d => (d ? Math.round((new Date(TODAY()) - new Date(d)) / 864e5) : null);
const cap = s => s[0].toUpperCase() + s.slice(1);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dayNo = () => memDay(TODAY()); // un numéro par jour : pour faire tourner les jeux d'un jour à l'autre
const recall = k => memR(S.facts[k], TODAY()); // chance de retrouver ce calcul aujourd'hui (memoire.js)

// le jeu du mélange : Bulles ou La Pêche, un jour sur deux (La Pêche : multiplication seulement)
const mixGame = () => (isX() && dayNo() % 2 ? 'peche' : 'bulles');
// le jeu du jour, pour le plaisir : Clash le week-end, sinon un jeu que la séance n'a pas encore utilisé
function pickGame(used) {
  const day = new Date().getDay(); // 0 = dimanche
  if (tablesSeen() < (isX() ? 3 : 2)) return 'race'; // débutant : la course n'utilise que les tables choisies
  if (day === 0 || day === 6) return 'clash';
  // Le Phare (grands calculs en étapes) en multiplication : seulement une fois les tables jusqu'à 10 vues
  const list = (isX() ? ['phare', 'peche', 'bulles', 'race'] : ['phare', 'bulles', 'race']).filter(
    g => !used.includes(g) && !(g === 'phare' && isX() && tablesSeen() < 10)
  );
  return list[dayNo() % list.length] || 'phare';
}
// la table la plus fragile parmi celles vues (chance moyenne de s'en souvenir la plus basse)
function weakTable() {
  let best = null,
    low = 2;
  for (let t = isX() ? 2 : 1; t <= UMAX(); t++) {
    if (!isDone(`${OPPRE[OP()]}${t}-d`)) continue;
    const ks = (isX() ? Array.from({ length: 9 }, (_, n) => ck(t, n + 2)) : uKeys(t)).filter(
      k => S.facts[k] && S.facts[k].s != null
    );
    if (!ks.length) continue;
    const m = ks.reduce((a, k) => a + recall(k), 0) / ks.length;
    if (m < low) {
      low = m;
      best = t;
    }
  }
  return best;
}
// les paires de calculs qui se mélangent encore (de l'opération choisie)
const pairsNow = () => (isX() ? memPairs(S).filter(([a, b]) => mine(a) && mine(b)) : []);

// La porte avant une nouvelle table : on n'apprend pas du nouveau sur des bases fragiles.
// Elle s'ouvre quand tout est vrai (cahier des charges, lot B) :
//  1. aucune paire de calculs ne se gêne encore ;
//  2. au plus 2 grosses difficultés (calculs ratés, pas encore rattrapés) ;
//  3. la table d'avant tient : 80 % de ses calculs réussis vite un autre jour que celui où on les a appris (niveau 2) ;
//  4. ce qu'on sait déjà tient : 85 % des calculs vus ont 80 % de chances ou plus d'être retrouvés aujourd'hui.
// (Après une pause, pas de nouvelle table ce jour-là : voir buildProgram.)
const GATE_DIFF = 2,
  GATE_SOLID = 0.8,
  GATE_KEEP = 0.85,
  GATE_R = 0.8;
const bigDiffs = () => hardFacts().filter(k => (S.facts[k].box ?? 0) <= 1);
function gateFor(T) {
  const diff = bigDiffs().length,
    pairs = pairsNow(),
    prev = T - 1,
    keys = isX() ? (prev >= 2 ? Array.from({ length: 9 }, (_, n) => ck(prev, n + 2)) : []) : uKeys(prev),
    solid = keys.filter(k => S.facts[k] && S.facts[k].box >= 2).length,
    need = Math.ceil(keys.length * GATE_SOLID),
    seen = trainPool().filter(k => S.facts[k] && S.facts[k].s != null),
    held = seen.filter(k => recall(k) >= GATE_R).length,
    keep = seen.length ? held / seen.length : 1;
  return {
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
function buildProgram() {
  const pool = trainPool(),
    hard = hardFacts(),
    pairs = pairsNow(),
    cur = curIdx(),
    gap = daysSince(S.lastDay),
    weak = pool.filter(k => S.facts[k] && S.facts[k].box === 0).length,
    known = pool.filter(k => S.facts[k] && S.facts[k].box >= 3).length,
    heavy = hard.length >= 10 || weak >= 12, // trop de fragiles : on consolide avant tout, même la table en cours
    back = gap != null && gap >= 3, // retour après une pause
    next = cur < L.length ? L[cur] : null,
    gate = next && next.type === 'd' && next.t > 1 ? gateFor(next.t) : null, // la prochaine leçon ouvre une nouvelle table
    due = pool.filter(k => S.facts[k] && S.facts[k].s != null && recall(k) < 0.9).length,
    steps = [];
  const newTable = gate && gate.ok && !heavy && !back,
    shut = gate && !gate.ok; // porte fermée
  // 1. après une pause : un échauffement en douceur, avec ce que tu sais bien (B7)
  if (back && known >= 8) steps.push({ k: 'warm', play: 'bulles', n: 12 });
  // 2. révisions : les calculs les plus près d'être oubliés, en course
  if (pool.length >= 6) steps.push({ k: 'rev', play: 'race', n: back ? 20 : clamp(due, 12, 20), due, back });
  // 3. leçon, ou ce qui ferme la porte
  let mixT = null,
    mixKind = null;
  if (heavy) {
    steps.push({ k: 'hard', n: 20, heavy: true });
  } else if (shut) {
    steps.push({ k: 'hard', n: clamp(bigDiffs().length + 2 * pairs.length, 8, 16), gate: gate.T });
    if (gate.tot && gate.solid < gate.need) [mixT, mixKind] = [gate.prev, 'fix'];
  } else if (next && !(back && next.type === 'd')) {
    steps.push({ k: 'lesson', i: cur });
    if (pool.length < 6 || newTable) {
      // débutant, ou nouvelle table : découverte puis pratique le même jour (sans entamer la table suivante)
      for (let j = cur + 1; j < Math.min(L.length, cur + (pool.length < 6 ? 3 : 2)) && L[j].type !== 'd'; j++)
        steps.push({ k: 'lesson', i: j });
    }
    if (next.type !== 'cp') [mixT, mixKind] = [next.t, pool.length < 6 ? 'first' : 'own'];
  }
  // 4. l'atelier : ce qui coince (pas besoin s'il vient déjà d'être fait au 3)
  if (!heavy && !shut && (hard.length >= 3 || pairs.length))
    steps.push({ k: 'hard', n: clamp(Math.min(hard.length, 8) + 2 * pairs.length, 4, 12) });
  // 5. le mélange, en jeu
  if (!mixT && pool.length >= 10) [mixT, mixKind] = [weakTable(), 'weak'];
  // (la table de 1 n'a pas de poisson dans La Pêche : elle se joue dans Bulles)
  if (mixT)
    steps.push({
      k: 'mix',
      t: mixT,
      play: isX() && mixT === 1 ? 'bulles' : mixGame(),
      n: 14,
      fix: mixKind === 'fix',
      weak: mixKind === 'weak',
      first: mixKind === 'first'
    });
  // 6. le jeu du jour, pour le plaisir
  const g = pickGame(steps.map(s => s.play).filter(Boolean));
  steps.push({ k: 'game', g, n: 1 });
  return { v: PV, d: TODAY(), steps, chest: false, gate: gate && { T: gate.T, ok: !!newTable } };
}
function prog() {
  const k = PK();
  if (!S[k] || S[k].d !== TODAY() || (S[k].v !== PV && !S[k].chest)) {
    S[k] = buildProgram();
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
  if (s.k === 'lesson' && isDone(L[s.i].id)) return (s.done = true);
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
    const l = L[s.i];
    return {
      t:
        l.type === 'cp'
          ? isX()
            ? `Révision des tables ${l.from} à ${l.to}`
            : `Révision du chapitre ${l.ch}`
          : `${KIND[l.type].name} · ${isX() ? 'table de ' + l.t : uName(l.t).toLowerCase()}`,
      x: stepDone(s) || unlocked(s.i) ? 'Ta prochaine leçon du parcours.' : "Après la leçon d'avant.",
      min: 3
    };
  }
  if (s.k === 'mix')
    return {
      t:
        (s.fix ? 'Consolidation · ' : s.weak ? 'Renfort · ' : s.first ? 'On joue · ' : 'Mélange · ') +
        (isX() ? 'table de ' + s.t : uName(s.t).toLowerCase()) +
        inGame(s),
      x: s.fix
        ? `${cap(uIs(s.t))} doit bien tenir avant d'apprendre du nouveau : une partie avec elle et les anciennes.`
        : s.weak
          ? `${isX() ? 'Ta table la plus fragile' : 'Ton étape la plus fragile'}, mélangée avec les autres, en jeu.`
          : s.first
            ? `${cap(uIs(s.t))} en jeu, pour la retenir en t'amusant.`
            : `${cap(uIs(s.t))} mélangée avec les anciennes : c'est ce qui la fait tenir.`,
      min: 2
    };
  if (s.k === 'hard') {
    const pr = pairsNow()[0];
    return {
      t: s.heavy ? 'Rattrapage' : s.gate ? 'Atelier · ce qui bloque' : 'Atelier · ce qui coince',
      x: s.gate
        ? `On règle ce qui coince avant ${uIs(s.gate)}, avec les astuces.`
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
function renderProgram() {
  const P = prog(),
    st = P.steps,
    done = st.filter(stepDone).length,
    all = done === st.length,
    next = st.findIndex(s => !stepDone(s)),
    mins = st.filter(s => !stepDone(s)).reduce((a, s) => a + stepInfo(s).min, 0),
    box = $('prog');
  if (P.chest) {
    // programme fini et coffre ouvert : une petite carte, pour ne pas prendre la place du parcours
    box.className = 'daily fin';
    box.innerHTML = `<div class="ph"><b>Programme du jour fait</b>${svg('ok')}</div><p class="mute">Reviens demain : un nouveau programme t'attendra, fait pour toi.</p>${P.gate && !P.gate.ok ? gateHTML(P) : ''}`;
    return;
  }
  // une carte simple : l'anneau d'avancement (étapes faites), la prochaine étape et un seul bouton
  box.className = 'daily';
  const f = all ? null : stepInfo(st[next]),
    arc = Math.round((283 * done) / st.length);
  box.innerHTML = `<div class="pmain">
      <div class="pring" role="img" aria-label="${done} étapes faites sur ${st.length}">
        <svg viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="45"/>${arc ? `<circle class="on" cx="52" cy="52" r="45" stroke-dasharray="${arc} 283"/>` : ''}</svg>
        <span class="pnum" aria-hidden="true"><span><b>${done}</b>/${st.length}</span></span>
      </div>
      <div class="ptx">
        <small>Programme du jour</small>
        <b>${all ? 'Tout est fait&nbsp;!' : nbOp(f.t)}</b>
        <span>${all ? 'Ton coffre t’attend' : `${done ? `${done} étape${done > 1 ? 's' : ''} sur ${st.length}` : `${st.length} étapes`} · ${mins} min`}</span>
      </div>
    </div>${gateHTML(P)}${
      placeable()
        ? `<button class="porte place" id="placeGo"><span class="gi">${svg('ok')}</span><span><b>Tu connais déjà ${isX() ? 'des tables' : 'des étapes'}&nbsp;?</b><small>Test de départ, 5 minutes : tu ne referas pas ce que tu sais.</small></span></button>`
        : ''
    }
    ${
      all
        ? `<button class="btn chest" id="progChest">${chestSVG()} Ouvrir le coffre du jour</button>`
        : `<button class="btn" id="progGo" data-ps="${next}">${done ? 'Continuer' : 'Commencer'}</button>`
    }`;
  save();
}
// la porte de la nouvelle table : ce qu'il reste à faire pour l'ouvrir, ou « nouvelle table aujourd'hui »
function gateHTML(P) {
  if (!P.gate) return '';
  const T = P.gate.T;
  if (P.gate.ok)
    return `<div class="porte on"><span class="gi">${star(true)}</span><span><b>Nouveau aujourd'hui : ${uIs(T)}&nbsp;!</b><small>Tes bases sont solides, on avance.</small></span></div>`;
  const g = gateFor(T),
    li = (ok, txt) => `<li class="${ok ? 'ok' : ''}">${svg(ok ? 'ok' : 'lock')}<span>${txt}</span></li>`,
    pr = g.pairs[0];
  return `<div class="porte"><span class="gi">${svg('lock')}</span><span><b>${cap(uIs(T))} attend</b><small>D'abord, on règle ce qui coince.</small><ul>${
    isX()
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
  )}</ul></span></div>`;
}
const chestSVG = () =>
  `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M3 12h26v13H3z" fill="#C98F52" stroke="#7A5228" stroke-width="1.6"/><path d="M3 12a13 8 0 0 1 26 0z" fill="#E0A86A" stroke="#7A5228" stroke-width="1.6"/><path d="M14 11h4v6h-4z" fill="#FFC933" stroke="#7A5228" stroke-width="1.4"/></svg>`;

$('prog').addEventListener('click', e => {
  if (e.target.closest('#progChest')) return openChest();
  if (e.target.closest('#placeGo')) return startPlace();
  const b = e.target.closest('[data-ps]');
  if (!b) return;
  const i = +b.dataset.ps,
    s = prog().steps[i];
  if (!s || (stepDone(s) && s.k !== 'game') || (s.k === 'lesson' && !unlocked(s.i))) return;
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
function playStep(s, i, keys, title) {
  keys = [...new Set(keys)];
  if (keys.length < 4)
    keys = [...new Set([...keys, ...trainPool(), ...uKeys(Math.max(1, s.t || 1))])].slice(0, 14);
  if (s.play === 'race') return startSolo({ i, keys });
  S.mis = { d: TODAY(), pk: PK(), i, g: s.play, op: OP(), keys, t: title };
  save();
  location.href = GAMES[s.play].href + '?prog=' + i;
}
// l'atelier : les paires qui se gênent en alternance (7 × 8, 7 × 9, 7 × 8, 7 × 9), puis les erreurs récentes,
// chacune annoncée par son type d'erreur (memoire.js)
function atelierItems(n) {
  const out = [],
    lab = k => {
      const f = S.facts[k];
      return f && f.lt && f.lt !== 'autre' ? ERRT[f.lt].n : 'Calcul difficile';
    };
  for (const [a, b] of pairsNow().slice(0, 2))
    for (const k of [a, b, a, b]) out.push(item(k, 'Paire qui se mélange'));
  const hard = hardFacts().slice(0, Math.max(0, n - out.length)),
    rest = pickWeak(
      trainPool().filter(k => !hard.includes(k)),
      Math.max(0, n - out.length - hard.length)
    );
  return out.concat(shuffle(hard.map(k => item(k, lab(k))).concat(rest.map(k => item(k, 'Révision')))));
}
// l'atelier hors du programme (le canard de l'accueil, « Ce qui coince » dans Progrès) : 10 calculs ciblés
function startAtelier() {
  const items = atelierItems(10);
  if (!items.length) return;
  sfx('tap');
  startQuiz({ title: 'Atelier', src: 'Atelier', items, hints: true, retry: true });
}
function runStep(s, i) {
  const pool = trainPool(),
    seen = pool.filter(k => S.facts[k] && S.facts[k].s != null);
  if (s.k === 'warm') {
    const ok = seen.filter(k => S.facts[k].box >= 3 && recall(k) >= 0.8);
    return playStep(s, i, shuffle(ok.length >= 6 ? ok : seen).slice(0, s.n), 'Échauffement');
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
    return playStep(s, i, keys, 'Révisions');
  }
  if (s.k === 'mix') {
    // la table du jour (6 calculs) mélangée avec les plus fragiles des autres tables
    const own = isX() ? uKeys(s.t).filter(k => !/^1x/.test(k)) : uKeys(s.t),
      mineK = own.length > 1 ? pickWeak(own, s.first ? own.length : 6) : own,
      rest = s.first ? [] : byForget(seen.filter(k => !mineK.includes(k))).slice(0, s.n - mineK.length);
    return playStep(s, i, [...mineK, ...rest], s.fix ? 'Consolidation' : s.weak ? 'Renfort' : 'Mélange');
  }
  if (s.k === 'hard')
    return startQuiz({
      title: s.heavy ? 'Rattrapage' : 'Atelier',
      src: 'Programme du jour',
      prog: i,
      items: atelierItems(s.n),
      hints: true,
      retry: true
    });
  if (s.k === 'lesson') return startLesson(s.i);
  const g = GAMES[s.g] || GAMES.bulles;
  if (g.href) location.href = g.href;
  else go('raceHome');
}
// appelé à la fin d'une séance (11-quiz.js) : coche l'étape du programme qui correspond
function progAfterQuiz(q) {
  const P = S[PK()];
  if (!P || P.d !== TODAY()) return;
  for (const [i, s] of P.steps.entries()) {
    if ((q.prog === i && s.k !== 'lesson') || (s.k === 'lesson' && q.lesson === s.i)) s.done = true;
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
  // 25 pièces, +2 par jour de série (jusqu'à +20) : revenir chaque jour rapporte plus
  const n = 25 + 2 * Math.min(10, S.streak || 0);
  Duck.earn(n);
  save();
  sfx('perfect');
  coinToast(n, 'Coffre du jour');
  renderProgram();
  renderCoins();
}
