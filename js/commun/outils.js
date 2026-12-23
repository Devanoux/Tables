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
  saveNote(
    'storeFail',
    'Ta progression ne s’enregistre plus : le téléphone est peut-être plein. Garde une copie dans Réglages, puis fais de la place.'
  );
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
