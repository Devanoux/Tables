// Écrans : lancement d'une partie, retour au menu, écran de fin.

const DARK = matchMedia('(prefers-color-scheme: dark)');
function themeBar() {
  const m = $('menu').classList.contains('on');
  document.querySelector('meta[name="theme-color"]').content = m
    ? DARK.matches
      ? '#000000'
      : '#ffffff'
    : '#F6F2EA';
}
function show(id, on) {
  $(id).classList.toggle('on', on);
  if (id === 'menu') themeBar();
}
function paintFoe() {
  const k = G && G.co ? foeK(G.co.inf) : G && G.net && DK.opp ? foeSkin(DK.opp) : foeSkin(DK.bot);
  $('avE').innerHTML = k
    ? `${Duck.DEFS}<g transform="translate(19 38) scale(.95)">${Duck.body(k, true)}</g>`
    : shieldSVG(TEAM.b.c, TEAM.b.d);
}
function startGame(net) {
  audioOn();
  DK.me = Duck.skin();
  if (net === 'guest') netSend('skin', { k: Duck.pack(DK.me) });
  mode = 'play';
  paused = false;
  $('app').classList.remove('menu');
  for (const o of ['menu', 'over', 'pause', 'net', 'boss']) show(o, false);
  newGame(false, net);
  $('app').classList.toggle('coop', !!G.co);
  U = {};
  $('eName').textContent = G.co
    ? `${G.co.inf.foe.s || G.co.inf.foe.n}\nniveau ${G.co.lvl}`
    : net
      ? NET.oppName
      : ST.diff === 'adapt'
        ? 'Bot à ton rythme'
        : 'Bot ' + DIFF[ST.diff].name;
  closePad();
  paintFoe();
  banner(
    G.co && G.co.inf.mod
      ? `${MODS[G.co.inf.mod].n} !`
      : G.co
        ? G.myLane >= 0 && G.net
          ? `Tu défends à ${G.myLane ? 'droite' : 'gauche'} !`
          : `Niveau ${G.co.lvl} !`
        : "À l'attaque !"
  );
}
function toMenu() {
  mode = 'menu';
  closePad();
  CO = null;
  NET.coop = false;
  $('app').classList.add('menu');
  $('app').classList.remove('coop');
  for (const o of ['over', 'pause', 'net', 'boss']) show(o, false);
  show('menu', true);
  renderDiff();
  newGame(true);
}
function showOver() {
  mode = 'over';
  const P = G.p.crowns,
    E = G.e.crowns,
    foe = G.net ? NET.oppName : 'du bot';
  let res, why;
  let stars = 0,
    newSt = 0,
    prize = null;
  if (G.co) {
    const C = G.co,
      nm = C.inf.foe.n,
      S = ST.story,
      l = C.lvl;
    if (G.lost || G.forfeit) {
      res = 'draw';
      why = G.lost || G.forfeit.replace('a abandonné', 'a quitté la partie');
    } else if (C.res === 'win') {
      res = 'win';
      // les étoiles : gagner, ne perdre aucun château, 85 % de calculs justes
      const L = G.log,
        acc = L.length ? L.filter(x => x.ok).length / L.length : 0;
      stars =
        1 + (G.towers.some(o => o.side === 'p' && !o.alive) ? 0 : 1) + (L.length >= 5 && acc >= 0.85 ? 1 : 0);
      const old = S.stars[l] || 0;
      newSt = Math.max(0, stars - old);
      if (stars > old) S.stars[l] = stars;
      if (S.fails) delete S.fails[l];
      C.adv = S.top < l + 1;
      S.top = Math.max(S.top, l + 1);
      ST.boss = S.top;
      if (C.inf.boss && !C.inf.extra) {
        const pz = C.inf.isl.boss.prize;
        if (Duck.grant(pz[0], pz[1])) prize = pz;
      }
      const nx = lvInfo(l + 1);
      why =
        C.inf.boss && !C.inf.extra
          ? `${nm} est vaincu ! ${nx.extra ? "Les Défis des champions t'attendent." : l % 10 === 0 ? `Secteur ${l / 10 + 1} : ${SECT[l / 10].n} t'attend.` : `Niveau ${l + 1} : ${nx.foe.n}.`}`
          : `${nm} est vaincu ! Niveau ${l + 1} : ${nx.foe.n}.`;
    } else {
      res = 'lose';
      why =
        G.t <= 0.5
          ? `Le temps est écoulé : ${nm} a tenu bon.`
          : `Ton château du roi est tombé. Détruis les châteaux noirs pour affaiblir ${nm}.`;
      if (!G.net) {
        S.fails = S.fails || {};
        S.fails[l] = (S.fails[l] || 0) + 1;
        const h = helpOf(l);
        if (h)
          why += ` Coup de pouce : la prochaine fois, ${nm} aura ${Math.round(h * 100)} % de PV en moins.`;
      }
    }
  } else if (G.lost) {
    res = 'draw';
    why = G.lost;
  } else if (G.forfeit) {
    res = 'win';
    why = G.forfeit;
  } else if (P !== E) {
    res = P > E ? 'win' : 'lose';
    why =
      G.t > 0.5
        ? res === 'win'
          ? 'Le château du roi est tombé.'
          : 'Ton château du roi est tombé.'
        : `${P} couronne${P > 1 ? 's' : ''} contre ${E}.`;
  } else {
    const hp = s => G.towers.filter(o => o.side === s && o.alive).reduce((a, o) => a + Math.ceil(o.hp), 0),
      a = hp('p'),
      b = hp('e');
    res = a > b ? 'win' : a < b ? 'lose' : 'draw';
    why = `Couronnes à égalité : tes châteaux ont ${a} points, ceux ${G.net ? 'de ' + foe : 'du bot'} ${b}.`;
  }
  if (G.co) {
  } else if (G.net) {
    ST.op++;
    if (res === 'win') ST.ow++;
  } else {
    ST.played++;
    if (res === 'win') ST.wins++;
  }
  if (G.adapt) {
    ST.lvl = Math.max(0, Math.min(1, G.L + (res === 'win' ? 0.06 : res === 'lose' ? -0.06 : 0)));
    why += ` Le bot a joué à ton rythme : environ ${ST.rh.toFixed(1).replace('.', ',')} s par calcul.`;
  }
  saveST();
  sfx(res === 'lose' ? 'lose' : 'win');
  // des pièces pour ton canard : un peu pour chaque calcul juste, un bonus si tu gagnes
  const k = Duck.earn(
    Math.min(15, Math.round(G.log.filter(x => x.ok).length / 2)) +
      (res === 'win' ? (G.co ? 10 : G.net ? 8 : 5) : 0) +
      newSt * 4
  );
  $('resK').innerHTML = k ? `${Duck.coinSVG(20)} +${k} pièce${k > 1 ? 's' : ''} pour ton canard` : '';
  $('resT').textContent = res === 'win' ? 'Victoire !' : res === 'lose' ? 'Défaite' : 'Égalité';
  $('resT').className = 'res cz' + (res === 'lose' ? ' lose' : '');
  $('resW').textContent = why;
  $('again').textContent = G.co
    ? res === 'win' && !G.net
      ? G.co.adv
        ? "Avancer d'une case"
        : 'Retour à la carte'
      : res === 'win'
        ? 'Rejouer'
        : 'Réessayer'
    : G.net
      ? 'Revanche'
      : 'Rejouer';
  $('resC').innerHTML = G.co
    ? `<div style="width:100%"><div class="stars3">${[0, 1, 2].map(i => starSVG(i < stars).replace('<svg', `<svg class="${i < stars ? 'n' : ''}" style="animation-delay:${0.85 + i * 0.3}s"`)).join('')}</div>
    <b class="cz" style="display:block;text-align:center;font-size:20px;color:#6B3FA0">${G.co.inf.foe.n} · niveau ${G.co.lvl}</b>
    ${prize ? `<div class="prize">${foeIcon({ ...Duck.skin(), [prize[0]]: prize[1] }, '-19 -43 38 45')}<div>Nouveau pour ton canard<b>${prizeName(prize)}</b></div><button id="wearPz">Le porter</button></div>` : ''}</div>`
    : [0, 1, 2].map(i => crownSVG(i < P, TEAM.p.c)).join('');
  // une clochette par étoile, au moment où elle apparaît ; puis le bruit des pièces
  if (G.co) for (let i = 0; i < stars; i++) setTimeout(() => sfx('star', i), 1050 + i * 300);
  if (k) setTimeout(() => sfx('coin'), G.co ? 1200 + stars * 300 : 900);
  const L = G.log,
    good = L.filter(x => x.ok);
  if (L.length >= 3) appDay('clash'); // une vraie partie compte pour ta série et pour le programme du jour
  $('resN').innerHTML =
    `<div><b>${good.length}/${L.length}</b>calculs justes</div><div><b>${fmtB(G.maxBoost)}</b>vitesse max</div><div><b>${G.perfect}</b>contre${G.perfect > 1 ? 's' : ''} parfait${G.perfect > 1 ? 's' : ''}</div>`;
  const bad = [...new Set(L.filter(x => !x.ok).map(x => x.txt))];
  $('resR').innerHTML = bad.length
    ? bad.map(t => `<span>${t}</span>`).join('') +
      '<p style="width:100%">Ils reviendront dans ton entraînement et dans tes cartes.</p>'
    : '<p>Aucune erreur. Ces calculs reviendront moins souvent dans tes cartes.</p>';
  show('over', true);
}
$('playBtn').onclick = () => {
  CO = null;
  startGame();
};
