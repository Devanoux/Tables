// Petits outils partagés par toutes les pages de l'app.

const $ = id => document.getElementById(id);

const rand = (a, b) => a + Math.random() * (b - a);

const ri = (a, b) => Math.floor(rand(a, b + 1));

const pickOne = a => a[(Math.random() * a.length) | 0];

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ck = (a, b) => (a <= b ? a + 'x' + b : b + 'x' + a);

function wpick(list, wf) {
  let tot = 0;
  const ws = list.map(x => {
    const w = Math.max(0, wf(x));
    tot += w;
    return w;
  });
  let r = Math.random() * tot;
  for (let i = 0; i < list.length; i++) {
    r -= ws[i];
    if (r <= 0) return list[i];
  }
  return list[list.length - 1];
}

// La sauvegarde n'a pas pu s'écrire (téléphone plein, navigation privée…) : un bandeau le dit, une fois par page
// (audit v93 : la progression se perdait sans rien dire). Il propose de garder une copie (Réglages).
let storeWarned = false;
function storeFail() {
  if (storeWarned || !document.body) return;
  storeWarned = true;
  const d = document.createElement('div');
  d.id = 'storeFail';
  d.setAttribute('role', 'alert');
  d.style.cssText =
    'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:999;' +
    'background:#1c1c1e;color:#fff;border-radius:16px;padding:14px 16px;font:600 15px/1.35 Nunito,system-ui,sans-serif;' +
    'display:flex;gap:12px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.25)';
  d.innerHTML =
    '<span style="flex:1">Ta progression ne s’enregistre plus : le téléphone est peut-être plein. Fais de la place, ' +
    'puis garde une copie dans Réglages.</span><button type="button" style="min-width:44px;min-height:44px;border:0;' +
    'border-radius:22px;background:#FFC933;color:#1c1c1e;font:800 15px Nunito,system-ui,sans-serif;padding:0 16px">OK</button>';
  d.querySelector('button').onclick = () => d.remove();
  document.body.append(d);
}
