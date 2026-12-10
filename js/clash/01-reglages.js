// Clash des Tables : réglages du jeu (taille de l'arène, élixir, vitesses, difficultés) et canards perso des troupes.

const W = 360,
  H = 560,
  RIVER = 280,
  LANES = [90, 270],
  REGEN = 0.65,
  RATE = 42,
  DUR = 180,
  MIR = -1;
// Vitesse d'élixir : chaque série de 3 bonnes réponses monte d'un cran, une erreur ramène à ×1
let MAXE = 20; // 20 en partie normale ; plus grand en mode histoire quand on avance
const BOOST = [1, 1.4, 1.8, 2.2],
  fmtB = b => '×' + String(BOOST[b]).replace('.', ',');
const TEAM = {
  b: { c: '#7C4DC4', l: '#C3A2F0', d: '#4A2A80', ink: '#1E0F33', ui: '#7C4DC4' },
  p: { c: '#FFD23F', l: '#FFF0A8', d: '#F0A500', ink: '#6B4300', ui: '#F0A500' },
  e: { c: '#3A3F4C', l: '#6E7586', d: '#1C1F27', ink: '#0B0D12', ui: '#3A3F4C' }
};
// ----- les canards perso (duck.js) : couleurs + accessoires dessinés en images, mis en cache -----
const DK = { me: Duck.skin(), opp: null, mate: null, bot: { c: 'noir', e: 'cacheoeil' } }, // le bot : l'équipage pirate de la plage
  SKC = new Map();
const lite = (h, a) => {
  const n = parseInt(h.slice(1), 16),
    m = v => Math.round(v + (255 - v) * a);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
function skinData(k) {
  k = Duck.clean(k);
  const id = Duck.pack(k);
  let d = SKC.get(id);
  if (d) return d;
  const C = Duck.COLORS[k.c],
    P = Duck.parts(k),
    f = Duck.flat(k);
  const img = x => {
    if (!x) return null;
    const im = new Image();
    im.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -45 40 48" width="320" height="384">${x}</svg>`
      );
    return im;
  };
  d = {
    k,
    c: f,
    l: k.c === 'or' ? '#FFF0A0' : lite(f, 0.5),
    d: C.d === '#ffffff' ? '#8A63D2' : C.d,
    ink: C.k,
    eye: C.e || '#14171F',
    stops:
      k.c === 'arc'
        ? ['#FF8FB8', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF']
        : k.c === 'or'
          ? ['#FFF0A0', '#FFC933', '#E0A000']
          : null,
    back: img(P.back),
    neck: img(P.neck),
    head: img(P.head),
    hat: P.hat
  };
  SKC.set(id, d);
  return d;
}
// l'adversaire ne doit pas ressembler à ton canard : s'il a une couleur trop proche, il prend la couleur
// de son secteur (fb), sinon noir (ou blanc si tu es noir)
function foeSkin(k, fb) {
  k = Duck.clean(k);
  if (Duck.near(k.c, DK.me.c))
    k.c = fb && !Duck.near(fb, DK.me.c) ? fb : Duck.near(DK.me.c, 'noir') ? 'albinos' : 'noir';
  return k;
}
// couleur de secours des canards adverses, par secteur : marins bleus, pingouins noirs, gourmands roses, célestes violets
const FOEC = ['bleu', 'noir', 'rose', 'violet'];
// le canard adverse d'un niveau d'histoire tel qu'on le voit (le vrai boss garde toujours sa tenue)
const foeK = inf => (inf.boss ? inf.foe.k : foeSkin(inf.foe.k, FOEC[inf.i >> 1]));
function troopSkin(t) {
  if (t.boss && G.co) return foeK(G.co.inf);
  if (t.side === 'e' && G.co) return foeSkin(G.co.inf.minion, FOEC[G.co.inf.i >> 1]);
  if (t.side === 'p') {
    if (G.co && G.net) return (t.own === 'g') === (G.net === 'guest') ? DK.me : DK.mate || DK.me;
    return DK.me;
  }
  return G.net && !G.co && DK.opp ? foeSkin(DK.opp) : foeSkin(DK.bot);
}
const skImg = (c, im) => {
  if (im && im.complete && im.naturalWidth) c.drawImage(im, -20, -45, 40, 48);
};
const DIG = {
  2: '#E0607E',
  3: '#E8823F',
  4: '#D9A21B',
  5: '#7FA83A',
  6: '#2E9E83',
  7: '#2F8FC9',
  8: '#4D5FC4',
  9: '#8A57C8',
  10: '#C0417A',
  11: '#B5651D',
  12: '#3E8E41',
  13: '#1F7A8C',
  14: '#5B4BB7',
  15: '#A33EA1'
};
const DIFF = {
  adapt: { name: 'À ton rythme', desc: "s'adapte à toi" },
  apprenti: {
    name: 'Apprenti',
    desc: 'lent, se trompe',
    smart: 0.1,
    perfect: 0.15,
    think: 1.9,
    regen: 0.85,
    err: 0.25,
    react: 0.55,
    delay: [1.3, 2.3]
  },
  chevalier: {
    name: 'Chevalier',
    desc: 'équilibré',
    smart: 0.5,
    perfect: 0.45,
    think: 1.25,
    regen: 1.2,
    err: 0.12,
    react: 0.8,
    delay: [0.8, 1.5]
  },
  champion: {
    name: 'Champion',
    desc: 'rapide, précis',
    smart: 0.85,
    perfect: 0.8,
    think: 0.8,
    regen: 1.45,
    err: 0.05,
    react: 1,
    delay: [0.5, 1]
  }
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
