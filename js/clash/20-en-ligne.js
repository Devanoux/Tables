// Jeu en ligne à deux (1 contre 1 et coop contre un boss) : salons, messages, synchronisation.

// L'hôte fait tourner la vraie partie et envoie l'état ~7 fois par seconde ; l'invité garde sa main,
// son élixir et son pavé chez lui, envoie ses troupes et ses sorts, et voit l'arène retournée (ses troupes en bas).
const API =
  (() => {
    try {
      return localStorage.getItem('tables-api-dev');
    } catch (e) {}
  })() || 'https://table.devanoux.fr';
const esc = v =>
  String(v ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
let tok = null;
try {
  tok = localStorage.getItem('tables-token');
} catch (e) {}
const NET = {
  me: null,
  es: null,
  room: null,
  msg: '',
  err: '',
  oppId: null,
  oppName: 'Ton ami',
  busy: false,
  goneT: null
};
async function api(path, method = 'GET', body) {
  let r;
  try {
    r = await fetch(API + path, {
      method,
      headers: Object.assign(
        { 'Content-Type': 'application/json' },
        tok ? { Authorization: 'Bearer ' + tok } : {}
      ),
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    throw new Error(
      navigator.onLine === false
        ? "Pas d'internet : vérifie ta connexion."
        : 'Le jeu en ligne ne répond pas. Réessaie dans un moment, ou joue seul en attendant !'
    );
  }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && tok) {
    tok = null;
    NET.me = null;
    try {
      localStorage.removeItem('tables-token');
    } catch (e) {}
  }
  if (r.status >= 500) throw new Error('Le jeu en ligne fait une pause. Réessaie dans un moment !');
  if (!r.ok) throw new Error(j.error || 'Erreur ' + r.status);
  return j;
}
const netSend = (event, payload) =>
  NET.room && NET.room.joined
    ? api(`/api/rooms/${NET.room.code}/send`, 'POST', { event, payload }).catch(() => {})
    : Promise.resolve();
// Le compte en ligne est créé avec le pseudo choisi dans l'app (même jeton que les courses)
async function netInit() {
  if (NET.me) return;
  const name = appName();
  try {
    if (tok) {
      try {
        NET.me = await api('/api/me');
      } catch (e) {
        if (tok) throw e;
      }
    }
    if (NET.me && name && NET.me.pseudo !== name) {
      NET.me = null;
      tok = null;
    }
    if (!tok) {
      if (!name) return;
      const j = await api('/api/register', 'POST', { pseudo: name });
      tok = j.token;
      NET.me = j.me;
      try {
        localStorage.setItem('tables-token', tok);
      } catch (e) {}
    }
    NET.err = '';
    openEvents();
  } catch (e) {
    NET.err = e.message;
  }
}
function openEvents() {
  if (NET.es || !tok) return;
  NET.es = new EventSource(API + '/api/events?token=' + encodeURIComponent(tok));
  NET.es.onmessage = e => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (x) {
      return;
    }
    netEvent(m);
  };
  NET.es.onopen = () => {
    const R = NET.room;
    if (R && R.joined)
      api(`/api/rooms/${R.code}/join`, 'POST', { color: TEAM.p.c, host: R.host, status: 'lobby' })
        .then(j => {
          if (NET.room === R) {
            R.players = j.players || R.players;
            renderNet();
          }
        })
        .catch(() => {});
  };
}
function netEvent(m) {
  const R = NET.room;
  if (!R || m.room !== R.code) return;
  if (m.type === 'presence') {
    R.players = m.players || [];
    renderNet();
    watchOpp();
    return;
  }
  if (m.type !== 'bc' || (NET.me && m.from === NET.me.id)) return;
  const p = m.payload || {};
  if (m.event === 'start') {
    if (!R.host) {
      if (p.guest === NET.me.id) {
        NET.oppId = m.from;
        NET.oppName = p.host || 'Ton ami';
        DK.opp = DK.mate = p.sk ? Duck.unpack(p.sk) : null;
        CO = p.coop && p.coop.lvl >= 1 ? { lvl: Math.min(99, p.coop.lvl | 0) } : null;
        startGame('guest');
      } else {
        NET.msg = 'La partie a été lancée avec un autre joueur.';
        renderNet();
      }
    }
    return;
  }
  if (!G || !G.net || (G.ended && m.event !== 'end')) return;
  if (G.net === 'host') {
    if (m.event === 'skin') {
      DK.opp = DK.mate = Duck.unpack(p.k);
      paintFoe();
    } else if (m.event === 'act') hostAct(p);
    else if (m.event === 'think') G.think.e = G.co ? null : p.a ? { a: p.a, b: p.b, lane: p.lane } : null;
    else if (m.event === 'quit') forfeit(`${NET.oppName} a abandonné.`);
  } else {
    if (m.event === 'snap') applySnap(p);
    else if (m.event === 'refund') {
      G.p.el = Math.min(MAXE, G.p.el + (+p.c || 0));
      G.perfect++;
    } else if (m.event === 'end' && !G.ended) {
      applySnap(p.s);
      G.ended = true;
      closePad();
      setTimeout(showOver, 1300);
    } else if (m.event === 'quit') forfeit(`${NET.oppName} a abandonné.`);
  }
}
// si l'adversaire quitte le salon pendant la partie, il a perdu au bout de 8 s
function watchOpp() {
  const R = NET.room;
  if (!G || !G.net || G.ended || mode !== 'play' || !R) return;
  const here = R.players.some(p => p.id === NET.oppId);
  clearTimeout(NET.goneT);
  if (!here)
    NET.goneT = setTimeout(() => {
      if (NET.room && !NET.room.players.some(p => p.id === NET.oppId))
        forfeit(`${NET.oppName} a quitté la partie.`);
    }, 8000);
}
function forfeit(why) {
  if (!G || G.ended) return;
  G.ended = true;
  G.forfeit = why;
  closePad();
  setTimeout(showOver, 700);
}
function think(q) {
  if (!G || !G.net) return;
  const v = q ? { a: q.a, b: q.b, lane: q.lane } : null;
  if (G.net === 'host') G.think.p = v;
  else netSend('think', v || {});
}

// ----- côté hôte -----
function hostAct(p) {
  if (G.ended) return;
  const ok = d => Number.isInteger(d) && d >= 1 && d <= 15,
    lane = p.lane === 1 ? 1 : 0;
  if (p.k === 'troop' && ok(p.a) && ok(p.b)) {
    const bo = p.bo === 10 ? 10 : 0; // le bonus d'un calcul fragile (16-interface.js)
    G.think.e = null;
    if (G.co) {
      const t = spawn('p', G.co.inf.mod === 'pont' ? 0 : 1, p.a, p.b, false, !!p.m, bo);
      t.own = 'g';
    } else spawn('e', lane, p.a, p.b, false, !!p.m, bo);
  } else if (p.k === 'fizz' && ok(p.a) && ok(p.b)) {
    G.think.e = null;
    const q = G.co ? spawnPos('p', G.co.inf.mod === 'pont' ? 0 : 1) : spawnPos('e', lane);
    fizzle(q.x, q.y, clMul(p.a, p.b));
  } else if (p.k === 'jav') javelin(G.co ? 'p' : 'e');
}
function snap() {
  const s = {
    q: ++G.seq,
    t: +G.t.toFixed(2),
    cr: [G.p.crowns, G.e.crowns],
    tw: G.towers.map(o => Math.ceil(o.hp)),
    fx: G.outfx.splice(0, 24),
    tr: G.troops.map(t => [
      t.id,
      t.side === 'p' ? 0 : 1,
      t.lane,
      t.a,
      t.b,
      Math.round(t.x),
      Math.round(t.y),
      Math.round(t.hp),
      t.max,
      (t.foe ? 1 : 0) | (t.moving ? 2 : 0) | (t.spelled ? 4 : 0) | (t.boss ? 8 : 0) | (t.own === 'g' ? 16 : 0)
    ])
  };
  if (G.co) s.co = [G.co.boss ? 1 : 0, G.co.res || '', G.co.bmax, Math.floor(G.e.el), G.co.pw, G.co.pwn];
  if (G.think.p && !G.co) s.th = [G.think.p.a, G.think.p.b, G.think.p.lane];
  return s;
}
function netTick(dt) {
  if ((G.snapT -= dt) > 0 || NET.busy) return;
  G.snapT = 0.14;
  NET.busy = true;
  netSend('snap', snap()).finally(() => (NET.busy = false));
}

// ----- côté invité : l'arène est retournée ; les châteaux ne sont pas symétriques, d'où cette correspondance -----
const KN = [
  [0, 560],
  [72, 512],
  [120, 446],
  [280, 280],
  [446, 120],
  [512, 72],
  [560, 0]
];
function my(y) {
  for (let i = 1; i < KN.length; i++) {
    const [a, A] = KN[i - 1],
      [b, B] = KN[i];
    if (y <= b || i === KN.length - 1) return A + ((B - A) * (y - a)) / (b - a);
  }
}
function applySnap(s) {
  if (!s || !(s.q > G.seq)) return;
  G.seq = s.q;
  G.lastSnap = performance.now();
  G.t = s.t;
  const seen = new Set();
  for (const [id, hs, lane, a, b, x, y, hp, max, f] of s.tr || []) {
    seen.add(id);
    let t = G.byId.get(id);
    const Y = G.co ? y : my(y);
    if (!t) {
      t = {
        id,
        side: G.co ? (hs ? 'e' : 'p') : hs ? 'p' : 'e',
        lane,
        a,
        b,
        x,
        y: Y,
        hp,
        max,
        boss: !!(f & 8),
        r: f & 8 ? bossR(hp) : rOf(hp),
        ph: rand(0, 6),
        born: 0,
        flash: 0,
        dx: 0,
        dealt: 0
      };
      G.troops.push(t);
      G.byId.set(id, t);
      dust(x, Y + t.r * 0.6, 12);
      if (t.side === 'e') sfx('spawn');
    }
    t.tx = x;
    t.ty = Y;
    t.hp = hp;
    t.max = max;
    t.foe = f & 1 ? 1 : null;
    if (f & 16) t.own = 'g';
    t.moving = !!(f & 2);
    if (f & 4 && !t.spelled) {
      t.spelled = true;
      t.flash = 1;
      G.bolts.push({ x: t.x, y: t.y, life: 0.35 });
      sfx('zap');
    }
  }
  for (const t of G.troops)
    if (!seen.has(t.id)) {
      t.dead = true;
      G.byId.delete(t.id);
      dust(t.x, t.y + t.r * 0.6, 10);
      for (let i = 0; i < 6; i++)
        G.parts.push({
          x: t.x,
          y: t.y,
          vx: rand(-60, 60),
          vy: rand(-90, -20),
          life: 0.5,
          max: 0.5,
          col: TEAM[t.side].c,
          r: rand(1.5, 3),
          g: 240
        });
      sfx('pop');
    }
  G.troops = G.troops.filter(t => !t.dead);
  G.towers.forEach((o, i) => {
    const hp = (s.tw || [])[G.co ? i : (i + 3) % 6];
    if (hp == null) return;
    if (hp < o.hp - 0.5) o.hit = 0.14;
    o.hp = hp;
    if (o.alive && hp <= 0) {
      o.alive = false;
      o.hp = 0;
      towerFx(o);
    }
  });
  if (s.cr && !G.co) {
    G.p.crowns = s.cr[1];
    G.e.crowns = s.cr[0];
  }
  if (s.co && G.co) {
    G.co.res = s.co[1] || null;
    G.co.bmax = s.co[2];
    G.co.bel = s.co[3] || 0;
    if (s.co[4] > G.co.pw) {
      G.co.pw = s.co[4];
      if (POW[s.co[5]]) power(s.co[5], false);
    }
    if (!G.co.seen && G.troops.some(t => t.boss)) {
      G.co.seen = true;
      banner(`${G.co.inf.foe.n} arrive !`);
      sfx('boom');
    }
  }
  for (const f of s.fx || [])
    G.floats.push({
      x: f[0],
      y: G.co ? f[1] : my(f[1]) - 60,
      txt: f[2],
      col: f[3],
      life: f[4],
      max: f[4],
      size: f[5]
    });
  G.think.e = s.th && !G.co ? { a: s.th[0], b: s.th[1], lane: s.th[2] } : null;
}
function guestStep(dt) {
  G.t = Math.max(0, G.t - dt);
  if (!G.x2 && G.t <= 60) {
    G.x2 = true;
    banner('Élixir ×2 !');
    sfx('x2');
  }
  G.p.el = Math.min(
    MAXE,
    G.p.el +
      (dt / REGEN) *
        (G.x2 ? 2 : 1) *
        BOOST[G.boost] *
        (G.preg || 1) *
        (G.co && G.co.inf.mod === 'pluie' ? 1.6 : 1)
  );
  if (G.p.ice && (G.p.ice.t -= dt) <= 0) {
    G.p.ice = null;
    handKey = '';
  }
  if (G.wait.length && G.p.el >= G.wait[0].cost) {
    const w = G.wait.shift();
    G.p.el -= w.cost;
    launch(w.lane, w.a, w.b, w.mir, w.bo);
  }
  const f = Math.min(1, dt * 9);
  for (const t of G.troops) {
    if (t.tx != null) {
      t.x += (t.tx - t.x) * f;
      t.y += (t.ty - t.y) * f;
    }
    t.ph += dt * 9;
    t.born += dt;
    t.flash = Math.max(0, t.flash - dt * 4);
    t.r += (rOfT(t) - t.r) * Math.min(1, dt * 6);
    if (t.foe && t.side === 'p' && Math.random() < dt * 10) {
      for (let i = 0; i < 3; i++)
        G.parts.push({
          x: t.x,
          y: t.y - 14,
          vx: rand(-110, 110),
          vy: rand(-130, 30),
          life: 0.35,
          max: 0.35,
          col: Math.random() < 0.5 ? '#FFF6D0' : '#F7C04A',
          r: rand(1.2, 2.4),
          g: 300
        });
      if (G.clashT <= 0) {
        sfx('clash');
        G.clashT = 0.16;
      }
    }
  }
  G.clashT -= dt;
  for (const o of G.towers) o.hit = Math.max(0, o.hit - dt);
  const lag = performance.now() - G.lastSnap;
  if (lag > 3500 && !G.lagged) {
    G.lagged = true;
    banner('Connexion…');
  } else if (lag < 1000) G.lagged = false;
  if (lag > 15000) {
    G.ended = true;
    G.lost = `La connexion avec ${NET.oppName} est perdue.`;
    closePad();
    setTimeout(showOver, 300);
  }
}

// ----- salon -----
const newRoomCode = () =>
  'Z' + Array.from({ length: 3 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[(Math.random() * 24) | 0]).join(''); // Z… = Clash, les courses n'en créent pas
async function openNet(code) {
  mode = 'menu';
  show('menu', false);
  show('over', false);
  show('net', true);
  NET.msg = '';
  renderNet();
  await netInit();
  renderNet();
  if (NET.me) {
    if (code && (!NET.room || NET.room.code !== code)) joinRoom(code, false);
  }
}
async function joinRoom(code, host) {
  if (NET.room && NET.room.code !== code) leaveRoom();
  NET.room = { code, host, players: [], joined: false };
  NET.msg = '';
  renderNet();
  try {
    const j = await api(`/api/rooms/${code}/join`, 'POST', {
      color: host ? TEAM.p.c : TEAM.e.c,
      host,
      status: 'lobby'
    });
    if (!NET.room || NET.room.code !== code) return;
    NET.room.joined = true;
    NET.room.players = j.players || [];
    renderNet();
  } catch (e) {
    NET.room = null;
    NET.msg = e.message;
    renderNet();
  }
}
function leaveRoom() {
  const R = NET.room;
  NET.room = null;
  clearTimeout(NET.goneT);
  if (R && R.joined) api(`/api/rooms/${R.code}/leave`, 'POST', {}).catch(() => {});
}
addEventListener('pagehide', () => {
  const R = NET.room;
  if (R && R.joined && tok)
    try {
      fetch(`${API}/api/rooms/${R.code}/leave`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
        body: '{}'
      });
    } catch (e) {}
});
function renderNet() {
  const b = $('netBox');
  if (!b) return;
  if (!tok && !appName()) {
    b.innerHTML = `<p class="nmsg">Pour jouer en ligne, choisis d'abord ton pseudo dans l'app Tables.</p><a class="play" href="./" style="display:grid;place-items:center;text-decoration:none">Aller dans l'app</a>`;
    return;
  }
  if (!NET.me) {
    b.innerHTML = NET.err
      ? `<p class="nmsg">${esc(NET.err)}</p><button class="play soft" id="netRetry">Réessayer</button>`
      : '<p class="nmsg">Connexion au serveur…</p>';
    return;
  }
  const R = NET.room;
  if (!R) {
    b.innerHTML = `<p class="nmsg">${NET.coop ? `Mode histoire à deux, niveau ${SEL} : chacun défend un couloir avec ses cartes, et vous affrontez ${bossName(SEL)} ensemble.` : 'Une partie en direct contre un ami : chacun voit ses troupes en bas et fait ses propres calculs.'} Tu joues sous le pseudo <b>${esc(NET.me.pseudo)}</b>.</p>
      <button class="play" id="netNew">Créer un salon</button>
      <p class="nsub" style="margin-top:18px">Rejoindre avec un code</p>
      <div class="nin"><input id="netCode" maxlength="4" placeholder="Code" autocomplete="off" autocapitalize="characters" aria-label="Code du salon"><button class="play" id="netJoin">Go</button></div>
      <p class="nerr">${esc(NET.msg)}</p>`;
    return;
  }
  const ps = R.players.length ? R.players : [{ id: NET.me.id, pseudo: NET.me.pseudo, host: R.host }],
    two = ps.length >= 2,
    host = ps.find(p => p.host);
  b.innerHTML = `${NET.coop && R.host ? `<p class="nsub" style="text-align:center;color:#6B3FA0">Mode histoire · ${bossName(SEL)} · niveau ${SEL}</p>` : ''}<div class="netc">Code du salon<b>${esc(R.code)}</b><button class="play soft" id="netShare" style="min-height:48px;font-size:18px">Partager le code</button></div>
    <div class="nlist">${ps.map(p => `<div class="nrow"><span>${esc(p.pseudo)}${p.id === NET.me.id ? ' (toi)' : ''}<small>${p.host ? 'a créé le salon' : 'a rejoint'}</small></span></div>`).join('')}</div>
    ${
      R.host
        ? `<button class="play" id="netGo" ${two ? '' : 'disabled'} style="${two ? '' : 'opacity:.55'}">${two ? 'Lancer la partie' : "En attente d'un ami…"}</button>`
        : `<p class="nmsg">${!R.joined ? 'Connexion…' : host ? `En attente que ${esc(host.pseudo)} lance la partie…` : "Personne n'a encore créé ce salon. Vérifie le code."}</p>`
    }
    <p class="nerr">${esc(NET.msg)}</p>`;
}
$('netBox').addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;
  audioOn();
  sfx('tap');
  if (t.id === 'netRetry') {
    NET.err = '';
    renderNet();
    await netInit();
    renderNet();
  } else if (t.id === 'netNew') joinRoom(newRoomCode(), true);
  else if (t.id === 'netJoin') {
    const c = $('netCode').value.trim().toUpperCase();
    if (/^[A-Z]{4}$/.test(c)) joinRoom(c, false);
    else {
      NET.msg = 'Le code fait 4 lettres.';
      renderNet();
    }
  } else if (t.id === 'netShare') {
    const url = location.href.split(/[?#]/)[0] + '?join=' + NET.room.code,
      txt = NET.coop
        ? `Viens affronter le boss avec moi à Clash des Tables ! Code du salon : ${NET.room.code}`
        : `Viens m'affronter à Clash des Tables ! Code du salon : ${NET.room.code}`;
    try {
      if (navigator.share) {
        await navigator.share({ text: txt, url });
        return;
      }
    } catch (x) {
      return;
    }
    try {
      await navigator.clipboard.writeText(txt + ' ' + url);
      t.textContent = 'Copié !';
      setTimeout(() => (t.textContent = 'Partager le code'), 1500);
    } catch (x) {}
  } else if (t.id === 'netGo') {
    const R = NET.room,
      o = R && R.players.find(p => p.id !== NET.me.id);
    if (!o) return;
    NET.oppId = o.id;
    NET.oppName = o.pseudo;
    CO = NET.coop ? { lvl: SEL } : null;
    DK.opp = DK.mate = null;
    netSend('start', { guest: o.id, host: NET.me.pseudo, coop: CO, sk: Duck.pack(DK.me) });
    startGame('host');
  }
});
$('netBox').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'netCode') $('netJoin').click();
});
$('netBtn').onclick = () => {
  audioOn();
  openNet();
};
$('netBack').onclick = () => {
  leaveRoom();
  toMenu();
};
NET.coop = false;
