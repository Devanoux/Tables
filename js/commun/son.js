// Le son, partagé par toutes les pages : sons synthétisés (aucun fichier à télécharger) et vibrations.
// - Un seul AudioContext, allumé au premier toucher : sur iPhone, le son ne peut démarrer qu'après un vrai geste.
// - Il est rallumé à chaque geste s'il s'est arrêté (appel, app passée en arrière-plan, écran verrouillé),
//   et mis en pause quand la page est cachée, pour ne pas jouer en arrière-plan.
// - Le réglage « Son » est celui de l'app (muted dans tables-du-jour-v1) : le même dans tous les jeux.

let AC = null;
// un toucher sur un lien qui change de page (une tuile de jeu, le retour) : la page s'en va, inutile d'allumer
// le son ici, ça retarderait l'ouverture de la suivante
const leaving = e => {
  const a = e && e.target && e.target.closest && e.target.closest('a[href]');
  return !!a && !a.getAttribute('href').startsWith('#') && !a.target;
};
function audioOn(e) {
  if (leaving(e)) return;
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      // la table de mixage et le bruit se préparent quand le téléphone a un moment libre, pas pendant un toucher
      const prep = () => {
        bus();
        noiseSrc();
      };
      if (window.requestIdleCallback) requestIdleCallback(prep, { timeout: 800 });
      else setTimeout(prep, 120);
    }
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

// La table de mixage : un volume général modéré, un filtre doux (pas d'aigus qui piquent dans un casque)
// et un limiteur de sécurité qui ne travaille jamais en temps normal (les sons restent bien en dessous).
// Pas d'écho : les petits échos répétés faisaient « grésiller » les sons courts.
let BUS = null;
function bus() {
  if (BUS) return BUS;
  const vol = AC.createGain(),
    soft = AC.createBiquadFilter(),
    lim = AC.createDynamicsCompressor();
  vol.gain.value = 0.85;
  soft.type = 'lowpass';
  soft.frequency.value = 5000;
  soft.Q.value = 0.5;
  lim.threshold.value = -6;
  lim.knee.value = 3;
  lim.ratio.value = 12;
  lim.attack.value = 0.003;
  lim.release.value = 0.25;
  vol.connect(soft).connect(lim).connect(AC.destination);
  return (BUS = { dry: vol });
}
function out(node) {
  node.connect(bus().dry);
}

// Les notes : tout est dans la gamme de do (pentatonique : do ré mi sol la), pour que les sons
// qui se suivent ou se superposent sonnent toujours juste ensemble.
const NT = {
  C4: 262, D4: 294, E4: 330, G4: 392, A4: 440,
  C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, B5: 988,
  C6: 1047, D6: 1175, E6: 1319, G6: 1568, A6: 1760, C7: 2093
};

// une note : fréquence f (qui glisse vers f2), durée d, forme d'onde, volume v, décalage at (secondes)
// une attaque de 5 ms évite le petit « clic » ; les ondes dures (carrée, scie) passent par un filtre
function tone(f, d, type = 'triangle', v = 0.1, f2 = 0, at = 0) {
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  if (type === 'square' || type === 'sawtooth') {
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(6000, f * 3);
    o.connect(lp).connect(g);
  } else o.connect(g);
  out(g);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
}
// une lame de marimba : la note ronde, une octave légère et un petit tintement qui s'éteint vite
function bell(f, d = 0.3, v = 0.1, at = 0) {
  tone(f, d, 'sine', v, 0, at);
  tone(f * 2, d * 0.4, 'sine', v * 0.12, 0, at);
}
// plusieurs lames à la suite (arpège) : notes, écart entre deux notes
function arp(fs, gap = 0.08, d = 0.3, v = 0.1, at = 0) {
  fs.forEach((f, i) => bell(f, d, v, at + i * gap));
}
// un accord tenu, doux (les notes ensemble, un peu plus bas chacune)
function sChord(fs, d = 0.8, v = 0.06, at = 0) {
  fs.forEach(f => {
    tone(f, d, 'sine', v, 0, at);
    tone(f * 2, d * 0.5, 'sine', v * 0.12, 0, at);
  });
}
// un petit « toc » de bouton, grave et rond (pas de clic aigu)
function sTick(f = 800, v = 0.06, at = 0) {
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.06);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0008, t + 0.07);
  o.connect(g);
  out(g);
  o.start(t);
  o.stop(t + 0.09);
}

// effacer : un petit « fff » qui recule, doux et rond (une note qui glisse vers le bas, sans clic)
function sErase(v = 0.07, at = 0) {
  tone(560, 0.09, 'sine', v, 380, at);
}

// le bruit : un seul tampon fabriqué une fois, relu à un endroit au hasard (plus rien à calculer à chaque son)
let NOISE = null;
function noiseSrc() {
  if (!NOISE) {
    const n = AC.sampleRate;
    NOISE = AC.createBuffer(1, n, AC.sampleRate);
    const x = NOISE.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  }
  const s = AC.createBufferSource();
  s.buffer = NOISE;
  return s;
}
// un petit bruit filtré (éclaboussure, plouf, tonnerre…) qui s'éteint
function noise(d, v = 0.1, fq = 1200, at = 0) {
  const t = AC.currentTime + at,
    s = noiseSrc(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  f.type = 'bandpass';
  f.frequency.value = fq;
  f.Q.value = 1.4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  s.connect(f).connect(g);
  out(g);
  s.start(t, Math.random() * Math.max(0, 1 - d), d + 0.05);
}
// un souffle qui monte ou descend (un panneau qui s'ouvre, une flamme)
function sWhoosh(d, v = 0.04, f1 = 500, f2 = 2000, at = 0) {
  const t = AC.currentTime + at,
    s = noiseSrc(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  f.type = 'bandpass';
  f.Q.value = 2;
  f.frequency.setValueAtTime(f1, t);
  f.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + d * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  s.connect(f).connect(g);
  out(g);
  s.start(t, Math.random() * Math.max(0, 1 - d), d + 0.05);
}
// une goutte d'eau : une note qui monte vite (le « bloup » d'une bulle)
function sDrop(f = 500, v = 0.08, at = 0) {
  tone(f, 0.09, 'sine', v, f * 2.2, at);
}
// un coin-coin de canard, doux : une voix nasale filtrée, qui retombe
function sQuack(at = 0, p = 1) {
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    bp = AC.createBiquadFilter(),
    g = AC.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(430 * p, t);
  o.frequency.exponentialRampToValueAtTime(300 * p, t + 0.13);
  bp.type = 'bandpass';
  bp.frequency.value = 1100;
  bp.Q.value = 3;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.1, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0008, t + 0.15);
  o.connect(bp).connect(g);
  out(g);
  o.start(t);
  o.stop(t + 0.17);
}

function vibrate(ms, off) {
  if (!off && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
}
