// Les rivières, leurs étapes et la carte des chemins.

const RIV = [
  {
    n: 'La Rivière aux Roseaux',
    boss: 'crab',
    th: 'roseaux',
    need: 6,
    bhp: 7,
    w: { rocks: 3, chest: 2, storm: 1.4, event: 2.6, camp: 1 }
  },
  {
    n: 'Les Gorges du Geyser',
    boss: 'octo',
    th: 'gorges',
    need: 7,
    bhp: 8,
    w: { rocks: 3, chest: 2, storm: 2.4, event: 2.2, camp: 1 }
  },
  {
    n: 'La Mer des Requins',
    boss: 'shark',
    th: 'mer',
    need: 7,
    bhp: 12,
    w: { rocks: 2.4, chest: 2, storm: 3, event: 2.6, camp: 1 }
  }
];
const K = {
  rocks: {
    mode: 'lane',
    thr: 1,
    help: 'buoy',
    t: 'Les rochers',
    d: 'Chacun ses rochers : réponds avant qu’ils touchent le radeau. Fini avant l’autre ? Lance-lui des bouées.'
  },
  chest: {
    mode: 'chest',
    t: 'Le coffre à deux clés',
    d: 'Chacun a la moitié du code : calcule tes symboles et dis les nombres à l’autre, c’est lui qui les tape.'
  },
  storm: {
    mode: 'relay',
    t: 'La tempête',
    d: 'Chacun son tour, écopez : un calcul juste et c’est à l’autre. Pendant son tour, tiens la voile pour lui donner du temps.'
  },
  crab: {
    mode: 'lane',
    thr: 1,
    help: 'buoy',
    boss: 1,
    t: 'Le Crabe géant',
    d: 'Cassez chacun une pince en répondant avant qu’elle frappe, puis portez le coup final ensemble.'
  },
  octo: {
    mode: 'lane',
    thr: 1,
    help: 'buoy',
    boss: 1,
    ink: 1,
    t: 'La Pieuvre des gorges',
    d: 'Chacun coupe ses tentacules. Attention à l’encre : quand ton calcul est taché, c’est l’autre qui voit le chiffre caché !'
  },
  shark: {
    mode: 'relay',
    boss: 1,
    t: 'Le Grand Requin',
    d: 'Il attaque l’un puis l’autre : réponds pendant ton tour, aide ton coéquipier pendant le sien. Puis le coup final ensemble.'
  },
  fish: {
    mode: 'lane',
    free: 1,
    t: 'Banc de poissons',
    d: '25 secondes de pêche éclair : chaque bonne réponse attrape un poisson, soit 1 pièce (12 au plus chacun).'
  },
  beaver: {
    mode: 'lane',
    help: 'coin',
    t: 'Le castor bricoleur',
    d: 'Il répare le radeau si vous l’aidez : 4 calculs chacun, sans chrono. +2 planches.'
  },
  gull: {
    mode: 'lane',
    thr: 1,
    once: 1,
    t: 'La mouette voleuse',
    d: 'Un seul calcul chacun, vite ! Tous les deux justes : +6 pièces. Sinon, elle vole 5 pièces.'
  },
  current: {
    mode: 'auto',
    t: 'Courant favorable',
    d: 'Le courant vous pousse : +4 pièces et +1 planche, sans rien faire.'
  },
  camp: {
    mode: 'vote',
    t: 'Le campement',
    d: 'Une pause avant la suite. Choisissez ensemble : réparer, pêcher ou préparer les bouées.'
  }
};
const EVENTS = ['fish', 'beaver', 'gull', 'current'];
const CAMP = [
  { id: 'repair', n: 'Réparer le radeau', d: '+3 planches', ic: 'camp' },
  { id: 'fish', n: 'Pêcher', d: '+8 pièces', ic: 'fish' },
  {
    id: 'buoys',
    n: 'Préparer les bouées',
    d: 'Chacun commence le prochain défi avec une bouée',
    ic: 'current'
  }
];
const SLOTS = { h: [0, 2], g: [1, 3] },
  FISH_S = 25;
const other = r => (r === 'h' ? 'g' : 'h');
const PL0 = 8;
// la carte : 6 rangées de choix puis le boss ; chaque nœud mène à 1 à 3 nœuds de la rangée suivante
function wkey(w) {
  let t = 0;
  for (const k in w) t += w[k];
  let r = Math.random() * t;
  for (const k in w) {
    r -= w[k];
    if (r <= 0) return k;
  }
  return 'rocks';
}
function genMap(rv) {
  const R = RIV[rv],
    rows = [[{ t: 'start' }]],
    N = 6;
  let camps = 0;
  for (let i = 1; i <= N; i++) {
    const n = i === 1 || i === N ? 2 : ri(2, 3),
      used = new Set(),
      row = [];
    for (let c = 0; c < n; c++) {
      let t,
        k = 0;
      do t = i === N && c === 0 ? 'camp' : wkey(R.w);
      while (
        k++ < 30 &&
        (used.has(t) ||
          (t === 'camp' && (i < 3 || camps > 0 || (i === N && c > 0))) ||
          (t === 'storm' && i === 1))
      );
      used.add(t);
      if (t === 'camp' && i < N) camps++;
      const nd = { t };
      if (t === 'rocks' && Math.random() < 0.35) nd.v = 'rapids';
      if (t === 'event') nd.ev = pickOne(EVENTS);
      row.push(nd);
    }
    rows.push(row);
  }
  rows.push([{ t: 'boss' }]);
  const ed = rows.map(() => []),
    xs = (row, c) => (c + 0.5) / row.length;
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i],
      b = rows[i + 1];
    a.forEach((_, c) => {
      const x = xs(a, c),
        near = b.map((_, d) => d).sort((p, q) => Math.abs(xs(b, p) - x) - Math.abs(xs(b, q) - x));
      let ch = near.filter(d => Math.abs(xs(b, d) - x) <= 0.34);
      if (!ch.length) ch = [near[0]];
      if (ch.length < 2 && b.length > 1) ch.push(near.find(d => !ch.includes(d)));
      ed[i][c] = ch.sort();
    });
    b.forEach((_, d) => {
      if (!a.some((_, c) => ed[i][c].includes(d))) {
        const c = a
          .map((_, c) => c)
          .sort((p, q) => Math.abs(xs(a, p) - xs(b, d)) - Math.abs(xs(a, q) - xs(b, d)))[0];
        ed[i][c].push(d);
        ed[i][c].sort();
      }
    });
  }
  return { rows, ed };
}
const node = (r, c) => S.map.rows[r][c];
const kindOf = nd => (nd.t === 'event' ? nd.ev : nd.t === 'boss' ? RIV[S.riv].boss : nd.t);
const seesAll = () => S && S.gear && (S.gear.h.up.eye || S.gear.g.up.eye);
// ce qu'on montre d'un nœud de la carte (les « ? » restent cachés sauf avec la longue-vue)
function nodeInfo(nd) {
  if (nd.t === 'event' && !nd.seen && !seesAll())
    return { ic: 'event', t: 'Mystère', d: 'Une surprise : bonne ou mauvaise…', tag: ['?', 't'] };
  const k = kindOf(nd),
    ic =
      nd.t === 'rocks' && nd.v === 'rapids'
        ? 'rapids'
        : nd.t === 'event'
          ? nd.ev
          : nd.t === 'boss'
            ? k
            : nd.t;
  if (nd.v === 'rapids')
    return {
      ic,
      t: 'Les rapides',
      d: 'Plus de rochers, moins de temps, mais 2 pièces par rocher.',
      tag: ['risqué', 'r']
    };
  const tag = {
    rocks: ['classique', ''],
    chest: ['trésor', 't'],
    storm: ['risqué', 'r'],
    camp: ['repos', 'c'],
    fish: ['pièces', 't'],
    beaver: ['réparation', 'c'],
    gull: ['risqué', 'r'],
    current: ['facile', 'c'],
    crab: ['boss', 'r'],
    octo: ['boss', 'r'],
    shark: ['boss', 'r']
  }[k] || ['', ''];
  return { ic, t: K[k].t, d: K[k].d, tag };
}
