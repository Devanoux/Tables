// Lien entre les jeux et l'app Tables : même sauvegarde (tables-du-jour-v1), mêmes niveaux de calculs
// et même série de jours. Chargé par tous les jeux (l'app elle-même a sa propre version dans js/app/).

const AK = 'tables-du-jour-v1';

// Le jeu peut être préparé à l'avance (l'onglet Jeux le demande au navigateur dès qu'on pose le doigt sur la
// tuile) : il s'affiche alors tout de suite. Si la sauvegarde a changé entre-temps (autre opération choisie…),
// on recharge le jeu pour qu'il parte de la bonne.
// (La sauvegarde est relevée une fois le jeu construit : ce que le jeu y écrit lui-même au départ ne compte pas.)
if (document.prerendering) {
  const etat = () => localStorage.getItem(AK) + '|' + localStorage.getItem('tables-theme');
  let vu = null;
  document.addEventListener('DOMContentLoaded', () => (vu = etat()));
  document.addEventListener('prerenderingchange', () => {
    if (vu !== null && etat() !== vu) location.reload();
  });
}

const p2 = n => String(n).padStart(2, '0');

// attendre ms, puis fn, seulement si la même partie (G, celle de chaque jeu) est encore en cours : relancer ou
// quitter l'annule (audit v93 : la partie d'avant avançait ou finissait par-dessus la nouvelle)
const gLater = (fn, ms) => {
  const g = typeof G === 'undefined' ? null : G;
  return setTimeout(() => g && G === g && fn(), ms);
};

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
  } catch (e) {
    storeFail(); // rien n'est enregistré : on le dit (outils.js)
  }
};

// une partie jouée : la journée compte pour ta série, et le jeu est noté pour le programme du jour (S.gd)
function appDay(game) {
  const S = appLoad(),
    T = dkey();
  if (game) {
    if (!S.gd || S.gd.d !== T) S.gd = { d: T, g: {} };
    // une partie jouée pour une autre étape de la séance (?prog) ne compte pas pour le jeu du jour (version 118)
    // (All in ouvre aussi les jeux avec ?prog, mais sans étape : S.mis.i = -1, et compte)
    if (!(/[?&]prog\b/.test(location.search) && S.mis && S.mis.i >= 0))
      S.gd.g[game] = (S.gd.g[game] || 0) + 1;
    wkGame(S, game);
  }
  if (game && APP_FREE) appNextPaint(appFreeLeft(S, game));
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
// op = x, +, - ou : ; les multiplications hors des tables (au-delà de 15) ne sont pas suivies.
// g : la réponse donnée, quand le jeu la connaît (pour comprendre l'erreur, memoire.js)
// it : comment le calcul était montré ({ gap, rest }), pour la division et les compléments à 100
function appRec(op, a, b, ok, ms, src, g = null, it = {}) {
  if (op === 'x' && !(a >= 1 && b >= 1 && a <= 15 && b <= 15)) return;
  const S = appLoad();
  wkLog(S, a, b, ok, ms, op, it.gap);
  opRecord(
    S,
    op,
    a,
    b,
    ok,
    ms,
    src,
    false,
    it.gap && op !== ':' ? null : g,
    it.gap,
    it.rest || it.nopay ? it : null
  );
  appSave(S);
}
// l'opération choisie dans l'app (le bouton du milieu de la barre d'onglets)
const appOp = () => opOf(appLoad());

// ---------- le programme du jour confie une étape à un jeu (lot B) ----------
// (ALL IN se sert du même chemin : M.all, M.i = -1, aucune étape à cocher.)
// L'app range la mission dans sa sauvegarde (S.mis = { d, pk, i, g, op, keys, t }) puis ouvre le jeu avec « ?prog ».
// Le programme choisit QUELS calculs travailler (keys), le jeu choisit COMMENT : il joue sa partie avec ces
// calculs, puis coche l'étape du programme (appMissionDone). Sans « ?prog », le jeu reste libre.
function appMission(game) {
  if (!/[?&]prog\b/.test(location.search)) return null;
  const S = appLoad(),
    M = S.mis;
  // op « * » : une mission qui mélange les opérations (révisions, échauffement du programme du jour)
  return M && M.d === dkey() && M.g === game && (M.op === '*' || M.op === opOf(S)) && M.keys && M.keys.length
    ? M
    : null;
}
// une partie de l'étape est jouée jusqu'au bout : elle compte, quel que soit le score (version 108 : Bulles et La
// Pêche demandaient 8 bonnes réponses, une de moins et tout était à refaire). Une étape peut demander plusieurs
// parties (r, selon ton temps par jour) : on les compte (pl), et la fin de partie dit combien il en reste.
let APP_MIS_LEFT = 0;
function appMissionDone(M) {
  const S = appLoad(),
    P = S[M.pk],
    st = P && P.d === M.d && P.steps && P.steps[M.i];
  APP_MIS_LEFT = 0;
  if (!st || st.done) return appNextPaint(0);
  st.pl = (st.pl || 0) + 1;
  if (st.pl >= (st.r || 1)) st.done = true;
  else APP_MIS_LEFT = (st.r || 1) - st.pl;
  appSave(S);
  appNextPaint(APP_MIS_LEFT);
}
// la phrase de fin de partie d'une étape pas encore finie
const appMisHTML = () =>
  APP_MIS_LEFT
    ? `<div class="rev les"><h3>Séance du jour</h3><p>Encore ${APP_MIS_LEFT} partie${APP_MIS_LEFT > 1 ? 's' : ''} pour finir cette étape.</p></div>`
    : '';

// ---------- la séance enchaînée (version 108) ----------
// Un jeu ouvert par la séance du jour (« ?prog » : des calculs choisis ; « ?suite » : le jeu du jour) commence tout de
// suite, sans son menu (sauf Clash, où l'on choisit le mode). Sa fin de partie ajoute un grand bouton : « Partie
// suivante » quand l'étape en demande encore, sinon « Étape suivante » : l'app s'ouvre sur « #suite » et lance
// l'étape d'après (19-demarrage.js).
const APP_FREE = /[?&]suite\b/.test(location.search);
function appSeance() {
  if (APP_FREE) return true;
  if (!/[?&]prog\b/.test(location.search)) return false;
  const M = appLoad().mis;
  return !!(M && !M.all && M.d === dkey());
}
let APP_LEFT = 0; // les parties qui restent dans cette étape
function appNextPaint(left) {
  APP_LEFT = left;
  const b = document.getElementById('appNext');
  if (b) b.textContent = left > 0 ? 'Partie suivante' : 'Étape suivante';
}
// le jeu du jour (« ?suite ») : combien de parties il demande encore (le jeu vient de compter la sienne : appDay)
function appFreeLeft(S, game) {
  const P = S.prog,
    st = P && P.d === dkey() && !P.chest && (P.steps || []).find(x => x.k === 'game' && x.g === game);
  return st ? Math.max(0, (st.n || 1) - ((S.gd && S.gd.g[game]) || 0)) : 0;
}
addEventListener('DOMContentLoaded', () => {
  if (!appSeance()) return;
  const again = document.getElementById('again');
  if (again) {
    const b = document.createElement('button');
    b.id = 'appNext';
    b.className = (again.classList.contains('play') ? 'play' : 'btn') + ' ac-next';
    b.textContent = 'Étape suivante';
    b.onclick = () => (APP_LEFT > 0 ? again.click() : (location.href = './#suite'));
    again.parentNode.after(b);
  }
  const play = document.getElementById('play');
  if (play && !/clash/.test(location.pathname)) play.click();
});
// le bandeau « Séance du jour » sous le titre du menu, et « Suite du programme » à la place de « Menu »
function appMissionUI(M, { after, hide = [], back }) {
  if (!M) return;
  const p = document.createElement('div');
  p.className = 'ac-mis';
  // D1 : le jeu a été choisi pour ce qui coince (M.ty, memoire.js) : on le dit
  const why = M.ty && ERRT[M.ty] ? ` Ce jeu aide pour ce qui coince : ${ERRT[M.ty].n.toLowerCase()}.` : '';
  // ALL IN (le bouton du milieu de l'app) : tes opérations mélangées, pas une étape du programme
  p.innerHTML = M.all
    ? `<b>All in · tout mélangé</b><span>${M.keys.length} calculs de tes opérations, les plus fragiles d'abord.</span>`
    : `<b>Séance du jour · ${M.t}</b><span>${M.keys.length} calculs choisis pour toi, d'après tes révisions.${why}</span>`;
  after.after(p);
  for (const el of hide) el.hidden = true;
  if (back && !M.all) {
    const a = document.createElement('a');
    a.className = back.className;
    a.href = './';
    a.textContent = 'Accueil';
    // un lien qui ressemble au bouton qu'il remplace (pas souligné, texte au milieu)
    a.style.cssText = 'text-decoration:none;display:flex;align-items:center;justify-content:center';
    back.replaceWith(a);
  }
}

// ---------- après une partie : ce qui a progressé (lot D, D2, memoire.js) ----------
// appRunStart() au début de la partie (une photo de la mémoire), appLessonHTML() à la fin : un encadré
// « Ce qui a progressé » ou « À retenir », ou rien s'il n'y a rien à dire.
let APP_SNAP = null,
  APP_E0 = null; // les pièces gagnées depuis toujours, au début de la partie
const appCoinStart = () => (APP_E0 = appLoad().earned || 0);
const appRunStart = () => (appCoinStart(), (APP_SNAP = memRunStart(appLoad())));
// fin de partie : 2 pièces si c'est un des 2 premiers jeux différents du jour (payGame, operations.js), puis ce que
// la partie a rapporté en tout (ses calculs aussi : opRecord). Rien pour gagner, un record ou la vitesse (audit v93).
// pay : false quand la partie ne mérite rien (Vrai ou faux joué au hasard)
function appCoins(g, pay = true) {
  const S = appLoad(),
    e0 = APP_E0 ?? (S.earned || 0);
  if (pay) payGame(S, g);
  appSave(S);
  APP_E0 = null;
  return Math.max(0, (S.earned || 0) - e0);
}
// les calculs réussis d'une partie payés à la fin (Vrai ou faux : seulement si la partie n'a pas été jouée au hasard)
function appPayOk(list) {
  const S = appLoad();
  for (const { op, a, b } of list) payCalc(S, opKey(op, a, b), false);
  appSave(S);
}
function appLessonHTML() {
  const l = APP_SNAP ? memLesson(APP_SNAP, appLoad()) : null;
  APP_SNAP = null;
  const m = appMisHTML();
  APP_MIS_LEFT = 0;
  return m + (l ? `<div class="rev les"><h3>${l.h}</h3><p>${l.t}</p></div>` : '');
}
// pose l'encadré juste avant el (la liste « À revoir » de la feuille de fin), à la place de celui d'avant
function appShowLesson(html, el) {
  el.parentNode.querySelectorAll('.les').forEach(e => e.remove());
  if (html) el.insertAdjacentHTML('beforebegin', html);
}

// ---------- le niveau d'un jeu (Le nombre caché, Rectangles) ----------
// Trois boutons dans le menu : le niveau choisi est en couleur, sa phrase dessous. L[i] = { n : son nom, d : la
// phrase qui le décrit }. pick(niveau) quand on en touche un.
function appLevelUI(el, txt, L, cur, pick) {
  el.innerHTML = L.map(
    (l, i) =>
      `<button type="button" data-l="${i + 1}" class="${i + 1 === cur ? 'on' : ''}" aria-pressed="${i + 1 === cur}"><b>${i + 1}</b><span>${l.n}</span></button>`
  ).join('');
  txt.textContent = L[cur - 1].d;
  el.onclick = e => {
    const b = e.target.closest('[data-l]');
    if (b) pick(+b.dataset.l);
  };
}
// le niveau proposé la première fois : 2 quand le parcours de l'opération est bien avancé, sinon 1
function appLevelGuess(S, op) {
  const p = S.path || {};
  if (op === 'x' || op === ':') {
    let n = 0;
    for (let t = 2; t <= 10; t++) if (p[`t${t}-d`] && p[`t${t}-d`].done) n++;
    return n >= 7 ? 2 : 1;
  }
  return opSeen(S, op).length >= 4 ? 2 : 1;
}
