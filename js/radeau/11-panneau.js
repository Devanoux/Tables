// Le panneau du bas selon l'étape, et la mise à jour à chaque nouvel état.

const PAD = (
  okLabel = 'OK'
) => `<div class="pad" id="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
  <button data-k="del" class="del" aria-label="Effacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9l5 6M17 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
  <button data-k="0">0</button><button data-k="ok" class="ok" id="okb">${okLabel}</button></div>`;
const pips = (n, d) =>
  `<span class="pips">${Array.from({ length: n }, (_, i) => `<i class="${i < d ? 'on' : ''}"></i>`).join('')}</span>`;
function whoRow(r, right) {
  const me_ = r === ME,
    nm = me_ ? 'Toi' : S.nm[r];
  return `<div class="who${me_ ? ' me' : ''}">${duckIcon(r)}<span class="nm">${esc(nm)}</span>${right}</div>`;
}
function laneStatus(r) {
  const k = S.kind,
    KK = K[k],
    ln = S.ln[r];
  if (KK.mode === 'relay')
    return S.rl.turn === r
      ? '<span class="ok" style="color:#B5552C">à toi…</span>'.replace(
          'à toi',
          r === ME ? 'à toi' : 'son tour'
        )
      : '<span>…</span>';
  if (k === 'fish')
    return `<span class="ok" style="display:flex;align-items:center;gap:3px">${ln.d}${icon('fish')}</span>`;
  if (ln.f) return '<span class="ok">fini ✓</span>';
  if (KK.boss) return `<span>${S.bs.hp[r]} ${S.bs.hp[r] > 1 ? 'coups' : 'coup'}</span>`;
  return pips(ln.need, ln.d);
}
function stepTxt() {
  const n = S.map.rows.length - 1;
  return S.ph === 'won'
    ? 'Rivière terminée'
    : `Étape ${Math.min(S.at[0] + (S.ph === 'map' ? 1 : 0), n)} sur ${n}`;
}
function renderPanel(soft) {
  const p = $('panel');
  if (!S) {
    p.innerHTML = '<p class="wait">Connexion avec ton coéquipier…</p>';
    return;
  }
  const ph = S.ph,
    o = other(ME);
  if (ph === 'map' || ph === 'wreck') {
    renderVote(p);
    return;
  }
  if (ph === 'clear') {
    const k = S.kind;
    const msg = {
      chest: ['Coffre ouvert !', '+2 planches et 6 pièces.'],
      rocks: ['Rochers passés !', 'Bien pagayé, tous les deux.'],
      storm: ['La tempête est passée !', 'Le radeau tient bon.'],
      fish: ['Belle pêche !', 'Les poissons valent des pièces.'],
      beaver: ['Merci les canards !', 'Le castor a ajouté 2 planches.'],
      gull: [
        S.gf ? 'La mouette est partie…' : 'Mouette repoussée !',
        S.gf ? 'Elle a volé 5 pièces.' : '+6 pièces pour vous.'
      ],
      current: ['Courant favorable !', '+4 pièces et +1 planche.'],
      camp: ['Repos terminé', 'On repart !']
    }[k] || ['Bravo !', ''];
    p.innerHTML = `<p class="mt" style="padding-top:8px">${msg[0]}</p><p class="md">${msg[1]}</p><p class="wait" style="padding:6px 0 12px">On continue…</p>`;
    return;
  }
  if (ph === 'won') {
    p.innerHTML = `<p class="mt" style="padding:16px 0">Victoire !</p>`;
    return;
  }
  if (S.kind === 'current') {
    p.innerHTML = `<p class="mt" style="padding-top:8px">${K.current.t}</p><p class="md">${K.current.d}</p><p class="wait" style="padding:6px 0 12px">Le courant vous emporte…</p>`;
    return;
  }
  if (S.kind === 'camp') {
    renderVote(p);
    return;
  }
  if (!L || L.eid !== S.eid) {
    p.innerHTML = '<p class="wait">…</p>';
    return;
  }
  if (ph === 'final') {
    const st = r => (S.fin[r] ? '<span class="ok">touché ✓</span>' : '<span>…</span>');
    p.innerHTML = `<div class="duo">${whoRow(ME, st(ME))}${whoRow(o, st(o))}</div>
      <div class="card help" id="qcard"><div class="lab">Coup final : répondez tous les deux !</div>${L.done ? `<div class="op" style="font-size:24px;padding:8px 0">En attente de ${esc(S.nm[o])}…</div>` : `<div class="op in">${L.q ? qHTML(L.q) : ''}</div><div class="inp" id="inp"></div>`}</div>${PAD()}`;
    syncInp();
    return;
  }
  if (S.kind === 'chest') {
    renderChest(p);
    return;
  }
  const k = S.kind,
    KK = K[k],
    rel = KK.mode === 'relay';
  const say =
    MODE === 'solo' && L.q && L.q.ink != null
      ? `<div class="say">${duckIcon('g')}<span>Plume voit le chiffre caché sous l’encre :</span><b>${L.q.tk[L.q.ink]}</b></div>`
      : S.ln[o].ink != null && KK.ink
        ? `<div class="say">${icon('octo')}<span>Le calcul de ${esc(S.nm[o])} est taché d’encre ! Dis-lui le chiffre caché :</span><b>${S.ln[o].ink}</b></div>`
        : '';
  const top = rel
    ? `<div class="turn">${duckIcon(S.rl.turn)}<span>${S.rl.turn === ME ? (k === 'storm' ? 'À toi d’écoper !' : 'Le requin t’attaque !') : `Au tour de ${esc(S.nm[o])}`}</span></div><div class="water" title="progression"><i style="width:${Math.round((S.rl.n / S.rl.need) * 100)}%"></i></div>`
    : `<div class="duo">${whoRow(ME, laneStatus(ME))}${whoRow(o, laneStatus(o))}</div>`;
  let lab = '';
  if (L.help)
    lab = rel
      ? `Pendant son tour : tiens la voile (+${2 + (S.gear[ME].up.buoy | 0)} s pour ${esc(S.nm[o])})`
      : KK.help === 'coin'
        ? 'En attendant : chaque bonne réponse = 1 pièce de plus'
        : S.ln[o].sh >= 2
          ? `${esc(S.nm[o])} a déjà 2 bouées : continue pour la suivante`
          : `Aide ${esc(S.nm[o])} : une bonne réponse = une bouée`;
  else if (L.end) lab = 'Pêche éclair : vite, vite !';
  else if (L.thr)
    lab =
      k === 'gull'
        ? 'Un seul essai !'
        : KK.boss
          ? L.q && L.q.ink != null
            ? `Encre ! ${esc(S.nm[o])} voit le chiffre caché`
            : 'Réponds avant qu’il frappe'
          : k === 'storm'
            ? 'Écope avant la vague !'
            : 'Réponds avant le rocher';
  else if (k === 'beaver' && L.q) lab = 'Pas de chrono : prends ton temps';
  const content = L.q
    ? `<div class="op${soft ? '' : ' in'}">${qHTML(L.q)}</div><div class="inp" id="inp"></div>`
    : `<div class="op" style="font-size:22px;padding:8px 0">${L.end ? (L.d >= S.ln[ME].need ? 'Filet plein !' : 'Temps écoulé !') : S.ln[o].f ? '…' : `Bravo ! On attend ${esc(S.nm[o])}…`}</div>`;
  p.innerHTML = `${top}${say}<div class="card${L.help ? ' help' : ''}" id="qcard"><div class="lab">${lab}</div>${content}${(L.thr && !L.help) || L.end ? '<div class="timer"><i id="tbar"></i></div>' : ''}</div>${PAD()}`;
  syncInp();
}
// choisir ensemble : la route, le campement, réparer après un naufrage
function renderVote(p) {
  const V = S.vote,
    o = other(ME);
  if (!V) {
    p.innerHTML = '<p class="wait">…</p>';
    return;
  }
  const mine = V.v[ME],
    his = V.v[o],
    dis = mine >= 0 && his >= 0 && mine !== his;
  const vt = i =>
    ['h', 'g']
      .filter(r => V.v[r] === i)
      .map(r => duckIcon(r))
      .join('');
  let head, opts;
  if (V.k === 'map') {
    const n = V.opts.length;
    head = `<p class="mt">${n > 1 ? 'Bifurcation !' : 'La suite de la rivière'}</p><p class="md">${n > 1 ? 'Choisissez votre route ensemble : touchez un chemin ici ou sur la carte.' : 'Touchez le chemin quand vous êtes prêts.'}</p>`;
    opts = V.opts
      .map((c, i) => {
        const inf = nodeInfo(node(S.at[0] + 1, c));
        return `<button class="opt${mine === i ? ' mine' : ''}" data-v="${i}">${icon(inf.ic)}<span><b>${esc(inf.t)}${inf.tag && inf.tag[0] ? `<span class="tag ${inf.tag[1]}">${inf.tag[0]}</span>` : ''}</b><small>${esc(inf.d)}</small></span><span class="vt">${vt(i)}</span></button>`;
      })
      .join('');
  } else if (V.k === 'camp') {
    head = `<p class="mt">${K.camp.t}</p><p class="md">Choisissez ensemble une seule chose.</p>`;
    opts = V.opts
      .map((c, i) => {
        const C = CAMP[c];
        return `<button class="opt${mine === i ? ' mine' : ''}" data-v="${i}">${icon(C.ic)}<span><b>${C.n}</b><small>${C.d}</small></span><span class="vt">${vt(i)}</span></button>`;
      })
      .join('');
  } else {
    head = `<p class="mt">Naufrage !</p><p class="md">Le radeau n’a plus de planches. Réparez-le et retentez l’étape.</p>`;
    opts = `<button class="opt${mine === 0 ? ' mine' : ''}" data-v="0">${icon('camp')}<span><b>Réparer et repartir</b><small>Le radeau repart avec ${Math.max(5, Math.ceil(plMax() * 0.6))} planches.</small></span><span class="vt">${vt(0)}</span></button>`;
  }
  const hint = dis
    ? `Pas d’accord ! ${esc(S.nm[o])} préfère un autre choix : parlez-vous.`
    : mine >= 0 && his < 0
      ? `On attend ${esc(S.nm[o])}…`
      : '';
  p.innerHTML = `${head}<div class="opts">${opts}</div><p class="hint">${hint}</p>`;
}
function renderChest(p) {
  const o = other(ME),
    c = S.ch,
    mine = mySlots(),
    typ = typable(),
    solo = MODE === 'solo';
  const clueRow = (s, q) =>
    `<div class="clue">${symSVG(s)}<span class="ct">${qHTML(q)}</span>${solo ? '' : `<span class="tp">${esc(S.nm[o])} a tapé<b>${c.dl[s] === '' ? '–' : esc(c.dl[s])}</b></span>`}</div>`;
  const botRow = (s, i) => {
    const q = BOT.clues && BOT.clues[i];
    return `<div class="clue">${symSVG(s)}<span class="say" style="background:none;color:inherit;padding:0;margin:0;animation:none">Plume te dit :</span><b style="font:900 22px Nunito;margin-left:6px">${q ? q.ans : '…'}</b></div>`;
  };
  p.innerHTML = `<div class="parch"><h3>${solo ? 'Ton parchemin et celui de Plume' : 'Ton parchemin : calcule, puis dis le nombre'}</h3>
      ${mine.map((s, i) => clueRow(s, L.clues[i])).join('')}${solo ? [1, 3].map((s, i) => botRow(s, i)).join('') : ''}</div>
    <div class="lock" id="lock">${[0, 1, 2, 3]
      .map(i => {
        const t = typ.includes(i),
          v = t ? L.dl[i] : c.dl[i],
          res = c.res && L.resShow ? c.res.ok[i] : null;
        return `<button class="dial${t ? ' mine' : ''}${t && L.sel === i ? ' sel' : ''}${res === true ? ' ok' : res === false && L.resN === c.res.n ? ' ko' : ''}" data-dial="${i}" ${t ? '' : 'tabindex="-1"'} aria-label="${SYM[i].n}">${symSVG(i)}<b>${esc(v) || '&nbsp;'}</b><small>${t ? 'tu tapes' : esc(S.nm[o])}</small></button>`;
      })
      .join('')}</div>
    ${PAD('Ouvrir')}`;
  const full = [0, 1, 2, 3].every(i => (typ.includes(i) ? L.dl[i] : c.dl[i]) !== '');
  $('okb').disabled = !full;
}
function syncInp() {
  const i = $('inp');
  if (i) i.textContent = L ? L.inp : '';
}
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  audioOn();
  if (b.dataset.v != null) {
    sfx('vote');
    me({ t: 'vote', i: +b.dataset.v, e: S.vote && S.vote.k === 'camp' ? S.eid : null });
    return;
  }
  if (b.dataset.dial != null) {
    if (!L) return;
    const i = +b.dataset.dial;
    if (!typable().includes(i)) return;
    sfx('tap');
    L.sel = i;
    renderPanel();
    return;
  }
  if (b.dataset.k != null) key(b.dataset.k);
});
function key(k) {
  if (!L || !S) return;
  if (S.ph === 'play' && S.kind === 'chest') {
    const i = L.sel;
    if (k === 'ok') {
      if (!$('okb') || $('okb').disabled) return;
      sfx('tap');
      me({ t: 'open' });
      return;
    }
    if (i < 0) return;
    if (k === 'del') L.dl[i] = L.dl[i].slice(0, -1);
    else if (L.dl[i].length < 5) L.dl[i] += k;
    sfx('tap');
    me({ t: 'dial', i, v: L.dl[i] });
    renderPanel();
    return;
  }
  if (!L.q || L.lock > 0 || L.done) return;
  if (k === 'del') {
    L.inp = L.inp.slice(0, -1);
    sfx('tap');
  } else if (k === 'ok') {
    if (L.inp) answer();
    return;
  } else if (L.inp.length < 5) {
    L.inp += k;
    sfx('tap');
  }
  syncInp();
  if (L.inp.length >= String(L.q.ans).length) answer();
}
addEventListener('keydown', e => {
  if (!$('game').classList.contains('on') || OVER) return;
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter') key('ok');
});

// ---------- réagir à chaque nouvel état ----------
let PREV = null;
function onState() {
  if (!S) return;
  const pv = PREV;
  PREV = JSON.parse(JSON.stringify(S));
  const o = other(ME);
  $('hRiv').textContent = RIV[S.riv].n;
  $('hStep').textContent = stepTxt();
  $('pl').textContent = S.pl;
  $('gold').textContent = S.gold;
  $('hPl').classList.toggle('low', S.pl <= 2);
  if (pv && S.pl < pv.pl && pv.eid === S.eid) {
    const c = $('hPl');
    c.classList.remove('hurt');
    void c.offsetWidth;
    c.classList.add('hurt');
    for (let i = 0; i < Math.min(3, pv.pl - S.pl); i++) flyLog();
  }
  if (pv && S.pl > pv.pl) {
    const c = $('hPl');
    c.classList.remove('gain');
    void c.offsetWidth;
    c.classList.add('gain');
  }
  if (pv && S.gold > pv.gold) {
    const c = $('hGold');
    c.classList.remove('gain');
    void c.offsetWidth;
    c.classList.add('gain');
  }
  drawRaft();
  const lastN = pv ? pv.fxn : S.fxn;
  for (const f of S.fx) if (f.n > lastN) playFx(f);
  // la menace de l'autre repart (rocher, vague, pince, requin)
  if (S.ph === 'play') {
    const ln = S.ln[o];
    if (!pv || pv.eid !== S.eid || ln.thr !== pv.ln[o].thr) {
      if (ln.thr > 0) {
        P[o].thr = ln.thr;
        P[o].t0 = now();
        P[o].T = ln.T;
        RK[o].on = true;
      } else {
        P[o].thr = -1;
        RK[o].on = false;
      }
    }
    if (pv && pv.eid === S.eid && ln.bs > pv.ln[o].bs) P[o].T += ln.bs - pv.ln[o].bs;
  }
  // du temps en plus, offert par l'autre
  if (L && L.eid === S.eid && S.ln[ME].bs > L.seenBs) {
    const n = S.ln[ME].bs - L.seenBs;
    L.seenBs = S.ln[ME].bs;
    if (L.thr) {
      L.t += n;
      L.T = Math.max(L.T, L.t);
    }
    toast(`${S.nm[o]} t’aide : +${n} s !`);
  }
  const newEv = !L || L.eid !== S.eid;
  if (S.ph === 'play' && newEv) {
    sceneFor();
    initLocal();
    const t = {
      rocks: S.nv === 'rapids' ? 'Les rapides !' : 'Les rochers !',
      chest: 'Un coffre !',
      storm: 'La tempête !',
      fish: 'Des poissons !',
      beaver: 'Un castor !',
      gull: 'Une mouette !',
      current: 'Le courant !',
      camp: 'Un campement',
      crab: 'Le Crabe géant !',
      octo: 'La Pieuvre !',
      shark: 'Le Grand Requin !'
    }[S.kind];
    big(t);
    sfx(S.kind === 'storm' ? 'thunder' : 'go');
    if (S.kind === 'storm') flash();
  } else if (S.ph === 'final' && L && L.ph !== 'final') {
    L.ph = 'final';
    L.done = false;
    L.help = false;
    L.thr = false;
    newQ();
    renderPanel();
  } else if (S.ph === 'play' && S.kind === 'chest' && L && S.ch.res && S.ch.res.n !== L.resN) chestResult();
  else if (S.ph === 'play' && L && S.rl && S.rl.k !== L.rk) {
    if (L.lock > 0) L.after = syncRelay;
    else syncRelay();
    refreshTop();
  } else if (pv && (pv.ph !== S.ph || !L)) renderPanel();
  else if (S.ph !== 'play' && S.ph !== 'final') renderPanel();
  else if (S.ph === 'play' && (S.kind === 'chest' || S.kind === 'camp' || S.kind === 'current'))
    renderPanel();
  else if (S.ph === 'play' && L && K[S.kind].mode === 'lane' && !L.q && !L.thr && !L.end) {
    if (L.d >= S.ln[ME].need && !L.help && K[S.kind].help && !S.ln[o].f) goHelp();
    else refreshTop();
  } else refreshTop();
  if (L) L.ph = S.ph;
  sceneFor();
  if (pv && pv.ph !== S.ph) {
    if (S.ph === 'wreck') {
      sfx('fail');
      big('Naufrage !', 1800);
    }
    if (S.ph === 'won') setTimeout(showWin, 1400);
  } else if (!pv && S.ph === 'won') showWin();
}
// mise à jour légère du haut du panneau (états des deux joueurs, encre, aide)
function refreshTop() {
  if (!S || !L || S.ph !== 'play') return;
  const o = other(ME),
    k = S.kind,
    KK = K[k];
  if (!KK || KK.mode === 'chest') return;
  if (L.help && KK.mode === 'lane' && S.ln[o].f) {
    L.help = false;
    L.q = null;
    renderPanel();
    return;
  }
  const d = document.querySelector('#panel .duo');
  if (d) d.innerHTML = whoRow(ME, laneStatus(ME)) + whoRow(o, laneStatus(o));
  const w = document.querySelector('#panel .water i');
  if (w && S.rl) w.style.width = Math.round((S.rl.n / S.rl.need) * 100) + '%';
  const sy = document.querySelector('#panel .say'),
    want = S.ln[o].ink != null && KK.ink;
  if (!!sy !== want) renderPanel(true);
  else if (sy) {
    const b = sy.querySelector('b');
    if (b) b.textContent = S.ln[o].ink;
  }
  const lb = document.querySelector('#qcard .lab');
  if (L.help && lb && KK.help === 'buoy')
    lb.textContent =
      S.ln[o].sh >= 2
        ? `${S.nm[o]} a déjà 2 bouées : continue pour la suivante`
        : `Aide ${S.nm[o]} : une bonne réponse = une bouée`;
}
function playFx(f) {
  if (f.k === 'sync') {
    sfx('sync');
    toast('Synchro ! +1 pièce', true);
    return;
  }
  if (f.k === 'wreck' || f.k === 'final') {
    if (f.k === 'final') {
      big('Coup final !');
      sfx('go');
    }
    return;
  }
  if (f.k === 'won') {
    sfx('perfect');
    big('Victoire !', 2000);
    return;
  }
  if (f.k === 'chest' || f.k === 'chestbad') return;
  if (f.k === 'gullok') {
    sfx('coin');
    toast('Mouette repoussée : +6 pièces !', true);
    return;
  }
  if (f.k === 'camp') {
    sfx('buy');
    toast(
      f.x === 'repair'
        ? 'Radeau réparé : +3 planches'
        : f.x === 'fish'
          ? 'Belle pêche : +8 pièces'
          : 'Chacun aura une bouée au prochain défi',
      true
    );
    return;
  }
  if (f.r === ME && f.k !== 'claw') return; // tes propres gestes sont déjà joués chez toi
  switch (f.k) {
    case 'dodge':
      rockOut(f.r, false);
      paddle(f.r);
      break;
    case 'bail':
      rockOut(f.r, false);
      paddle(f.r);
      break;
    case 'crash':
      rockOut(f.r, true);
      sfx('crash');
      shake();
      break;
    case 'wave':
      rockOut(f.r, true);
      sfx('crash');
      shake();
      break;
    case 'bite':
      sfx('hit');
      paddle(f.r);
      break;
    case 'bite2':
      sfx('crash');
      shake();
      break;
    case 'block':
      rockOut(f.r, false);
      sfx('block');
      break;
    case 'hit':
      clawHit(f.r);
      paddle(f.r);
      break;
    case 'claw': {
      const a = document.querySelector('#cl-' + f.r + ' .arm');
      if (a && !reduce)
        a.animate(
          [
            { transform: 'translateY(0)', opacity: 1 },
            { transform: 'translateY(70px) rotate(25deg)', opacity: 0 }
          ],
          { duration: 700, easing: 'ease-in' }
        );
      sfx('hit');
      toast(
        f.r === ME
          ? S.kind === 'octo'
            ? 'Tes tentacules sont coupés !'
            : 'Ta pince est cassée !'
          : `${S.nm[f.r]} a fini sa part !`
      );
      setTimeout(() => sceneFor(), 700);
      break;
    }
    case 'help':
      sfx('help');
      break;
    case 'coin':
      sfx('coin');
      break;
    case 'fish':
      jumpFish(f.r);
      break;
    case 'log':
      flyLog(true);
      break;
    case 'steal':
      sfx('gull');
      toast('La mouette a volé 5 pièces !');
      break;
  }
}
function chestResult() {
  const c = S.ch.res;
  L.resN = c.n;
  L.resShow = true;
  // tes symboles : tu sais maintenant si tes calculs étaient justes
  mySlots().forEach((s, i) => {
    const q = L.clues[i];
    if (q && q.a) appRecord(q.a, q.b, c.ok[s], 5000, q.op);
    if (!c.ok[s] && q) L.miss.set(qText(q), q);
  });
  for (const i of typable()) if (!c.ok[i]) L.dl[i] = '';
  if (c.ok.every(Boolean)) {
    sfx('chest');
    openChest();
    big('Coffre ouvert !');
  } else {
    const n = c.ok.filter(x => !x).length;
    sfx('bad');
    buzz([60, 40, 60]);
    shake();
    toast(`Mauvais code : ${n} symbole${n > 1 ? 's' : ''} faux. Vérifiez vos calculs !`);
  }
  renderPanel();
  setTimeout(() => {
    if (L && L.resN === c.n) {
      L.resShow = false;
      if (S.ph === 'play') renderPanel();
    }
  }, 1600);
}
function openChest() {
  const lid = $('lid'),
    co = $('coins');
  if (!lid) return;
  tween(520, k => {
    const e = 1 - Math.pow(1 - k, 3);
    lid.setAttribute(
      'transform',
      `translate(0 ${(-6 * e).toFixed(2)}) rotate(${(-32 * e).toFixed(2)} 24 -16)`
    );
    co.setAttribute('opacity', Math.min(1, k * 2).toFixed(2));
    co.setAttribute('transform', `translate(0 ${(-20 * e).toFixed(2)})`);
  });
}
