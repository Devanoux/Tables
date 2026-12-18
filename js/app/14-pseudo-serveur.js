// Pseudo du joueur et connexion au serveur (compte, salons, flux d'événements).

// Pseudo dans Réglages : dans un <span> pour que « … » coupe les pseudos longs
function showName() {
  $('setName').innerHTML = `<span>${esc(S.name || '?')}</span>`;
}
function askName(change) {
  paintLogos();
  $('nsTitle').textContent = change ? 'Ton pseudo' : 'Bienvenue !';
  $('nsText').textContent = change
    ? "C'est le nom que tes amis voient en ligne."
    : "Comment tu t'appelles ? Ce sera ton pseudo si tu joues en ligne avec tes amis.";
  $('nameIn').value = S.name || '';
  $('nameErr').textContent = '';
  $('nameGo').textContent = change ? 'Enregistrer' : "C'est parti";
  $('nameSheet').classList.add('on');
  setTimeout(() => $('nameIn').focus(), 250);
}
// enregistre le pseudo ; renvoie un message d'erreur, ou '' si c'est bon
function setName(raw) {
  const n = raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (n.length < 2) return '2 caractères minimum.';
  const changed = n !== S.name;
  S.name = n;
  save();
  if (changed && me && me.pseudo !== n) {
    me = null;
    token = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
    if (es) {
      es.close();
      es = null;
    }
  }
  showName();
  // (le compte en ligne n'est créé qu'à la première partie en ligne : rien ne part au serveur avant, audit v93)
  return '';
}
$('nameGo').onclick = () => {
  const err = setName($('nameIn').value);
  $('nameErr').textContent = err;
  if (err) return;
  $('nameSheet').classList.remove('on');
  renderHome();
};
$('nameIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('nameGo').click();
});

// ---------- Serveur ----------
async function api(p, method = 'GET', body) {
  let r;
  try {
    r = await fetch(API_URL + p, {
      method,
      headers: Object.assign(
        { 'Content-Type': 'application/json' },
        token ? { Authorization: 'Bearer ' + token } : {}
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
  if (r.status === 401 && token) {
    token = null;
    me = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  } // jeton inconnu : on recrée le compte
  if (r.status >= 500) throw new Error('Le jeu en ligne fait une pause. Réessaie dans un moment !');
  if (!r.ok) throw new Error(j.error || 'Erreur ' + r.status);
  return j;
}
// Compte en ligne créé avec le pseudo local ; un pseudo changé = un nouveau compte
async function ensureAccount(live = true) {
  if (!S.name) throw new Error("Choisis d'abord ton pseudo.");
  if (token && !me) {
    try {
      me = await api('/api/me');
    } catch (e) {
      if (token) throw e;
    }
  }
  if (me && me.pseudo !== S.name) {
    me = null;
    token = null;
    if (es) {
      es.close();
      es = null;
    }
  }
  if (!token) {
    const j = await api('/api/register', 'POST', { pseudo: S.name });
    token = j.token;
    me = j.me;
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {}
  }
  if (live) openEvents();
  return me;
}
function openEvents() {
  if (es || !token) return;
  es = new EventSource(API_URL + '/api/events?token=' + encodeURIComponent(token));
  es.onmessage = e => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (x) {
      return;
    }
    onEvent(m);
  };
  // reconnexion automatique du navigateur : on se réinscrit dans le salon en cours
  es.onopen = () => {
    if (R && !R.solo && !R.lan && R.joined)
      api(`/api/rooms/${R.code}/join`, 'POST', {
        color: R.color,
        host: R.host,
        status: R.status === 'run' ? 'run' : R.status === 'lobby' ? 'lobby' : 'done'
      })
        .then(j => {
          if (R) {
            R.players = j.players;
            renderLobby();
            renderTrack();
          }
        })
        .catch(() => {});
  };
}
function onEvent(m) {
  if (!R || R.solo || m.room !== R.code) return;
  if (m.type === 'presence') {
    const nw = (m.players || []).some(p => p.id !== R.me && !R.skins[p.id]);
    R.players = m.players;
    if (nw) sendSkin();
    if (R.host && R.status === 'lobby') sendRoom('tables', { tables: R.tables });
    renderLobby();
    renderTrack();
    checkDone();
    return;
  }
  if (m.type !== 'bc') return;
  const p = m.payload || {};
  if (m.event === 'start' && R.status === 'lobby') countdown(p.seed, p.ids, p.tables, p.max, p.op);
  if (m.event === 'tables' && !R.host) {
    R.tables = p.tables || [];
    renderLobby();
  }
  if (m.event === 'skin' && typeof p.k === 'string') {
    const had = R.skins[m.from];
    R.skins[m.from] = Duck.unpack(p.k);
    renderLobby();
    renderTrack();
    if (!had && p.ask) sendSkin(true);
  }
  if (m.event === 'prog') {
    R.prog[m.from] = p.n;
    renderTrack();
    checkDone();
  }
  if (m.event === 'fin') {
    if (R.status === 'run') sfx('line');
    R.fins[m.from] = p.ms;
    R.prog[m.from] = GOAL;
    renderTrack();
    checkDone();
  }
  if (m.event === 'lobby' && R.status !== 'lobby') backToLobby();
}
// ton canard est envoyé aux autres du salon (et renvoyé quand quelqu'un arrive)
let skinT = 0;
function sendSkin(now) {
  clearTimeout(skinT);
  skinT = setTimeout(() => sendRoom('skin', { k: Duck.pack(Duck.skin()), ask: 1 }), now ? 50 : 400);
}
// (une course « à côté » passe par les téléphones eux-mêmes : 14b-a-cote.js)
const sendRoom = (event, payload) =>
  R &&
  !R.solo &&
  (R.lan
    ? acSend(event, payload)
    : api(`/api/rooms/${R.code}/send`, 'POST', { event, payload }).catch(() => {}));
const track = status =>
  R &&
  !R.solo &&
  (R.lan ? acTrack(status) : api(`/api/rooms/${R.code}/status`, 'POST', { status }).catch(() => {}));
async function shareText(text, btn) {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
  } catch (e) {
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    const o = btn.textContent;
    btn.textContent = 'Copié !';
    setTimeout(() => (btn.textContent = o), 1500);
  } catch (e) {}
}
