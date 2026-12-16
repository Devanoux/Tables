// Sons synthétisés et vibrations.

// Le moteur (AudioContext, tone, noise) est dans js/commun/son.js ; ici, les sons de l'app.
// Tout est dans la gamme de do (NT) : les sons qui se suivent sonnent juste ensemble.
// Les petits sons (touches, panneaux) restent très discrets ; les récompenses chantent davantage.
const SFX = {
  tap: () => sTick(800, 0.06),
  del: () => sErase(),
  // bonne réponse : deux lames qui montent (sol, do)
  ok: () => {
    bell(NT.C5, 0.24, 0.09);
    bell(NT.G5, 0.36, 0.085, 0.075);
  },
  // erreur : un « oh-oh » doux qui descend, jamais un buzzer
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  series: () => arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.06, 0.32, 0.07),
  // un panneau qui s'ouvre : un petit souffle, à peine audible
  open: () => sWhoosh(0.16, 0.022, 600, 1800),
  hint: () => {
    bell(NT.A4, 0.3, 0.06);
    bell(NT.E5, 0.3, 0.045, 0.06);
  },
  coin: () => {
    bell(NT.G5, 0.12, 0.06);
    bell(NT.C6, 0.4, 0.06, 0.075);
  },
  win: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
    sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
  },
  perfect: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.09, 0.4, 0.075);
    arp([NT.E6, NT.G6], 0.07, 0.4, 0.035, 0.42);
    sChord([NT.C5, NT.E5, NT.G5], 1, 0.035, 0.5);
  },
  fail: () => [NT.G4, NT.E4, NT.C4].forEach((f, i) => tone(f, 0.32, 'triangle', 0.075, 0, i * 0.15)),
  flame: () => {
    sWhoosh(0.45, 0.05, 300, 2400);
    arp([NT.C5, NT.E5, NT.G5], 0.07, 0.35, 0.055, 0.22);
  },
  beep: () => bell(NT.G4, 0.18, 0.08),
  go: () => {
    bell(NT.C5, 0.5, 0.09);
    bell(NT.G5, 0.5, 0.05);
  },
  hoof: () => {
    noise(0.09, 0.05, 1500);
    sDrop(380, 0.06, 0.02);
  }, // plouf : le canard avance
  neigh: () => {
    sQuack(0);
    sQuack(0.17, 0.94);
  }, // coin-coin : le canard est bloqué
  line: () => bell(NT.C6, 0.4, 0.05),
  lose: () => [NT.G4, NT.E4, NT.C4].forEach((f, i) => tone(f, 0.32, 'triangle', 0.075, 0, i * 0.15)),
  // le bouton du milieu : chaque opération a sa petite mélodie de deux notes (×, +, −, ÷ montent l'une après l'autre)
  op: o => {
    if (o === 'all') return arp([NT.C5, NT.D5, NT.E5, NT.G5], 0.05, 0.3, 0.06); // ALL IN : les quatre à la suite
    const [a, b] = { x: [NT.G4, NT.C5], '+': [NT.A4, NT.D5], '-': [NT.C5, NT.E5], ':': [NT.D5, NT.G5] }[
      o
    ] || [NT.G4, NT.C5];
    bell(a, 0.18, 0.07);
    bell(b, 0.3, 0.07, 0.06);
  },
  // le sélecteur s'ouvre (appui long) : une petite bulle ; on glisse : un tic à la hauteur de chaque opération
  opOpen: () => sDrop(330, 0.07),
  opHover: o => bell({ x: NT.C5, '+': NT.D5, '-': NT.E5, ':': NT.G5, all: NT.C6 }[o] || NT.C5, 0.12, 0.07)
};
// Les vibrations qui vont avec certains sons (même sans le son ; réglage « Vibrations ») : une petite tape pour
// une bonne réponse, plus marquées pour une série, une leçon réussie, un record, le coffre ; un tic pour le bouton
// du milieu et le départ d'une course. Les touches et les panneaux ne vibrent pas. (L'erreur : buzz(120), quiz.)
const VIB = {
  ok: 12,
  series: [18, 40, 28],
  win: [25, 60, 40],
  perfect: [30, 50, 30, 50, 70],
  flame: [20, 50, 60],
  coin: [15, 35, 15],
  go: 35,
  op: 10
};
function sfx(n, ...a) {
  if (VIB[n] != null) buzz(VIB[n]);
  if (!soundReady(S.muted)) return;
  try {
    SFX[n]?.(...a);
  } catch (e) {}
}
function buzz(ms) {
  vibrate(ms, S.noVibe);
}
function renderSnd() {
  document.querySelectorAll('[data-snd] .sw').forEach(w => w.classList.toggle('on', !S.muted));
  document.querySelectorAll('[data-vib] .sw').forEach(w => w.classList.toggle('on', !S.noVibe));
  document.querySelectorAll('[data-beyond] .sw').forEach(w => w.classList.toggle('on', !!S.beyond));
  const t = themeGet();
  document.querySelectorAll('[data-thm]').forEach(b => {
    b.classList.toggle('on', b.dataset.thm === t);
    b.setAttribute('aria-checked', b.dataset.thm === t);
  });
}
document.addEventListener('click', e => {
  const thm = e.target.closest('[data-thm]');
  if (thm) {
    themeSet(thm.dataset.thm);
    renderSnd();
    sfx('tap');
  }
  if (e.target.closest('[data-beyond]')) {
    S.beyond = !S.beyond;
    save();
    renderSnd();
    sfx('tap');
    if ($('raceHome').classList.contains('on')) renderRaceHome();
  }
  if (e.target.closest('[data-snd]')) {
    S.muted = !S.muted;
    save();
    renderSnd();
    audioOn();
    setTimeout(() => sfx('ok'), 30);
  }
  if (e.target.closest('[data-vib]')) {
    S.noVibe = !S.noVibe;
    save();
    renderSnd();
    buzz(60);
  }
});
load();
Duck.use(() => S, save); // ton canard et tes pièces sont rangés dans la même sauvegarde

const liveStreak = () => (S.lastDay === TODAY() || S.lastDay === YEST() ? S.streak : 0);
const doneToday = () => S.lastDay === TODAY();
const isDone = id => !!(S.path[id] && S.path[id].done);
const unlocked = i => i === 0 || isDone(L[i - 1].id);
const curIdx = () => {
  const i = L.findIndex(l => !isDone(l.id));
  return i < 0 ? L.length : i;
};
