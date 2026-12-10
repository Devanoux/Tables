// Le son, partagé par toutes les pages : sons synthétisés (aucun fichier à télécharger) et vibrations.
// - Un seul AudioContext, allumé au premier toucher : sur iPhone, le son ne peut démarrer qu'après un vrai geste.
// - Il est rallumé à chaque geste s'il s'est arrêté (appel, app passée en arrière-plan, écran verrouillé),
//   et mis en pause quand la page est cachée, pour ne pas jouer en arrière-plan.
// - Le réglage « Son » est celui de l'app (muted dans tables-du-jour-v1) : le même dans tous les jeux.

let AC = null;
function audioOn() {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume().catch(() => {});
  } catch (e) {}
}
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown'])
  addEventListener(ev, audioOn, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend().catch(() => {});
  else AC.resume().catch(() => {});
});

// le son peut-il jouer maintenant ? (allumé, et pas coupé dans les réglages)
function soundReady(muted) {
  if (muted || !AC) return false;
  if (AC.state !== 'running') AC.resume().catch(() => {});
  return true;
}

// la table de mixage : tous les sons passent par un compresseur (pas de saturation quand ils se superposent)
// et une petite réverbération (un léger écho de salle qui rend les sons plus ronds)
let BUS = null;
function bus() {
  if (BUS) return BUS;
  const comp = AC.createDynamicsCompressor(),
    dry = AC.createGain(),
    rv = AC.createConvolver(),
    wet = AC.createGain(),
    len = (AC.sampleRate * 1.2) | 0,
    ir = AC.createBuffer(2, len, AC.sampleRate);
  comp.threshold.value = -16;
  comp.knee.value = 10;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.2;
  for (let c = 0; c < 2; c++) {
    const x = ir.getChannelData(c);
    for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
  }
  rv.buffer = ir;
  wet.gain.value = 0.14;
  dry.connect(comp);
  rv.connect(wet).connect(comp);
  comp.connect(AC.destination);
  return (BUS = { dry, rv });
}
function out(node) {
  const B = bus();
  node.connect(B.dry);
  node.connect(B.rv);
}

// une note : fréquence f (qui glisse vers f2), durée d, forme d'onde, volume v, décalage at (secondes)
// une attaque de 5 ms évite le petit « clic » au début de chaque son
function tone(f, d, type = 'triangle', v = 0.1, f2 = 0, at = 0) {
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  out(g);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
}
// une clochette (façon xylophone) : la note et deux harmoniques qui s'éteignent plus vite
function bell(f, d = 0.3, v = 0.1, at = 0) {
  tone(f, d, 'sine', v, 0, at);
  tone(f * 2.01, d * 0.55, 'sine', v * 0.32, 0, at);
  tone(f * 3.98, d * 0.28, 'sine', v * 0.12, 0, at);
}
// plusieurs clochettes à la suite (arpège) : notes, écart entre deux notes
function arp(fs, gap = 0.08, d = 0.3, v = 0.1, at = 0) {
  fs.forEach((f, i) => bell(f, d, v, at + i * gap));
}

// un petit bruit filtré (éclaboussure, plouf, tonnerre…)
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
  s.connect(f).connect(g);
  out(g);
  s.start(t);
}

function vibrate(ms, off) {
  if (!off && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
}
