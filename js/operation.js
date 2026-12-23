// Quelle opération ? (audit v93, idée d'ajout) : une petite situation, dessinée (« Tu ranges 42 œufs dans des
// boîtes de 6 »). On choisit d'abord l'opération (+, −, ×, ÷), puis on calcule. On peut savoir 42 ÷ 6 sans savoir
// quand diviser : ce jeu apprend le « quand ».
//  - Une bonne opération : la phrase dit pourquoi, et le schéma en barres de la situation s'affiche.
//  - Une mauvaise : le bouton tremble, le bon s'allume, la phrase explique ; on calcule quand même.
//  - Des pièges classiques : « de plus » qui demande une soustraction (comparer), « perdu » qui demande une
//    addition (ce qu'il y avait avant), partager (÷) contre faire des paquets (÷ aussi).
// Trois niveaux : 1. petits nombres (+ et − jusqu'à 20, × et ÷ des tables de 2, 3, 4, 5 et 10) ; 2. jusqu'à 100 et
// les tables vues dans le parcours ; 3. en deux étapes (deux opérations à la suite : 4 boîtes de 6 œufs, 3 cassés).
// Les quatre opérations se mélangent toujours : choisir, c'est tout le jeu. Les calculs comptent dans ta mémoire ;
// le choix de l'opération, lui, est gardé dans la sauvegarde du jeu (opérations bien choisies).

const N_PB = 8, // problèmes par partie (6 au niveau 3 : deux étapes chacun)
  N_PB3 = 6;

// ---------- sauvegarde du jeu : problèmes résolus, opérations bien choisies, niveau ----------
const SK = 'qop-v1';
let ST = { tot: 0, good: 0, perf: 0, lvl: 0 };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
// le niveau proposé la première fois : 2 quand quelques tables sont vues, sinon 1
const level = () => ST.lvl || (seenTabs(appLoad()).filter(t => t > 1 && t !== 10).length >= 4 ? 2 : 1);
let PREF = { muted: false, noVibe: false };
const prefs = () => {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
};

// ---------- sons ----------
const SFX = {
  del: () => sErase(),
  pick: () => bell(NT.G5, 0.18, 0.07),
  ok: hi => {
    const f = hi ? NT.E5 : NT.C5;
    bell(f, 0.22, 0.085);
    bell(f * 1.5, 0.32, 0.06, 0.06);
  },
  bad: () => {
    tone(NT.E4, 0.17, 'triangle', 0.085);
    tone(NT.C4, 0.28, 'triangle', 0.08, 0, 0.12);
  },
  card: () => sWhoosh(0.4, 0.03, 600, 1800),
  win: () => {
    arp([NT.C5, NT.E5, NT.G5, NT.C6], 0.1, 0.4, 0.075);
    sChord([NT.C5, NT.E5, NT.G5], 0.9, 0.04, 0.42);
  }
};
const sfx = (n, ...a) => {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n](...a);
  } catch (e) {}
};

// ---------- les petits dessins des situations ----------
// Chaque objet est dessiné autour de (0, 0), dans un carré d'environ 30 de côté.
const IC = {
  egg: '<ellipse cx="0" cy="0" rx="9" ry="11.5" class="i-egg"/><ellipse cx="-3" cy="-5" rx="2.4" ry="3.4" class="i-hi"/>',
  box:
    '<path d="M-17 -2h34l-4 14h-26z" class="i-box"/><path d="M-17 -2l4 -10h26l4 10" class="i-box2"/>' +
    '<path d="M-9 -2v12M0 -2v12M9 -2v12" class="i-ln"/>',
  chair:
    '<path d="M-9 -15h18v13h-18z" class="i-wood"/><path d="M-11 -2h22v5h-22z" class="i-wood2"/>' +
    '<path d="M-9 3v12M9 3v12" class="i-leg"/>',
  ticket:
    '<path d="M-16 -9h32v6a3 3 0 0 0 0 6v6h-32v-6a3 3 0 0 0 0 -6z" class="i-tk"/><path d="M-6 -9v18" class="i-dash"/>',
  book: '<path d="M-13 -12h22a4 4 0 0 1 4 4v20h-26z" class="i-book"/><path d="M-13 8h26" class="i-ln"/><path d="M-8 -6h14M-8 -1h10" class="i-ln"/>',
  flower:
    '<path d="M0 2v14" class="i-stem"/><circle cx="0" cy="-10" r="5.5" class="i-pet"/><circle cx="-7" cy="-4" r="5.5" class="i-pet"/>' +
    '<circle cx="7" cy="-4" r="5.5" class="i-pet"/><circle cx="-4" cy="3" r="5.5" class="i-pet"/><circle cx="4" cy="3" r="5.5" class="i-pet"/>' +
    '<circle cx="0" cy="-3" r="4" class="i-mid"/>',
  bus:
    '<rect x="-20" y="-13" width="40" height="22" rx="5" class="i-bus"/><path d="M-16 -9h8v7h-8zM-5 -9h8v7h-8zM6 -9h10v7h-10z" class="i-win"/>' +
    '<circle cx="-11" cy="10" r="4" class="i-tyre"/><circle cx="11" cy="10" r="4" class="i-tyre"/>',
  coin: '<circle r="11" class="i-coin"/><circle r="7.5" class="i-coin2"/><text y="4.2" class="i-eur">€</text>',
  rope: '<path d="M-17 4c6-12 10 8 17-4s11 8 17-4" class="i-rope"/><circle cx="-17" cy="4" r="2.6" class="i-knot"/><circle cx="17" cy="-4" r="2.6" class="i-knot"/>',
  card: '<rect x="-10" y="-13" width="20" height="26" rx="4" class="i-card"/><path d="M0 -6l2.4 4.8 5.2.6-3.8 3.6 1 5.2-4.8-2.6-4.8 2.6 1-5.2-3.8-3.6 5.2-.6z" class="i-star"/>',
  person:
    '<circle cx="0" cy="-9" r="6" class="i-skin"/><path d="M-10 15v-6a10 10 0 0 1 20 0v6z" class="i-shirt"/>',
  marble: '<circle r="8" class="i-marble"/><circle cx="-2.6" cy="-2.8" r="2.4" class="i-hi"/>',
  bag: '<path d="M-12 -4q0-6 6-8h12q6 2 6 8l2 16h-28z" class="i-bag"/><path d="M-6 -12q6 5 12 0" class="i-ln"/>',
  flag: '<path d="M-8 15v-28" class="i-leg"/><path d="M-8 -13h18l-5 6 5 6h-18z" class="i-flag"/>',
  tower:
    '<path d="M-9 14v-8h18v8zM-7 6v-8h14v8zM-5 -2v-8h10v8z" class="i-tower"/><path d="M-5 -10l5-6 5 6" class="i-flag"/>',
  page: '<path d="M-10 -13h14l6 6v20h-20z" class="i-page"/><path d="M-6 -4h11M-6 1h11M-6 6h8" class="i-ln"/>',
  cake: '<path d="M-12 12v-12h24v12z" class="i-cake"/><path d="M-12 0q3 4 6 0t6 0 6 0 6 0" class="i-cream"/><path d="M0 -10v8" class="i-leg"/><ellipse cx="0" cy="-12" rx="2" ry="3" class="i-fire"/>',
  step: '<path d="M-14 12h28M-10 12l4-12h12l4 12" class="i-leg"/><path d="M-6 -5a6 6 0 1 1 12 0" class="i-ln"/>'
};
// k copies d'un objet, en petit tas (7 au plus : c'est une image, pas un compte)
function pile(ic, k, x, y, z = 1) {
  const P = [
    [0, 0],
    [-15, 4],
    [15, 4],
    [-8, -12],
    [8, -12],
    [-22, -8],
    [22, -8]
  ].slice(0, Math.max(1, Math.min(7, k)));
  const sc = (k > 3 ? 0.78 : 1) * z;
  return P.reverse()
    .map(([dx, dy]) => `<g transform="translate(${x + dx * sc} ${y + dy * sc}) scale(${sc})">${IC[ic]}</g>`)
    .join('');
}
// la scène d'une situation : 2 ou 3 groupes, chacun un tas d'objets et son étiquette (« 42 œufs », « 6 par boîte »)
function drawScene(groups) {
  const n = groups.length,
    xs = n === 3 ? [58, 160, 262] : [92, 228],
    tag = (x, t) => {
      const w = Math.min(n === 3 ? 98 : 132, 16 + t.length * 7.6);
      return (
        `<rect class="tag" x="${x - w / 2}" y="104" width="${w}" height="28" rx="14"/>` +
        `<text class="tagt" x="${x}" y="123">${t}</text>`
      );
    };
  // la table déborde du dessin : elle remplit le bas de la carte, quelle que soit sa forme
  let o = '<path class="table" d="M-400 96H720V600H-400z"/>';
  groups.forEach(([ic, k, t], i) => (o += pile(ic, k, xs[i], 66, n === 3 ? 1.25 : 1.6) + tag(xs[i], t)));
  $('scene').innerHTML = o;
  $('scene').setAttribute('aria-label', groups.map(g => g[2]).join(', '));
}

// ---------- le schéma en barres (après le choix de l'opération) ----------
// Il montre la situation telle qu'on la calcule ; le « ? » devient le résultat une fois trouvé.
// k : add (on ajoute), take (on enlève), cmp (on compare), mul (des groupes égaux), quot (des paquets de b),
// part (un partage en b parts) ; a, b : les nombres du calcul ; v : la réponse, ou null si elle n'est pas trouvée.
function drawBars(k, a, b, v) {
  const X0 = 16,
    W = 288,
    Y = 58,
    H = 34,
    q = v == null ? '?' : v,
    T = (x, y, t, c = '') => `<text class="bt ${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${t}</text>`,
    seg = (x, w, c, t, tc) =>
      `<rect class="bar ${c}" x="${x.toFixed(1)}" y="${Y}" width="${Math.max(2, w - 2).toFixed(1)}" height="${H}" rx="7"/>` +
      (t != null && w > 22 ? T(x + w / 2 - 1, Y + H / 2 + 6, t, tc) : ''),
    brace = (x, w, t, c = '') =>
      `<path class="brace" d="M${x.toFixed(1)} ${Y - 8}v-8h${(w - 2).toFixed(1)}v8"/>` +
      T(x + w / 2, Y - 22, t, 'big ' + c),
    under = (x, w, t, c = '') =>
      `<path class="brace" d="M${x.toFixed(1)} ${Y + H + 8}v8h${(w - 2).toFixed(1)}v-8"/>` +
      T(x + w / 2, Y + H + 36, t, 'big ' + c);
  let o = '';
  if (k === 'add') {
    const wa = (W * a) / (a + b);
    o = seg(X0, wa, 'b1', a) + seg(X0 + wa, W - wa, 'b2', b) + brace(X0, W, q, v == null ? 'ask' : 'good');
  } else if (k === 'take') {
    const wb = (W * b) / a;
    o = seg(X0, W - wb, 'b1', q, 'ask') + seg(X0 + W - wb, wb, 'gone', `− ${b}`) + brace(X0, W, a);
  } else if (k === 'cmp') {
    const wb = (W * b) / a,
      y2 = Y + H + 12;
    o =
      seg(X0, W, 'b1', a) +
      `<rect class="bar b2" x="${X0}" y="${y2}" width="${(wb - 2).toFixed(1)}" height="${H}" rx="7"/>` +
      T(X0 + wb / 2, y2 + H / 2 + 6, b) +
      `<rect class="bar gap" x="${(X0 + wb).toFixed(1)}" y="${y2}" width="${(W - wb - 2).toFixed(1)}" height="${H}" rx="7"/>` +
      T(X0 + wb + (W - wb) / 2, y2 + H / 2 + 6, q, v == null ? 'ask' : '');
    return o;
  } else if (k === 'mul') {
    const w = W / a;
    for (let i = 0; i < a; i++) o += seg(X0 + i * w, w, i % 2 ? 'b1' : 'b1 alt', b);
    o += brace(X0, W, q, v == null ? 'ask' : 'good') + under(X0, W, `${a} fois ${b}`, 'mute');
  } else if (k === 'quot') {
    // des paquets de b : on ne les dessine pas tous (sinon il suffirait de les compter)
    const n = a / b,
      w = Math.min(W / 4, (W * b) / a);
    // 2 ou 3 paquets : le bon nombre, sans « … » (audit v120, I4 : pour 16 ÷ 8, on en voyait 3)
    if (n <= 3) for (let i = 0; i < n; i++) o += seg(X0 + (i * W) / n, W / n, i % 2 ? 'b1 alt' : 'b1', b);
    else
      o =
        seg(X0, w, 'b1', b) +
        seg(X0 + w, w, 'b1 alt', b) +
        `<rect class="bar gap" x="${(X0 + 2 * w).toFixed(1)}" y="${Y}" width="${(W - 3 * w - 2).toFixed(1)}" height="${H}" rx="7"/>` +
        T(X0 + 2 * w + (W - 3 * w) / 2, Y + H / 2 + 6, '…', 'mute') +
        seg(X0 + W - w, w, 'b1', b);
    o +=
      brace(X0, W, a) +
      under(
        X0,
        W,
        v == null ? `combien de paquets de ${b} ?` : `${n} paquets de ${b}`,
        v == null ? 'ask' : 'ok'
      );
  } else if (k === 'part') {
    const w = W / b;
    for (let i = 0; i < b; i++) o += seg(X0 + i * w, w, i % 2 ? 'b1' : 'b1 alt', q, v == null ? 'ask' : '');
    o += brace(X0, W, a) + under(X0, W, `${b} parts égales`, 'mute');
  }
  return o;
}
function showBars(st, v = null) {
  $('scene').innerHTML = `<g class="bars">${drawBars(st.k, st.a, st.b, v)}</g>`;
  $('scene').setAttribute(
    'aria-label',
    `Le schéma : ${st.a} ${OPSYM[st.op]} ${st.b}${v == null ? '' : ` = ${v}`}.`
  );
}

// ---------- les nombres ----------
const T0 = dkey();
const fragile = f => !!(f && f.lt && f.lt !== 'autre' && (f.box ?? 0) <= 2);
const weight = f => (f ? 1 + 2 * (1 - memR(f, T0)) + (fragile(f) ? 4 : 0) : 1.5);
// une multiplication des tables à ton niveau : [groupes, taille d'un groupe]. Niveau 1 : tables de 2, 3, 4, 5 et 10 ;
// niveau 2 : les tables vues dans le parcours (les calculs fragiles sortent plus souvent)
function tabPair(L) {
  const S = appLoad(),
    F = S.facts || {},
    tabs = L === 1 ? [2, 3, 4, 5, 10] : seenTabs(S).filter(t => t >= 2 && t <= 10),
    ks = [];
  for (const t of tabs.length ? tabs : [2, 3, 4, 5])
    for (let n = 2; n <= (L === 1 ? 6 : 10); n++) ks.push([t, n]);
  const [t, n] = wpick(ks, ([t, n]) => weight(F[ck(t, n)]));
  return Math.random() < 0.5 ? [t, n] : [n, t];
}
function addPair(L) {
  if (L === 1) {
    const a = ri(4, 14);
    return [a, ri(2, Math.min(9, 20 - a))];
  }
  const a = ri(12, 68);
  return [a, ri(6, Math.min(39, 99 - a))];
}
function subPair(L) {
  if (L === 1) {
    const a = ri(9, 20);
    return [a, ri(2, a - 3)];
  }
  const a = ri(31, 99);
  return [a, ri(7, a - 9)];
}

// ---------- les situations ----------
// Une situation d'une étape : op, k (le schéma), t (le texte), sc (la scène : [objet, combien d'objets, étiquette]),
// why (pourquoi cette opération), ok (les nombres qui conviennent, s'il y a une condition). a et b : le calcul
// tel qu'on l'écrit (42 ÷ 6 : a = 42, b = 6).
const ONE = {
  x: [
    {
      t: (a, b) => `Tu achètes ${a} boîtes de ${b} œufs. Combien d’œufs as-tu en tout ?`,
      sc: (a, b) => [
        ['box', a, `${a} boîtes`],
        ['egg', b, `${b} par boîte`]
      ],
      why: (a, b) => `${a} boîtes de ${b} œufs : ${a} fois ${b}. C’est une multiplication.`
    },
    {
      t: (a, b) => `Dans la salle, il y a ${a} rangées de ${b} chaises. Combien de chaises en tout ?`,
      sc: (a, b) => [
        ['chair', a, `${a} rangées`],
        ['chair', b, `${b} par rangée`]
      ],
      why: (a, b) => `${a} rangées de ${b} : ${a} fois ${b}. C’est une multiplication.`
    },
    {
      t: (a, b) => `Un ticket de bus coûte ${b} €. Combien coûtent ${a} tickets ?`,
      sc: (a, b) => [
        ['ticket', a, `${a} tickets`],
        ['coin', b, `${b} € l’un`]
      ],
      why: (a, b) => `${a} tickets à ${b} € chacun : ${a} fois ${b} €. C’est une multiplication.`
    },
    {
      t: (a, b) => `Tu lis ${b} pages par jour pendant ${a} jours. Combien de pages as-tu lues ?`,
      sc: (a, b) => [
        ['book', a, `${a} jours`],
        ['page', b, `${b} pages par jour`]
      ],
      why: (a, b) => `${b} pages, ${a} fois : ${a} fois ${b}. C’est une multiplication.`
    },
    {
      t: (a, b) => `Tu fais ${a} bouquets de ${b} fleurs. Combien de fleurs te faut-il ?`,
      sc: (a, b) => [
        ['flower', a, `${a} bouquets`],
        ['flower', b, `${b} fleurs chacun`]
      ],
      why: (a, b) => `${a} bouquets de ${b} : ${a} fois ${b}. C’est une multiplication.`
    }
  ].map(o => Object.assign(o, { op: 'x', k: 'mul' })),
  ':': [
    {
      k: 'quot',
      t: (a, b) => `Tu ranges ${a} œufs dans des boîtes de ${b}. Combien de boîtes remplis-tu ?`,
      sc: (a, b) => [
        ['egg', a, `${a} œufs`],
        ['box', 1, `${b} par boîte`]
      ],
      why: (a, b) => `Combien de fois ${b} dans ${a} ? On fait des paquets de ${b} : c’est une division.`
    },
    {
      k: 'quot',
      t: (a, b) => `Une corde de ${a} m est coupée en morceaux de ${b} m. Combien de morceaux obtiens-tu ?`,
      sc: (a, b) => [
        ['rope', 1, `${a} m`],
        ['rope', 1, `morceaux de ${b} m`]
      ],
      why: (a, b) => `Combien de fois ${b} m dans ${a} m ? C’est une division.`
    },
    {
      k: 'quot',
      t: (a, b) => `Tu as ${a} €. Un ticket coûte ${b} €. Combien de tickets peux-tu acheter ?`,
      sc: (a, b) => [
        ['coin', a, `${a} €`],
        ['ticket', 1, `${b} € le ticket`]
      ],
      why: (a, b) => `Combien de fois ${b} € dans ${a} € ? C’est une division.`
    },
    {
      k: 'part',
      ok: (a, b) => b <= 10,
      t: (a, b) =>
        `${b} personnes se partagent ${a} cartes, autant chacune. Combien de cartes pour chacune ?`,
      sc: (a, b) => [
        ['card', a, `${a} cartes`],
        ['person', b, `${b} personnes`]
      ],
      why: (a, b) => `On partage ${a} en ${b} parts égales : c’est une division.`
    },
    {
      k: 'part',
      ok: (a, b) => b <= 10,
      t: (a, b) => `${a} chaises sont rangées en ${b} rangées égales. Combien de chaises par rangée ?`,
      sc: (a, b) => [
        ['chair', a, `${a} chaises`],
        ['chair', b, `${b} rangées`]
      ],
      why: (a, b) => `${a} chaises en ${b} rangées égales : on partage, c’est une division.`
    }
  ].map(o => Object.assign(o, { op: ':' })),
  '+': [
    {
      t: (a, b) =>
        `Il y a ${a} personnes dans le bus. ${b} personnes montent. Combien sont-elles maintenant ?`,
      sc: (a, b) => [
        ['bus', 1, `${a} dans le bus`],
        ['person', b, `${b} montent`]
      ],
      why: (a, b) => `Des personnes arrivent : on ajoute ${b} à ${a}. C’est une addition.`
    },
    {
      t: (a, b) => `Tu as ${a} €. On t’en donne ${b}. Combien en as-tu maintenant ?`,
      sc: (a, b) => [
        ['coin', a, `${a} €`],
        ['coin', b, `+ ${b} €`]
      ],
      why: (a, b) => `On te donne de l’argent : on ajoute. C’est une addition.`
    },
    {
      t: (a, b) => `Tu marches ${a} m, puis encore ${b} m. Combien de mètres as-tu faits ?`,
      sc: (a, b) => [
        ['step', 1, `${a} m`],
        ['step', 1, `puis ${b} m`]
      ],
      why: (a, b) => `Les deux trajets mis bout à bout : ${a} + ${b}. C’est une addition.`
    },
    {
      // le piège : « perdu », mais on cherche ce qu'il y avait avant
      t: (a, b) => `Tu as perdu ${b} billes. Il t’en reste ${a}. Combien en avais-tu avant ?`,
      sc: (a, b) => [
        ['marble', a, `il en reste ${a}`],
        ['marble', b, `${b} perdues`]
      ],
      why: (a, b) =>
        `Avant, tu avais les ${a} qui restent et les ${b} perdues : on les remet ensemble. C’est une addition, même avec « perdu ».`
    },
    {
      t: (a, b) =>
        `L’équipe bleue a ${a} points. L’équipe rouge en a ${b} de plus. Combien de points pour l’équipe rouge ?`,
      sc: (a, b) => [
        ['flag', 1, `bleue : ${a}`],
        ['flag', 1, `rouge : ${b} de plus`]
      ],
      why: (a, b) => `L’équipe rouge a ${a} points, et ${b} de plus : ${a} + ${b}. C’est une addition.`
    }
  ].map(o => Object.assign(o, { op: '+', k: 'add' })),
  '-': [
    {
      k: 'take',
      t: (a, b) => `Il y a ${a} personnes dans le bus. ${b} descendent. Combien en reste-t-il ?`,
      sc: (a, b) => [
        ['bus', 1, `${a} dans le bus`],
        ['person', b, `${b} descendent`]
      ],
      why: (a, b) => `Des personnes s’en vont : on enlève ${b} à ${a}. C’est une soustraction.`
    },
    {
      k: 'take',
      t: (a, b) => `Tu as ${a} €. Tu dépenses ${b} €. Combien te reste-t-il ?`,
      sc: (a, b) => [
        ['coin', a, `${a} €`],
        ['coin', b, `− ${b} €`]
      ],
      why: (a, b) => `Tu dépenses : on enlève ${b} € à ${a} €. C’est une soustraction.`
    },
    {
      k: 'take',
      t: (a, b) => `Un livre a ${a} pages. Tu en as lu ${b}. Combien de pages te reste-t-il à lire ?`,
      sc: (a, b) => [
        ['book', 1, `${a} pages`],
        ['page', b, `${b} lues`]
      ],
      why: (a, b) => `Ce qui reste, c’est ${a} moins les ${b} pages lues. C’est une soustraction.`
    },
    {
      // le piège : « de plus », mais on compare
      k: 'cmp',
      t: (a, b) => `Ton équipe a ${a} points, l’autre équipe ${b}. Combien de points as-tu de plus ?`,
      sc: (a, b) => [
        ['flag', 1, `toi : ${a}`],
        ['flag', 1, `l’autre : ${b}`]
      ],
      why: (a, b) =>
        `On compare : l’écart entre ${a} et ${b}, c’est ${a} − ${b}. C’est une soustraction, même avec « de plus ».`
    },
    {
      k: 'cmp',
      t: (a, b) =>
        `Une tour mesure ${a} cm, une autre ${b} cm. Combien de centimètres la première a-t-elle de plus ?`,
      sc: (a, b) => [
        ['tower', 1, `${a} cm`],
        ['tower', 1, `${b} cm`]
      ],
      why: (a, b) => `On cherche l’écart entre ${a} et ${b} : ${a} − ${b}. C’est une soustraction.`
    }
  ].map(o => Object.assign(o, { op: '-' }))
};
// une étape : { op, k, a, b, v, why, ask } ; une situation : { t, sc, steps }
function stepOf(tp, a, b, ask) {
  return { op: tp.op, k: tp.k, a, b, v: opCalc(tp.op, a, b), why: tp.why(a, b), ask };
}
function onePb(op, L, used) {
  for (let i = 0; i < 30; i++) {
    let a, b;
    if (op === 'x') [a, b] = tabPair(L);
    else if (op === ':') {
      const [x, y] = tabPair(L);
      [a, b] = [x * y, y];
    } else if (op === '+') [a, b] = addPair(L);
    else [a, b] = subPair(L);
    const fresh = ONE[op].filter(tp => !used.has(tp) && (!tp.ok || tp.ok(a, b))),
      tp = pickOne(fresh.length ? fresh : ONE[op].filter(tp => !tp.ok || tp.ok(a, b)));
    if (!tp) continue;
    used.add(tp);
    return { t: tp.t(a, b), sc: tp.sc(a, b), steps: [stepOf(tp, a, b)] };
  }
  return null;
}
// en deux étapes (niveau 3) : la 2e étape part du résultat de la 1re
const TWO = [
  () => {
    const [a, b] = tabPair(2),
      p = a * b,
      c = ri(2, Math.min(9, p - 3));
    return {
      t: `Tu achètes ${a} boîtes de ${b} œufs. ${c} œufs sont cassés. Combien d’œufs sont intacts ?`,
      sc: [
        ['box', a, `${a} boîtes`],
        ['egg', b, `${b} par boîte`],
        ['egg', c, `${c} cassés`]
      ],
      steps: [
        stepOf(ONE.x[0], a, b, 'D’abord : combien d’œufs as-tu achetés ?'),
        Object.assign(stepOf(ONE['-'][1], p, c, 'Puis : combien sont intacts ?'), {
          why: `Les œufs cassés, on les enlève : ${p} − ${c}. C’est une soustraction.`
        })
      ]
    };
  },
  () => {
    const [a, b] = tabPair(2),
      p = a * b,
      c = ri(5, 40);
    return {
      t: `Tu as ${c} €. Tu ajoutes ${b} € chaque semaine pendant ${a} semaines. Combien as-tu à la fin ?`,
      sc: [
        ['coin', c, `${c} €`],
        ['coin', b, `${b} € par semaine`],
        ['page', a, `${a} semaines`]
      ],
      steps: [
        Object.assign(stepOf(ONE.x[2], a, b, `D’abord : combien ajoutes-tu en ${a} semaines ?`), {
          why: `${b} €, ${a} fois : ${a} fois ${b}. C’est une multiplication.`
        }),
        Object.assign(stepOf(ONE['+'][1], c, p, 'Puis : combien as-tu à la fin ?'), {
          why: `Tu avais ${c} €, tu en ajoutes ${p} : c’est une addition.`
        })
      ]
    };
  },
  () => {
    const [x, b] = tabPair(2),
      n = x * b,
      c = ri(3, Math.min(20, n - 4)),
      a = n - c;
    return {
      t: `Tu as ${a} billes. On t’en donne ${c}. Tu les ranges dans des sacs de ${b}. Combien de sacs remplis-tu ?`,
      sc: [
        ['marble', a, `${a} billes`],
        ['marble', c, `+ ${c}`],
        ['bag', 1, `${b} par sac`]
      ],
      steps: [
        Object.assign(stepOf(ONE['+'][1], a, c, 'D’abord : combien de billes as-tu ?'), {
          why: `On te donne des billes : on ajoute. C’est une addition.`
        }),
        Object.assign(stepOf(ONE[':'][0], n, b, 'Puis : combien de sacs remplis-tu ?'), {
          why: `Combien de fois ${b} dans ${n} ? On fait des paquets : c’est une division.`
        })
      ]
    };
  },
  () => {
    let x, b;
    do [x, b] = tabPair(2);
    while (b > 10);
    const n = x * b,
      c = ri(3, 30),
      a = n + c;
    return {
      t: `Tu as ${a} €. Tu dépenses ${c} €, puis tu partages le reste entre ${b} personnes, autant chacune. Combien reçoit chacune ?`,
      sc: [
        ['coin', a, `${a} €`],
        ['coin', c, `− ${c} €`],
        ['person', b, `${b} personnes`]
      ],
      steps: [
        stepOf(ONE['-'][1], a, c, 'D’abord : combien te reste-t-il ?'),
        Object.assign(stepOf(ONE[':'][3], n, b, 'Puis : combien reçoit chacune ?'), {
          why: `On partage ${n} € en ${b} parts égales : c’est une division.`
        })
      ]
    };
  },
  () => {
    const a = ri(25, 60),
      b = ri(4, 15),
      c = ri(3, 15);
    return {
      t: `Le bus part avec ${a} personnes. ${b} descendent au premier arrêt, puis ${c} montent. Combien sont dans le bus ?`,
      sc: [
        ['bus', 1, `${a} au départ`],
        ['person', b, `${b} descendent`],
        ['person', c, `${c} montent`]
      ],
      steps: [
        stepOf(ONE['-'][0], a, b, 'D’abord : combien restent après le premier arrêt ?'),
        Object.assign(stepOf(ONE['+'][0], a - b, c, 'Puis : combien sont dans le bus ?'), {
          why: `${c} personnes montent : on ajoute. C’est une addition.`
        })
      ]
    };
  },
  () => {
    const [a, b] = tabPair(2),
      p = a * b,
      c = ri(3, p - 2);
    return {
      t: `Dans la salle, il y a ${a} rangées de ${b} chaises. ${c} personnes sont assises. Combien de chaises restent libres ?`,
      sc: [
        ['chair', a, `${a} rangées`],
        ['chair', b, `${b} par rangée`],
        ['person', c, `${c} assises`]
      ],
      steps: [
        stepOf(ONE.x[1], a, b, 'D’abord : combien de chaises en tout ?'),
        Object.assign(stepOf(ONE['-'][0], p, c, 'Puis : combien restent libres ?'), {
          why: `Les chaises prises, on les enlève : ${p} − ${c}. C’est une soustraction.`
        })
      ]
    };
  }
];
// les problèmes d'une partie : les quatre opérations autant les unes que les autres, dans le désordre
function makeProblems(L) {
  if (L === 3)
    return shuffle(TWO.slice())
      .slice(0, N_PB3)
      .map(f => f());
  const used = new Set(),
    ops = shuffle(['x', ':', '+', '-', 'x', ':', '+', '-']);
  return ops.map(op => onePb(op, L, used)).filter(Boolean);
}
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- menu ----------
const LVL = [
  { n: 'Petits nombres', d: 'Jusqu’à 20, et les tables de 2, 3, 4, 5 et 10.' },
  { n: 'Jusqu’à 100', d: 'De plus grands nombres, et les tables que tu as vues.' },
  { n: 'En deux étapes', d: 'Deux opérations à la suite : 4 boîtes de 6 œufs, 3 sont cassés…' }
];
function renderLevels() {
  appLevelUI($('lvl'), $('lvlTxt'), LVL, level(), l => {
    ST.lvl = l;
    saveST();
    renderLevels();
  });
}
// la bannière : une situation (des œufs, une boîte) et les quatre opérations, ton canard qui réfléchit
function drawArt() {
  const op = (x, y, s, c) =>
    `<g transform="translate(${x} ${y})"><rect class="ob" x="-19" y="-19" width="38" height="38" rx="12" style="fill:${c}"/>` +
    `<text class="os" y="8">${s}</text></g>`;
  $('art').innerHTML =
    Duck.DEFS +
    pile('egg', 6, 70, 86) +
    `<g transform="translate(128 88)">${IC.box}</g>` +
    op(204, 50, '+', '#7fd6a0') +
    op(250, 50, '−', '#9cc2ff') +
    op(204, 96, '×', '#ffc933') +
    op(250, 96, '÷', '#c7a6f7') +
    `<g transform="translate(314 124) scale(1.05)">${Duck.body(Duck.skin())}</g>` +
    `<text class="qm" x="312" y="48">?</text>`;
}
function renderMenu() {
  prefs();
  renderLevels();
  drawArt();
  const S = appLoad(),
    Wk = S.sem && S.sem.w === wkKey() ? S.sem.g || {} : {},
    wk = Wk.qop || 0;
  $('stTot').textContent = ST.tot;
  $('stTotT').textContent = ST.tot > 1 ? 'problèmes résolus' : 'problème résolu';
  $('stPerf').textContent = ST.good;
  $('stPerfT').textContent = ST.good > 1 ? 'bonnes opérations' : 'bonne opération';
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  sndBtn();
}
function sndBtn() {
  const on = !appLoad().muted;
  $('snd').setAttribute('aria-pressed', on);
  $('snd').setAttribute('aria-label', on ? 'Son activé' : 'Son coupé');
}
$('snd').onclick = () => {
  const S = appLoad();
  S.muted = !S.muted;
  appSave(S);
  prefs();
  sndBtn();
};
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  themeBar();
};
function themeBar() {
  const dk = themeDark();
  document.querySelector('meta[name="theme-color"]').content = $('menu').classList.contains('on')
    ? dk
      ? '#000000'
      : '#ffffff'
    : dk
      ? '#13201b'
      : '#e7f4ee';
}
DARK_MQ.addEventListener?.('change', themeBar);
addEventListener('storage', e => e.key === THEME_KEY && themeBar());

// ---------- partie ----------
let G = null;
function start() {
  audioOn();
  prefs();
  appRunStart(); // D2 : pour dire à la fin ce qui a progressé
  const L = level();
  G = {
    L,
    pbs: makeProblems(L),
    n: 0,
    si: 0,
    inp: '',
    phase: 'op',
    good: 0, // opérations bien choisies du premier coup
    nop: 0, // opérations à choisir
    ok: 0,
    err: 0,
    lock: true,
    missed: new Map(),
    wrongOps: {}
  };
  $('over').classList.remove('on');
  show('game');
  nextPb();
}
const cur = () => G.pbs[G.n];
const st = () => cur().steps[G.si];
function nextPb() {
  const P = cur();
  G.si = 0;
  P.bad = false;
  $('cnt').textContent = `Problème ${G.n + 1} sur ${G.pbs.length}`;
  dots();
  $('story').textContent = P.t;
  $('card').classList.remove('in');
  void $('card').offsetWidth;
  $('card').classList.add('in');
  sfx('card');
  drawScene(P.sc);
  askOp();
}
// 1er temps : choisir l'opération
function askOp() {
  const s = st();
  G.phase = 'op';
  G.inp = '';
  G.t0 = performance.now();
  $('ops').hidden = false;
  $('calc').hidden = $('pad').hidden = true;
  $('ops')
    .querySelectorAll('button')
    .forEach(b => {
      b.className = '';
      b.disabled = false;
    });
  $('say').innerHTML = s.ask ? `<b>${s.ask}</b> Choisis l’opération.` : 'Choisis d’abord l’opération.';
  if (G.si > 0) showBars(cur().steps[G.si - 1], cur().steps[G.si - 1].v);
  G.lock = false;
}
function pickOp(op) {
  if (!G || G.lock || G.phase !== 'op') return;
  const s = st(),
    ok = op === s.op,
    btn = $('ops').querySelector(`[data-op="${op}"]`),
    good = $('ops').querySelector(`[data-op="${s.op}"]`);
  G.lock = true;
  G.nop++;
  $('ops')
    .querySelectorAll('button')
    .forEach(b => (b.disabled = true));
  if (ok) {
    G.good++;
    sfx('pick');
    vibrate(12, PREF.noVibe);
    btn.className = 'good';
    $('say').innerHTML = `<b>Oui !</b> ${s.why}`;
    return gLater(askCalc, 1300);
  }
  cur().bad = true;
  G.wrongOps[s.op] = (G.wrongOps[s.op] || 0) + 1;
  sfx('bad');
  vibrate([60, 40, 60], PREF.noVibe);
  btn.className = 'bad';
  good.className = 'good';
  $('say').innerHTML = `<b>Pas cette fois.</b> ${s.why}`;
  gLater(askCalc, 3000);
}
// 2e temps : le calcul, sous le schéma en barres
function askCalc() {
  const s = st();
  G.phase = 'calc';
  G.inp = '';
  s.t0 = performance.now();
  showBars(s);
  $('ops').hidden = true;
  $('calc').hidden = $('pad').hidden = false;
  $('say').innerHTML = `Calcule : <b>${s.a} ${OPSYM[s.op]} ${s.b}</b>.`;
  renderCalc();
  G.lock = false;
}
function renderCalc(cls = '', v = null) {
  const s = st();
  $('calc').className = `calc ${cls || 'cur'}`;
  $('calc').innerHTML =
    `<span class="t">${s.a} ${OPSYM[s.op]} ${s.b}</span><span class="eq">=</span>` +
    `<span class="v">${v ?? G.inp}</span>`;
}
function key(k) {
  if (!G || G.lock || G.phase !== 'calc') return;
  const s = st(),
    len = String(s.v).length;
  if (k === 'del') {
    if (G.inp) sfx('del');
    G.inp = G.inp.slice(0, -1);
  } else if (k === 'ok') {
    if (G.inp) check();
    return;
  } else if (G.inp.length < len) G.inp += k;
  renderCalc();
  // la réponse a le nombre de chiffres attendu : on valide, juste ou faux (comme dans les autres jeux, audit v93)
  if (G.inp.length >= len) check();
}
function check() {
  const P = cur(),
    s = st(),
    ok = +G.inp === s.v,
    ms = performance.now() - s.t0;
  G.lock = true;
  appRec(s.op, s.a, s.b, ok, ms, 'Quelle opération ?', ok ? null : +G.inp);
  showBars(s, s.v);
  if (ok) {
    G.ok++;
    sfx('ok', G.si > 0);
    vibrate(12, PREF.noVibe);
    renderCalc('done');
    $('say').innerHTML = `<b>${s.a} ${OPSYM[s.op]} ${s.b} = ${s.v}.</b>`;
  } else {
    P.bad = true;
    G.err++;
    G.missed.set(`${s.a}${s.op}${s.b}`, `${s.a} ${OPSYM[s.op]} ${s.b} = ${s.v}`);
    sfx('bad');
    vibrate([60, 40, 60], PREF.noVibe);
    renderCalc('done bad shake', `<s>${G.inp}</s> <b>${s.v}</b>`);
    $('say').innerHTML = `<b>${s.a} ${OPSYM[s.op]} ${s.b} = ${s.v}.</b> ${tip(s)}`;
  }
  gLater(stepOn, ok ? 1300 : 2600);
}
// après une erreur de calcul, une piste : compter de b en b (×), sinon l'astuce de l'app (opTip, operations.js)
function tip(s) {
  if (s.op === 'x') {
    const [n, k] = s.a <= 10 ? [s.b, s.a] : [s.a, s.b],
      l = Array.from({ length: k }, (_, i) => n * (i + 1));
    return `Compte de ${n} en ${n} : ${k <= 5 ? l.join(', ') : `${l.slice(0, 3).join(', ')}… ${l[k - 1]}`}.`;
  }
  try {
    const t = opTip(s.op, s.a, s.b);
    if (t && t.full) return `Astuce : ${t.full}.`;
  } catch (e) {}
  return 'Regarde le schéma : il montre le calcul.';
}
function stepOn() {
  const P = cur();
  G.si++;
  if (G.si < P.steps.length) return askOp();
  // la situation est résolue : la réponse dans une phrase
  const s = P.steps[P.steps.length - 1];
  $('say').innerHTML = `<b>Réponse : ${s.v}.</b>`;
  G.n++;
  dots();
  gLater(() => (G.n >= G.pbs.length ? finish() : nextPb()), 900);
}
function dots() {
  $('dots').innerHTML = G.pbs
    .map((P, i) => `<i class="${i < G.n ? (P.bad ? 'ok bad' : 'ok') : i === G.n ? 'cur' : ''}"></i>`)
    .join('');
}
const OPWORD = { x: 'la multiplication', ':': 'la division', '+': 'l’addition', '-': 'la soustraction' };
function finish() {
  const clean = G.pbs.filter(P => !P.bad).length,
    bad = G.nop - G.good,
    stars = !bad && !G.err ? 3 : bad + G.err <= 2 ? 2 : 1;
  ST.tot += G.pbs.length;
  ST.good += G.good;
  if (!bad && !G.err) ST.perf++;
  saveST();
  appDay('qop');
  const coins = appCoins('qop'), // pièces : ses calculs, et 2 pour un jeu différent du jour
    les = appLessonHTML(); // D2 : ce qui a progressé pendant la partie
  sfx('win');
  $('resStars').innerHTML = [1, 2, 3]
    .map(k => `<em class="${k <= stars ? 'y' : ''}" style="--d:${k * 0.15}s">★</em>`)
    .join('');
  $('resT').textContent = bad ? 'Bien joué !' : 'Toujours la bonne opération !';
  $('resR').textContent = `${clean} problème${clean > 1 ? 's' : ''} sur ${G.pbs.length} sans erreur.`;
  $('stGood').textContent = `${G.good}/${G.nop}`;
  $('stOk').textContent = G.ok;
  $('stOkT').textContent = G.ok > 1 ? 'calculs justes' : 'calcul juste';
  $('stBad').textContent = G.err;
  $('stBadT').textContent = G.err > 1 ? 'erreurs de calcul' : 'erreur de calcul';
  const ms = [...G.missed.values()],
    wo = Object.entries(G.wrongOps).sort((x, y) => y[1] - x[1]),
    opsTxt = wo.length
      ? `<p>Tu as hésité sur ${wo.map(([o, n]) => `${OPWORD[o]}${n > 1 ? ` (${n} fois)` : ''}`).join(', ')}. Pose-toi la question : on ajoute, on enlève, des groupes égaux, ou on partage ?</p>`
      : '';
  $('rev').innerHTML =
    ms.length || wo.length
      ? `<h3>À revoir</h3>${opsTxt}${ms.length ? `<p>Ces calculs reviendront dans tes révisions.</p><div class="chips">${ms.map(t => `<span>${t}</span>`).join('')}</div>` : ''}`
      : `<h3>Aucune erreur !</h3><p>Bonne opération et bon calcul à chaque fois. Bravo.</p>`;
  appShowLesson(les, $('rev'));
  $('resC').innerHTML = coins
    ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
    : '';
  $('over').classList.add('on');
}
function toMenu() {
  G = null;
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('play').onclick = start;
$('again').onclick = start;
$('toMenu').onclick = toMenu;
$('quit').onclick = toMenu;

// ---------- les boutons des opérations, le pavé, le clavier ----------
$('ops').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-op]');
  if (!b || b.disabled) return;
  e.preventDefault();
  audioOn();
  pickOp(b.dataset.op);
});
$('ops').addEventListener('click', e => {
  const b = e.target.closest('[data-op]');
  if (b && e.detail === 0) pickOp(b.dataset.op); // Entrée, lecteur d'écran
});
$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button class="ok" data-k="ok" aria-label="Valider">✓</button>';
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  audioOn();
  key(b.dataset.k);
});
addEventListener('keydown', e => {
  if (!G || !$('game').classList.contains('on')) return;
  if (G.phase === 'op') {
    const op = { '+': '+', '-': '-', '*': 'x', x: 'x', '/': ':', ':': ':' }[e.key.toLowerCase()];
    if (op) pickOp(op);
  } else if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter') key('ok');
});
addEventListener('pageshow', () => {
  prefs();
  themeBar();
  if ($('menu').classList.contains('on')) renderMenu();
});
renderMenu();
themeBar();
