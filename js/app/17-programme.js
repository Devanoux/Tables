// Le programme du jour : environ 15 minutes d'entraînement, choisies chaque matin selon ta progression.
//
// La logique, dans l'ordre (une séance qui suit ce que disent les sciences de la mémoire) :
// 1. Échauffement : 10 calculs que tu connais bien, au chrono, pour réveiller ton cerveau et prendre confiance.
// 2. Révisions espacées : les calculs que ta mémoire doit revoir aujourd'hui (1, 2, 4, 7, 14 jours), 15 à 25.
//    Après une pause de 3 jours ou plus : 25, pour se remettre en route.
// 3. Leçon du parcours : la prochaine leçon, pour avancer. Débutant : jusqu'à 3 leçons d'affilée.
//    Une NOUVELLE table passe une porte (gateFor) : tes grosses difficultés réglées (3 au plus) et la table d'avant
//    bien en tête. Porte fermée : la séance travaille tes difficultés et consolide la table d'avant.
//    Porte ouverte : découverte + pratique de la nouvelle table le même jour.
//    Pas de nouvelle table après une pause, et rien de nouveau si trop de calculs sont fragiles (rattrapage de 25).
// 4. Ancrage : la table du jour mélangée avec les anciennes (mélanger fait mieux retenir que répéter une seule table).
//    Pas de leçon (parcours fini, pause, rattrapage) : on renforce la table la plus fragile à la place.
// 5. Calculs difficiles : ceux que tu as ratés récemment, avec les astuces (jusqu'à 10).
// 6. Défi éclair : 30 calculs au chrono, pour gagner en vitesse ; ton record est gardé.
// 7. Un jeu : 2 parties (Bulles, Canard Race, La Pêche pour les divisions), 1 phare (gros calculs en étapes),
//    ou une partie de Clash le week-end.
// Tout fini : le coffre du jour (des pièces, plus si ta série est longue).
// Le programme est fixé pour la journée (S.prog) : il ne change pas pendant que tu le fais.
// Un programme par opération : S.prog (×), S.proga (+), S.progs (−). Pour l'addition et la soustraction,
// une « table » est une étape du parcours (47 + 8, 63 − 28…) et les jeux sont ceux qui suivent l'opération.

const PV = 3, // version du programme : un programme d'une ancienne version est refait (s'il n'est pas fini)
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

function pickGame() {
  const day = new Date().getDay(); // 0 = dimanche
  if (tablesSeen() < (isX() ? 3 : 2)) return 'race'; // la course n'utilise que les tables choisies : parfait pour débuter
  if (day === 0 || day === 6) return 'clash';
  if (!isX()) return ['bulles', 'phare', 'race', 'bulles', 'phare'][day - 1]; // La Pêche : multiplication seulement
  if (tablesSeen() >= 10) return ['peche', 'bulles', 'phare', 'race', 'phare'][day - 1];
  return ['peche', 'bulles', 'race', 'peche', 'bulles'][day - 1]; // les divisions deux fois par semaine
}
// la table la plus fragile parmi celles vues (niveau moyen le plus bas)
function weakTable() {
  let best = null,
    low = 99;
  for (let t = isX() ? 2 : 1; t <= UMAX(); t++) {
    if (!isDone(`${OPPRE[OP()]}${t}-d`)) continue;
    const fs = (isX() ? Array.from({ length: 9 }, (_, n) => ck(t, n + 2)) : uKeys(t))
      .map(k => S.facts[k])
      .filter(f => f && f.box != null);
    if (!fs.length) continue;
    const m = fs.reduce((a, f) => a + f.box, 0) / fs.length;
    if (m < low) {
      low = m;
      best = t;
    }
  }
  return best;
}
// La porte avant une nouvelle table : on n'apprend pas du nouveau sur des bases fragiles.
// Elle s'ouvre quand tes grosses difficultés sont réglées (3 au plus) et que la table d'avant tient en mémoire
// (75 % de ses calculs au niveau 2 ou plus : revus juste au moins un jour après les avoir appris).
const GATE_DIFF = 3,
  GATE_SOLID = 0.75;
const bigDiffs = () => hardFacts().filter(k => (S.facts[k].box ?? 0) <= 1);
function gateFor(T) {
  const diff = bigDiffs().length,
    prev = T - 1,
    keys = isX() ? (prev >= 2 ? Array.from({ length: 9 }, (_, n) => ck(prev, n + 2)) : []) : uKeys(prev),
    solid = keys.filter(k => S.facts[k] && S.facts[k].box >= 2).length,
    need = Math.ceil(keys.length * GATE_SOLID);
  return { T, prev, diff, solid, tot: keys.length, need, ok: diff <= GATE_DIFF && solid >= need };
}
function buildProgram() {
  const pool = trainPool(),
    due = toTrain(),
    hard = hardFacts(),
    cur = curIdx(),
    gap = daysSince(S.lastDay),
    weak = pool.filter(k => S.facts[k] && S.facts[k].box === 0).length,
    known = pool.filter(k => S.facts[k] && S.facts[k].box >= 3).length,
    heavy = hard.length >= 10 || weak >= 12, // trop de fragiles : on consolide avant tout, même la table en cours
    back = gap != null && gap >= 3, // retour après une pause
    next = cur < L.length ? L[cur] : null,
    gate = next && next.type === 'd' && next.t > 1 ? gateFor(next.t) : null, // la prochaine leçon ouvre une nouvelle table
    steps = [];
  const newTable = gate && gate.ok && !heavy && !back;
  if (known >= 8) steps.push({ k: 'warm', n: 10 });
  if (pool.length >= 6)
    steps.push({ k: 'rev', n: back ? 25 : newTable ? 15 : clamp(due.length, 15, 25), due: due.length, back });
  if (heavy) steps.push({ k: 'hard', n: 25, heavy: true });
  else if (gate && !gate.ok) {
    // porte fermée : toute la séance sert à régler tes difficultés et à fixer la table d'avant
    const d = bigDiffs().length;
    steps.push({ k: 'hard', n: clamp(Math.max(d, hard.length), 10, 20), gate: gate.T });
    if (gate.tot && gate.solid < gate.need) steps.push({ k: 'mix', t: gate.prev, n: 20, fix: true });
  } else if (next && !(back && next.type === 'd')) {
    steps.push({ k: 'lesson', i: cur });
    if (pool.length < 6 || newTable) {
      // débutant, ou nouvelle table : découverte puis pratique le même jour (sans entamer la table suivante)
      for (let j = cur + 1; j < Math.min(L.length, cur + (pool.length < 6 ? 3 : 2)) && L[j].type !== 'd'; j++)
        steps.push({ k: 'lesson', i: j });
    }
    if (pool.length >= 6 && next.type !== 'cp') steps.push({ k: 'mix', t: next.t, n: newTable ? 15 : 20 });
  }
  if (!steps.some(s => s.k === 'lesson' || s.k === 'mix') && pool.length >= 10) {
    // pas de leçon aujourd'hui (parcours fini, pause, rattrapage) : on renforce la table la plus fragile
    const t = weakTable();
    if (t) steps.push({ k: 'mix', t, n: 20, weak: true });
  }
  if (!heavy && !(gate && !gate.ok) && hard.length >= 3)
    steps.push({ k: 'hard', n: Math.min(10, hard.length) });
  if (pool.length >= 10 && !newTable) steps.push({ k: 'flash', n: 30 });
  const g = pickGame();
  steps.push({ k: 'game', g, n: g === 'clash' || g === 'phare' ? 1 : 2 });
  return { v: PV, d: TODAY(), steps, chest: false, gate: gate && { T: gate.T, ok: !!newTable } };
}
function prog() {
  const k = PK();
  if (!S[k] || S[k].d !== TODAY() || (S[k].v !== PV && !S[k].chest)) {
    S[k] = buildProgram();
    save();
  }
  // jeux retirés (La Mosaïque, Le Radeau) : un programme déjà fixé aujourd'hui passe à Bulles
  for (const s of S[k].steps) if (s.k === 'game' && !GAMES[s.g]) Object.assign(s, { g: 'bulles', n: 2 });
  return S[k];
}
// une étape est faite quand on a fini sa séance ; une leçon aussi si on l'a réussie ailleurs ; un jeu si on y a assez joué aujourd'hui
function stepDone(s) {
  if (s.done) return true;
  if (s.k === 'lesson' && isDone(L[s.i].id)) return (s.done = true);
  if (s.k === 'game' && S.gd && S.gd.d === TODAY() && S.gd.g && (S.gd.g[s.g] || 0) >= (s.n || 1))
    return (s.done = true);
  return false;
}
const qmin = n => Math.max(1, Math.round((n * SEC) / 60));
function stepInfo(s) {
  if (s.k === 'warm')
    return {
      t: 'Échauffement',
      x: `${s.n} calculs que tu connais bien, au chrono, pour réveiller ton cerveau.`,
      min: 1
    };
  if (s.k === 'rev')
    return {
      t: 'Révisions espacées',
      x: s.back
        ? `Content de te revoir ! ${s.n} calculs pour te remettre en route.`
        : s.due
          ? `${s.n} calculs que ta mémoire doit revoir aujourd'hui, juste avant de les oublier.`
          : `${s.n} calculs pour garder en tête ce que tu sais.`,
      min: qmin(s.n)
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
        (s.fix ? 'Consolidation · ' : s.weak ? 'Renfort · ' : 'Ancrage · ') +
        (isX() ? 'table de ' + s.t : uName(s.t).toLowerCase()),
      x: s.fix
        ? `${cap(uIs(s.t))} doit bien tenir avant d'apprendre du nouveau : ${s.n} calculs mélangés.`
        : s.weak
          ? `${isX() ? 'Ta table la plus fragile' : 'Ton étape la plus fragile'}, mélangée avec les autres : ${s.n} calculs.`
          : `${cap(uIs(s.t))} mélangée avec les anciennes : c'est ce qui la fait tenir.`,
      min: qmin(s.n)
    };
  if (s.k === 'hard')
    return {
      t: s.heavy ? 'Rattrapage' : s.gate ? 'Tes difficultés' : 'Calculs difficiles',
      x: s.gate
        ? `${s.n} calculs qui te posent problème, avec les astuces. On les règle avant ${uIs(s.gate)}.`
        : s.heavy
          ? `Beaucoup de calculs sont encore fragiles : ${s.n} calculs pour les consolider avant d'apprendre du nouveau.`
          : `Tes ${s.n} calculs ratés récemment, avec les astuces.`,
      min: qmin(s.n)
    };
  if (s.k === 'flash')
    return {
      t: 'Défi éclair',
      x: `${s.n} calculs mélangés, au chrono.${S.flashBest ? ` Ton record : ${fmt(S.flashBest)}.` : ''}${s.time ? ` Aujourd'hui : ${fmt(s.time)}.` : ''}`,
      min: 3
    };
  const g = GAMES[s.g];
  const played = (S.gd && S.gd.d === TODAY() && S.gd.g && S.gd.g[s.g]) || 0;
  return {
    t: 'Jeu : ' + g.n + (s.n > 1 && !stepDone(s) && played ? ` (${played}/${s.n})` : ''),
    x: g.why(s.n || 1),
    min: s.g === 'clash' ? 4 : s.g === 'phare' ? 3 : Math.ceil(1.5 * (s.n || 1))
  };
}
const PICO = {
  rev: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>',
  lesson: ICON.d,
  warm: '<path d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-5 1-7z"/>',
  mix: '<path d="M4 7h4l8 10h4M4 17h4l2.5-3M13.5 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>',
  hard: '<path d="M12 3l9 16H3zM12 10v4M12 17v.5"/>',
  flash: ICON.c,
  game: '<path d="M6 9h12a4 4 0 0 1 0 8c-2 0-3-2-6-2s-4 2-6 2a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12v.5M18 14v.5"/>'
};
const picon = k =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${PICO[k]}</svg>`;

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
  // une carte simple : l'anneau d'avancement autour du canard, la prochaine étape et un seul bouton
  box.className = 'daily';
  const f = all ? null : stepInfo(st[next]),
    arc = Math.round((283 * done) / st.length);
  box.innerHTML = `<div class="pmain">
      <div class="pring" role="img" aria-label="${done} étapes faites sur ${st.length}">
        <svg viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="45"/>${arc ? `<circle class="on" cx="52" cy="52" r="45" stroke-dasharray="${arc} 283"/>` : ''}</svg>
        <button class="pduck" data-go="duck" aria-label="Mon canard">${Duck.icon(Duck.skin())}</button>
      </div>
      <div class="ptx">
        <small>Programme du jour</small>
        <b>${all ? 'Tout est fait !' : f.t}</b>
        <span>${all ? 'Ton coffre t’attend' : `${done ? `${done} étape${done > 1 ? 's' : ''} sur ${st.length}` : `${st.length} étapes`} · ${mins} min`}</span>
      </div>
    </div>${gateHTML(P)}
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
    li = (ok, txt) => `<li class="${ok ? 'ok' : ''}">${svg(ok ? 'ok' : 'lock')}<span>${txt}</span></li>`;
  return `<div class="porte"><span class="gi">${svg('lock')}</span><span><b>${cap(uIs(T))} attend</b><small>D'abord, on règle ce qui coince.</small><ul>${li(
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
  }</ul></span></div>`;
}
const chestSVG = () =>
  `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M3 12h26v13H3z" fill="#C98F52" stroke="#7A5228" stroke-width="1.6"/><path d="M3 12a13 8 0 0 1 26 0z" fill="#E0A86A" stroke="#7A5228" stroke-width="1.6"/><path d="M14 11h4v6h-4z" fill="#FFC933" stroke="#7A5228" stroke-width="1.4"/></svg>`;

$('prog').addEventListener('click', e => {
  if (e.target.closest('#progChest')) return openChest();
  const b = e.target.closest('[data-ps]');
  if (!b) return;
  const i = +b.dataset.ps,
    s = prog().steps[i];
  if (!s || (stepDone(s) && s.k !== 'game') || (s.k === 'lesson' && !unlocked(s.i))) return;
  sfx('tap');
  runStep(s, i);
});
function runStep(s, i) {
  const quiz = (title, keys, o = {}) =>
    startQuiz(
      Object.assign(
        {
          title,
          src: 'Programme du jour',
          prog: i,
          items: shuffle(itemsFor(keys, Math.max(keys.length, s.n || 0), o.label || title)),
          hints: false,
          retry: true
        },
        o
      )
    );
  const pool = trainPool();
  if (s.k === 'warm') {
    const ok = pool.filter(k => S.facts[k] && S.facts[k].box >= 3);
    return quiz('Échauffement', shuffle(ok).slice(0, s.n), { timer: true, retry: false });
  }
  if (s.k === 'rev') {
    const due = toTrain(),
      keys = pickWeak(due, s.n);
    if (keys.length < s.n)
      keys.push(
        ...pickWeak(
          pool.filter(k => !keys.includes(k)),
          s.n - keys.length
        )
      );
    return quiz('Révisions espacées', keys, { hints: true });
  }
  if (s.k === 'mix') {
    // la table du jour (6 calculs) mélangée avec les plus fragiles des autres tables
    const own = isX()
        ? pool.filter(k => k.split('x').map(Number).includes(s.t) && !/^1x/.test(k))
        : uKeys(s.t),
      mine = own.length > 1 ? pickWeak(own, 6) : Array(6).fill(own[0]), // une compétence : 6 calculs différents
      rest = pickWeak(
        pool.filter(k => !mine.includes(k)),
        s.n - mine.length
      );
    return quiz(s.weak ? 'Renfort' : 'Ancrage', [...mine, ...rest], {
      hints: true,
      label: uName(s.t)
    });
  }
  if (s.k === 'hard' || s.k === 'flash') {
    const hard = s.k === 'hard' ? hardFacts().slice(0, s.n) : [],
      keys = [
        ...hard,
        ...pickWeak(
          pool.filter(k => !hard.includes(k)),
          s.n - hard.length
        )
      ];
    return startQuiz({
      title:
        s.k === 'hard'
          ? s.heavy
            ? 'Rattrapage'
            : s.gate
              ? 'Tes difficultés'
              : 'Calculs difficiles'
          : 'Défi éclair',
      src: 'Programme du jour',
      prog: i,
      items: shuffle(
        itemsFor(keys, Math.max(keys.length, s.n), k =>
          s.k === 'hard' && hard.includes(k)
            ? 'Calcul difficile'
            : s.k === 'hard'
              ? 'Révision'
              : 'Défi éclair'
        )
      ),
      hints: s.k === 'hard',
      retry: s.k === 'hard',
      timer: s.k === 'flash'
    });
  }
  if (s.k === 'lesson') return startLesson(s.i);
  const g = GAMES[s.g];
  if (g.href) location.href = g.href;
  else go('raceHome');
}
// appelé à la fin d'une séance (11-quiz.js) : coche l'étape du programme qui correspond
function progAfterQuiz(q) {
  const P = S[PK()];
  if (!P || P.d !== TODAY()) return;
  for (const [i, s] of P.steps.entries()) {
    if ((q.prog === i && s.k !== 'lesson') || (s.k === 'lesson' && q.lesson === s.i)) s.done = true;
    if (q.prog === i && s.k === 'flash') {
      // le défi éclair garde ton record
      s.time = Math.round((Date.now() - q.start) / 1000);
      if (!S.flashBest || s.time < S.flashBest) S.flashBest = s.time;
    }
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
