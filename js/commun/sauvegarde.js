// Le filet de la sauvegarde (étape 1 du plan vers 9/10). Chargé avant tout le reste, dans l'app et dans chaque jeu.
//
//  - À l'ouverture d'une page, la sauvegarde est relue AVANT que quelqu'un s'en serve. Illisible (JSON coupé), elle est
//    rangée à part (SAVE_BAD) et la copie de la veille prend sa place ; un bandeau le dit. Avant (v120), l'app la
//    remplaçait aussitôt par une sauvegarde vide.
//  - Une fois par jour, à la première ouverture, une copie est gardée sur le téléphone (SAVE_COPY = { d, s }).
//  - Téléphone plein : la copie de la veille laisse sa place à la vraie sauvegarde (saveWrite).

const SAVE_KEY = 'tables-du-jour-v1',
  SAVE_COPY = 'tables-veille',
  SAVE_BAD = 'tables-abime';

const saveParse = txt => {
  try {
    const o = JSON.parse(txt);
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  } catch (e) {
    return null;
  }
};
const saveDay = () => {
  const d = new Date(),
    z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

// un petit bandeau noir en bas de l'écran, avec un seul bouton « OK »
function saveNote(id, txt) {
  if (document.getElementById(id)) return;
  const d = document.createElement('div');
  d.id = id;
  d.setAttribute('role', 'alert');
  d.style.cssText =
    'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:999;' +
    'background:#1c1c1e;color:#fff;border-radius:16px;padding:14px 16px;font:600 15px/1.35 Nunito,system-ui,sans-serif;' +
    'display:flex;gap:12px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.25)';
  d.innerHTML =
    '<span style="flex:1"></span><button type="button" style="min-width:44px;min-height:44px;border:0;' +
    'border-radius:22px;background:#FFC933;color:#1c1c1e;font:800 15px Nunito,system-ui,sans-serif;padding:0 16px">OK</button>';
  d.firstChild.textContent = txt;
  d.querySelector('button').onclick = () => d.remove();
  document.body.append(d);
}

// écrire la sauvegarde ; si le téléphone est plein, la copie de la veille s'efface d'abord (sinon : une erreur, que
// l'appelant dit à l'écran avec storeFail)
function saveWrite(txt) {
  try {
    localStorage.setItem(SAVE_KEY, txt);
  } catch (e) {
    if (localStorage.getItem(SAVE_COPY) == null) throw e;
    localStorage.removeItem(SAVE_COPY);
    localStorage.setItem(SAVE_KEY, txt);
  }
}

// des morceaux abîmés dans une sauvegarde lisible : on les retire (un calcul à null, une séance sans étapes laissaient
// l'accueil sans bouton). Rend true si quelque chose a changé.
function saveFix(o) {
  let n = 0;
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  for (const k of ['facts', 'path']) {
    if (o[k] == null) continue;
    if (!isObj(o[k])) {
      o[k] = {};
      n++;
    }
    for (const [id, v] of Object.entries(o[k]))
      if (!isObj(v)) {
        delete o[k][id];
        n++;
      }
  }
  if (o.prog != null && !(isObj(o.prog) && Array.isArray(o.prog.steps))) {
    delete o.prog; // la séance du jour est refaite
    n++;
  }
  if (o.days != null && !Array.isArray(o.days)) {
    o.days = [];
    n++;
  }
  return n > 0;
}

// la copie du jour : l'état de la sauvegarde à la première ouverture de la journée
function saveDaily() {
  try {
    const txt = localStorage.getItem(SAVE_KEY),
      c = saveParse(localStorage.getItem(SAVE_COPY));
    if (!txt || (c && c.d === saveDay()) || !saveParse(txt)) return;
    localStorage.setItem(SAVE_COPY, JSON.stringify({ d: saveDay(), s: txt }));
  } catch (e) {
    // pas de place pour une copie : la vraie sauvegarde passe avant
  }
}

(() => {
  let note = '';
  try {
    const txt = localStorage.getItem(SAVE_KEY);
    if (txt != null) {
      const o = saveParse(txt);
      if (o) {
        if (saveFix(o)) saveWrite(JSON.stringify(o));
      } else {
        const c = saveParse(localStorage.getItem(SAVE_COPY)),
          s = c && saveParse(c.s) ? c.s : null;
        // d'abord ranger l'ancienne, si elle tient ; puis remettre la copie
        try {
          localStorage.setItem(SAVE_BAD, txt);
        } catch (e) {}
        if (s) localStorage.setItem(SAVE_KEY, s);
        else localStorage.removeItem(SAVE_KEY);
        const jour =
          c && c.d === saveDay()
            ? 'd’aujourd’hui'
            : c &&
              'du ' + new Date(c.d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
        note = s
          ? `Ta sauvegarde était abîmée. L’app a repris la copie ${jour}.`
          : 'Ta sauvegarde est abîmée, et il n’y a pas encore de copie. Si tu as gardé un fichier, reprends-le dans Réglages.';
      }
      saveDaily();
    }
  } catch (e) {
    // pas de stockage du tout : l'app s'ouvre quand même, et prévient (storeFail)
  }
  if (note) addEventListener('DOMContentLoaded', () => saveNote('saveNote', note));
})();
// l'app restée ouverte en arrière-plan depuis la veille
document.addEventListener('visibilitychange', () => !document.hidden && saveDaily());
