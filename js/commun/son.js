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
  o.connect(g).connect(AC.destination);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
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
  s.connect(f).connect(g).connect(AC.destination);
  s.start(t);
}

function vibrate(ms, off) {
  if (!off && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
}
