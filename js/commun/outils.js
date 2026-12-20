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
// jamais deux fois de suite le même calcul dans une liste (version 118 : un jeu avec peu de calculs les redonnait à la
// suite) : on la refait dans le même ordre, en plaçant d'abord le calcul qui finirait sinon forcément en double
const calcSig = x => `${x.a}${x.op || 'x'}${x.b}${x.gap ? 'g' : ''}`;
function sansSuite(l, sig = calcSig) {
  const rest = l.slice(),
    out = [];
  while (rest.length) {
    const last = out.length ? sig(out[out.length - 1]) : null,
      n = {};
    for (const x of rest) n[sig(x)] = (n[sig(x)] || 0) + 1;
    let j = rest.findIndex(x => sig(x) !== last && n[sig(x)] * 2 > rest.length);
    if (j < 0) j = rest.findIndex(x => sig(x) !== last);
    out.push(rest.splice(Math.max(0, j), 1)[0]);
  }
  l.splice(0, l.length, ...out);
  return l;
}
