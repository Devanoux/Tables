// Sons synthétisés et vibrations.

let AC = null,
  PREF = { muted: false, noVibe: false };
function audioOn() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown'])
  addEventListener(ev, audioOn, { passive: true, capture: true });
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
}
function noise(d, v = 0.1, fq = 1200, at = 0) {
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
  if (PREF.muted || !AC) return;
  if (AC.state !== 'running') AC.resume().catch(() => {});
  try {
    SFX[n]?.(...a);
  } catch (e) {}
}
function buzz(ms) {
  if (!PREF.noVibe && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
}
