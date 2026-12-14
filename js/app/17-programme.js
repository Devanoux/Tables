// Le programme du jour : 3 ou 4 étapes à faire chaque matin, choisies selon ta progression.
//
// La logique, dans l'ordre :
// 1. Révisions du jour : les calculs que ta mémoire doit revoir aujourd'hui (répétition espacée : 1, 2, 4, 7, 14 jours).
//    On commence toujours par là : c'est ce qui fait tenir les tables dans la tête.
// 2. Leçon du parcours : la prochaine leçon, pour avancer. Sauf si trop de calculs sont fragiles :
//    on consolide d'abord (rattrapage), et on n'apprend pas une nouvelle table après une pause de 3 jours ou plus.
// 3. Calculs difficiles : ceux que tu as ratés récemment, avec les astuces (s'il y en a au moins 3).
//    Parcours terminé : un défi éclair à la place, pour gagner en vitesse.
// 4. Un jeu : on alterne vitesse (Bulles, Canard Race), divisions (La Pêche) et Clash le week-end.
// Tout fini : le coffre du jour (des pièces, plus si ta série est longue).
// Le programme est fixé pour la journée (S.prog) : il ne change pas pendant que tu le fais.

const GAMES = {
  race: { n: 'Canard Race', why: 'Une course en solo : 20 calculs le plus vite possible.' },
  bulles: { n: 'Bulles', why: 'Une partie de 60 secondes pour gagner en vitesse.', href: 'bulles.html' },
  peche: { n: 'La Pêche', why: 'Une partie de 60 secondes pour réviser les divisions.', href: 'peche.html' },
  clash: { n: 'Clash des Tables', why: 'Une partie (le mode histoire, par exemple).', href: 'clash.html' }
};
const tablesSeen = () => Array.from({ length: TMAX }, (_, i) => i + 1).filter(t => isDone(`t${t}-d`)).length;
const daysSince = d => (d ? Math.round((new Date(TODAY()) - new Date(d)) / 864e5) : null);

function pickGame() {
  const day = new Date().getDay(); // 0 = dimanche
  if (tablesSeen() < 3) return 'race'; // la course n'utilise que les tables choisies : parfait pour débuter
  if (day === 0 || day === 6) return 'clash';
  return ['peche', 'bulles', 'peche', 'race', 'bulles'][day - 1]; // les divisions deux fois par semaine
}
function buildProgram() {
  const pool = trainPool(),
    due = toTrain(),
    hard = hardFacts(),
    cur = curIdx(),
    gap = daysSince(S.lastDay),
    weak = pool.filter(k => S.facts[k] && S.facts[k].box === 0).length,
    heavy = hard.length >= 10 || weak >= 12, // trop de fragiles : on consolide avant d'apprendre du nouveau
    back = gap != null && gap >= 3, // retour après une pause
    steps = [];
  if (pool.length >= 6)
    steps.push({ k: 'rev', n: Math.max(6, Math.min(12, due.length || 6)), due: due.length, back });
  if (cur < L.length && !heavy && !(back && L[cur].type === 'd')) steps.push({ k: 'lesson', i: cur });
  if (heavy) steps.push({ k: 'hard', n: 10, heavy: true });
  else if (hard.length >= 3) steps.push({ k: 'hard', n: Math.min(8, hard.length) });
  else if (cur >= L.length) steps.push({ k: 'flash', n: 20 });
  steps.push({ k: 'game', g: pickGame() });
  return { d: TODAY(), steps, chest: false };
}
function prog() {
  if (!S.prog || S.prog.d !== TODAY()) {
    S.prog = buildProgram();
    save();
  }
  return S.prog;
}
// une étape est faite quand on a fini sa séance ; une leçon aussi si on l'a réussie ailleurs ; un jeu si on y a joué aujourd'hui
function stepDone(s) {
  if (s.done) return true;
  if (s.k === 'lesson' && isDone(L[s.i].id)) return (s.done = true);
  if (s.k === 'game' && S.gd && S.gd.d === TODAY() && S.gd.g && S.gd.g[s.g]) return (s.done = true);
  return false;
}
function stepInfo(s) {
  if (s.k === 'rev')
    return {
      t: 'Révisions du jour',
      x: s.back
        ? `Content de te revoir ! ${s.n} calculs pour te remettre en route.`
        : s.due
          ? `${s.n} calculs que ta mémoire doit revoir aujourd'hui.`
          : `${s.n} calculs pour garder en tête ce que tu sais.`,
      min: Math.ceil(s.n / 8)
    };
  if (s.k === 'lesson') {
    const l = L[s.i];
    return {
      t:
        l.type === 'cp'
          ? `Révision des tables ${l.from} à ${l.to}`
          : `${KIND[l.type].name} · table de ${l.t}`,
      x: 'Ta prochaine leçon du parcours.',
      min: 3
    };
  }
  if (s.k === 'hard')
    return {
      t: s.heavy ? 'Rattrapage' : 'Calculs difficiles',
      x: s.heavy
        ? "Beaucoup de calculs sont encore fragiles : on les consolide avant d'apprendre du nouveau."
        : `Tes ${s.n} calculs ratés récemment, avec les astuces.`,
      min: 2
    };
  if (s.k === 'flash') return { t: 'Défi éclair', x: '20 calculs mélangés, au chrono.', min: 2 };
  const g = GAMES[s.g];
  return { t: 'Jeu : ' + g.n, x: g.why, min: 2 };
}
const PICO = {
  rev: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>',
  lesson: ICON.d,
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
    box.innerHTML = `<div class="ph"><b>Programme du jour fait</b>${svg('ok')}</div><p class="mute">Reviens demain : un nouveau programme t'attendra, fait pour toi.</p>`;
    return;
  }
  box.className = 'daily';
  box.innerHTML = `<div class="ph"><b>Ton programme du jour</b><span>${all ? 'Terminé !' : `${done}/${st.length} · ${mins} min`}</span></div>
    <div class="pbar"><i style="width:${(done / st.length) * 100}%"></i></div>
    <ol>${st
      .map((s, i) => {
        const f = stepInfo(s),
          ok = stepDone(s);
        return `<li><button data-ps="${i}" class="${ok ? 'ok' : i === next ? 'next' : ''}"><span class="pi">${ok ? svg('ok') : picon(s.k)}</span><span class="pt"><b>${f.t}</b><small>${f.x}</small></span></button></li>`;
      })
      .join('')}</ol>
    ${
      all
        ? `<button class="btn chest" id="progChest">${chestSVG()} Ouvrir le coffre du jour</button>`
        : `<button class="btn" id="progGo" data-ps="${next}">${done ? 'Continuer' : 'Commencer'} : ${stepInfo(st[next]).t}</button>`
    }`;
  save();
}
const chestSVG = () =>
  `<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M3 12h26v13H3z" fill="#C98F52" stroke="#7A5228" stroke-width="1.6"/><path d="M3 12a13 8 0 0 1 26 0z" fill="#E0A86A" stroke="#7A5228" stroke-width="1.6"/><path d="M14 11h4v6h-4z" fill="#FFC933" stroke="#7A5228" stroke-width="1.4"/></svg>`;

$('prog').addEventListener('click', e => {
  if (e.target.closest('#progChest')) return openChest();
  const b = e.target.closest('[data-ps]');
  if (!b) return;
  const i = +b.dataset.ps,
    s = prog().steps[i];
  if (!s || (stepDone(s) && s.k !== 'game')) return;
  sfx('tap');
  runStep(s, i);
});
function runStep(s, i) {
  if (s.k === 'rev') {
    const due = toTrain(),
      keys = pickWeak(due.length >= s.n ? due : trainPool(), s.n);
    return startQuiz({
      title: 'Révisions du jour',
      src: 'Programme du jour',
      prog: i,
      items: shuffle(keys.map(k => item(k, 'Révisions du jour'))),
      hints: true,
      retry: true
    });
  }
  if (s.k === 'hard' || s.k === 'flash') {
    const hard = s.k === 'hard' ? hardFacts().slice(0, s.n) : [],
      keys = [
        ...hard,
        ...pickWeak(
          trainPool().filter(k => !hard.includes(k)),
          s.n - hard.length
        )
      ];
    return startQuiz({
      title: s.k === 'hard' ? (s.heavy ? 'Rattrapage' : 'Calculs difficiles') : 'Défi éclair',
      src: 'Programme du jour',
      prog: i,
      items: shuffle(
        keys.map(k => item(k, s.k === 'hard' && hard.includes(k) ? 'Calcul difficile' : 'Programme du jour'))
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
  if (!S.prog || S.prog.d !== TODAY()) return;
  for (const [i, s] of S.prog.steps.entries())
    if ((q.prog === i && s.k !== 'lesson') || (s.k === 'lesson' && q.lesson === s.i)) s.done = true;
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
  // 15 pièces, +2 par jour de série (jusqu'à +20) : revenir chaque jour rapporte plus
  const n = 15 + 2 * Math.min(10, S.streak || 0);
  Duck.earn(n);
  save();
  sfx('perfect');
  coinToast(n, 'Coffre du jour');
  renderProgram();
  renderCoins();
}
