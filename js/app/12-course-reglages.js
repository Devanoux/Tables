// Canard Race : réglages (niveaux des bots, tables choisies, records) et adresse du serveur.

// =====================================================================
//  PSEUDO, JEUX ET HIPPODROME
//  - Le pseudo est demandé au premier lancement et gardé dans le téléphone.
//  - En ligne (serveur perso) : le compte est créé avec ce pseudo au premier besoin ;
//    API HTTP en JSON + flux SSE pour le salon (présence, départ, avancée des canards).
//  - Solo : trois canards bots qui galopent à ton rythme.
// =====================================================================
const API_URL = 'https://table.devanoux.fr'; // adresse publique du serveur (Cloudflare Tunnel)
const GOAL = 20,
  PENALTY = 2000,
  HORSES = ['#FFC933', '#E8504A', '#4FB06A', '#2F6FD0', '#9B6BD6', '#2EB5A8', '#FF8A3D', '#6B7280'];
// Niveaux des bots : « à ton rythme » s'adapte à ta vitesse ; les autres ont une vitesse fixe (secondes par calcul)
const RLVL = [
  { id: 'chrono', name: 'Contre la montre', desc: 'seul contre ton record' },
  {
    id: 'poney',
    name: 'Canetons',
    desc: '≈ 4,5 s par calcul',
    s: 4.5,
    err: 0.18,
    bots: ['Caramel', 'Noisette', 'Pompon']
  },
  {
    id: 'trot',
    name: 'Colverts',
    desc: '≈ 3 s par calcul',
    s: 3,
    err: 0.11,
    bots: ['Éclair', 'Tornade', 'Plouf']
  },
  {
    id: 'pursang',
    name: 'Canards de course',
    desc: '≈ 2 s par calcul',
    s: 2,
    err: 0.06,
    bots: ['Coin-Coin', 'Plume', 'Torpille']
  },
  {
    id: 'pegase',
    name: "Canard d'or",
    desc: '≈ 1,4 s : bonne chance',
    s: 1.4,
    err: 0.03,
    bots: ['Zéphyr', 'Ouragan', 'Fusée']
  }
];
const rlvl = () => RLVL.find(l => l.id === S.raceLvl) || RLVL[0];
// Tables choisies : [] = toutes
const TSEL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const okTabs = t => (t || []).filter(n => seenTabs(S).includes(n)); // tables choisies encore permises (vues)
// (ALL IN : ses propres records, la course mélange les quatre opérations)
const tabKey = t =>
  ALL() ? 'opall' : !isX() ? 'op' + OP() : t && t.length ? [...t].sort((a, b) => a - b).join('-') : 'all';
const tabTxt = t =>
  ALL()
    ? 'toutes tes opérations'
    : !isX()
      ? OPNAME[OP()].toLowerCase()
      : !t || !t.length
        ? 'toutes les tables'
        : t.length === 1
          ? 'table de ' + t[0]
          : 'tables ' + [...t].sort((a, b) => a - b).join(', ');
const recKey = (lvl, t) => lvl + ':' + tabKey(t);
const getRec = (lvl, t) => (S.raceBests || {})[recKey(lvl, t)];
// ok : les tables qu'on peut choisir (celles vues dans le parcours, seenTabs) ; les autres sont grisées
function tselHTML(t, ro, ok = null) {
  const on = new Set(t || []);
  return (
    TSEL.map(n =>
      ok && !ok.includes(n)
        ? `<button class="new" disabled aria-label="Table de ${n}, pas encore vue">${n}</button>`
        : `<button data-tb="${n}" class="${on.has(n) ? 'on' : ''}" ${ro ? 'disabled' : ''}>${n}</button>`
    ).join('') +
    `<button class="all ${on.size ? '' : 'on'}" data-tb="all" ${ro ? 'disabled' : ''}>Toutes</button>`
  );
}
function toggleTab(t, v) {
  if (v === 'all') return [];
  const n = +v,
    s = new Set(t || []);
  s.has(n) ? s.delete(n) : s.add(n);
  return [...s].sort((a, b) => a - b);
}
function soloBots() {
  const l = rlvl();
  if (l.s) return l.bots.map((name, i) => ({ name, s: l.s, f: [0.9, 1, 1.14][i], err: l.err }));
  const rec = getRec('chrono', S.raceTables);
  return rec ? [{ name: 'Ton record', ghost: true, s: rec / GOAL / 1000, f: 1, err: 0 }] : [];
}
function renderLvls() {
  $('lvls').innerHTML = RLVL.map(l => {
    const b = getRec(l.id, S.raceTables);
    return `<button data-l="${l.id}" class="${l.id === rlvl().id ? 'on' : ''}"><b>${l.name}</b><span>${b ? 'Record ' + (b / 1000).toFixed(1).replace('.', ',') + ' s' : l.desc}</span></button>`;
  }).join('');
}
$('lvls').onclick = e => {
  const b = e.target.closest('[data-l]');
  if (!b) return;
  S.raceLvl = b.dataset.l;
  save();
  sfx('tap');
  renderLvls();
  renderRaceHome();
};
const TOKEN_KEY = 'tables-token';
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
let token = null,
  me = null,
  R = null,
  es = null;
try {
  token = localStorage.getItem(TOKEN_KEY);
} catch (e) {}
