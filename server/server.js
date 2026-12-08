// Serveur de l'app Tables : pseudos, amis, invitations, salons en direct (courses et Clash des Tables).
// Node 18 ou plus, aucune dépendance. Les comptes sont gardés dans un fichier JSON ; les salons vivent en mémoire.
//
//   PORT=3000 DATA_FILE=./data/tables.json node server.js
//
// Temps réel : chaque téléphone ouvre GET /api/events?token=… (flux SSE) et reçoit
//   {type:'invite', invite}            un ami te défie
//   {type:'presence', room, players}   qui est dans le salon
//   {type:'bc', room, from, event, payload}  message d'un autre joueur du salon
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'tables.json');
// Origines autorisées (séparées par des virgules), ex. "https://devanoux.github.io". Vide = toutes.
const ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

const MAX_BODY = 16 * 1024;        // taille max d'une requête
const MAX_PAYLOAD = 8 * 1024;      // taille max d'un message de salon
const ROOM_MAX = 8;                // joueurs max par salon
const INVITE_TTL = 15 * 60e3;      // une invitation expire au bout de 15 min
const GRACE = 20e3;                // sans flux ouvert pendant 20 s, on sort le joueur de son salon
const PING = 20e3;                 // battement de cœur SSE (Cloudflare coupe les flux muets au bout de 100 s)
// Limite de débit par joueur : Clash envoie ~7 messages/s pendant une partie, on laisse de la marge
const RATE = 25, BURST = 60;

// ---------------- données persistantes ----------------
let db = { users: {}, tokens: {}, codes: {} };   // users[id] = {id, pseudo, friend_code, wins, races, best_ms, friends:[], created}
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))); }
catch (e) { if (e.code !== 'ENOENT') { console.error('Lecture impossible de', DATA_FILE, e.message); process.exit(1); } }
let saveT = null;
function save() {
  if (saveT) return;
  saveT = setTimeout(() => {
    saveT = null;
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, DATA_FILE);   // écriture atomique : jamais de fichier à moitié écrit
  }, 400);
}
function flush() { if (saveT) { clearTimeout(saveT); saveT = null; fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); fs.writeFileSync(DATA_FILE, JSON.stringify(db)); } }
process.on('SIGINT', () => { flush(); process.exit(0); });
process.on('SIGTERM', () => { flush(); process.exit(0); });

const pub = u => ({ id: u.id, pseudo: u.pseudo, friend_code: u.friend_code, wins: u.wins, races: u.races, best_ms: u.best_ms ?? null });
const friendPub = u => ({ id: u.id, pseudo: u.pseudo, wins: u.wins, races: u.races, best_ms: u.best_ms ?? null });
const rid = n => crypto.randomBytes(n).toString('hex');
function newFriendCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) { let c = ''; for (let i = 0; i < 6; i++) c += A[crypto.randomInt(A.length)]; if (!db.codes[c]) return c; }
}
function cleanPseudo(p) {
  return String(p ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
}

// ---------------- état en mémoire ----------------
const streams = new Map();   // userId -> Set(res)
const rooms = new Map();     // code -> Map(userId -> {id, pseudo, color, host, status})
const where = new Map();     // userId -> code du salon
const leaveT = new Map();    // userId -> minuteur de sortie après déconnexion
const invites = new Map();   // id -> {id, from, from_pseudo, to, code, at}
const buckets = new Map();   // userId -> {t, n}

function push(uid, msg) {
  const set = streams.get(uid); if (!set) return;
  const line = 'data: ' + JSON.stringify(msg) + '\n\n';
  for (const res of set) res.write(line);
}
function presence(code) {
  const R = rooms.get(code); if (!R) return;
  const players = [...R.values()];
  for (const p of players) push(p.id, { type: 'presence', room: code, players });
}
function leaveRoom(uid) {
  const code = where.get(uid); if (!code) return;
  where.delete(uid);
  const R = rooms.get(code); if (!R) return;
  R.delete(uid);
  if (!R.size) rooms.delete(code); else presence(code);
}
function allow(uid) {
  const now = Date.now(), b = buckets.get(uid) || { t: now, n: BURST };
  b.n = Math.min(BURST, b.n + (now - b.t) / 1000 * RATE); b.t = now;
  if (b.n < 1) { buckets.set(uid, b); return false; }
  b.n -= 1; buckets.set(uid, b); return true;
}
setInterval(() => {   // ménage : invitations expirées
  const now = Date.now();
  for (const [id, i] of invites) if (now - i.at > INVITE_TTL) invites.delete(id);
}, 60e3).unref();
setInterval(() => { for (const set of streams.values()) for (const res of set) res.write(': ping\n\n'); }, PING).unref();

// ---------------- HTTP ----------------
function cors(req, res) {
  const o = req.headers.origin;
  if (!ORIGINS.length) res.setHeader('Access-Control-Allow-Origin', '*');
  else if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Max-Age', '86400');
}
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const fail = (res, code, msg) => json(res, code, { error: msg });
function readBody(req) {
  return new Promise((ok, ko) => {
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > MAX_BODY) { ko(new Error('trop gros')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { if (!n) return ok({}); try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { ko(new Error('JSON invalide')); } });
    req.on('error', ko);
  });
}
function auth(req, url) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : url.searchParams.get('token');
  const id = t && db.tokens[t];
  return id ? db.users[id] : null;
}

const server = http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://x');
  const p = url.pathname, M = req.method;
  try {
    if (p === '/api/health') return json(res, 200, { ok: true, users: Object.keys(db.users).length, rooms: rooms.size });

    // --- création du pseudo : renvoie un jeton secret gardé dans le téléphone ---
    if (p === '/api/register' && M === 'POST') {
      const b = await readBody(req), pseudo = cleanPseudo(b.pseudo);
      if (pseudo.length < 2) return fail(res, 400, '2 caractères minimum.');
      const id = rid(8), token = rid(24), u = { id, pseudo, friend_code: newFriendCode(), wins: 0, races: 0, best_ms: null, friends: [], created: Date.now() };
      db.users[id] = u; db.tokens[token] = id; db.codes[u.friend_code] = id; save();
      return json(res, 200, { token, me: pub(u) });
    }

    const me = auth(req, url);
    if (!me) return fail(res, 401, 'Jeton inconnu. Choisis à nouveau ton pseudo.');

    // --- flux temps réel ---
    if (p === '/api/events' && M === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 2000\n\n');
      let set = streams.get(me.id); if (!set) streams.set(me.id, set = new Set());
      set.add(res);
      clearTimeout(leaveT.get(me.id)); leaveT.delete(me.id);
      req.on('close', () => {
        set.delete(res);
        if (!set.size) { streams.delete(me.id); leaveT.set(me.id, setTimeout(() => { leaveT.delete(me.id); if (!streams.has(me.id)) leaveRoom(me.id); }, GRACE)); }
      });
      return;
    }

    if (p === '/api/me' && M === 'GET') return json(res, 200, pub(me));

    // --- amis ---
    if (p === '/api/friends' && M === 'GET') {
      const now = Date.now();
      const inv = [...invites.values()].filter(i => i.to === me.id && now - i.at < INVITE_TTL).map(i => ({ id: i.id, from_pseudo: i.from_pseudo, code: i.code }));
      return json(res, 200, { me: pub(me), friends: me.friends.map(id => db.users[id]).filter(Boolean).map(friendPub), invites: inv });
    }
    if (p === '/api/friends' && M === 'POST') {
      const b = await readBody(req), code = String(b.code || '').trim().toUpperCase();
      const fid = db.codes[code], f = fid && db.users[fid];
      if (!f) return fail(res, 404, 'Ce code ami n\'existe pas.');
      if (f.id === me.id) return fail(res, 400, 'C\'est ton propre code.');
      if (!me.friends.includes(f.id)) me.friends.push(f.id);
      if (!f.friends.includes(me.id)) f.friends.push(me.id);
      save(); return json(res, 200, { friend: friendPub(f) });
    }

    // --- invitations (course ou Clash : les codes de Clash commencent par Z) ---
    if (p === '/api/invites' && M === 'POST') {
      if (!allow(me.id)) return fail(res, 429, 'Doucement !');
      const b = await readBody(req), code = String(b.code || '').toUpperCase();
      if (!/^[A-Z]{4}$/.test(code)) return fail(res, 400, 'Code de salon invalide.');
      if (!me.friends.includes(b.to) || !db.users[b.to]) return fail(res, 403, 'Tu ne peux inviter que tes amis.');
      for (const [id, i] of invites) if (i.from === me.id && i.to === b.to) invites.delete(id);
      const inv = { id: rid(8), from: me.id, from_pseudo: me.pseudo, to: b.to, code, at: Date.now() };
      invites.set(inv.id, inv);
      push(b.to, { type: 'invite', invite: { id: inv.id, from_pseudo: inv.from_pseudo, code } });
      return json(res, 200, { ok: true });
    }
    let m = p.match(/^\/api\/invites\/([a-f0-9]{16})$/);
    if (m && M === 'DELETE') {
      const i = invites.get(m[1]);
      if (i && (i.to === me.id || i.from === me.id)) invites.delete(m[1]);
      return json(res, 200, { ok: true });
    }

    // --- résultat d'une course ---
    if (p === '/api/race-result' && M === 'POST') {
      const b = await readBody(req), ms = Math.round(+b.ms);
      if (!(ms >= 3000 && ms <= 3600e3)) return fail(res, 400, 'Temps invalide.');
      me.races++; if (b.won) me.wins++;
      if (me.best_ms == null || ms < me.best_ms) me.best_ms = ms;
      save(); return json(res, 200, pub(me));
    }

    // --- salons ---
    m = p.match(/^\/api\/rooms\/([A-Z]{4})\/(join|leave|status|send)$/);
    if (m && M === 'POST') {
      const [, code, act] = m, b = await readBody(req);
      if (act === 'join') {
        if (where.get(me.id) && where.get(me.id) !== code) leaveRoom(me.id);   // un seul salon à la fois
        let R = rooms.get(code); if (!R) rooms.set(code, R = new Map());
        if (!R.has(me.id) && R.size >= ROOM_MAX) return fail(res, 409, 'Ce salon est complet.');
        const color = /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#2E6FD8';
        const status = ['lobby', 'run', 'done'].includes(b.status) ? b.status : 'lobby';
        R.set(me.id, { id: me.id, pseudo: me.pseudo, color, host: !!b.host, status });
        where.set(me.id, code);
        presence(code);
        return json(res, 200, { players: [...R.values()] });
      }
      const R = rooms.get(code);
      if (act === 'leave') { if (where.get(me.id) === code) leaveRoom(me.id); return json(res, 200, { ok: true }); }
      if (!R || !R.has(me.id)) return fail(res, 404, 'Tu n\'es pas dans ce salon.');
      if (act === 'status') {
        const s = b.status; if (['lobby', 'run', 'done'].includes(s)) { R.get(me.id).status = s; presence(code); }
        return json(res, 200, { ok: true });
      }
      // send : relaie le message aux autres joueurs du salon
      if (!allow(me.id)) return fail(res, 429, 'Trop de messages.');
      const event = String(b.event || '');
      if (!/^[a-z][a-z0-9_-]{0,23}$/i.test(event)) return fail(res, 400, 'Événement invalide.');
      const payload = b.payload ?? {};
      if (JSON.stringify(payload).length > MAX_PAYLOAD) return fail(res, 413, 'Message trop gros.');
      const msg = { type: 'bc', room: code, from: me.id, event, payload };
      for (const id of R.keys()) if (id !== me.id) push(id, msg);
      return json(res, 200, { ok: true });
    }

    return fail(res, 404, 'Introuvable.');
  } catch (e) {
    if (!res.headersSent) fail(res, 400, e.message || 'Requête invalide.');
  }
});
server.keepAliveTimeout = 65e3;
server.headersTimeout = 70e3;
server.requestTimeout = 0;   // les flux SSE restent ouverts
server.listen(PORT, () => console.log(`Tables : serveur prêt sur le port ${PORT} (données : ${DATA_FILE})`));
