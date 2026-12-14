// Radeau : lien avec l'app Tables et sauvegarde du jeu (niveau, pièces, améliorations).

const esc = v =>
  String(v ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const TMAX = 15;
const now = () => performance.now();

// ---------- lien avec l'app Tables : tables vues, erreurs dans l'entraînement, série du jour ----------

// op = x, + ou - : l'opération choisie dans l'app (5000 = temps inconnu, pour le coffre)
const appRecord = (a, b, ok, ms, op = 'x') => appRec(op, a, b, ok, ms === 5000 ? 0 : ms, 'Le Radeau');
const RD_OP = appOp(); // addition, soustraction : les calculs suivent ton parcours, quel que soit le niveau

function seenMax() {
  const S = appLoad();
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (S.path && S.path[`t${t}-d`] && S.path[`t${t}-d`].done) m = t;
  return m;
}
const gameMax = () => (appLoad().beyond ? TMAX : seenMax());

// ---------- ce qui est gardé sur ton téléphone : niveau, pièces, améliorations, chapeau ----------
const SK = 'radeau-v1';
let ST = {
  lvl: null,
  gold: 0,
  done: {},
  riv: 0,
  up: { hull: 0, pad: 0, buoy: 0, eye: 0 },
  hat: '',
  sail: '',
  own: [],
  tro: {}
};
try {
  const o = JSON.parse(localStorage.getItem(SK)) || {};
  Object.assign(ST, o);
  ST.up = Object.assign({ hull: 0, pad: 0, buoy: 0, eye: 0 }, o.up || {});
  ST.own = Array.isArray(o.own) ? o.own : [];
  ST.tro = o.tro && typeof o.tro === 'object' ? o.tro : {};
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
Duck.coins();
delete ST.gold; // les pièces du Radeau ont rejoint celles de ton canard (dans l'app)
if (!ST.lvl) ST.lvl = seenMax() > 10 ? 'cap' : 'mat';
const myGear = () => ({ up: { ...ST.up }, skin: Duck.skin(), sail: ST.sail || '' });
const PLUME = { c: 'menthe', h: 'fleur', e: '', n: '' },
  GUEST0 = { c: 'menthe', h: '', e: '', n: '' };
