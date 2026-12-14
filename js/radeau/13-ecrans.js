// Écrans : menu, chantier naval, entrée dans la partie et retour au menu.

const show = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
function heroArt(small, sail = ST.sail) {
  return `<ellipse cx="70" cy="${small ? 80 : 92}" rx="${small ? 66 : 72}" ry="12" fill="#4FA3E3" opacity=".35"/>
  <g transform="translate(70 ${small ? 76 : 86}) scale(${small ? 0.78 : 0.9})">${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${(i - 3) * 15}" r="8" fill="#C98F52" stroke="#7A5228" stroke-width="1.3"/><circle cx="${(i - 3) * 15}" r="2" fill="#9B6A38"/>`).join('')}
  <path d="M-52-3h104" stroke="#8A6236" stroke-width="2.5" stroke-linecap="round"/><g transform="translate(0 -4) scale(1.3)">${sailSVG(sail, 1)}</g>
  <g transform="translate(-24 -8) scale(1.5)">${duckSVG('h', true, Duck.skin())}</g><g transform="translate(24 -8) scale(1.5)">${duckSVG('g', false, GUEST0)}</g></g>`;
}
const unlocked = i => i === 0 || !!ST.done[i - 1];
function renderMenu() {
  $('heroArt').innerHTML = heroArt(false);
  $('lvls').innerHTML = Object.entries(LV)
    .map(
      ([k, v], i) =>
        `<button data-lv="${k}" class="${ST.lvl === k ? 'on' : ''}" aria-pressed="${ST.lvl === k}"><svg viewBox="-16 -40 34 42" aria-hidden="true">${duckSVG('h', false, { c: 'jaune', h: ['', 'marin', 'pirate'][i] })}</svg>${v.n}</button>`
    )
    .join('');
  $('lvd').textContent =
    RD_OP === 'x'
      ? LV[ST.lvl].d
      : `${OPNAME[RD_OP]} : les calculs suivent ton parcours. ${LV[ST.lvl].T + 4} secondes par rocher.`;
  if (!unlocked(ST.riv)) ST.riv = 0;
  $('rivs').innerHTML = RIV.map((r, i) => {
    const u = unlocked(i);
    return `<button class="riv${ST.riv === i ? ' sel' : ''}${u ? '' : ' lock'}" data-riv="${i}" ${u ? '' : 'disabled'}>${icon(r.boss)}<div>${r.n}<small>${u ? `${K[r.boss].t}${ST.done[i] ? ` · terminée ${ST.done[i]} fois` : ''}` : `Termine « ${RIV[i - 1].n} » pour la débloquer`}</small></div></button>`;
  }).join('');
  $('toShop').innerHTML = `Le chantier naval <span class="gold">${coin()} ${Duck.coins()}</span>`;
}
$('lvls').addEventListener('click', e => {
  const b = e.target.closest('[data-lv]');
  if (!b) return;
  audioOn();
  sfx('tap');
  ST.lvl = b.dataset.lv;
  saveST();
  renderMenu();
});
$('rivs').addEventListener('click', e => {
  const b = e.target.closest('[data-riv]');
  if (!b || b.disabled) return;
  audioOn();
  sfx('tap');
  ST.riv = +b.dataset.riv;
  saveST();
  renderMenu();
});
const UPG = {
  hull: {
    n: 'Coque renforcée',
    d: '+1 planche sur le radeau. S’ajoute à celle de ton coéquipier.',
    cost: [15, 30, 50],
    ic: '<rect x="3" y="12" width="24" height="7" rx="3.5" fill="#C98F52" stroke="#7A5228" stroke-width="1.3"/><rect x="3" y="19" width="24" height="7" rx="3.5" fill="#B57A40" stroke="#7A5228" stroke-width="1.3"/><path d="M15 3v8M11 7h8" stroke="#3FA45B" stroke-width="2.6" stroke-linecap="round"/>'
  },
  pad: {
    n: 'Pagaie légère',
    d: '+1 seconde sur chacun de tes rochers, vagues et attaques.',
    cost: [12, 25, 40],
    ic: '<path d="M6 25L21 8" stroke="#8A6236" stroke-width="3" stroke-linecap="round"/><ellipse cx="23" cy="6" rx="4" ry="6.5" transform="rotate(42 23 6)" fill="#B57A40" stroke="#7A5228" stroke-width="1.2"/><circle cx="9" cy="9" r="5" fill="#fff" stroke="#2F6FD0" stroke-width="1.6"/><path d="M9 6v3l2 1.4" stroke="#2F6FD0" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
  },
  buoy: {
    n: 'Bouées gonflées',
    d: 'Quand tu aides ton coéquipier, il gagne 1 seconde de plus.',
    cost: [10, 20, 35],
    ic: '<circle cx="15" cy="15" r="10" fill="none" stroke="#fff" stroke-width="6"/><circle cx="15" cy="15" r="10" fill="none" stroke="#E8504A" stroke-width="6" stroke-dasharray="7.8 7.9"/><circle cx="15" cy="15" r="13" fill="none" stroke="#9E2E22" stroke-width="1"/>'
  },
  eye: {
    n: 'Longue-vue',
    d: 'Les « ? » de la carte sont dévoilés, pour vous deux.',
    cost: [25],
    ic: '<path d="M4 20l16-9 3 5-16 9z" fill="#C9843A" stroke="#6E4114" stroke-width="1.3" stroke-linejoin="round"/><path d="M20 11l3-1.6 3 5-3 1.6z" fill="#F4C24D" stroke="#9A6A12" stroke-width="1.2"/><circle cx="25" cy="8" r="3" fill="#BFE3FA" stroke="#2F6FD0" stroke-width="1.2"/>'
  }
};
function renderShop() {
  const g = Duck.coins(),
    price = c => `<span class="buy-c">${coin()} ${c}</span>`;
  $('shopBox').innerHTML =
    `<svg class="prev" viewBox="0 0 140 110" aria-hidden="true">${heroArt(true)}</svg><p class="bank">${coin()} ${g}</p>
    <h2 class="sec">Améliorations</h2>
    ${Object.entries(UPG)
      .map(([k, u]) => {
        const lv = ST.up[k] | 0,
          mx = u.cost.length,
          c = u.cost[lv];
        return `<div class="upg"><svg viewBox="0 0 30 30" aria-hidden="true">${u.ic}</svg><div><b>${u.n}</b><small>${u.d}</small>${mx > 1 ? `<span class="lvp">${u.cost.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
      ${lv >= mx ? '<span class="buy max">✓</span>' : `<button class="buy" data-up="${k}" ${g < c ? 'disabled' : ''} aria-label="Acheter ${u.n} pour ${c} pièces">${coin()} ${c}</button>`}</div>`;
      })
      .join('')}
    <p class="note" style="margin-top:14px">Les chapeaux, lunettes et couleurs de ton canard se choisissent maintenant dans l’app : <b>Mon canard</b>. Ils te suivent dans tous les jeux.</p>
    <h2 class="sec">Voiles</h2>
    <div class="grid3">${Object.entries(SAILS)
      .map(([id, s]) => {
        const own = !s.c || ST.own.includes('s:' + id),
          on = ST.sail === id;
        return `<button class="cos${on ? ' on' : ''}" data-sail="${id}" ${!own && g < s.c ? 'disabled' : ''}><svg viewBox="-12 -52 40 56" aria-hidden="true">${sailSVG(id, 1)}</svg>${s.n}<span class="pr${own ? ' ok' : ''}">${own ? (on ? 'hissée' : 'à toi') : coin() + ' ' + s.c}</span></button>`;
      })
      .join('')}</div>
    <p class="note">Sur le radeau, la voile hissée est celle de celui qui crée le salon.</p>
    <h2 class="sec" style="margin-top:14px">Ta vitrine de trophées · ${Object.keys(ST.tro).length} / ${PT.length + DT.length}</h2>
    <div class="grid3 vit">${[...PT.map(t => [t, 0]), ...DT.map(t => [t, 1])]
      .map(([t, duo]) => {
        const n = ST.tro[t.id] | 0;
        return `<div class="cos${n ? '' : ' off'}">${trophySVG(duo ? [Duck.skin(), GUEST0] : [Duck.skin()], n ? (duo ? '#fff' : COL.h.c) : '#DCD2BE', !n)}${n ? esc(t.n) : '???'}<span class="pr ok">${n ? (n > 1 ? '×' + n : 'gagné') : ''}</span></div>`;
      })
      .join('')}</div>`;
}
$('shopBox').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  audioOn();
  if (b.dataset.up) {
    const k = b.dataset.up,
      u = UPG[k],
      lv = ST.up[k] | 0,
      c = u.cost[lv];
    if (c == null || !Duck.spend(c)) return;
    ST.up[k] = lv + 1;
    sfx('buy');
  } else if (b.dataset.sail != null) {
    const id = b.dataset.sail,
      s = SAILS[id],
      own = !s.c || ST.own.includes('s:' + id);
    if (!own) {
      if (!Duck.spend(s.c)) return;
      ST.own.push('s:' + id);
      sfx('buy');
    } else sfx('tap');
    ST.sail = id;
  }
  saveST();
  renderShop();
});
$('toShop').onclick = () => {
  audioOn();
  sfx('tap');
  renderShop();
  show('shop');
};
$('shopBack').onclick = () => {
  renderMenu();
  show('menu');
};
function prefs() {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
}
function enterGame() {
  OVER = false;
  $('over').classList.remove('on');
  PREV = null;
  L = null;
  for (const k in FT) delete FT[k];
  RECENT = [];
  show('game');
  sceneWH = '';
  buildScene();
  onState();
  renderPanel();
}
function startSolo() {
  prefs();
  MODE = 'solo';
  ME = 'h';
  BOT.seen = '';
  clearTimeout(BOT.t);
  clearTimeout(BOT.t2);
  S = newState(
    { h: appName() || 'Toi', g: 'Plume' },
    { h: ST.lvl, g: BOT.lv },
    { h: myGear(), g: { up: { hull: 0, pad: 0, buoy: 0, eye: 0 }, skin: PLUME, sail: '' } },
    ST.riv
  );
  enterGame();
  botThink();
}
function toMenu() {
  MODE = null;
  S = null;
  L = null;
  clearTimeout(BOT.t);
  clearTimeout(BOT.t2);
  clearTimeout(clearT);
  clearTimeout(hostT);
  OVER = false;
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('solo').onclick = () => {
  audioOn();
  startSolo();
};
$('duo').onclick = () => {
  audioOn();
  openNet();
};
$('quit').onclick = () => {
  if (MODE === 'host' || MODE === 'guest') {
    if (!confirm('Quitter l’aventure ? Ton coéquipier sera prévenu.')) return;
    netSend('quit', {});
    leaveRoom();
  }
  toMenu();
};
// la scène se redessine quand sa taille change (le panneau du bas change de hauteur selon l'étape)
let sceneWH = '';
new ResizeObserver(() => {
  const r = $('scene').getBoundingClientRect();
  if (!r.width || !r.height) return;
  const k = Math.round(r.width) + 'x' + Math.round(r.height);
  if (k === sceneWH) return;
  sceneWH = k;
  if (S || MODE) buildScene();
}).observe($('scene'));
