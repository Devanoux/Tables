// Bilan de la semaine : ce qu'on note pendant la semaine, dans la sauvegarde de l'app (tables-du-jour-v1).
// Chargé par l'app et par tous les jeux, qui appellent wkLog à chaque calcul et wkGame à chaque partie.
// Les quatre opérations comptent (clés de js/commun/operations.js : « 7x8 », « 7+8 », « +@21r »…).
//   S.sem  = la semaine en cours : { w: lundi, b0: niveaux des calculs au début, n, ok, ms, nt, f: {calcul: [justes, erreurs]}, g: {jeu: parties}, s: séances,
//            d: calculs répondus chaque jour, du lundi au dimanche }
//   S.jr   = les 7 derniers jours d'activité : [jour, réponses, justes] (la forme du moment, pour la séance du jour)
//   S.semH = les 12 dernières semaines terminées, résumées par wkClose (c'est ce que le canard raconte dans le bilan)

const wkYmd = d =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const wkAdd = (ymd, n) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return wkYmd(new Date(y, m - 1, d + n, 12));
};
// le lundi de la semaine d'une date
const wkKey = (d = new Date()) =>
  wkYmd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7), 12));

// ---------- la série de jours : une seule règle, pour l'app et pour les jeux ----------
// d : le jour où la leçon, la course ou la partie a commencé (finie après minuit, elle compte pour la veille).
// Un dernier jour dans le futur (horloge reculée, voyage vers l'ouest) est ramené à aujourd'hui : la série continue.
function dayMark(S, d = wkYmd(new Date())) {
  const T = wkYmd(new Date());
  S.days = Array.isArray(S.days) ? S.days.filter(x => x <= T) : [];
  if (S.lastDay > T) S.lastDay = T;
  else if (!S.lastDay || S.lastDay < d) {
    S.streak = S.lastDay === wkAdd(d, -1) ? (S.streak || 0) + 1 : 1;
    S.lastDay = d;
  }
  S.best = Math.max(S.best || 0, S.streak || 0);
  if (!S.days.includes(S.lastDay)) S.days.push(S.lastDay);
  S.days = S.days.slice(-120);
}

const wkBoxes = S => {
  const b = {};
  for (const [k, f] of Object.entries(S.facts || {})) if (f && f.box != null) b[k] = f.box;
  return b;
};

// passe à la nouvelle semaine si besoin : l'ancienne est résumée et rangée dans l'historique
function wkRoll(S) {
  const w = wkKey();
  if (S.sem && S.sem.w === w) return S.sem;
  if (S.sem && S.sem.w < w) S.semH = (S.semH || []).concat(wkClose(S, S.sem)).slice(-12);
  S.sem = { w, b0: wkBoxes(S), n: 0, ok: 0, ms: 0, nt: 0, f: {}, g: {}, s: 0, d: [0, 0, 0, 0, 0, 0, 0] };
  return S.sem;
}

// un calcul répondu (avant de changer son niveau). ms = temps de réponse, 0 si inconnu ; op = x, + ou -
// (les grandes multiplications du Phare comptent dans le total, sans être suivies une à une)
function wkLog(S, a, b, ok, ms, op = 'x', gap) {
  const W = wkRoll(S),
    big = op === 'x' && (a > 15 || b > 15),
    k = opKey(op, a, b, gap),
    r = big ? [0, 0] : W.f[k] || (W.f[k] = [0, 0]);
  W.n++;
  // les derniers jours d'activité (7 au plus) : [jour, réponses, justes] ; la séance du jour en tire ta forme
  // (17-programme.js : progMode) : peu d'erreurs, on avance plus vite ; beaucoup, on consolide
  const J = S.jr || (S.jr = []),
    T = wkYmd(new Date());
  let e = J[J.length - 1];
  if (!e || e[0] !== T) J.push((e = [T, 0, 0]));
  if (J.length > 7) J.splice(0, J.length - 7);
  e[1]++;
  if (ok) e[2]++;
  const dd = W.d || (W.d = [0, 0, 0, 0, 0, 0, 0]);
  dd[(new Date().getDay() + 6) % 7]++;
  if (ok) {
    W.ok++;
    r[0]++;
    if (ms > 250 && ms < 15000) {
      W.ms += ms;
      W.nt++;
    }
  } else r[1]++;
}

// une partie de jeu, ou une séance de l'app
function wkGame(S, g) {
  const W = wkRoll(S);
  W.g[g] = (W.g[g] || 0) + 1;
}

// le résumé d'une semaine : ce qui a progressé, ce qui a résisté
function wkClose(S, W) {
  const end = wkAdd(W.w, 6),
    facts = S.facts || {},
    b0 = W.b0 || {},
    tb = {};
  for (const [k, [ok, err]] of Object.entries(W.f || {})) {
    if (!/^\d+x\d+$/.test(k)) continue; // les tables : seulement pour la multiplication
    const [a, b] = k.split('x').map(Number);
    for (const t of a === b ? [a] : [a, b]) {
      const r = tb[t] || (tb[t] = [0, 0]);
      r[0] += ok;
      r[1] += ok + err;
    }
  }
  const newM = [],
    up = [];
  for (const [k, f] of Object.entries(facts)) {
    if (!f || f.box == null) continue;
    const before = b0[k] ?? -1;
    if (f.box >= 4 && before < 4) newM.push(k);
    else if (f.box > before && W.f && W.f[k]) up.push(k);
  }
  const hard = Object.entries(W.f || {})
    .filter(([, r]) => r[1] >= 2)
    .sort((x, y) => y[1][1] - x[1][1] || x[1][0] - y[1][0])
    .slice(0, 3)
    .map(([k, r]) => [k, r[1]]);
  return {
    w: W.w,
    days: (S.days || []).filter(d => d >= W.w && d <= end).sort(),
    prog: (S.progDays || []).filter(d => d >= W.w && d <= end).length,
    n: W.n,
    d: W.d || null,
    ok: W.ok,
    ms: W.ms,
    nt: W.nt,
    g: W.g || {},
    s: W.s || 0,
    tb,
    hard,
    newM,
    up: up.length,
    mast: Object.values(facts).filter(f => f && f.box >= 4).length,
    seen: Object.values(facts).filter(f => f && f.box != null).length,
    streak: S.streak || 0
  };
}
