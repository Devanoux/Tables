// Lien entre les jeux et l'app Tables : même sauvegarde (tables-du-jour-v1), mêmes niveaux de calculs
// et même série de jours. Chargé par tous les jeux (l'app elle-même a sa propre version dans js/app/).

const AK = 'tables-du-jour-v1';

const p2 = n => String(n).padStart(2, '0');

const dkey = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
};

function appLoad() {
  let S = null;
  try {
    S = JSON.parse(localStorage.getItem(AK));
  } catch (e) {}
  return S && typeof S === 'object'
    ? S
    : { v: 2, streak: 0, best: 0, lastDay: null, days: [], facts: {}, path: {} };
}

const appSave = S => {
  try {
    localStorage.setItem(AK, JSON.stringify(S));
  } catch (e) {}
};

// une partie jouée : la journée compte pour ta série, et le jeu est noté pour le programme du jour (S.gd)
function appDay(game) {
  const S = appLoad(),
    T = dkey();
  if (game) {
    if (!S.gd || S.gd.d !== T) S.gd = { d: T, g: {} };
    S.gd.g[game] = (S.gd.g[game] || 0) + 1;
    wkGame(S, game);
  }
  if (S.lastDay === T) return appSave(S);
  S.streak = S.lastDay === dkey(-1) ? (S.streak || 0) + 1 : 1;
  S.lastDay = T;
  S.best = Math.max(S.best || 0, S.streak);
  S.days = (S.days || [])
    .filter(d => d !== T)
    .concat(T)
    .slice(-120);
  appSave(S);
}

const appName = () => appLoad().name || '';

// un calcul joué dans un jeu : niveau du calcul (opRecord, js/commun/operations.js) et bilan de la semaine.
// op = x, + ou - ; les multiplications hors des tables (au-delà de 15) ne sont pas suivies.
function appRec(op, a, b, ok, ms, src) {
  if (op === 'x' && !(a >= 1 && b >= 1 && a <= 15 && b <= 15)) return;
  const S = appLoad();
  wkLog(S, a, b, ok, ms, op);
  opRecord(S, op, a, b, ok, ms, src);
  appSave(S);
}
// l'opération choisie dans l'app (le bouton du milieu de la barre d'onglets)
const appOp = () => opOf(appLoad());
