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
