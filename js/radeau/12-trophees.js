// Les trophées de fin de partie.

// s = score (0 : pas mérité) ; le plus haut score l'emporte, et les deux canards n'ont jamais le même
const PT = [
  {
    id: 'parfait',
    n: 'Bec d’or',
    s: x => (x.bad === 0 && x.hit === 0 && x.ok >= 10 ? 40 : 0),
    d: () => 'Aucune erreur, aucun choc. Pas une plume de travers.'
  },
  {
    id: 'eclair',
    n: 'Canard Éclair',
    s: x => (x.fast >= 6 ? x.fast * 1.3 : 0),
    d: x => `${x.fast} réponses en un clin d’œil. Les rochers n’ont rien vu venir.`
  },
  {
    id: 'nageur',
    n: 'Maître-nageur',
    s: x => (x.help >= 4 ? x.help * 1.5 : 0),
    d: x => `${x.help} coups de main à son coéquipier. Le canard le plus serviable de la rivière.`
  },
  {
    id: 'serie',
    n: 'Série infernale',
    s: x => (x.best >= 10 ? x.best * 1.2 : 0),
    d: x => `${x.best} bonnes réponses d’affilée sans trembler du bec.`
  },
  {
    id: 'machine',
    n: 'Calculatrice à plumes',
    s: x => (x.ok >= 30 ? x.ok * 0.3 : 0),
    d: x => `${x.ok} bonnes réponses. Une vraie machine à calculer.`
  },
  {
    id: 'friture',
    n: 'Roi de la friture',
    s: x => (x.fish >= 7 ? x.fish * 1.5 : 0),
    d: x => `${x.fish} poissons attrapés à la main. Ça sent la friture.`
  },
  {
    id: 'ecope',
    n: 'Écopeur de compétition',
    s: x => (x.bail >= 4 ? x.bail * 2 : 0),
    d: x => `${x.bail} seaux vidés pendant la tempête. Il a fini trempé.`
  },
  {
    id: 'encre',
    n: 'Canard à l’encre',
    s: x => (x.ink >= 3 ? x.ink * 2.5 : 0),
    d: x => `Taché d’encre ${x.ink} fois par la pieuvre. Même pas peur.`
  },
  {
    id: 'bouees',
    n: 'Ceinture de bouées',
    s: x => (x.blk >= 2 ? x.blk * 3 : 0),
    d: x => `${x.blk} bouées ont éclaté sur lui à la place du radeau. Pop !`
  },
  {
    id: 'aimant',
    n: 'Aimant à rochers',
    s: x => (x.hit >= 3 ? x.hit * 1.6 : 0),
    d: x => `A pris ${x.hit} chocs dans le bec… et le radeau flotte encore !`
  },
  {
    id: 'diplomate',
    n: 'Grand diplomate',
    s: x => (x.vchg >= 2 ? x.vchg * 3.5 : 0),
    d: x => `A changé d’avis ${x.vchg} fois pour suivre l’autre. La paix avant tout.`
  },
  {
    id: 'tetu',
    n: 'Capitaine têtu',
    s: (x, y) => (x.vfirst >= 4 && y.vchg >= 1 ? x.vfirst * 1.5 + y.vchg * 2 : 0),
    d: x => `A choisi la route en premier ${x.vfirst} fois. C’est lui qui tient la carte.`
  },
  {
    id: 'grace',
    n: 'Coup de grâce',
    s: x => (x.fin1 ? 5 : 0),
    d: () => 'Le premier à frapper pendant le coup final. Bim !'
  },
  {
    id: 'chance',
    n: 'Porte-bonheur',
    s: () => 1,
    d: () => 'Le radeau est arrivé grâce à sa bonne étoile. Coin coin.'
  },
  {
    id: 'supporter',
    n: 'Supporter officiel',
    s: () => 0.5,
    d: () => 'A encouragé l’équipage du début à la fin.'
  }
];
const DT = [
  {
    id: 'rescapes',
    n: 'Les Rescapés',
    s: S => (S.wk ? 20 + S.wk : 0),
    d: S =>
      S.wk > 1
        ? `${S.wk} naufrages, ${S.wk} réparations… et la victoire !`
        : 'Naufragés, réparés… et vainqueurs !'
  },
  {
    id: 'intact',
    n: 'Radeau de compétition',
    s: S => (S.pl >= plMax() ? 16 : 0),
    d: () => 'Pas une planche perdue. Le chantier naval est fier de vous.'
  },
  {
    id: 'ames',
    n: 'Âmes sœurs',
    s: S => (S.syn >= 3 ? S.syn * 3 : 0),
    d: S => `${S.syn} synchros : vous répondez en même temps, c’est louche.`
  },
  {
    id: 'couple',
    n: 'Vieux couple',
    s: S => (S.dis >= 3 ? S.dis * 3 : 0),
    d: S => `${S.dis} disputes sur la route… et toujours sur le même radeau.`
  },
  {
    id: 'coffre',
    n: 'Casseurs de coffre',
    s: S => (S.chb >= 2 ? S.chb * 4 : 0),
    d: S => `Il a fallu ${S.chb + 1} essais pour ouvrir le coffre. Mais il est ouvert !`
  },
  {
    id: 'pirates',
    n: 'Pirates millionnaires',
    s: S => (S.gold >= 100 ? 12 : 0),
    d: S => `${S.gold} pièces dans les poches. Ça brille.`
  },
  { id: 'equipage', n: 'Équipage soudé', s: () => 1, d: () => 'Deux canards, un radeau, zéro abandon.' }
];
function awardTrophies() {
  const st = S.st,
    pairs = [];
  for (const r of ['h', 'g'])
    for (const t of PT) {
      const v = t.s(st[r], st[other(r)]);
      if (v > 0) pairs.push({ r, t, v });
    }
  pairs.sort((a, b) => b.v - a.v);
  const out = {};
  for (const p of pairs)
    if (!out[p.r] && !Object.values(out).some(x => x.id === p.t.id))
      out[p.r] = { id: p.t.id, d: p.t.d(st[p.r]) };
  const du = DT.map(t => ({ t, v: t.s(S) }))
    .filter(x => x.v > 0)
    .sort((a, b) => b.v - a.v)[0].t;
  out.duo = { id: du.id, d: du.d(S) };
  return out;
}
const troName = id => (PT.find(t => t.id === id) || DT.find(t => t.id === id) || { n: '' }).n;
// la coupe en or, avec un ou deux canards dorés qui gardent leur chapeau
function trophySVG(ducks, band, dim) {
  const dk =
    ducks.length > 1
      ? ducks
          .map(
            (d, i) =>
              `<g transform="translate(${i ? 63 : 37} 58) scale(1.15)">${Duck.body({ ...d, c: 'or' }, !i)}</g>`
          )
          .join('')
      : `<g transform="translate(50 58) scale(1.45)">${Duck.body({ ...ducks[0], c: 'or' }, false)}</g>`;
  return `<svg viewBox="0 0 100 122" aria-hidden="true"${dim ? ' class="dim"' : ''}><defs><linearGradient id="tgold" x1="0" x2="1"><stop offset="0" stop-color="#FFE99A"/><stop offset=".45" stop-color="#FFC933"/><stop offset="1" stop-color="#D99A00"/></linearGradient></defs>
    <path d="M31 64c-13 0-15 16-1 18M69 64c13 0 15 16 1 18" fill="none" stroke="#D99A00" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M26 58h48c0 20-10 31-24 31S26 78 26 58z" fill="url(#tgold)" stroke="#9A6A12" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M33 63c1 9 5 15 11 18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <rect x="44" y="88" width="12" height="9" fill="#E0A800" stroke="#9A6A12" stroke-width="1.2"/><rect x="31" y="96" width="38" height="7" rx="2" fill="url(#tgold)" stroke="#9A6A12" stroke-width="1.2"/>
    <rect x="23" y="103" width="54" height="16" rx="3" fill="#7A5228" stroke="#4E3418" stroke-width="1.4"/><rect x="32" y="107" width="36" height="8" rx="2" fill="${band}" stroke="#4E3418" stroke-width=".8"/>
    ${dk}<g fill="#FFF6C8">${[
      [14, 30, 3],
      [86, 40, 2.4],
      [80, 14, 2],
      [18, 74, 2]
    ]
      .map(
        ([x, y, r]) =>
          `<path d="M${x} ${y - r * 2}l${r * 0.5} ${r * 1.5} ${r * 1.5} ${r * 0.5}-${r * 1.5} ${r * 0.5}-${r * 0.5} ${r * 1.5}-${r * 0.5}-${r * 1.5}-${r * 1.5}-${r * 0.5} ${r * 1.5}-${r * 0.5}z"/>`
      )
      .join('')}</g></svg>`;
}
function troCard(id, d, who, svg) {
  return `<div class="tro">${svg}<div><small>${esc(who)}</small><b>${esc(troName(id))}</b><span>${esc(d)}</span></div></div>`;
}

// ---------- fin ----------
function showWin() {
  if (OVER) return;
  OVER = true;
  const o = other(ME),
    missed = L ? [...L.miss.values()] : [],
    first = !ST.done[S.riv];
  const T = S.tro || awardTrophies();
  for (const id of [T[ME].id, T.duo.id]) ST.tro[id] = (ST.tro[id] || 0) + 1;
  Duck.earn(S.gold);
  ST.done[S.riv] = (ST.done[S.riv] || 0) + 1;
  saveST();
  if (S.st[ME].ok) appDay('radeau');
  const tros = `<h3 class="troh">Les trophées du radeau</h3><div class="tros">${[ME, o].map(r => troCard(T[r].id, T[r].d, r === ME ? 'Toi' : S.nm[r], trophySVG([skinOf(r)], COL[r].c))).join('')}</div>
    ${troCard(T.duo.id, T.duo.d, 'Pour vous deux', trophySVG([skinOf('h'), skinOf('g')], '#fff'))}`;
  setTimeout(() => sfx('chest'), 900);
  sfx('win');
  const unlock = first && S.riv < RIV.length - 1;
  $('overBox').innerHTML =
    `<svg class="ovs" viewBox="0 0 140 96" aria-hidden="true">${heroArt(true)}</svg><h2 class="res" id="resT">Rivière terminée !</h2>
    <p class="resp">${esc(K[RIV[S.riv].boss].t)} est ${RIV[S.riv].boss === 'octo' ? 'vaincue' : 'vaincu'}. Le radeau arrive avec <b>${S.pl} planche${S.pl > 1 ? 's' : ''}</b>.<br>Tu gagnes <span class="gold">${coin()} ${S.gold}</span> pièces pour ton canard (dans l’app et au chantier naval).</p>
    ${unlock ? `<p class="note" style="text-align:center">Nouvelle rivière débloquée : <b>${esc(RIV[S.riv + 1].n)}</b></p>` : ''}
    ${tros}
    <table class="tbl"><tr><th></th><th>Toi</th><th>${esc(S.nm[o])}</th></tr>
      <tr><td>Bonnes réponses</td><td>${S.st[ME].ok}</td><td>${S.st[o].ok}</td></tr>
      <tr><td>Erreurs</td><td>${S.st[ME].bad}</td><td>${S.st[o].bad}</td></tr>
      <tr><td>Coups de main</td><td>${S.st[ME].help}</td><td>${S.st[o].help}</td></tr></table>
    <div class="rev">${
      missed.length
        ? `<h3>À revoir</h3><p>Ces calculs reviendront dans ton entraînement.</p><div class="chips">${missed
            .slice(0, 12)
            .map(q => `<span>${qFull(q).replace(/<\/?b>/g, '')}</span>`)
            .join('')}</div>`
        : '<h3>Aucune erreur de ton côté !</h3><p>Tous tes calculs étaient justes. Bravo.</p>'
    }</div>
    <div class="row"><button class="btn btn2" id="ovMenu">Menu</button>${MODE === 'guest' ? `<button class="btn" disabled>${esc(S.nm[o])} relance…</button>` : '<button class="btn" id="ovAgain">Rejouer</button>'}</div>`;
  $('over').classList.add('on');
}
$('overBox').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  audioOn();
  sfx('tap');
  if (b.id === 'ovMenu') {
    if (MODE === 'host' || MODE === 'guest') {
      netSend('quit', {});
      leaveRoom();
    }
    toMenu();
  } else if (b.id === 'ovAgain') {
    if (MODE === 'solo') startSolo();
    else if (MODE === 'host') hostStart();
  }
});
function partnerLeft(msg) {
  if (!S || $('over').classList.contains('on')) return;
  OVER = true;
  $('overBox').innerHTML =
    `<h2 class="res" id="resT">Aventure interrompue</h2><p class="resp">${esc(msg)}</p><button class="btn" id="ovMenu">Menu</button>`;
  $('over').classList.add('on');
  leaveRoom();
}
