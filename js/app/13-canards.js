// Dessins des canards de course et écran « Mon canard » (essayer, acheter, porter).

const shade = (hex, f) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * f)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
// un canard en plastique de la couleur du joueur, qui nage vers la droite
// le canard d'un coureur : son skin (envoyé par le salon), sinon un canard de sa couleur
function racerDuck(p) {
  const k = p.id === R.me ? Duck.skin() : p.skin || (R.skins && R.skins[p.id]) || null;
  return k ? Duck.icon(k, { flip: false, cls: 'rd', vb: '-17 -41 36 43' }) : horseSVG(p.color);
}
function horseSVG(c) {
  const d = shade(c, 0.82);
  return `<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M7 25q-5-8 3-11 2 5 5 8z" fill="${c}"/><ellipse cx="26" cy="29" rx="19" ry="10.5" fill="${c}"/><circle cx="39" cy="15" r="10" fill="${c}"/>
  <path d="M48 15q8-2 9 2-4 4-10 1z" fill="#FF8A3D"/><circle cx="41.5" cy="12.5" r="2.4" fill="#fff"/><circle cx="42" cy="12.6" r="1.4" fill="#1F2430"/>
  <path d="M15 28q9-6 16 1-7 7-16-1z" fill="${d}"/><ellipse cx="35" cy="9.5" rx="2.4" ry="1.4" fill="#fff" opacity=".6"/>
  <path d="M3 40q5-3 10 0t10 0 10 0 10 0 10 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`;
}
const DUCK = (c = '#FFC933', d = '#F2B200') =>
  `<path d="M8 41q-3-11 6-13 2 7 5 11z" fill="${c}"/><ellipse cx="31" cy="44" rx="23" ry="13" fill="${c}"/><circle cx="40" cy="25" r="13" fill="${c}"/><path d="M51 25q9-2 10 2-4 5-11 2z" fill="#FF8A3D"/><circle cx="43" cy="22" r="2.3" fill="#1F2430"/><path d="M20 43q10-7 18 1-8 8-18-1z" fill="${d}"/><ellipse cx="35" cy="18" rx="3" ry="2" fill="#fff" opacity=".7"/>`;
const LOGO = {
  duck: `<g transform="translate(8 6)">${DUCK()}</g>`,
  bulles: `<circle cx="40" cy="40" r="36" fill="#4FA3E3"/>
    <path d="M4 46q9-5 18 0t18 0 18 0 18-1v2a36 36 0 0 1-72 0z" fill="#2F6FD0"/>
    <circle cx="36" cy="43" r="15" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="2.6"/><path d="M27 37a10 10 0 0 1 7-5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M31 38l10 10M41 38L31 48" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="55" cy="27" r="7.5" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="2.2"/><circle cx="53" cy="25" r="1.8" fill="#fff"/>
    <circle cx="56" cy="50" r="4.5" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="2"/>`,
  peche: `<circle cx="40" cy="40" r="36" fill="#BFE9DD"/><path d="M4 44q9-5 18 0t18 0 18 0 18-1v2a36 36 0 0 1-72 0z" fill="#3FA6A8"/>
    <path d="M50 8Q61 16 61 32" fill="none" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/><path d="M61 32v12" stroke="#fff" stroke-width="1.6"/>
    <g transform="translate(13 41) scale(.52)"><path d="M18 31L1 12q5 19 0 38z" fill="#E07B1F"/><path d="M36 11q14-14 30-1z" fill="#E07B1F"/><ellipse cx="51" cy="31" rx="37" ry="23" fill="#FF9F43"/><circle cx="77" cy="24" r="5" fill="#fff"/><circle cx="78.2" cy="24" r="2.8" fill="#1F2430"/></g>
    <circle cx="38" cy="57" r="8.5" fill="#fff"/><text x="38" y="61.5" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#1F2430">7</text>`,
  phare: `<circle cx="40" cy="40" r="36" fill="#22336b"/><path d="M40 27L6 15v24zM40 27l34-12v24z" fill="#FFE27A" opacity=".5"/>
    <path d="M4 60q9-4 18 0t18 0 18 0 18 0v4a36 36 0 0 1-72 0z" fill="#2F6FD0"/>
    <path d="M32 64l3-30h10l3 30z" fill="#F4EFE3" stroke="#1f2a44" stroke-width="1.6" stroke-linejoin="round"/><path d="M33 56l.8-8h12.4l.8 8zM34.5 42l.5-6h10l.5 6z" fill="#E8504A"/>
    <rect x="35" y="21" width="10" height="9" rx="1.5" fill="#FFE27A" stroke="#1f2a44" stroke-width="1.6"/><path d="M33 21l7-6 7 6z" fill="#E8504A" stroke="#1f2a44" stroke-width="1.6" stroke-linejoin="round"/>`,
  clash: `<circle cx="40" cy="40" r="36" fill="#FFC933"/><path d="M40 4a36 36 0 0 1 0 72z" fill="#2B2F3A"/>
    <g stroke="#fff" stroke-width="4.4" stroke-linecap="round"><path d="M24 56L54 26"/><path d="M56 56L26 26"/></g>
    <circle cx="40" cy="41" r="8" fill="#FF8A3D" stroke="#fff" stroke-width="2.4"/>`,
  race: `<circle cx="40" cy="40" r="36" fill="#BFE3FA"/><path d="M4 50q9-5 18 0t18 0 18 0 18 0v2a36 36 0 0 1-72 0z" fill="#7FB2F0"/>
    <path d="M58 14v24" stroke="#1F2430" stroke-width="2" stroke-linecap="round"/><path d="M58 14h12v9H58z" fill="#fff" stroke="#1F2430" stroke-width="1.4"/><path d="M58 14h4v3h-4zM66 14h4v3h-4zM62 17h4v3h-4zM58 20h4v3h-4zM66 20h4v3h-4z" fill="#1F2430"/>
`
};
// la bienvenue : la ligne d'arrivée, avec ton canard
const raceLogo = () =>
  LOGO.race + Duck.icon(Duck.skin()).replace('<svg ', '<svg x="9" y="12" width="40" height="50" ');
// ton canard (sa couleur, son chapeau…) sur l'eau, pour féliciter : la fin d'une séance, le podium, la bienvenue.
// joy : les yeux plissés de bonheur (sinon ses yeux habituels)
function happyDuck(joy = true) {
  let d = Duck.icon(Duck.skin());
  if (joy)
    d = d.replace(
      /<ellipse cx="6\.5" cy="-23\.1"[^>]*\/><ellipse cx="7\.1" cy="-22\.8"[^>]*fill="([^"]+)"\/><circle cx="6\.6"[^>]*\/><circle cx="7\.7"[^>]*\/>(?:<[^>]*data-ey[^>]*\/>)*/,
      (m, c) =>
        `<path d="M4.2-22.3q2.6-3.6 5.2 0" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`
    );
  return `<path d="M4 66q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="#7FB2F0" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="16" r="4" fill="none" stroke="#7FB2F0" stroke-width="1.8"/><circle cx="21" cy="7" r="2.6" fill="none" stroke="#7FB2F0" stroke-width="1.6"/>${d.replace('<svg ', '<svg x="15" y="3" width="52" height="65" ')}`;
}
function paintLogos(joy = true) {
  document
    .querySelectorAll('[data-logo]')
    .forEach(
      s =>
        (s.innerHTML =
          s.dataset.logo === 'happy'
            ? happyDuck(joy)
            : s.dataset.logo === 'race'
              ? raceLogo()
              : LOGO[s.dataset.logo])
    );
  $('podLaurel').innerHTML = happyDuck();
}
paintLogos();

// ---------- Mon canard : essayer, acheter, porter ----------
let WD = { cat: 'c', sel: null };
// les pastilles du haut (accueil, Réviser, Jeux, Progrès) : tes pièces et ta série de jours
function renderCoins() {
  const n = Duck.coins();
  document.querySelectorAll('[data-coins]').forEach(b => {
    b.innerHTML = Duck.coinSVG() + n;
    b.setAttribute('aria-label', `${n} pièces : mon canard`);
  });
}
function renderStreak() {
  document.querySelectorAll('[data-streak]').forEach(p => {
    p.className = 'streak' + (doneToday() ? '' : ' off');
    p.innerHTML = flameSVG() + liveStreak();
  });
}
let ctT = 0;
function coinToast(n, why) {
  const t = $('ctoast');
  t.innerHTML = `${Duck.coinSVG()}<span>${why} : +${n} pièce${n > 1 ? 's' : ''}</span>`;
  t.classList.add('on');
  sfx('coin');
  clearTimeout(ctT);
  ctT = setTimeout(() => t.classList.remove('on'), 2600);
  renderCoins();
}
// un habit mérité (audit v93) : il arrive dans Mon canard
function meritToast([cat, id]) {
  const it = Duck.CAT.find(x => x[0] === cat)[2][id],
    t = $('ctoast');
  t.innerHTML = `${Duck.icon({ ...Duck.skin(), [cat]: id })}<span>Mérité : ${esc(it.n)}&nbsp;!</span>`;
  t.classList.add('on');
  sfx('perfect');
  clearTimeout(ctT);
  ctT = setTimeout(() => t.classList.remove('on'), 3200);
}
// le rayon ouvert, l'habit essayé (null : rien), l'écran d'où l'on vient (pour la flèche retour)
let duckFrom = 'home';
$('duckBack').onclick = () => go(duckFrom);
const lockSVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
function renderWard() {
  const sk = Duck.skin(),
    cat = WD.cat,
    list = Duck.CAT.find(x => x[0] === cat)[2],
    sel = WD.sel,
    coins = Duck.coins();
  const tryOn = sel != null ? { ...sk, [cat]: sel } : sk;
  $('dkBig').innerHTML = Duck.body(tryOn);
  // les chiffres : pièces, habits à toi sur le total, pièces gagnées depuis le début
  let all = 0,
    mine = 0;
  for (const [k, , o] of Duck.CAT)
    for (const id of Object.keys(o).filter(id => id !== 'nat' || sk.d)) {
      all++;
      if (Duck.owns(k, id)) mine++;
    }
  $('dkBank').innerHTML = Duck.coinSVG(22) + coins;
  $('dkOwn').innerHTML = `${mine}<small>/${all}</small>`;
  $('dkEarn').textContent = Math.max(Duck.earned(), coins);
  // il grandit avec tes jours de séance depuis l'éclosion (js/duck.js : GROW)
  const g = Duck.stage(),
    G = Duck.genes(sk.d),
    n = S.hatch ? S.days.filter(d => d >= S.hatch).length : 0,
    left = g < 2 ? Duck.GROW[g] - n : 0;
  $('dkAge').hidden = !G;
  if (G)
    $('dkAge').innerHTML =
      `<b>${Duck.STNAME[g]} n°&nbsp;${G.no}</b>` +
      (left > 0
        ? ` · encore ${left} jour${left > 1 ? 's' : ''} joué${left > 1 ? 's' : ''} pour grandir`
        : '');
  $('dkTabs').innerHTML = Duck.CAT.map(
    ([k, n]) =>
      `<button role="tab" aria-selected="${k === cat}" data-dc="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`
  ).join('');
  // « Ta couleur » (celle de ton œuf) n'existe que pour un canard qui a son ADN
  const items = (cat === 'c' ? [] : [['', { n: 'Rien', p: 0 }]]).concat(
    Object.entries(list).filter(([id]) => id !== 'nat' || sk.d)
  );
  $('dkGrid').innerHTML = items
    .map(([id, it]) => {
      const own = Duck.owns(cat, id),
        worn = sk[cat] === id,
        on = sel === id,
        tag = own
          ? `<span class="pr ok">${worn ? 'Porté' : 'À toi'}</span>`
          : it.x
            ? `<span class="pr ex">${lockSVG}À mériter</span>`
            : `<span class="pr${coins < it.p ? ' far' : ''}">${Duck.coinSVG(14)}${it.p}</span>`;
      return `<button class="dkit${worn ? ' worn' : ''}${on ? ' sel' : ''}${own ? '' : ' lockd'}" data-di="${id}" aria-pressed="${worn || on}">${Duck.icon({ ...sk, [cat]: id }, { cls: 'p' })}<span class="nm">${esc(it.n)}</span>${tag}</button>`;
    })
    .join('');
  const b = $('dkBtn'),
    it = sel != null ? (sel === '' ? { n: 'Rien', p: 0 } : list[sel]) : null;
  // rien d'essayé : un conseil sous la grille ; un habit essayé : son nom sur la bannière, le bouton en bas
  $('dkHint').hidden = sel != null;
  $('dkDock').hidden = sel == null;
  $('dkTry').hidden = sel == null;
  if (it) $('dkTry').textContent = 'Essai : ' + it.n;
  if (sel == null) {
    b.dataset.a = '';
  } else if (it.x) {
    // à mériter (audit v93) : il ne s'achète pas ; la condition et où tu en es
    const m = Duck.merit(cat, sel);
    b.textContent = m
      ? `À mériter : ${m.n.replace(/\.$/, '')} (${m.have}/${m.need})`
      : `Bats ${it.x} dans Clash`;
    b.disabled = true;
    b.dataset.a = '';
  } else {
    b.innerHTML =
      coins >= it.p
        ? `Acheter pour ${Duck.coinSVG(22)} ${it.p}`
        : `Il te manque ${it.p - coins} pièce${it.p - coins > 1 ? 's' : ''}`;
    b.disabled = coins < it.p;
    b.dataset.a = 'buy';
  }
}
$('dkTabs').onclick = e => {
  const b = e.target.closest('[data-dc]');
  if (!b) return;
  sfx('tap');
  WD = { cat: b.dataset.dc, sel: null };
  renderWard();
};
$('dkGrid').onclick = e => {
  const b = e.target.closest('[data-di]');
  if (!b) return;
  sfx('tap');
  const id = b.dataset.di;
  // un habit déjà à toi : on le porte tout de suite ; sinon on l'essaie
  if (Duck.owns(WD.cat, id)) {
    Duck.wear(WD.cat, id);
    WD.sel = null;
  } else WD.sel = WD.sel === id ? null : id;
  renderWard();
};
$('dkBtn').onclick = () => {
  const a = $('dkBtn').dataset.a,
    { cat, sel } = WD;
  if (!a || sel == null) return;
  if (a === 'buy') {
    if (!Duck.buy(cat, sel)) return;
    sfx('win');
  } else sfx('tap');
  Duck.wear(cat, sel);
  WD.sel = null;
  renderWard();
  renderCoins();
};
