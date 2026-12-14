// Radeau : lien avec l'app Tables et sauvegarde du jeu (niveau, pièces, améliorations).

const esc = v =>
  String(v ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const TMAX = 15;
const now = () => performance.now();

// ---------- lien avec l'app Tables : tables vues, erreurs dans l'entraînement, série du jour ----------

function appRecord(a, b, ok, ms) {
  if (!(a >= 1 && b >= 1 && a <= TMAX && b <= TMAX)) return;
  const S = appLoad(),
    T = dkey();
  S.facts = S.facts || {};
  wkLog(S, a, b, ok, ms === 5000 ? 0 : ms); // pour le bilan de la semaine (5000 = temps inconnu)
  const f = S.facts[ck(a, b)] || (S.facts[ck(a, b)] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    if (f.up !== T) {
      const lv = ms > 6000 ? Math.max(f.box ?? 0, 1) : Math.min(5, (f.box ?? 0) + 1);
      f.box = lv;
      f.up = T;
      f.next = dkey(IV[lv]);
    }
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = T;
    f.src = 'Le Radeau';
    f.eday = T;
  }
  appSave(S);
}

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
