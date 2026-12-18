// Interface de jeu : choix de la difficulté, cartes en main, Joker et Miroir, pavé de calcul, envoi des troupes.

const dropSVG = n =>
  `<svg class="dp" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1C9 6 3 12 3 18a9 9 0 0 0 18 0C21 12 15 6 12 1Z" fill="#F2A72E" stroke="#fff" stroke-width="2"/><text x="12" y="22" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#fff">${n}</text></svg>`;
const crownSVG = (on, col) =>
  `<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 6l5 5 5-8 5 8 5-5-2 12H4z" fill="${on ? '#F4C24D' : '#EDE6D8'}" stroke="${on ? col : '#D3C8B2'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const shieldSVG = (c, d) =>
  `<circle cx="20" cy="20" r="18" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M9 30q-2-7 4-8 1 4 3 6z" fill="${c}"/><ellipse cx="19" cy="29" rx="10" ry="6" fill="${c}"/><circle cx="23" cy="17" r="7" fill="${c}"/><path d="M29 17q6-1 6 2-3 3-7 1z" fill="#FF8A3D"/><circle cx="25" cy="15" r="2.3" fill="#fff"/><circle cx="25.5" cy="15.3" r="1.5" fill="#14171F"/><circle cx="25" cy="14.6" r=".55" fill="#fff"/><path d="M13 29q5-4 10 0-5 4-10 0z" fill="${d}"/>`;
$('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-k="${n}">${n}</button>`).join('');
// ---------- page d'accueil : la bannière de la plage, les chiffres, les modes, l'adversaire ----------
// un château de sable (ses créneaux, sa porte) et son drapeau, du côté du canard qui le défend
function castleArt(x, flag, dir) {
  const cren = (x0, x1, y, h) => {
    let d = `M${x0} ${y}`;
    for (let c = x0, i = 0; c < x1; c += 7, i++) d += i % 2 ? `h7` : `v${-h}h7v${h}`;
    return d;
  };
  return `<g transform="translate(${x} 0)">
    <path d="${cren(-28, 28, 86, 6)}V118H-28Z" fill="#EBCB8B"/>
    <path d="${cren(-12, 12, 60, 6)}V86H-12Z" fill="#F2D69C"/>
    <path d="M-28 112h56v6h-56z" fill="#D9B26C"/>
    <path d="M-6 118v-12a6 6 0 0 1 12 0v12z" fill="#A87C3E"/>
    <circle cx="-17" cy="98" r="2.6" fill="#C79A55"/><circle cx="17" cy="98" r="2.6" fill="#C79A55"/>
    <path d="M0 54V28" stroke="#8a6a3a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M0 29l${17 * dir} 6l${-17 * dir} 6z" fill="${flag}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>
  </g>`;
}
// deux canards face à face, chacun avec sa force : le tien (jaune) et celui du bot (noir)
function drawArt() {
  const tag = (x, n, bg, ink) =>
      `<rect x="${x - 19}" y="31" width="38" height="24" rx="12" fill="${bg}" stroke="#fff" stroke-width="2"/><text x="${x}" y="48" fill="${ink}">${n}</text>`,
    cloud = (x, y, s) =>
      `<path transform="translate(${x} ${y}) scale(${s})" class="cl" d="M0 10a8 8 0 0 1 8-8 10 10 0 0 1 18-1 8 8 0 0 1 10 9z"/>`;
  $('art').innerHTML = `${Duck.DEFS}
    ${cloud(92, 18, 0.9)}${cloud(244, 30, 0.7)}
    <path class="du" d="M0 108Q90 98 180 106T358 102V134H0Z"/>
    ${castleArt(46, TEAM.p.c, 1)}${castleArt(312, TEAM.e.c, -1)}
    <g transform="translate(148 110) scale(1.12)">${Duck.body(Duck.skin())}</g>
    <g transform="translate(210 110) scale(1.12)">${Duck.body(foeSkin(DK.bot), true)}</g>
    <path d="M179 70l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3z" fill="#FF8A3D" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    ${tag(148, 56, TEAM.p.c, '#6B4300')}${tag(210, 42, TEAM.e.c, '#ffffff')}
    <path class="w1" d="M0 122q22-6 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z"/>
    <path class="w2" d="M0 128q22-5 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z"/>`;
}
const HOW = {
  x: ['Touche deux cartes : 7 et 8', 'Tape le résultat, 56 : ton canard a cette force'],
  '+': [
    'Touche deux cartes : elles donnent la force du canard',
    "Réussis le calcul d'addition qui s'affiche"
  ],
  '-': [
    'Touche deux cartes : elles donnent la force du canard',
    "Réussis le calcul de soustraction qui s'affiche"
  ],
  ':': [
    'Touche deux cartes : elles donnent la force du canard',
    "Réussis le calcul de division qui s'affiche"
  ]
};
const nb = t =>
  t
    .replace(/ ([:×+−=?])/g, ' $1')
    .replace(/(\d) (\d)/g, '$1 $2')
    .replace(/et (\d)/g, 'et $1');
function renderDiff() {
  if ($('bossLv')) renderBoss();
  $('diff').innerHTML = Object.entries(DIFF)
    .map(
      ([id, d]) =>
        `<button data-d="${id}" class="${ST.diff === id ? 'on' : ''}" aria-pressed="${ST.diff === id}"><b>${d.name}</b><span>${d.desc}</span></button>`
    )
    .join('');
  // les chiffres : victoires et parties contre le bot, parties de la semaine (bilan de l'app)
  const A = appLoad(),
    Wk = A.sem && A.sem.w === wkKey() ? A.sem.g || {} : {},
    wk = Wk.clash || 0,
    w = ST.wins,
    n = ST.played;
  $('stWin').textContent = w;
  $('stWinT').textContent = `victoire${w > 1 ? 's' : ''}`;
  $('stPlayed').textContent = n;
  $('stPlayedT').textContent = `partie${n > 1 ? 's' : ''} jouée${n > 1 ? 's' : ''}`;
  $('stWk').textContent = wk;
  $('stWkT').textContent = `partie${wk > 1 ? 's' : ''} cette semaine`;
  const H = HOW[CL_OP] || HOW.x;
  $('how1').textContent = nb(H[0]);
  $('how2').textContent = nb(H[1]);
  if (CL_OP !== 'x')
    $('tagTxt').textContent =
      `Pose deux cartes, réussis un calcul ${{ '+': "d'addition", '-': 'de soustraction', ':': 'de division' }[CL_OP]} pour créer un soldat et fais tomber le château du roi ennemi.`;
  $('snd').setAttribute('aria-pressed', String(!ST.muted));
  $('snd').setAttribute('aria-label', ST.muted ? 'Son coupé' : 'Son activé');
  drawArt();
}
const MIRSVG =
  '<svg class="mi" viewBox="0 0 24 34" aria-hidden="true"><path d="M12 22v9" stroke="#8C6A2E" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="12" cy="12" rx="9.5" ry="11" fill="#F2C55C" stroke="#8C6A2E" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="7" ry="8.4" fill="#DDEEF8"/><path d="M8 9l5-4M8 14l8-7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
function renderHand() {
  const S = G.p,
    key =
      S.hand.join() +
      '|' +
      (S.ice ? S.ice.i : '') +
      '|' +
      S.next +
      '|' +
      sel.join() +
      '|' +
      mirMode +
      '|' +
      selSlot +
      '|' +
      G.bar.map(r => (r ? r.P : 0)).join() +
      '|' +
      Object.keys(G.frg || {}).length;
  if (key === handKey) return;
  handKey = key;
  $('bar').innerHTML = G.bar
    .map((r, i) =>
      r
        ? `<button class="slot full${selSlot === i ? ' sel' : ''}" data-s="${i}" aria-label="Troupe ${r.P} prête, coût ${r.cost}">${r.P}<small>${r.cost}</small></button>`
        : `<button class="slot${sel.length === 2 ? ' open' : ''}" data-s="${i}" aria-label="Case vide de la caserne">+</button>`
    )
    .join('');
  $('next').innerHTML =
    'Après' +
    (S.next > 0
      ? `<div class="card mini" style="--c:${DIG[S.next]}"><b>${S.next}</b></div>`
      : S.next === MIR
        ? `<div class="card mini mr">${MIRSVG}</div>`
        : `<div class="card mini jk"><b>J</b></div>`);
  // une carte qui, avec celle choisie, fait un calcul qui t'a déjà piégé : badge « +10 »
  const fp = i =>
    sel.length === 1
      ? i !== sel[0] && fragile(hv(S, sel[0]), hv(S, i))
      : sel.length === 2 && sel.includes(i) && fragile(hv(S, sel[0]), hv(S, sel[1]));
  $('cards').innerHTML = S.hand
    .map((d, i) => {
      const o = sel.indexOf(i);
      if (d === MIR)
        return `<button class="card mr${mirMode === i ? ' sel' : ''}" data-i="${i}" aria-label="Carte miroir : copie un soldat ennemi">${MIRSVG}<i>MIROIR</i></button>`;
      if (d === 0)
        return `<button class="card jk" data-i="${i}" aria-label="Joker : choisis son chiffre">${dropSVG('?')}<b aria-hidden="true">J</b><i>JOKER</i></button>`;
      const ice = S.ice && S.ice.i === i,
        fr = !ice && fp(i);
      return `<button class="card${o >= 0 ? ' sel' : ''}${ice ? ' ice' : ''}${fr ? ' frg' : ''}${d > 9 ? ' big' : ''}" data-i="${i}" style="--c:${DIG[d]}" aria-label="Carte ${d}${ice ? ', gelée' : ''}${fr ? ', calcul fragile : +' + FRG : ''}">${dropSVG(d)}<b>${d}</b>${o >= 0 ? `<em aria-hidden="true">${o + 1}</em>` : ''}${fr ? `<u aria-hidden="true">+${FRG}</u>` : ''}${ice ? '<i class="frz"></i>' : ''}</button>`;
    })
    .join('');
}
function ui() {
  if (!G || mode === 'menu') return;
  const S = G.p,
    set = (id, k, v, f) => {
      if (U[k] !== v) {
        U[k] = v;
        f ? f(v) : ($(id).textContent = v);
      }
    };
  if (G.co) {
    const b = G.troops.find(t => t.boss),
      nm = G.co.inf.foe.n,
      w = Math.max(0, Math.ceil(G.t - (COT - BOSS_AT)));
    const sn = G.co.inf.foe.s || nm;
    set(
      'eName',
      'bn',
      b
        ? `${sn}\n${Math.max(0, Math.ceil(b.hp))} PV`
        : G.co.res === 'win'
          ? `${sn}\nvaincu !`
          : `${sn}\ndans ${w} s`
    );
    const be = G.net === 'guest' ? G.co.bel : G.e.el;
    set('eElN', 'bel', Math.floor(be));
    $('eElF').style.width = Math.min(100, (be / MAXE) * 100) + '%';
  }
  set('eNum', 'e', Math.floor(S.el));
  $('efill').style.width = (S.el / MAXE) * 100 + '%';
  set('efill', 'x2', G.x2, v => {
    $('efill').classList.toggle('x2', v);
    $('clock').classList.toggle('x2', v);
  });
  const s = Math.max(0, Math.ceil(G.t));
  set('clock', 's', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  set(
    'crP',
    'pc',
    G.p.crowns,
    v => ($('crP').innerHTML = [0, 1, 2].map(i => crownSVG(i < v, TEAM.p.c)).join(''))
  );
  set(
    'crE',
    'ec',
    G.e.crowns,
    v => ($('crE').innerHTML = [0, 1, 2].map(i => crownSVG(i < v, TEAM.e.c)).join(''))
  );
  renderHand();
  let t;
  const h = S.hand.map((d, i) => hv(S, i));
  if (jpick >= 0) t = '<em>Joker</em> : choisis son chiffre, il le gardera';
  else if (mirMode >= 0) t = "<em>Miroir</em> : touche un soldat ennemi entouré d'argent";
  else if (selSlot >= 0) {
    const r = G.bar[selSlot];
    t = `<b>Troupe ${r.P}</b> · coût <em>${r.cost}</em> · ${spdTag(r.P)} · touche un couloir`;
  } else if (sel.length === 2) {
    const a = h[sel[0]],
      b = h[sel[1]],
      c = a + b,
      free = G.bar.includes(null);
    t = `<b>${CL_OP === 'x' ? `${a} × ${b}` : `Force ${a * b}`}</b> · coût <em>${c}</em> · ${fragile(a, b) ? `<em>déjà piégé : +${FRG}</em>` : spdTag(a * b)}${S.el >= c ? '' : free ? ` · manque ${Math.ceil(c - S.el)} : caserne` : ` · manque ${Math.ceil(c - S.el)}`}`;
  } else if (sel.length === 1)
    t = `<b>${h[sel[0]]}${CL_OP === 'x' ? ' × …' : ''}</b> choisis une 2<sup>e</sup> carte`;
  else if (G.myLane >= 0 && !S.hand.includes(0) && !S.hand.includes(MIR))
    t = `Ton couloir : <em>${G.myLane ? 'droite' : 'gauche'}</em> · choisis 2 cartes`;
  else
    t = S.hand.includes(0)
      ? 'Le <em>Joker</em> devient le chiffre que tu veux : touche-le'
      : S.hand.includes(MIR)
        ? 'Le <em>Miroir</em> copie un soldat ennemi : touche-le'
        : 'Choisis 2 cartes : leur produit = la force de ta troupe';
  set('pre', 'pre', t, v => ($('pre').innerHTML = v));
  set('stk', 'stk', G.streak + '|' + G.boost, () => {
    const n = G.streak % 3;
    $('stk').className = 'spd b' + G.boost;
    $('stk').innerHTML =
      [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + `<b>${fmtB(G.boost)}</b>`;
    $('efill').classList.toggle('boost', G.boost > 0);
  });
}

// Cartes fragiles (idée de l'audit v93) : un calcul qui t'a déjà piégé (dans Clash ou dans l'app) donne une troupe
// plus forte, +10, quand tu le réussis. Une fois par calcul et par partie, et seulement avec ×.
const FRG = 10;
function fragile(a, b) {
  if (CL_OP !== 'x' || !G || G.demo || !(a >= 2 && b >= 2)) return false;
  const k = ck(a, b);
  if (G.frg && G.frg[k]) return false;
  if (ST.miss[k]) return true;
  if (!G.appF) G.appF = appLoad().facts || {};
  const f = G.appF[k];
  return !!f && f.w > 0 && f.box != null && f.box <= 1;
}

function tapCard(i) {
  if (mode !== 'play' || pad || G.ended) return;
  audioOn();
  const S = G.p;
  if (S.ice && S.ice.i === i) {
    sfx('bad');
    banner('Carte gelée !');
    return;
  }
  // le Joker : on choisit son chiffre, et il devient pour de bon une carte de ce chiffre
  if (S.hand[i] === 0) {
    jpick = i;
    showJk();
    sfx('tap');
    return;
  }
  if (S.hand[i] === MIR) {
    sel = [];
    selSlot = -1;
    mirMode = mirMode === i ? -1 : i;
    sfx('tap');
    return;
  }
  mirMode = -1;
  selSlot = -1;
  const o = sel.indexOf(i);
  if (o >= 0) sel.splice(o, 1);
  else {
    if (sel.length === 2) sel.shift();
    sel.push(i);
  }
  sfx('tap');
}
function showJk() {
  const b = $('jk');
  b.classList.toggle('on', jpick >= 0);
  if (jpick < 0) return;
  const mx = G.co ? G.co.inf.cmax : 9;
  b.classList.toggle('wide', mx > 9);
  b.innerHTML =
    '<span>Joker</span>' +
    Array.from({ length: mx - 1 }, (_, i) => i + 2)
      .map(d => `<button data-d="${d}" style="--c:${DIG[d]}" aria-label="Le Joker vaut ${d}">${d}</button>`)
      .join('');
}
$('jk').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || jpick < 0) return;
  const i = jpick;
  jpick = -1;
  G.p.hand[i] = +b.dataset.d;
  showJk();
  handKey = '';
  const c = $('cards').children[i];
  if (c && !reduce)
    c.animate([{ transform: 'scale(1.25) rotate(-6deg)' }, { transform: 'none' }], {
      duration: 280,
      easing: 'ease-out'
    });
  tapCard(i);
});
function tapSlot(i) {
  if (mode !== 'play' || pad || G.ended) return;
  audioOn();
  const r = G.bar[i];
  if (!r) {
    if (sel.length === 2) {
      const [a, b] = [hv(G.p, sel[0]), hv(G.p, sel[1])];
      openPad({ kind: 'prep', a, b, op: '×', ans: a * b, slot: i, cards: [sel[0], sel[1]] });
    } else banner('Choisis 2 cartes');
    return;
  }
  mirMode = -1;
  sel = [];
  selSlot = selSlot === i ? -1 : i;
  sfx('tap');
}
function sendReady(lane) {
  const r = G.bar[selSlot],
    S = G.p;
  G.bar[selSlot] = null;
  selSlot = -1;
  if (S.el >= r.cost && !G.wait.length) {
    S.el -= r.cost;
    launch(lane, r.a, r.b, false, r.bo);
  } else G.wait.push({ a: r.a, b: r.b, lane, cost: r.cost, bo: r.bo });
}
// envoie une troupe : en ligne chez l'invité, c'est l'hôte qui la fait apparaître (bo : bonus d'un calcul fragile)
function launch(lane, a, b, mir, bo) {
  if (G.net === 'guest') {
    netSend('act', { k: 'troop', lane, a, b, m: mir ? 1 : 0, bo: bo ? FRG : 0 });
    const p = spawnPos('p', lane);
    dust(p.x, p.y + 8, 10);
    sfx('spawn');
  } else spawn('p', lane, a, b, false, mir, bo);
}
function deploy(lane) {
  const [i, j] = sel,
    a = hv(G.p, i),
    b = hv(G.p, j);
  openPad({ kind: 'troop', a, b, op: '×', ans: a * b, lane, cards: [i, j] });
}
$('bar').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) tapSlot(+b.dataset.s);
});
$('cards').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  tapCard(+b.dataset.i);
});
cv.addEventListener('pointerdown', e => {
  if (mode !== 'play' || pad || G.ended || paused) return;
  audioOn();
  if (jpick >= 0) {
    jpick = -1;
    showJk();
    return;
  }
  const r = cv.getBoundingClientRect(),
    x = (e.clientX - r.left - ox) / k,
    y = (e.clientY - r.top - oy) / k;
  if (mirMode >= 0) {
    let best = null,
      bd = 1e9;
    for (const t of G.troops)
      if (t.side === 'e') {
        const d = Math.hypot(t.x - x, t.y - 8 - y);
        if (d < t.r + 26 && d < bd) {
          bd = d;
          best = t;
        }
      }
    if (!best) return;
    const N = Math.round(best.hp);
    if (!facs(N).length) {
      float(
        best.x,
        best.y - best.r - 30,
        `Aucun calcul de deux cartes ne donne ${N}`,
        '#FFC2BA',
        1.6,
        13,
        true
      );
      sfx('bad');
      return;
    }
    const card = mirMode;
    mirMode = -1;
    openPad({ kind: 'mirror', N, ans: N, target: best, lane: G.myLane >= 0 ? G.myLane : best.lane, card });
    return;
  }
  const ln = G.myLane >= 0 ? G.myLane : x < W / 2 ? 0 : 1;
  if (selSlot >= 0) return sendReady(ln);
  if (sel.length === 2) deploy(ln);
});

// ---------- pavé : calcul, et choix du diviseur pour le sort ----------
function openPad(q) {
  pad = q;
  q.in = '';
  if (CL_OP !== 'x' && (q.kind === 'troop' || q.kind === 'prep')) {
    // addition, soustraction : les cartes restent la force du canard, le calcul vient de ton parcours
    const it = opPick(appLoad(), CL_OP);
    Object.assign(q, { qa: it.a, qb: it.b, qop: it.op, gap: it.gap, rest: it.rest, ans: opAns(it) });
  }
  if (q.kind === 'troop' || q.kind === 'prep') q.frg = fragile(q.a, q.b);
  if (q.kind === 'troop') think(q);
  $('pad').classList.add('on');
  $('qt').className = '';
  markKeys();
  startTimer();
  showQ();
}
function startTimer() {
  pad.t0 = performance.now();
}
function markKeys() {
  $('keys')
    .querySelector('[data-k="0"]')
    .classList.toggle('no', !!pad && pad.kind === 'mirror');
} // le miroir se tape avec deux cartes de 1 à 9
function showQ(extra) {
  const q = pad,
    sub = `<small>${q.kind === 'prep' ? 'pour la caserne · ' : q.kind === 'mirror' ? 'miroir · deux cartes · ' : ''}${q.frg ? `déjà piégé : +${FRG} · ` : ''}vitesse ${fmtB(G.boost)} · ${G.streak % 3}/3</small>`;
  if (q.kind === 'mirror') {
    const d = extra != null ? [q.sa, q.sb] : [q.in[0] || '?', q.in[1] || '?'];
    $('qtxt').innerHTML = `<i>${d[0]}</i> × <i>${d[1]}</i> = ${q.N}${extra || sub}`;
    return;
  }
  const v = `<i>${extra != null ? q.ans : q.in || '?'}</i>`;
  const it = q.qop && { a: q.qa, b: q.qb, op: q.qop, gap: q.gap, rest: q.rest };
  $('qtxt').innerHTML = q.qop
    ? (q.gap || q.rest ? opQv(it, v) : `${opQ(it)} = ${v}`) + (extra || sub)
    : `${q.a} ${q.op} ${q.b} = ${v}${extra || sub}`;
}
function closePad() {
  if (pad && pad.kind === 'troop') think(null);
  pad = null;
  $('pad').classList.remove('on');
  markKeys();
}
function key(d) {
  if (!pad || pad.lock) return;
  if (pad.kind === 'mirror' && d === '0') return;
  sfx('tap');
  if (d === 'back') pad.in = pad.in.slice(0, -1);
  else if (pad.in.length < Math.max(3, String(pad.ans).length)) pad.in += d;
  showQ();
  if (pad.in.length >= (pad.kind === 'mirror' ? 2 : String(pad.ans).length)) submit();
}
function submit() {
  const q = pad;
  q.lock = true;
  const ms = performance.now() - q.t0,
    S = G.p;
  let ok, fa, fb;
  if (q.kind === 'mirror') {
    const a = +q.in[0],
      b = +q.in[1];
    ok = a * b === q.N;
    if (ok) {
      q.a = fa = a;
      q.b = fb = b;
    } else {
      [fa, fb] = facs(q.N)[0];
      q.sa = fa;
      q.sb = fb;
    }
  } else {
    ok = +q.in === q.ans;
    [fa, fb] = q.op === '×' ? [q.a, q.b] : [q.b, q.ans];
  }
  const fk = q.qop ? null : ck(fa, fb);
  G.log.push({
    txt:
      q.kind === 'mirror'
        ? `${fa} × ${fb} = ${q.N}`
        : q.qop
          ? opFull({ a: q.qa, b: q.qb, op: q.qop, gap: q.gap, rest: q.rest })
          : `${q.a} ${q.op} ${q.b} = ${q.ans}`,
    ok,
    ms
  });
  // chaque calcul nourrit l'entraînement de l'app, avec la réponse tapée quand elle est un résultat (pas pour ÷)
  const g =
    q.kind === 'mirror'
      ? null
      : q.qop
        ? q.gap && q.qop !== ':'
          ? null
          : +q.in
        : q.op === '×'
          ? +q.in
          : null;
  if (!G.demo)
    q.qop
      ? appRecord(q.qa, q.qb, ok, ms, q.qop, g, { gap: q.gap, rest: q.rest })
      : appRecord(fa, fb, ok, ms, 'x', g);
  if (ok && !G.demo) ST.rh = ST.rh * 0.85 + Math.min(8, Math.max(0.6, ms / 1000)) * 0.15; // ton rythme, retenu d'une partie à l'autre
  if (fk && ok) {
    if (ST.miss[fk]) {
      ST.miss[fk]--;
      if (!ST.miss[fk]) delete ST.miss[fk];
    }
  } else if (fk) ST.miss[fk] = (ST.miss[fk] || 0) + 1;
  const bo = ok && q.frg ? FRG : 0;
  if (bo) {
    (G.frg || (G.frg = {}))[ck(q.a, q.b)] = 1;
    G.frgN = (G.frgN || 0) + 1;
  }
  // Vitesse : 3 bonnes réponses d'affilée = l'élixir monte plus vite (jusqu'à ×2,2) ; une erreur = retour à ×1
  if (ok) {
    G.streak++;
    if (G.streak % 3 === 0) {
      G.series++;
      G.net === 'guest' ? (netSend('act', { k: 'jav' }), javelin('p', true)) : javelin('p');
      if (G.boost < 3) {
        G.boost++;
        G.maxBoost = Math.max(G.maxBoost, G.boost);
        banner(`Javelot ! Vitesse ${fmtB(G.boost)}`);
      } else {
        S.el = Math.min(MAXE, S.el + 3);
        banner('Javelot ! +3 élixir');
      }
      sfx('series');
    }
  } else {
    if (G.boost) banner('Vitesse perdue');
    G.streak = 0;
    G.boost = 0;
  }
  // Une erreur ne change PAS les cartes : impossible de rater exprès pour piocher de plus gros chiffres
  if (q.kind === 'prep') {
    sel = [];
    if (ok) {
      useCards(S, ...q.cards);
      G.bar[q.slot] = { a: q.a, b: q.b, P: q.a * q.b + bo, cost: q.a + q.b, bo };
    } else S.el = Math.max(0, S.el - 3);
  } else if (q.kind === 'troop') {
    sel = [];
    const p = spawnPos('p', q.lane);
    if (ok) {
      useCards(S, ...q.cards);
      const c = q.a + q.b;
      if (S.el >= c && !G.wait.length) {
        S.el -= c;
        launch(q.lane, q.a, q.b, false, bo);
      } else G.wait.push({ a: q.a, b: q.b, lane: q.lane, cost: c, bo });
    } else {
      S.el = Math.max(0, S.el - 3);
      G.net === 'guest' ? netSend('act', { k: 'fizz', lane: q.lane, a: q.a, b: q.b }) : fizzle(p.x, p.y);
    }
  } else if (q.kind === 'mirror') {
    if (ok) {
      useCards(S, q.card);
      const c = q.a + q.b;
      if (S.el >= c && !G.wait.length) {
        S.el -= c;
        launch(q.lane, q.a, q.b, true);
      } else G.wait.push({ a: q.a, b: q.b, lane: q.lane, cost: c, mir: true });
    } else S.el = Math.max(0, S.el - 3);
  }
  if (ok) {
    $('qt').className = 'ok';
    sfx('ok');
    if (bo) banner(`Piège déjoué : +${FRG} de force`);
    setTimeout(() => {
      if (pad === q) closePad();
    }, 260);
  } else {
    $('qt').className = 'bad';
    showQ(
      `<small>tu as tapé ${q.kind === 'mirror' ? q.in[0] + ' × ' + q.in[1] : q.in} · tes cartes restent</small>`
    );
    sfx('bad');
    setTimeout(() => {
      if (pad === q) closePad();
    }, 1600);
  }
  saveST();
}
$('keys').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) key(b.dataset.k);
});
$('padB').onclick = () => key('back');
$('padX').onclick = () => {
  if (pad && !pad.lock) {
    closePad();
    sel = [];
  }
};
addEventListener('keydown', e => {
  if (mode !== 'play' || paused) return;
  if (pad) {
    if (/^[0-9]$/.test(e.key)) key(e.key);
    else if (e.key === 'Backspace') key('back');
    else if (e.key === 'Escape') $('padX').onclick();
    return;
  }
  if (/^[1-4]$/.test(e.key)) tapCard(+e.key - 1);
  else if (e.key === '5' || e.key === '/') tapSpell();
  else if (/^[6-8]$/.test(e.key)) tapSlot(+e.key - 6);
  else if ((sel.length === 2 || selSlot >= 0) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const l = e.key === 'ArrowLeft' ? 0 : 1;
    selSlot >= 0 ? sendReady(l) : deploy(l);
  } else if (e.key === 'Escape') {
    sel = [];
    selSlot = -1;
    jpick = -1;
    mirMode = -1;
    showJk();
  }
});
