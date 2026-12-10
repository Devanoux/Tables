// Jeu en ligne à deux : salons, messages, synchronisation.

// Celui qui crée le salon tient la partie (S) et l'envoie à l'autre à chaque changement ;
// l'autre envoie seulement ses gestes (« j'ai répondu », « je vote pour ce chemin », « j'ai tapé 42 sur l'étoile »).
const API =
  (() => {
    try {
      return localStorage.getItem('tables-api-dev');
    } catch (e) {}
  })() || 'https://table.devanoux.fr';
let tok = null;
try {
  tok = localStorage.getItem('tables-token');
} catch (e) {}
const NET = { me: null, es: null, room: null, msg: '', err: '', opp: null, goneT: null };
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
let stBusy = false,
  stAgain = false;
function sendSt() {
  if (MODE !== 'host') return;
  if (stBusy) {
    stAgain = true;
    return;
  }
  stBusy = true;
  netSend('st', S).finally(() => {
    stBusy = false;
    if (stAgain) {
      stAgain = false;
      sendSt();
    }
  });
}
setInterval(() => {
  if (MODE === 'host' && S && !OVER) sendSt();
}, 4000); // au cas où un message se perd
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
      api(`/api/rooms/${R.code}/join`, 'POST', {
        color: R.host ? COL.h.c : COL.g.c,
        host: R.host,
        status: 'lobby'
      })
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
        NET.opp = { id: m.from, name: p.host || 'Ton coéquipier' };
        beginGuest();
      } else {
        NET.msg = 'L’aventure a été lancée avec quelqu’un d’autre.';
        renderNet();
      }
    }
    return;
  }
  if (m.event === 'quit') {
    if (MODE) partnerLeft(`${NET.opp ? NET.opp.name : 'Ton coéquipier'} a quitté l'aventure.`);
    return;
  }
  if (MODE === 'host' && m.event === 'a') act('g', p);
  else if (MODE === 'guest' && m.event === 'st' && p && typeof p.v === 'number') {
    if (!S || p.v > S.v || p.eid > S.eid) {
      const fresh = !S;
      S = p;
      if (fresh) {
        OVER = false;
        buildScene();
      }
      onState();
      if (fresh) renderPanel();
    }
  }
}
function watchOpp() {
  const R = NET.room;
  if (!MODE || MODE === 'solo' || !R || !NET.opp || OVER) return;
  const here = R.players.some(p => p.id === NET.opp.id);
  clearTimeout(NET.goneT);
  if (!here)
    NET.goneT = setTimeout(() => {
      if (NET.room && NET.opp && !NET.room.players.some(p => p.id === NET.opp.id))
        partnerLeft(`${NET.opp.name} a quitté l'aventure.`);
    }, 9000);
}
const newRoomCode = () =>
  'Y' + Array.from({ length: 3 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[(Math.random() * 24) | 0]).join(''); // Y… = Le Radeau
async function openNet(code) {
  show('net');
  NET.msg = '';
  renderNet();
  await netInit();
  renderNet();
  if (NET.me && code && (!NET.room || NET.room.code !== code)) joinRoom(code, false);
}
async function joinRoom(code, host) {
  if (NET.room && NET.room.code !== code) leaveRoom();
  NET.room = { code, host, players: [], joined: false };
  NET.msg = '';
  renderNet();
  try {
    const j = await api(`/api/rooms/${code}/join`, 'POST', {
      color: host ? COL.h.c : COL.g.c,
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
  if (!tok && !appName()) {
    b.innerHTML = `<p class="nmsg">Pour jouer à deux, choisis d'abord ton pseudo dans l'app Tables.</p><a class="btn" href="./" style="display:grid;place-items:center;text-decoration:none">Aller dans l'app</a>`;
    return;
  }
  if (!NET.me) {
    b.innerHTML = NET.err
      ? `<p class="nmsg">${esc(NET.err)}</p><button class="btn btn2" id="netRetry">Réessayer</button>`
      : '<p class="nmsg">Connexion au serveur…</p>';
    return;
  }
  const R = NET.room;
  if (!R) {
    b.innerHTML = `<p class="nmsg">L'un crée le salon, l'autre tape le code. Tu joues sous le pseudo <b>${esc(NET.me.pseudo)}</b>, au niveau <b>${LV[ST.lvl].n}</b>.</p>
      <button class="btn" id="netNew">Créer un salon</button>
      <p class="nsub" style="margin-top:18px">Rejoindre avec un code</p>
      <div class="nin"><input id="netCode" maxlength="4" placeholder="Code" autocomplete="off" autocapitalize="characters" aria-label="Code du salon"><button class="btn" id="netJoin">Go</button></div>
      <p class="nerr">${esc(NET.msg)}</p>`;
    return;
  }
  const ps = R.players.length ? R.players : [{ id: NET.me.id, pseudo: NET.me.pseudo, host: R.host }],
    two = ps.length >= 2,
    host = ps.find(p => p.host);
  b.innerHTML = `<div class="netc">Code du salon<b>${esc(R.code)}</b><button class="btn btn2" id="netShare" style="min-height:48px">Partager le code</button></div>
    <div class="nlist">${ps.map(p => `<div class="nrow">${duckIcon(p.host ? 'h' : 'g', p.id === NET.me.id ? Duck.skin() : GUEST0)}<span>${esc(p.pseudo)}${p.id === NET.me.id ? ' (toi)' : ''}<small>${p.host ? 'a créé le salon · canard jaune' : 'a rejoint · canard menthe'}</small></span></div>`).join('')}</div>
    ${
      R.host
        ? `<p class="nmsg" style="margin-bottom:10px">Rivière : <b>${esc(RIV[ST.riv].n)}</b></p><button class="btn" id="netGo" ${two ? '' : 'disabled'}>${two ? 'Partir à l’aventure' : 'En attente de ton coéquipier…'}</button>`
        : `<p class="nmsg">${!R.joined ? 'Connexion…' : host ? `En attente que ${esc(host.pseudo)} lance l'aventure…` : "Personne n'a encore créé ce salon. Vérifie le code."}</p>`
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
      txt = `Viens descendre la rivière avec moi au Radeau ! Code du salon : ${NET.room.code}`;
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
  } else if (t.id === 'netGo') hostStart();
});
$('netBox').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'netCode') $('netJoin').click();
});
$('netBack').onclick = () => {
  leaveRoom();
  toMenu();
};
function hostStart() {
  const R = NET.room,
    o = R && R.players.find(p => p.id !== NET.me.id);
  if (!o) {
    toMenu();
    return;
  }
  prefs();
  NET.opp = { id: o.id, name: o.pseudo };
  MODE = 'host';
  ME = 'h';
  S = newState(
    { h: NET.me.pseudo, g: o.pseudo },
    { h: ST.lvl, g: 'mat' },
    { h: myGear(), g: { up: { hull: 0, pad: 0, buoy: 0, eye: 0 }, skin: GUEST0, sail: '' } },
    ST.riv
  );
  netSend('start', { guest: o.id, host: NET.me.pseudo }).then(() => sendSt());
  enterGame();
}
function beginGuest() {
  prefs();
  MODE = 'guest';
  ME = 'g';
  S = null;
  L = null;
  PREV = null;
  OVER = false;
  $('over').classList.remove('on');
  show('game');
  renderPanel();
  sendQ = sendQ.then(() => netSend('a', { t: 'hi', lvl: ST.lvl, name: NET.me.pseudo, gear: myGear() }));
}
