// Lien entre les jeux et l'app Tables : même sauvegarde (tables-du-jour-v1), mêmes niveaux de calculs
// et même série de jours. Chargé par Clash, Radeau et Bulles (l'app elle-même a sa propre version dans js/app/).

const AK = 'tables-du-jour-v1';

const IV = [0, 1, 2, 4, 7, 14];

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

function appDay() {
  const S = appLoad(),
    T = dkey();
  if (S.lastDay === T) return;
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
