// Le bilan de la semaine, façon « stories » : chaque lundi, ton canard fait le point sur ta semaine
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

// ---------- le bilan à montrer sur l'accueil (semaine dernière, pas encore vu) ----------
function wrapPending() {
  const H = S.semH || [],
    B = H[H.length - 1];
  if (!B || B.w !== wkAdd(wkKey(), -7) || S.semSeen === B.w) return null;
  return B.n >= 5 || B.days.length ? B : null;
}
function renderWrapCard() {
  wkRoll(S);
  save();
  const B = wrapPending(),
    box = $('wrapCard');
  box.innerHTML = B
    ? `<button class="wcard" id="wcardGo"><span class="wcd">${Duck.icon(Duck.skin())}</span><span class="wct"><small>Nouveau · ${wkRange(B.w)}</small><b>Ton bilan de la semaine est prêt&nbsp;!</b><span>Ton canard a fait le point sur tes progrès.</span></span><span class="wcgo">Voir</span></button>`
    : '';
}
$('wrapCard').addEventListener('click', e => {
  if (!e.target.closest('#wcardGo')) return;
  const H = S.semH || [];
  openWrap(H.length - 1);
});

// ---------- les bilans dans l'écran Progrès ----------
function renderWrapList() {
  wkRoll(S);
  const H = S.semH || [];
  const past = H.map((B, j) => [B, j])
    .filter(([B]) => B.n || B.days.length)
    .slice(-4)
    .reverse();
  $('wList').innerHTML =
    `<button data-wj="-1"><b>Ta semaine jusqu'ici</b><small>${wkRange(S.sem.w)} · le bilan complet arrive lundi</small></button>` +
    past
      .map(
        ([B, j]) =>
          `<button data-wj="${j}"><b>Semaine ${wkRange(B.w)}</b><small>${B.days.length} ${plur(B.days.length, 'jour')} · ${B.n} ${plur(B.n, 'calcul')} · ${B.newM.length} par cœur</small></button>`
      )
      .join('');
}
$('wList').addEventListener('click', e => {
  const b = e.target.closest('[data-wj]');
  if (b) openWrap(+b.dataset.wj);
});

// ---------- les pages du bilan ----------
function wrapSlides(B, P, preview) {
  const name = S.name ? ' ' + S.name : '',
    nd = B.days.length,
    pct = B.n ? Math.round((B.ok / B.n) * 100) : 0,
    sp = speed(B),
    psp = speed(P),
    out = [];
  const duck = (say, anim = 'bob') =>
    `<div class="wduck ${anim}">${Duck.icon(Duck.skin(), { cls: 'wdk' })}<p class="wsay">${say}</p></div>`;
  const deco = '<div class="wdeco" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
  const slide = (th, body, say, o = {}) =>
    out.push({
      th,
      sfx: o.sfx || 'line',
      html: `${deco}<div class="wbody">${body}</div>${duck(say, o.anim)}`
    });

  // 1. ouverture
  slide(
    'sun',
    `<p class="wk in">${preview ? "Ta semaine jusqu'ici" : 'Ton bilan de la semaine'}</p><h2 class="wtitle in" style="--d:.15s">Ta semaine<br>en tables</h2><p class="wsub in" style="--d:.35s">${wkRange(B.w)}</p>`,
    preview
      ? `Je fais le point sur ta semaine jusqu'ici. On regarde&nbsp;?`
      : `Coin coin${name}&nbsp;! J'ai regardé tout ce que tu as fait cette semaine. Prêt&nbsp;?`,
    { anim: 'jump', sfx: 'open' }
  );

  // 2. régularité
  const daysOf = [0, 1, 2, 3, 4, 5, 6].map(i => wkAdd(B.w, i));
  const dots = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    .map((l, i) => {
      const on = B.days.includes(daysOf[i]);
      return `<span class="wdot ${on ? 'on' : ''}" style="--d:${0.5 + i * 0.12}s"><i>${on ? flameSVG() : ''}</i>${l}</span>`;
    })
    .join('');
  const dCmp = P
    ? nd > P.days.length
      ? `${nd - P.days.length} ${plur(nd - P.days.length, 'jour')} de plus que la semaine d'avant`
      : nd === P.days.length
        ? `Autant que la semaine d'avant`
        : `La semaine d'avant : ${P.days.length} ${plur(P.days.length, 'jour')}`
    : '';
  slide(
    'night',
    `<p class="wk in">Régularité</p><div class="wbig in" style="--d:.15s"><b data-n="${nd}">0</b><span>${plur(nd, "jour d'entraînement", "jours d'entraînement")}</span></div><div class="wdots">${dots}</div>${dCmp ? `<p class="wcmp in" style="--d:1.4s">${dCmp}</p>` : ''}${B.prog ? `<p class="wcmp in" style="--d:1.6s">Programme du jour fini ${B.prog} ${plur(B.prog, 'fois', 'fois')}</p>` : ''}`,
    nd >= 7
      ? "Tous les jours&nbsp;! Ta mémoire adore ça&nbsp;: un peu chaque jour, c'est le secret."
      : nd >= 5
        ? "Super régulier&nbsp;! C'est comme ça que les calculs restent pour de bon."
        : nd >= 3
          ? 'Pas mal&nbsp;! Essaie 5 jours la semaine prochaine, même 5 minutes suffisent.'
          : "Chaque jour compte&nbsp;: la semaine prochaine, on essaie d'en faire un ou deux de plus&nbsp;?",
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
      'pink',
      `<p class="wk in">Au total</p><div class="wbig in" style="--d:.15s"><b data-n="${B.n}">0</b><span>${plur(B.n, 'calcul répondu', 'calculs répondus')}</span></div><div class="wring in" style="--d:.6s;--p:${pct}"><span><b data-n="${pct}">0</b>&nbsp;%</span><small>justes</small></div>${nCmp ? `<p class="wcmp in" style="--d:1.2s">${nCmp}</p>` : ''}`,
      B.n >= 300
        ? 'Ton cerveau a couru un vrai marathon&nbsp;!'
        : B.n >= 100
          ? "Ça, c'est de l'entraînement&nbsp;! Ton cerveau a bien travaillé."
          : `Chaque calcul compte. La semaine prochaine, on vise ${Math.max(50, Math.ceil((B.n * 1.5) / 10) * 10)}&nbsp;?`,
      { sfx: 'coin' }
    );
  }

  // 4. appris par cœur
  if (B.newM.length || B.up || B.mast) {
    const chips = B.newM
      .slice(0, 10)
      .map((k, i) => `<span class="wchip" style="--d:${0.6 + i * 0.1}s">${factR(k)}</span>`)
      .join('');
    const more =
      B.newM.length > 10 ? `<span class="wchip more" style="--d:1.7s">+${B.newM.length - 10}</span>` : '';
    const bar = B.seen
      ? `<div class="wmbar in" style="--d:1.2s"><i style="--w:${Math.round((B.mast / B.seen) * 100)}%"></i></div><p class="wcmp in" style="--d:1.3s">${B.mast} ${plur(B.mast, 'calcul')} par cœur sur ${B.seen} ${plur(B.seen, 'vu', 'vus')}</p>`
      : '';
    if (B.newM.length)
      slide(
        'green',
        `<p class="wk in">Nouveaux par cœur</p><div class="wbig in" style="--d:.15s"><b data-n="${B.newM.length}">0</b><span>${plur(B.newM.length, 'calcul appris par cœur', 'calculs appris par cœur')}</span></div><div class="wchips">${chips}${more}</div>${bar}`,
        B.newM.length >= 10
          ? 'Waouh&nbsp;! Tout ça est rangé pour de bon dans ta mémoire.'
          : 'Ceux-là, ils sont rangés pour de bon dans ta mémoire&nbsp;!',
        { anim: 'jump', sfx: 'series' }
      );
    else
      slide(
        'green',
        `<p class="wk in">Ta mémoire</p><div class="wbig in" style="--d:.15s"><b data-n="${B.up || B.mast}">0</b><span>${B.up ? plur(B.up, 'calcul en progrès', 'calculs en progrès') : 'calculs par cœur'}</span></div>${bar}`,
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
      goal = Math.max(1.5, Math.floor(sp * 8.5) / 10);
    const race = psp
      ? `<div class="wrace in" style="--d:.7s"><div><small>Avant</small><i style="--w:${Math.min(100, (psp / Math.max(psp, sp)) * 100)}%"></i><b>${nf(psp)} s</b></div><div class="now"><small>Maintenant</small><i style="--w:${Math.min(100, (sp / Math.max(psp, sp)) * 100)}%"></i><b>${nf(sp)} s</b></div></div>`
      : '';
    slide(
      'purple',
      `<p class="wk in">Vitesse</p><div class="wbig in" style="--d:.15s"><b data-n="${sp}" data-dec="1">0</b><span>secondes par calcul</span></div>${race}${faster ? `<p class="wcmp big in" style="--d:1.3s">${gain}&nbsp;% plus rapide&nbsp;!</p>` : ''}`,
      faster
        ? 'Les calculs sortent tout seuls maintenant&nbsp;: ton cerveau a pris des raccourcis&nbsp;!'
        : psp
          ? "Un peu moins vite que la semaine d'avant, pas grave&nbsp;: la vitesse revient avec les révisions."
          : `Prochain objectif&nbsp;: passer sous ${nf(goal)} seconde${goal >= 2 ? 's' : ''}&nbsp;!`,
      { anim: 'zoom', sfx: 'flame' }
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
        `<p class="wk in">La table qui a le plus progressé</p><div class="wtab in" style="--d:.15s">× ${best.t}</div><div class="wrace in" style="--d:.6s"><div><small>Avant</small><i style="--w:${best.p}%"></i><b>${best.p} %</b></div><div class="now"><small>Maintenant</small><i style="--w:${best.a}%"></i><b>${best.a} %</b></div></div><p class="wcmp in" style="--d:1.2s">de calculs justes</p>`,
        `La table de ${best.t} te posait problème, maintenant c'est ta copine&nbsp;!`,
        { anim: 'jump', sfx: 'win' }
      );
    else {
      const top = tabs.sort((x, y) => y.r[1] - x.r[1])[0];
      slide(
        'teal',
        `<p class="wk in">Ta table de la semaine</p><div class="wtab in" style="--d:.15s">× ${top.t}</div><p class="wcmp big in" style="--d:.6s">${top.r[1]} calculs · ${top.a}&nbsp;% justes</p>`,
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
      `<p class="wk in">Le calcul qui t'a résisté</p><div class="wtab in" style="--d:.15s">${fact(k)}</div><p class="wcmp big in" style="--d:.6s">t'a piégé ${err} fois</p><p class="wtip in" style="--d:1s">L'astuce&nbsp;: ${factTip(k)}</p>${
        B.hard[1]
          ? `<p class="wcmp in" style="--d:1.3s">Aussi&nbsp;: ${B.hard
              .slice(1)
              .map(x => fact(x[0]))
              .join(', ')}</p>`
          : ''
      }`,
      `On va le dompter&nbsp;: il revient dans ton programme du jour jusqu'à ce qu'il soit par cœur.`,
      { anim: 'shake', sfx: 'hint' }
    );
  } else if (B.n >= 20)
    slide(
      'red',
      `<p class="wk in">Les calculs pièges</p><div class="wbig in" style="--d:.15s"><b>0</b><span>calcul ne t'a résisté</span></div>`,
      "Aucun calcul ne t'a piégé deux fois. Respect&nbsp;!",
      { anim: 'jump', sfx: 'win' }
    );

  // 8. le jeu préféré
  const games = Object.entries(B.g || {})
    .filter(([g]) => GNAME[g])
    .sort((x, y) => y[1] - x[1]);
  if (games.length) {
    const [g, n] = games[0];
    slide(
      'navy',
      `<p class="wk in">Ton jeu de la semaine</p><h2 class="wtitle in" style="--d:.15s">${GNAME[g]}</h2><div class="wbig in" style="--d:.4s"><b data-n="${n}">0</b><span>${plur(n, 'partie')}</span></div>${
        games.length > 1
          ? `<p class="wcmp in" style="--d:1s">Puis ${games
              .slice(1)
              .map(([g2, n2]) => `${GNAME[g2]} (${n2})`)
              .join(', ')}</p>`
          : ''
      }`,
      "Apprendre en jouant, c'est encore plus efficace&nbsp;!",
      { anim: 'jump', sfx: 'coin' }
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
  const gift = !preview && S.semGift !== B.w ? 10 + 2 * Math.min(7, nd) : 0;
  out.push({
    th: 'gold',
    sfx: 'perfect',
    last: true,
    html: `${deco}<div class="wbody"><p class="wk in">Ta semaine en résumé</p><div class="wsum in" style="--d:.15s"><div class="wsh">${Duck.icon(Duck.skin(), { cls: 'wdk' })}<span><b>${S.name || 'Mon canard'}</b><small>${wkRange(B.w)}</small></span></div><div class="wgrid"><div><b>${nd}</b><small>${plur(nd, 'jour')}</small></div><div><b>${B.n}</b><small>${plur(B.n, 'calcul')}</small></div><div><b>${B.newM.length}</b><small>par cœur</small></div><div><b>${sp ? nf(sp) + ' s' : '—'}</b><small>par calcul</small></div></div><div class="wgoal"><small>Objectif ${preview ? 'de la semaine' : 'de la semaine prochaine'}</small><b>${goal}</b></div></div><button class="btn wend in" style="--d:.6s" id="wEnd">${gift ? `Merci canard&nbsp;! ${Duck.coinSVG()} +${gift}` : 'Merci canard&nbsp;!'}</button></div>`,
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
