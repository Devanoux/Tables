// Sons synthétisés et vibrations.

// Le moteur (AudioContext, tone, noise) est dans js/commun/son.js ; ici, les sons de l'app.
const SFX = {
  tap: () => tone(700, 0.05, 'triangle', 0.06),
  del: () => tone(500, 0.06, 'triangle', 0.05),
  ok: () => {
    tone(660, 0.1, 'triangle', 0.12);
    tone(990, 0.16, 'triangle', 0.12, 0, 0.07);
  },
  bad: () => tone(180, 0.28, 'sawtooth', 0.07, 110),
  series: () => {
    tone(880, 0.12, 'triangle', 0.1);
    tone(1175, 0.2, 'triangle', 0.1, 0, 0.09);
  },
  open: () => tone(300, 0.14, 'sine', 0.12, 620),
  hint: () => tone(1320, 0.12, 'sine', 0.06, 1760),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.12)),
  perfect: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.12));
    [784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, 0, 0.5 + i * 0.07));
  },
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.16)),
  flame: () => {
    tone(300, 0.5, 'sine', 0.08, 900);
    noise(0.4, 0.05, 2400, 0.05);
  },
  beep: () => tone(660, 0.14, 'square', 0.05),
  go: () => {
    tone(990, 0.35, 'square', 0.06);
    tone(1320, 0.35, 'triangle', 0.06, 0, 0.02);
  },
  hoof: () => {
    noise(0.12, 0.2, 1700);
    tone(260, 0.09, 'sine', 0.07, 620, 0.02);
  }, // plouf : le canard avance
  neigh: () => {
    tone(560, 0.11, 'sawtooth', 0.06, 420);
    tone(520, 0.13, 'sawtooth', 0.06, 380, 0.15);
  }, // coin-coin : le canard est bloqué
  line: () => tone(1568, 0.3, 'sine', 0.05, 0),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.16))
};
function sfx(n) {
  if (!soundReady(S.muted)) return;
  try {
    SFX[n]?.();
  } catch (e) {}
}
function buzz(ms) {
  vibrate(ms, S.noVibe);
}
function renderSnd() {
  document.querySelectorAll('[data-snd] .sw').forEach(w => w.classList.toggle('on', !S.muted));
  document.querySelectorAll('[data-vib] .sw').forEach(w => w.classList.toggle('on', !S.noVibe));
  document.querySelectorAll('[data-beyond] .sw').forEach(w => w.classList.toggle('on', !!S.beyond));
}
document.addEventListener('click', e => {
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
