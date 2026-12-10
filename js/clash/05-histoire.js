// Mode histoire : îles, boss canards et leurs pouvoirs, modificateurs, les 40 niveaux de la grande carte.

const COT = 240,
  BOSS_AT = 60;
// ---------- réglages de difficulté du mode histoire (tous ici, vérifiés par la simulation d'équilibrage) ----------
const BAL = {
  botL0: 0.08, // force du bot au niveau 1 (0 = apprenti, 1 = champion)
  botLk: 0.019, // + par niveau
  botLmax: 0.92,
  hp0: 120, // PV du boss seul au niveau 1…
  hpK: 8, // … + par niveau (le boss du niveau 40 a ~4,5 fois les PV du niveau 1)
  hpDuo0: 200,
  hpDuoK: 13,
  bossMul: 1.3, // vrai boss (toutes les 5 cases)
  miniMul: 0.8, // chef de vague des autres cases
  bossAtk: 0.8, // dégâts du boss sur un château (× ceux d'un canard)
  recoil: 0.25, // le château riposte : part des dégâts renvoyée au boss
  help: [0, 0, 0.1, 0.2, 0.3] // coup de pouce : PV en moins pour le boss après 2, 3, 4 défaites de suite
};
const helpOf = l => BAL.help[Math.min(4, (ST.story.fails || {})[l] || 0)];
const ISL = [
  {
    n: 'Île aux Pirates',
    c1: '#7CC8F0',
    c2: '#F6DDA0',
    boss: {
      n: 'Capitaine Coin-Coin',
      s: 'Capitaine',
      k: { c: 'bleu', h: 'capitaine', e: 'cacheoeil' },
      pow: 'canon',
      prize: ['h', 'capitaine']
    },
    mini: { n: 'Moussaillon', k: { c: 'albinos', h: 'marin' } }
  },
  {
    n: 'Crique des Vikings',
    c1: '#A8D8C8',
    c2: '#F4E6C8',
    boss: {
      n: 'Barbe-Rousse',
      s: 'Barbe‑Rousse',
      k: { c: 'orange', h: 'viking', e: 'barbe' },
      pow: 'cor',
      prize: ['e', 'barbe']
    },
    mini: { n: 'Guerrier', k: { c: 'vert', h: 'viking' } }
  },
  {
    n: 'Glacier du Givré',
    c1: '#BFE6FF',
    c2: '#F4FAFF',
    boss: {
      n: 'Albinos le Givré',
      s: 'Le Givré',
      k: { c: 'albinos', h: 'givre', n: 'echarpe' },
      pow: 'gel',
      prize: ['h', 'givre']
    },
    mini: { n: 'Pingouin', k: { c: 'noir', n: 'echarpe' } }
  },
  {
    n: 'Dojo des Brumes',
    c1: '#B9C2D0',
    c2: '#EEF0F4',
    boss: {
      n: 'Ninja Ombre',
      s: 'Ninja',
      k: { c: 'noir', h: 'bandeau', e: 'masque' },
      pow: 'ninja',
      prize: ['h', 'bandeau']
    },
    mini: { n: 'Apprenti ninja', s: 'Ninja', k: { c: 'noir', e: 'masque' } }
  },
  {
    n: 'Rue Gourmande',
    c1: '#FFC8D6',
    c2: '#FFF1D6',
    boss: {
      n: 'Chef Plumeau',
      s: 'Plumeau',
      k: { c: 'rose', h: 'toque', e: 'moustache', n: 'noeud' },
      pow: 'soupe',
      prize: ['e', 'moustache']
    },
    mini: { n: 'Marmiton', k: { c: 'orange', h: 'toque' } }
  },
  {
    n: 'Place Disco',
    c1: '#D9C6FF',
    c2: '#FFE3F4',
    boss: {
      n: 'Disco Coin-Coin',
      s: 'Disco',
      k: { c: 'violet', h: 'afro', e: 'etoile' },
      pow: 'disco',
      prize: ['h', 'afro']
    },
    mini: { n: 'Danseur', k: { c: 'rose', e: 'soleil' } }
  },
  {
    n: 'La Lune',
    c1: '#5B6496',
    c2: '#D9DCEE',
    boss: { n: 'Astro-Coin', k: { c: 'albinos', h: 'spatial' }, pow: 'lune', prize: ['h', 'spatial'] },
    mini: { n: 'Martien', k: { c: 'vert', h: 'helice' } }
  },
  {
    n: 'Royaume du Ciel',
    c1: '#FFE7A6',
    c2: '#FFFFFF',
    boss: { n: 'Roi Ailé', k: { c: 'or', h: 'couronne', n: 'ailes' }, pow: 'envol', prize: ['n', 'ailes'] },
    mini: { n: 'Chérubin', k: { c: 'albinos', n: 'ailes' } }
  }
];
const NISL = ISL.length,
  LMAX = NISL * 5;
// la grande carte : 4 secteurs de 10 cases (2 îles chacun), chacun avec son décor d'arène
const SECT = [
  { n: 'Plage des Pirates', th: 'pirate' },
  { n: 'Pics Glacés', th: 'neige' },
  { n: 'Vallée Gourmande', th: 'bonbon' },
  { n: 'Royaume des Nuages', th: 'ciel' }
];
const POW = {
  canon: { n: 'Boulets de canon', d: 'Il tire des boulets sur tes châteaux.' },
  gel: { n: 'Souffle glacé', d: 'Il gèle une de tes cartes pendant quelques secondes.' },
  soupe: { n: 'Soupe magique', d: 'Sa soupe soigne ses canards.' },
  disco: { n: 'Boule à facettes', d: 'Il mélange tes cartes en dansant.' },
  ninja: {
    n: 'Calculs cachés',
    d: 'Ses canards montrent leur calcul au lieu de leur nombre : à toi de le trouver !'
  },
  cor: { n: 'Cor de guerre', d: 'Quand il souffle dans son cor, ses canards foncent.' },
  lune: { n: 'Apesanteur', d: 'Tes canards flottent au ralenti pendant quelques secondes.' },
  envol: { n: 'Envol', d: 'Il s’envole d’un couloir à l’autre.' }
};
const MODS = {
  pluie: { n: "Pluie d'élixir", d: "L'élixir se remplit bien plus vite, pour tout le monde." },
  brume: { n: 'Brouillard', d: "Les nombres ennemis restent cachés tant qu'ils n'ont pas passé la rivière." },
  pont: { n: 'Un seul pont', d: 'Le pont de droite est cassé : tout le monde passe à gauche.' },
  joker: { n: 'Que des Jokers', d: 'Plein de Jokers dans tes cartes : choisis toi-même tes chiffres.' },
  maree: { n: 'Marée haute', d: 'La rivière monte : on la traverse au ralenti.' }
};
const MODK = ['pluie', 'brume', 'pont', 'joker', 'maree'];
// la plus grande table que tu as déjà vue dans l'app (les cartes 10 à 15 n'arrivent que si tu les connais)
function seenMax() {
  const S = appLoad();
  if (S.beyond) return 15;
  let m = 10;
  for (let t = 11; t <= 15; t++) if (S.path && S.path[`t${t}-d`] && S.path[`t${t}-d`].done) m = t;
  return m;
}
function lvInfo(l) {
  l = Math.max(1, l | 0);
  const extra = l > LMAX,
    i = extra ? (l - LMAX - 1) % NISL : ((l - 1) / 5) | 0,
    j = extra ? 4 : (l - 1) % 5,
    isl = ISL[i],
    boss = j === 4;
  const cap = l < 16 ? 9 : l < 21 ? 10 : l < 26 ? 12 : 15;
  return {
    l,
    i,
    j,
    isl,
    boss,
    extra,
    foe: boss ? isl.boss : isl.mini,
    minion: isl.mini.k,
    pow: boss ? isl.boss.pow : null,
    mod: boss || !j ? null : MODK[(i * 3 + j - 1) % 5],
    cmax: Math.min(cap, Math.max(9, seenMax())),
    cap,
    maxe: l < 6 ? 20 : l < 16 ? 25 : 30,
    start: 8 + Math.min(8, ((l - 1) / 3) | 0),
    regen: 1 + Math.min(0.4, (l - 1) * 0.012),
    L: Math.min(BAL.botLmax, BAL.botL0 + (l - 1) * BAL.botLk)
  };
}
const bossName = l => lvInfo(l).foe.n;
const bossHP = (l, solo) => {
  const f = lvInfo(l);
  return Math.round(
    (solo ? BAL.hp0 + (l - 1) * BAL.hpK : BAL.hpDuo0 + (l - 1) * BAL.hpDuoK) *
      (f.boss ? BAL.bossMul : BAL.miniMul)
  );
};
const bossR = hp => 24 + Math.sqrt(Math.max(hp, 1)) * 0.45,
  rOfT = t => (t.boss ? bossR(t.hp) : rOf(t.hp));
function coopStep(dt) {
  const C = G.co,
    el = COT - G.t;
  if (!C.boss) {
    if (el >= BOSS_AT) spawnBoss();
  } else if (C.inf.pow && G.troops.includes(C.boss) && (C.powT -= dt) <= 0) {
    C.powT = rand(12, 16);
    C.pw++;
    C.pwn = C.inf.pow;
    power(C.inf.pow, true);
  }
}
// les pouvoirs des boss : l'hôte fait les dégâts, chacun subit sur ses propres cartes ce qui touche les cartes
function power(p, host) {
  const C = G.co,
    b = C.boss,
    nm = C.inf.foe.n;
  banner(`${POW[p].n} !`);
  if (p === 'canon' || p === 'ninja') {
    javelin('e', !host);
    setTimeout(() => G && !G.ended && javelin('e', !host), 450);
    sfx('boom');
  } else if (p === 'gel') {
    const ok = G.p.hand.map((d, i) => i).filter(i => !(G.p.ice && G.p.ice.i === i));
    const i = ok[(Math.random() * ok.length) | 0];
    G.p.ice = { i, t: 6 };
    sel = sel.filter(x => x !== i);
    handKey = '';
    sfx('zap');
  } else if (p === 'disco') {
    G.p.hand = G.p.hand.map(() => drawFor(G.p));
    sel = [];
    mirMode = -1;
    handKey = '';
    sfx('series');
    for (let i = 0; i < 30; i++)
      G.parts.push({
        x: rand(20, W - 20),
        y: rand(RIVER + 40, H - 40),
        vx: rand(-40, 40),
        vy: rand(-80, -20),
        life: 0.9,
        max: 0.9,
        col: ['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF'][i % 5],
        r: rand(2, 3.5),
        g: 60
      });
  }
  if (!host) return;
  if (p === 'soupe') {
    for (const t of G.troops)
      if (t.side === 'e' && !t.boss) {
        const h = Math.min(t.max - t.hp, Math.round(t.max * 0.35));
        if (h > 0) {
          t.hp += h;
          t.flash = 1;
          float(t.x, t.y - t.r - 26, '+' + h, '#B8F0A0', 1.2, 13);
        }
      }
    sfx('perfect');
  } else if (p === 'cor') {
    for (const t of G.troops) if (t.side === 'e') t.rush = 3.5;
    sfx('jav');
  } else if (p === 'lune') {
    for (const t of G.troops) if (t.side === 'p') t.slow = 4.5;
    sfx('zap');
  } else if (p === 'envol' && b && C.inf.mod !== 'pont') {
    b.lane = 1 - b.lane;
    b.fly = 1.6;
    sfx('jav');
  }
  if (b) float(b.x, b.y - b.r * 2.6, POW[p].n + ' !', '#E9D2FF', 1.6, 15);
}
function spawnBoss() {
  const C = G.co,
    hp = l => {
      const o = G.towers.find(t => t.side === 'p' && t.lane === l);
      return o && o.alive ? o.hp : 999;
    },
    lane = C.inf.mod === 'pont' ? 0 : hp(0) <= hp(1) ? 0 : 1;
  const t = spawn('e', lane, 9, 9, true);
  t.boss = true;
  C.bmax = bossHP(C.lvl, C.solo);
  t.hp = t.max = Math.round(C.bmax * (1 - Math.min(0.6, C.weak)));
  t.r = bossR(t.hp);
  C.boss = t;
  C.powT = 8;
  banner(`${C.inf.foe.n} arrive !`);
  sfx('boom');
  G.shake = reduce ? 0 : 10;
  dust(t.x, t.y + t.r * 0.6, 24);
}
// un château noir détruit affaiblit le boss (avant ou pendant son arrivée)
function weaken(tw) {
  const C = G.co,
    f = tw.king ? 0.25 : 0.15;
  C.weak += f;
  float(tw.x, tw.y - 80, 'Le boss faiblit !', '#E9D2FF', 1.8, 16, false);
  if (C.boss && G.troops.includes(C.boss)) {
    const cut = Math.round(C.boss.hp * f);
    C.boss.hp -= cut;
    C.boss.flash = 1;
    float(C.boss.x, C.boss.y - C.boss.r * 2.2, '−' + cut, '#E9D2FF', 1.5, 17);
  }
}
function fizzle(x, y, txt) {
  for (let i = 0; i < 10; i++)
    G.parts.push({
      x: x + rand(-8, 8),
      y: y + rand(-6, 6),
      vx: rand(-20, 20),
      vy: rand(-40, -10),
      life: 0.9,
      max: 0.9,
      col: '#E8E2D6',
      r: rand(4, 8),
      smoke: 1
    });
  float(x, y - 22, 'raté !', '#FFC2BA', 1.3, 15);
  if (txt) float(x, y - 4, txt, '#fff', 1.3, 12);
}
