// Sons synthétisés et vibrations.

// Le moteur (AudioContext, tone, noise) est dans js/commun/son.js ; ici, les sons du Radeau.
let PREF = { muted: false, noVibe: false };
const SFX = {
  tap: () => tone(700, 0.05, 'triangle', 0.05),
  ok: () => {
    tone(660, 0.1, 'triangle', 0.12);
    tone(990, 0.16, 'triangle', 0.12, 0, 0.07);
  },
  bad: () => tone(180, 0.28, 'sawtooth', 0.07, 110),
  splash: () => {
    noise(0.22, 0.22, 1500);
    tone(300, 0.12, 'sine', 0.06, 700, 0.02);
  },
  crash: () => {
    noise(0.35, 0.3, 380);
    tone(130, 0.3, 'sawtooth', 0.08, 60);
  },
  block: () => {
    tone(520, 0.12, 'sine', 0.1, 1040);
    noise(0.15, 0.12, 2600, 0.03);
  },
  help: () => {
    tone(740, 0.09, 'sine', 0.09, 1100);
    tone(1100, 0.14, 'sine', 0.08, 1480, 0.08);
  },
  hit: () => {
    noise(0.12, 0.25, 900);
    tone(220, 0.12, 'square', 0.06, 140);
  },
  coin: () => {
    tone(988, 0.07, 'square', 0.05);
    tone(1319, 0.16, 'square', 0.05, 0, 0.07);
  },
  sync: () => {
    tone(784, 0.08, 'triangle', 0.1);
    tone(1047, 0.08, 'triangle', 0.1, 0, 0.06);
    tone(1568, 0.2, 'triangle', 0.09, 0, 0.12);
  },
  thunder: () => {
    noise(0.9, 0.35, 180);
    noise(0.4, 0.2, 90, 0.15);
  },
  gull: () => {
    tone(1400, 0.12, 'sawtooth', 0.05, 900);
    tone(1300, 0.14, 'sawtooth', 0.05, 800, 0.16);
  },
  ink: () => {
    noise(0.25, 0.2, 500);
    tone(160, 0.2, 'sine', 0.08, 90);
  },
  vote: () => tone(880, 0.08, 'sine', 0.07, 1200),
  chest: () => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, 0, i * 0.08));
    noise(0.3, 0.06, 4000, 0.3);
  },
  buy: () => {
    [659, 880, 1175].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, 0, i * 0.07));
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.12)),
  perfect: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.12));
    [784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, 0, 0.5 + i * 0.07));
  },
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.16)),
  go: () => {
    tone(990, 0.3, 'square', 0.05);
    tone(1320, 0.3, 'triangle', 0.05, 0, 0.02);
  },
  tick: () => tone(1200, 0.04, 'square', 0.03)
};
function sfx(n, ...a) {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n]?.(...a);
  } catch (e) {}
}
function buzz(ms) {
  vibrate(ms, PREF.noVibe);
}
