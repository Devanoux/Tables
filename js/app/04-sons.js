// Sons synthétisés et vibrations.

// Sur iPhone, le son ne peut démarrer qu'après un premier toucher : on l'allume au premier doigt posé.
let AC = null;
function audioOn() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
// iPhone : seul un vrai toucher (fin du toucher, clic) a le droit d'allumer le son
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown'])
  addEventListener(ev, audioOn, { passive: true, capture: true });
// mêmes sons que Clash des Tables
function tone(f, d, type = 'triangle', v = 0.1, f2 = 0, at = 0) {
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(AC.destination);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
}
function noise(d, v = 0.1, fq = 1200, at = 0) {
  // petit bruit filtré : sabots
  const t = AC.currentTime + at,
    n = (AC.sampleRate * d) | 0,
    b = AC.createBuffer(1, n, AC.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = b;
  f.type = 'bandpass';
  f.frequency.value = fq;
  f.Q.value = 1.4;
  g.gain.value = v;
  s.connect(f).connect(g).connect(AC.destination);
  s.start(t);
}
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
  if (S.muted || !AC) return;
  if (AC.state !== 'running') AC.resume().catch(() => {});
  try {
    SFX[n]?.();
  } catch (e) {}
}
function buzz(ms) {
  if (!S.noVibe && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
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
