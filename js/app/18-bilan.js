// Le bilan de la semaine, façon « stories » : chaque lundi, à la première ouverture, il s'ouvre tout seul
// et ton canard fait le point sur ta semaine
// (jours d'entraînement, calculs répondus, calculs appris par cœur, vitesse, table qui a le plus progressé,
// calcul qui a résisté, jeu préféré) puis donne un objectif pour la semaine suivante.
// Les données viennent de js/commun/semaine.js (S.sem pour la semaine en cours, S.semH pour les semaines finies).

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre'
];
const GNAME = {
  race: 'Canard Race',
  bulles: 'Bulles',
  peche: 'La Pêche',
  mosaique: 'La Mosaïque',
  phare: 'Le Phare',
  rect: 'Rectangles',
  cache: 'Le nombre caché',
  vf: 'Vrai ou faux express',
  mur: 'Le mur',
  clash: 'Clash des Tables',
  radeau: 'Le Radeau'
};
const nf = x => String(x).replace('.', ',');
const plur = (n, s, p = s + 's') => (n > 1 ? p : s);
const fact = k => opLabel(k, S.facts[k]);
const factR = k => {
  if (isSkill(k)) return opSkName(keyOp(k), k.split('@')[1]);
  const op = keyOp(k),
    [a, b] = k.split(op === 'x' ? 'x' : op).map(Number);
  return opFull({ a, b, op });
};
const factTip = k => {
  if (isSkill(k)) return OPU[keyOp(k)].find(u => u.sk === k.split('@')[1]).tips[0];
  const op = keyOp(k),
    [a, b] = k.split(op === 'x' ? 'x' : op).map(Number);
  return tipOf({ a, b, op }).full;
};
const ymdDate = ymd => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
function wkRange(w) {
  const a = ymdDate(w),
    b = ymdDate(wkAdd(w, 6)),
    da = a.getDate() === 1 ? '1er' : a.getDate();
  return a.getMonth() === b.getMonth()
    ? `du ${da} au ${b.getDate()} ${MOIS[b.getMonth()]}`
    : `du ${da} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]}`;
}
const speed = B => (B && B.nt >= 8 ? Math.round(B.ms / B.nt / 100) / 10 : null);
const acc = r => (r && r[1] ? Math.round((r[0] / r[1]) * 100) : 0);

const MOIS3 = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.'
];
// « 7 – 13 déc. » pour les couvertures de Progrès
function wkShort(w) {
  const a = ymdDate(w),
    b = ymdDate(wkAdd(w, 6));
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} – ${b.getDate()} ${MOIS3[b.getMonth()]}`
    : `${a.getDate()} ${MOIS3[a.getMonth()]} – ${b.getDate()} ${MOIS3[b.getMonth()]}`;
}

// ---------- le bilan de la semaine dernière, pas encore vu ----------
function wrapPending() {
  const H = S.semH || [],
    B = H[H.length - 1];
  if (!B || B.w !== wkAdd(wkKey(), -7) || S.semSeen === B.w) return null;
  return B.n >= 5 || B.days.length ? B : null;
}
// le lundi (à la première ouverture de la semaine), le bilan s'ouvre tout seul, une seule fois
function autoWrap() {
  if (WR || !S.name || !$('home').classList.contains('on') || document.querySelector('.sheet.on')) return;
  wkRoll(S);
  if (wrapPending()) setTimeout(() => !WR && wrapPending() && openWrap(S.semH.length - 1), 350);
}
function renderWrapCard() {
  wkRoll(S);
  save();
  const B = wrapPending(),
    box = $('wrapCard');
  box.innerHTML = B
    ? `<button class="wcard" id="wcardGo"><span class="wcd">${Duck.icon(Duck.skin())}</span><span class="wct"><small>${wkRange(B.w)}</small><b>Ton bilan de la semaine est prêt</b></span><span class="wcgo">Voir</span></button>`
    : '';
}
$('wrapCard').addEventListener('click', e => {
  if (!e.target.closest('#wcardGo')) return;
  const H = S.semH || [];
  openWrap(H.length - 1);
});

// ---------- les bilans dans l'écran Progrès : une couverture par semaine ----------
const WCOV = ['#e8650c', '#2f6fe0', '#1f9d55', '#e0407a', '#7a4de0', '#0f8f86'];
function renderWrapList() {
  wkRoll(S);
  const H = S.semH || [],
    pend = wrapPending();
  const past = H.map((B, j) => [B, j])
    .filter(([B]) => B.n || B.days.length)
    .reverse();
  $('wList').innerHTML =
    `<button class="now" data-wj="-1"><small>Cette semaine</small><b>${S.sem.n}</b><span>${plur(S.sem.n, 'calcul')} jusqu'ici</span><em>Bilan complet lundi</em></button>` +
    past
      .map(
        ([B, j], i) =>
          `<button data-wj="${j}" style="--c:${WCOV[i % WCOV.length]}">${pend === B ? '<em class="new">Nouveau</em>' : ''}<small>${wkShort(B.w)}</small>${i === 0 ? Duck.icon(Duck.skin(), { cls: 'wcdk' }) : ''}<b>${B.n}</b><span>${plur(B.n, 'calcul')} · ${B.newM.length} par cœur</span></button>`
      )
      .join('');
}
$('wList').addEventListener('click', e => {
  const b = e.target.closest('[data-wj]');
  if (b) openWrap(+b.dataset.wj);
});

// ---------- les pages du bilan : un aplat de couleur, du texte blanc, de très grands chiffres ----------
const WDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const big = (n, dec) => {
  const len = (dec ? nf(n) : String(n)).length;
  return `<div class="wmega in" style="--d:.1s;--fs:${len <= 2 ? 200 : len === 3 ? 168 : 124}"><b data-n="${n}"${dec ? ' data-dec="1"' : ''}>0</b></div>`;
};
function wrapSlides(B, P, preview) {
  const name = S.name ? ' ' + S.name : '',
    nd = B.days.length,
    pct = B.n ? Math.round((B.ok / B.n) * 100) : 0,
    sp = speed(B),
    psp = speed(P),
    out = [];
  const say = s =>
    `<div class="wsay in" style="--d:.9s">${Duck.icon(Duck.skin(), { cls: 'wdk' })}<p>${s}</p></div>`;
  const slide = (th, body, s, o = {}) =>
    out.push({ th, sfx: o.sfx || 'line', html: `<div class="wbody">${body}</div>${s ? say(s) : ''}` });

  // 1. ouverture
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const fresh = !preview && B.w === wkAdd(wkKey(), -7);
  out.push({
    th: 'open',
    sfx: 'open',
    html: `<div class="wshape" aria-hidden="true"><i></i><i></i><i></i></div>${Duck.icon(Duck.skin(), { cls: 'wdk whero' })}<div class="wbody wopen"><p class="wk in" style="--d:.2s">${preview ? "Ta semaine jusqu'ici" : fresh ? today : 'Ton bilan de la semaine'}</p><h2 class="wtitle in" style="--d:.3s">Ta semaine<br>en tables</h2><p class="wsub in" style="--d:.45s">${wkRange(B.w)}</p><p class="wcmp in" style="--d:.6s">${preview ? "Je fais le point sur ta semaine jusqu'ici." : `Coin coin${name}&nbsp;! J'ai regardé tout ce que tu as fait cette semaine.`}</p></div><button class="wgo in" style="--d:.8s" id="wNext">C'est parti</button>`
  });

  // 2. régularité : un bâton par jour, aussi haut que les calculs du jour
  const daysOf = [0, 1, 2, 3, 4, 5, 6].map(i => wkAdd(B.w, i)),
    dmax = Math.max(1, ...(B.d || [1]));
  const sticks = WDAYS.map((l, i) => {
    const on = B.days.includes(daysOf[i]),
      v = B.d ? B.d[i] : 0,
      h = on ? (v ? 34 + (v / dmax) * 66 : 66) : 0;
    return `<span class="${on ? 'on' : ''}" style="--d:${0.35 + i * 0.08}s"><i style="--h:${h}%"></i>${l}</span>`;
  }).join('');
  const dCmp = P
    ? nd > P.days.length
      ? `↑ ${nd - P.days.length} ${plur(nd - P.days.length, 'jour')} de plus que la semaine d'avant`
      : nd === P.days.length
        ? `Autant que la semaine d'avant`
        : `La semaine d'avant : ${P.days.length} ${plur(P.days.length, 'jour')}`
    : '';
  slide(
    'green',
    `<p class="wk in">Régularité</p><div class="wmega in" style="--d:.1s;--fs:200"><b data-n="${nd}">0</b><span>/7</span></div><h3 class="wh in" style="--d:.2s">${plur(nd, "jour<br>d'entraînement", "jours<br>d'entraînement")}</h3><div class="wsticks">${sticks}</div>${dCmp ? `<p class="wcmp in" style="--d:1s">${dCmp}</p>` : ''}${B.prog ? `<p class="wcmp in" style="--d:1.1s">Programme du jour fini ${B.prog} fois</p>` : ''}`,
    nd >= 7
      ? "Tous les jours&nbsp;! Un peu chaque jour, c'est le secret."
      : nd >= 5
        ? "Très régulier&nbsp;! C'est comme ça que les calculs restent."
        : nd >= 3
          ? 'Pas mal&nbsp;! Essaie 5 jours la semaine prochaine, même 5 minutes suffisent.'
          : 'Chaque jour compte&nbsp;: la semaine prochaine, on en fait un ou deux de plus&nbsp;?',
    { sfx: 'flame' }
  );

  // 3. calculs répondus
  if (B.n) {
    const nCmp =
      P && P.n
        ? B.n >= P.n
          ? `+${B.n - P.n} par rapport à la semaine d'avant`
          : `La semaine d'avant : ${P.n}`
        : '';
    slide(
      'blue',
      `<p class="wk in">Au total</p>${big(B.n)}<h3 class="wh in" style="--d:.2s">${plur(B.n, 'calcul<br>répondu', 'calculs<br>répondus')}</h3>${nCmp ? `<p class="wcmp in" style="--d:.4s">${nCmp}</p>` : ''}<div class="wring in" style="--d:.5s;--p:${pct}"><span><b data-n="${pct}">0</b>&nbsp;%</span><small>justes</small></div>`,
      B.n >= 300
        ? 'Un vrai marathon de calcul&nbsp;!'
        : B.n >= 100
          ? "Ça, c'est de l'entraînement&nbsp;! Bien travaillé."
          : `Chaque calcul compte. La semaine prochaine, on vise ${Math.max(50, Math.ceil((B.n * 1.5) / 10) * 10)}&nbsp;?`,
      { sfx: 'coin' }
    );
  }

  // 4. appris par cœur
  if (B.newM.length || B.up || B.mast) {
    const bar = B.seen
      ? `<div class="wmbar in" style="--d:1.1s"><i style="--w:${Math.round((B.mast / B.seen) * 100)}%"></i></div><p class="wcmp in" style="--d:1.2s">${B.mast} par cœur sur ${B.seen} ${plur(B.seen, 'calcul vu', 'calculs vus')}</p>`
      : '';
    if (B.newM.length) {
      const chips = B.newM
        .slice(0, 8)
        .map((k, i) => `<span class="wchip" style="--d:${0.45 + i * 0.09}s">${factR(k)}</span>`)
        .join('');
      const more =
        B.newM.length > 8 ? `<span class="wchip more" style="--d:1.2s">+${B.newM.length - 8}</span>` : '';
      slide(
        'pink',
        `<p class="wk in">Nouveaux par cœur</p><div class="wrow">${big(B.newM.length)}<h3 class="wh in" style="--d:.2s">${plur(B.newM.length, 'calcul<br>appris<br>par cœur', 'calculs<br>appris<br>par cœur')}</h3></div><div class="wchips">${chips}${more}</div>${bar}`,
        B.newM.length >= 10
          ? 'Impressionnant&nbsp;: tout ça est rangé pour de bon dans ta mémoire.'
          : 'Ceux-là, ils sont rangés pour de bon dans ta mémoire&nbsp;!',
        { sfx: 'series' }
      );
    } else
      slide(
        'pink',
        `<p class="wk in">Ta mémoire</p>${big(B.up || B.mast)}<h3 class="wh in" style="--d:.2s">${B.up ? plur(B.up, 'calcul<br>en progrès', 'calculs<br>en progrès') : 'calculs<br>par cœur'}</h3>${bar}`,
        B.up
          ? 'Encore quelques révisions et ils seront par cœur pour toujours.'
          : 'Ils tiennent bon dans ta mémoire. Continue les révisions pour en ajouter&nbsp;!',
        { sfx: 'series' }
      );
  }

  // 5. vitesse
  if (sp) {
    const faster = psp && sp < psp - 0.05,
      gain = faster ? Math.round((1 - sp / psp) * 100) : 0,
      goal = Math.max(1.5, Math.floor(sp * 8.5) / 10),
      m = Math.max(psp || 0, sp);
    const race = psp
      ? `<div class="wrace in" style="--d:.5s"><div><small>Avant</small><i style="--w:${(psp / m) * 100}%"></i><b>${nf(psp)} s</b></div><div class="now"><small>Maintenant</small><i style="--w:${(sp / m) * 100}%"></i><b>${nf(sp)} s</b></div></div>`
      : '';
    slide(
      'purple',
      `<p class="wk in">Vitesse</p>${big(sp, 1)}<h3 class="wh in" style="--d:.2s">secondes<br>par calcul</h3>${race}${faster ? `<p class="wpill in" style="--d:1.1s">${gain}&nbsp;% plus rapide&nbsp;!</p>` : ''}`,
      faster
        ? 'Les calculs sortent tout seuls&nbsp;: les automatismes se mettent en place.'
        : psp
          ? "Un peu moins vite que la semaine d'avant, pas grave&nbsp;: la vitesse revient avec les révisions."
          : `Prochain objectif&nbsp;: passer sous ${nf(goal)} seconde${goal >= 2 ? 's' : ''}&nbsp;!`,
      { sfx: 'flame' }
    );
  }

  // 6. la table de la semaine
  const tabs = Object.entries(B.tb || {})
    .map(([t, r]) => ({
      t: +t,
      r,
      a: acc(r),
      p: P && P.tb && P.tb[t] && P.tb[t][1] >= 6 ? acc(P.tb[t]) : null
    }))
    .filter(x => x.r[1] >= 6 && x.t > 1);
  if (tabs.length) {
    const best = tabs.filter(x => x.p != null && x.a - x.p >= 5).sort((x, y) => y.a - y.p - (x.a - x.p))[0];
    if (best)
      slide(
        'teal',
        `<p class="wk in">La table qui a le plus progressé</p><div class="wtab in" style="--d:.1s">× ${best.t}</div><div class="wrace in" style="--d:.5s"><div><small>Avant</small><i style="--w:${best.p}%"></i><b>${best.p} %</b></div><div class="now"><small>Maintenant</small><i style="--w:${best.a}%"></i><b>${best.a} %</b></div></div><p class="wcmp in" style="--d:1s">de calculs justes</p>`,
        `La table de ${best.t} te posait problème, maintenant tu la maîtrises.`,
        { sfx: 'win' }
      );
    else {
      const top = tabs.sort((x, y) => y.r[1] - x.r[1])[0];
      slide(
        'teal',
        `<p class="wk in">Ta table de la semaine</p><div class="wtab in" style="--d:.1s">× ${top.t}</div><p class="wpill in" style="--d:.5s">${top.r[1]} calculs · ${top.a}&nbsp;% justes</p>`,
        top.a >= 90
          ? `La table de ${top.t}, tu l'as travaillée plus que toutes les autres, et ça se voit&nbsp;!`
          : `Tu as beaucoup travaillé la table de ${top.t}. Encore un peu et elle sera parfaite.`,
        { sfx: 'win' }
      );
    }
  }

  // 7. le calcul qui a résisté
  if (B.hard.length) {
    const [k, err] = B.hard[0];
    slide(
      'red',
      `<p class="wk in">Le calcul qui t'a résisté</p><div class="wtab in" style="--d:.1s">${fact(k)}</div><h3 class="wh in" style="--d:.4s">t'a piégé ${err} fois</h3><p class="wtip in" style="--d:.7s"><small>L'astuce</small>${factTip(k)}</p>${
        B.hard[1]
          ? `<p class="wcmp in" style="--d:1s">Aussi&nbsp;: ${B.hard
              .slice(1)
              .map(x => fact(x[0]))
              .join(', ')}</p>`
          : ''
      }`,
      `On va le dompter&nbsp;: il revient dans ton programme du jour jusqu'à ce qu'il soit par cœur.`,
      { sfx: 'hint' }
    );
  } else if (B.n >= 20)
    slide(
      'red',
      `<p class="wk in">Les calculs pièges</p>${big(0)}<h3 class="wh in" style="--d:.2s">calcul ne t'a<br>résisté</h3>`,
      "Aucun calcul ne t'a piégé deux fois. Respect&nbsp;!",
      { sfx: 'win' }
    );

  // 8. le jeu préféré
  const games = Object.entries(B.g || {})
    .filter(([g]) => GNAME[g])
    .sort((x, y) => y[1] - x[1]);
  if (games.length) {
    const [g, n] = games[0];
    slide(
      'navy',
      `<p class="wk in">Ton jeu de la semaine</p><h2 class="wtitle in" style="--d:.1s">${GNAME[g]}</h2>${big(n)}<h3 class="wh in" style="--d:.3s">${plur(n, 'partie')}</h3>${
        games.length > 1
          ? `<p class="wcmp in" style="--d:.8s">Puis ${games
              .slice(1)
              .map(([g2, n2]) => `${GNAME[g2]} (${n2})`)
              .join(', ')}</p>`
          : ''
      }`,
      "Apprendre en jouant, c'est encore plus efficace&nbsp;!",
      { sfx: 'coin' }
    );
  }

  // 9. résumé + objectif de la semaine suivante
  const goal =
    nd < 4
      ? `Venir ${Math.min(7, nd + 2)} jours, même 5 minutes`
      : B.hard.length
        ? `Dompter ${fact(B.hard[0][0])}`
        : sp && sp > 2
          ? `Passer sous ${nf(Math.max(1.5, Math.floor(sp * 8.5) / 10))} s par calcul`
          : 'Apprendre 10 nouveaux calculs par cœur';
  const gift = !preview && S.semGift !== B.w ? 10 + 2 * Math.min(7, nd) : 0,
    fav = games[0];
  out.push({
    th: 'sum',
    sfx: 'perfect',
    last: true,
    html: `<div class="wbody"><p class="wk in">Ta semaine en résumé</p><div class="wwho in" style="--d:.1s">${Duck.icon(Duck.skin(), { cls: 'wdk' })}<span><b>${S.name || 'Mon canard'}</b><small>${wkRange(B.w)}</small></span></div><div class="wgrid in" style="--d:.2s"><div class="g"><b>${nd}</b><small>${plur(nd, 'jour')}</small></div><div class="b"><b>${B.n}</b><small>${plur(B.n, 'calcul')}</small></div><div class="p"><b>${B.newM.length}</b><small>par cœur</small></div><div class="y"><b>${sp ? nf(sp) + ' s' : '—'}</b><small>par calcul</small></div></div>${fav ? `<div class="wfav in" style="--d:.35s"><small>Ton jeu préféré</small><b>${GNAME[fav[0]]} · ${fav[1]} ${plur(fav[1], 'partie')}</b></div>` : ''}<div class="wgoal in" style="--d:.45s"><small>Objectif ${preview ? 'de la semaine' : 'de la semaine prochaine'}</small><b>${goal}</b></div></div><button class="wgo wend in" style="--d:.6s" id="wEnd">${gift ? `Merci canard&nbsp;! ${Duck.coinSVG()} +${gift}` : 'Merci canard&nbsp;!'}</button>`,
    gift
  });
  return out;
}

// ---------- le lecteur de stories ----------
const WDUR = 6500;
let WR = null;
function openWrap(j) {
  wkRoll(S);
  const H = S.semH || [],
    preview = j < 0,
    B = preview ? wkClose(S, S.sem) : H[j];
  if (!B) return;
  const prevW = wkAdd(B.w, -7),
    P = H.find(x => x.w === prevW) || null;
  if (!preview && S.semSeen !== B.w && j === H.length - 1) {
    S.semSeen = B.w;
    save();
  }
  WR = { list: wrapSlides(B, P, preview), i: 0, B, t: null, left: WDUR, t0: 0, down: 0 };
  const w = $('wrap');
  w.hidden = false;
  document.body.classList.add('wrapping');
  $('wBars').innerHTML = WR.list.map(() => '<i><b></b></i>').join('');
  wShow(0);
}
function closeWrap() {
  if (!WR) return;
  clearTimeout(WR.t);
  WR = null;
  $('wrap').hidden = true;
  document.body.classList.remove('wrapping');
  if ($('home').classList.contains('on')) renderHome();
  if ($('stats').classList.contains('on')) renderStats();
}
function wShow(i) {
  clearTimeout(WR.t);
  WR.i = i;
  const s = WR.list[i];
  [...$('wBars').children].forEach((bar, k) => {
    bar.className = k < i ? 'done' : k === i ? 'on' : '';
    bar.firstChild.style.animationPlayState = 'running';
  });
  const box = $('wSlide');
  box.className = 'wslide th-' + s.th;
  $('wrap').dataset.th = s.th;
  box.innerHTML = s.html;
  sfx(s.sfx);
  // les grands nombres montent de 0 à leur valeur
  box.querySelectorAll('[data-n]').forEach(el => {
    const n = +el.dataset.n,
      dec = +el.dataset.dec || 0,
      t0 = performance.now(),
      dur = reduce ? 1 : 900;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur),
        v = n * (1 - Math.pow(1 - p, 3));
      el.textContent = dec ? nf(v.toFixed(dec)) : Math.round(v);
      if (p < 1 && WR && WR.list[WR.i] === s) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  if (!s.last) wTimer(WDUR);
}
function wTimer(ms) {
  WR.left = ms;
  WR.t0 = performance.now();
  WR.t = setTimeout(() => wGo(1), ms);
}
function wGo(d) {
  if (!WR) return;
  const i = WR.i + d;
  if (i < 0) return wShow(0);
  if (i >= WR.list.length) return closeWrap();
  wShow(i);
}
function wPause(on) {
  if (!WR || WR.list[WR.i].last) return;
  const bar = $('wBars').children[WR.i].firstChild;
  if (on) {
    clearTimeout(WR.t);
    WR.left -= performance.now() - WR.t0;
    bar.style.animationPlayState = 'paused';
  } else {
    bar.style.animationPlayState = 'running';
    wTimer(Math.max(300, WR.left));
  }
}
function wEnd() {
  const s = WR.list[WR.i];
  if (s.gift) {
    S.semGift = WR.B.w;
    Duck.earn(s.gift);
    save();
    coinToast(s.gift, 'Bilan de la semaine');
  }
  closeWrap();
}
$('wClose').onclick = e => {
  e.stopPropagation();
  closeWrap();
};
// toucher à droite : page suivante ; à gauche : page d'avant ; appui long : pause
$('wSlide').addEventListener('pointerdown', e => {
  if (!WR || e.target.closest('button')) return;
  WR.down = performance.now();
  wPause(true);
});
$('wSlide').addEventListener('pointerup', e => {
  if (!WR) return;
  if (e.target.closest('#wEnd')) return wEnd();
  if (e.target.closest('#wNext')) return wGo(1);
  if (!WR.down) return;
  const long = performance.now() - WR.down > 350;
  WR.down = 0;
  if (long) return wPause(false);
  const r = $('wSlide').getBoundingClientRect();
  wGo(e.clientX - r.left < r.width / 3 ? -1 : 1);
});
$('wSlide').addEventListener('pointercancel', () => {
  if (WR && WR.down) {
    WR.down = 0;
    wPause(false);
  }
});
document.addEventListener('keydown', e => {
  if (!WR) return;
  if (e.key === 'Escape') closeWrap();
  else if (e.key === 'ArrowRight' || e.key === ' ') wGo(1);
  else if (e.key === 'ArrowLeft') wGo(-1);
  else if (e.key === 'Enter' && WR.list[WR.i].last) wEnd();
});
