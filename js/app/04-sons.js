// Sons synthétisés et vibrations.

// Le moteur (AudioContext, tone, noise) est dans js/commun/son.js ; ici, les sons de l'app.
const SFX = {
  tap: () => {
    tone(880, 0.045, 'sine', 0.06, 620);
    noise(0.02, 0.025, 3000);
  },
  del: () => tone(520, 0.06, 'sine', 0.05, 380),
  // bonne réponse : deux clochettes qui montent
  ok: () => {
    bell(1047, 0.22, 0.1);
    bell(1568, 0.3, 0.09, 0.07);
  },
  // erreur : un petit « bonk » doux, pas un buzzer
  bad: () => {
    tone(220, 0.22, 'sine', 0.13, 120);
    tone(165, 0.2, 'triangle', 0.05, 90, 0.04);
  },
  series: () => arp([1047, 1319, 1568, 2093], 0.06, 0.28, 0.08),
  open: () => {
    noise(0.18, 0.03, 900);
    tone(330, 0.16, 'sine', 0.07, 660);
  },
  hint: () => bell(1760, 0.2, 0.06),
  coin: () => {
    tone(988, 0.07, 'square', 0.045);
    tone(1319, 0.32, 'square', 0.045, 0, 0.07);
    bell(2637, 0.25, 0.03, 0.07);
  },
  win: () => {
    arp([523, 659, 784, 1047], 0.11, 0.3, 0.1);
    [1047, 1319, 1568].forEach(f => bell(f, 0.7, 0.06, 0.48));
  },
  perfect: () => {
    arp([523, 659, 784, 1047], 0.1, 0.3, 0.1);
    arp([1568, 1976, 2637], 0.06, 0.35, 0.07, 0.46);
  },
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, 0, i * 0.16)),
  flame: () => {
    tone(300, 0.5, 'sine', 0.08, 900);
    noise(0.4, 0.05, 2400, 0.05);
    arp([1568, 2093], 0.08, 0.3, 0.05, 0.25);
  },
  beep: () => bell(784, 0.16, 0.08),
  go: () => {
    bell(1568, 0.4, 0.1);
    tone(784, 0.3, 'triangle', 0.05);
  },
  hoof: () => {
    noise(0.12, 0.2, 1700);
    tone(260, 0.09, 'sine', 0.07, 620, 0.02);
  }, // plouf : le canard avance
  neigh: () => {
    tone(560, 0.11, 'sawtooth', 0.05, 420);
    tone(520, 0.13, 'sawtooth', 0.05, 380, 0.15);
  }, // coin-coin : le canard est bloqué
  line: () => bell(1568, 0.4, 0.06),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, 0, i * 0.16))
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
