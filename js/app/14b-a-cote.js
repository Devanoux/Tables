// Canard Race « à côté » (version 112) : jusqu'à 25 joueurs sur le même Wi-Fi, sans internet ni serveur.
//
// Les téléphones se parlent directement (WebRTC, un canal de données). Pour se trouver, il leur faut échanger une
// « adresse » une fois : c'est le travail du serveur en ligne ; ici, ce sont deux QR codes. Celui qui crée la course
// (l'hôte) est le centre : chaque joueur se connecte à lui, et il fait suivre les messages aux autres (comme le
// serveur en ligne). Les messages sont les mêmes qu'en ligne (14-pseudo-serveur.js : onEvent, sendRoom, track) :
// la course, le salon et le podium ne changent pas.
//
// Pour entrer, un joueur :
//   1. touche « Rejoindre » : son téléphone affiche son code (un QR code) ;
//   2. l'hôte le scanne (« Ajouter un joueur ») : son téléphone affiche sa réponse ;
//   3. le joueur scanne la réponse : il est sur la ligne de départ.
// Sans caméra, chaque code peut être copié et collé (« Pas de caméra ? »).
//
// Un code : TDJ1~O (le joueur) ou A (l'hôte, suivi de son rôle DTLS)~ufrag~mot de passe~empreinte (base64)~adresses.
// On n'envoie que ce qui change d'un téléphone à l'autre, et la description complète est refaite à l'arrivée :
// le QR code reste petit, donc facile à scanner.

const AC_MAX = 25; // joueurs, hôte compris
const AC_PRE = 'TDJ1';
const AC_ROOM = 'A-COTE';
const AC_CFG = { iceServers: [] }; // même Wi-Fi : pas besoin de serveur pour trouver son adresse
const LAN = { peers: new Set(), pc: null, dc: null, step: null, scanT: 0, stream: null, last: null };
const acId = () => 'l' + Math.random().toString(36).slice(2, 10);

// ---------- les codes ----------
function acEncode(sdp, k) {
  const g = re => (sdp.match(re) || [])[1] || '',
    su = g(/a=setup:(\S+)/),
    fp = g(/a=fingerprint:sha-256 (\S+)/i),
    // les adresses du téléphone sur le Wi-Fi (IPv4 d'abord, 6 au plus)
    cs = [...sdp.matchAll(/a=candidate:\S+ \d+ udp \d+ (\S+) (\d+) typ host/gi)]
      .map(m => [m[1], m[2]])
      .sort((a, b) => a[0].includes(':') - b[0].includes(':'))
      .slice(0, 6)
      .map(c => c.join(','));
  const fb = btoa(String.fromCharCode(...fp.split(':').map(h => parseInt(h, 16)))).replace(/=+$/, '');
  return [
    AC_PRE,
    k + (k === 'A' ? (su === 'passive' ? 'p' : 'a') : ''),
    g(/a=ice-ufrag:(\S+)/),
    g(/a=ice-pwd:(\S+)/),
    fb,
    cs.join('!')
  ].join('~');
}
function acDecode(t) {
  const a = String(t || '')
    .trim()
    .split('~');
  if (a[0] !== AC_PRE || a.length < 6 || !a[2] || !a[3] || !a[4]) return null;
  let fp;
  try {
    fp = [...atob(a[4])].map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':');
  } catch (e) {
    return null;
  }
  return {
    k: a[1][0],
    su: a[1][1] === 'p' ? 'passive' : 'active',
    u: a[2],
    p: a[3],
    fp,
    cs: a[5] ? a[5].split('!').map(x => x.split(',')) : []
  };
}
// la description complète, refaite à partir du code (offer : celle du joueur ; answer : celle de l'hôte)
function acSdp(d, type) {
  return (
    [
      'v=0',
      'o=- 1 2 IN IP4 127.0.0.1',
      's=-',
      't=0 0',
      'a=group:BUNDLE 0',
      'a=msid-semantic: WMS',
      'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
      'c=IN IP4 0.0.0.0',
      `a=ice-ufrag:${d.u}`,
      `a=ice-pwd:${d.p}`,
      'a=ice-options:trickle',
      `a=fingerprint:sha-256 ${d.fp}`,
      `a=setup:${type === 'offer' ? 'actpass' : d.su}`,
      'a=mid:0',
      'a=sctp-port:5000',
      'a=max-message-size:262144',
      ...d.cs.map(([ip, port], i) => `a=candidate:${i + 1} 1 udp ${2122260223 - i} ${ip} ${port} typ host`),
      'a=end-of-candidates'
    ].join('\r\n') + '\r\n'
  );
}
// attendre que le téléphone ait trouvé ses adresses (sur un Wi-Fi, c'est presque immédiat)
const acGathered = pc =>
  new Promise(ok => {
    if (pc.iceGatheringState === 'complete') return ok();
    const t = setTimeout(ok, 2500);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(t);
        ok();
      }
    });
  });
// le QR code, dessiné en SVG (js/vendor/qrcode.js)
function acQR(text) {
  const q = qrcode(0, 'L');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code à scanner" shape-rendering="crispEdges"><rect x="-3" y="-3" width="${n + 6}" height="${n + 6}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

// ---------- la course : le salon, les messages ----------
function acRoom(host) {
  return {
    code: AC_ROOM,
    lan: true,
    host,
    color: Duck.flat(Duck.skin()),
    skins: {},
    me: acId(),
    joined: host,
    tables: host ? S.raceTables || [] : [],
    players: [],
    status: 'lobby',
    prog: {},
    fins: {},
    racers: [],
    n: 0,
    i: 0,
    qs: [],
    start: 0,
    lock: false,
    input: '',
    recorded: false
  };
}
const acJSON = m => JSON.stringify(m);
function acSendAll(m, except) {
  const s = acJSON(m);
  for (const p of LAN.peers) if (p !== except && p.id && p.dc && p.dc.readyState === 'open') p.dc.send(s);
}
// sendRoom et track (14-pseudo-serveur.js) passent par ici quand la course est à côté
function acSend(event, payload) {
  if (!R) return;
  if (R.host) acSendAll({ type: 'bc', room: AC_ROOM, event, payload, from: R.me });
  else if (LAN.dc && LAN.dc.readyState === 'open') LAN.dc.send(acJSON({ t: 'bc', event, payload }));
}
function acTrack(status) {
  if (!R) return;
  if (!R.host) {
    if (LAN.dc && LAN.dc.readyState === 'open') LAN.dc.send(acJSON({ t: 'st', status }));
    return;
  }
  const me = R.players.find(p => p.id === R.me);
  if (me) me.status = status;
  acPresence();
}
// l'hôte : la liste des joueurs, à tout le monde (et à lui-même)
function acPresence() {
  if (!R || !R.host) return;
  const m = { type: 'presence', room: AC_ROOM, players: R.players.map(p => Object.assign({}, p)) };
  acSendAll(m);
  onEvent(m);
}
// l'hôte reçoit un message d'un joueur : il le traite, puis le fait suivre aux autres
function acFromPeer(peer, m) {
  if (!R || !R.lan || !R.host) return;
  if (m.t === 'hi') {
    if (peer.id) return;
    if (R.players.length >= AC_MAX) {
      peer.dc.send(acJSON({ type: 'full' }));
      return setTimeout(() => acDrop(peer), 300);
    }
    peer.id = String(m.id || acId()).slice(0, 12);
    const p = {
      id: peer.id,
      pseudo: String(m.pseudo || 'Joueur').slice(0, 16),
      color: /^#[0-9a-f]{3,8}$/i.test(m.color) ? m.color : '#f2c230',
      host: false,
      status: 'lobby'
    };
    R.players = R.players.filter(x => x.id !== p.id).concat(p);
    acPresence();
    if (LAN.step === 'answer' && LAN.last === peer) acState(`${p.pseudo} est sur la ligne de départ !`, true);
    sfx('ok');
    return;
  }
  if (!peer.id) return;
  if (m.t === 'bc') {
    const ev = { type: 'bc', room: AC_ROOM, event: m.event, payload: m.payload, from: peer.id };
    acSendAll(ev, peer);
    onEvent(ev);
  }
  if (m.t === 'st') {
    const p = R.players.find(x => x.id === peer.id);
    if (p) p.status = m.status;
    acPresence();
  }
}
function acDrop(peer) {
  if (!LAN.peers.has(peer)) return;
  LAN.peers.delete(peer);
  try {
    peer.pc.close();
  } catch (e) {}
  if (R && R.lan && R.host && peer.id) {
    R.players = R.players.filter(p => p.id !== peer.id);
    acPresence();
  }
}

// ---------- l'hôte ----------
function acHost() {
  if (R) leaveRace(true);
  R = acRoom(true);
  R.players = [{ id: R.me, pseudo: S.name || 'Moi', color: R.color, host: true, status: 'lobby' }];
  go('lobby');
  renderLobby();
  acStep('scan');
}
// l'hôte a scanné le code d'un joueur : sa réponse (à faire scanner par le joueur)
async function acAccept(code) {
  const d = acDecode(code);
  if (!d || d.k !== 'O')
    throw new Error("Ce code n'est pas celui d'un joueur. Il touche « Rejoindre » sur son téléphone.");
  if (R.players.length >= AC_MAX) throw new Error(`La course est pleine : ${AC_MAX} canards au plus.`);
  const pc = new RTCPeerConnection(AC_CFG),
    peer = { pc, dc: null, id: null };
  LAN.peers.add(peer);
  LAN.last = peer;
  pc.ondatachannel = e => {
    peer.dc = e.channel;
    e.channel.onmessage = ev => {
      let m;
      try {
        m = JSON.parse(ev.data);
      } catch (x) {
        return;
      }
      acFromPeer(peer, m);
    };
    e.channel.onclose = () => acDrop(peer);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') acDrop(peer);
  };
  await pc.setRemoteDescription({ type: 'offer', sdp: acSdp(d, 'offer') });
  await pc.setLocalDescription(await pc.createAnswer());
  await acGathered(pc);
  return acEncode(pc.localDescription.sdp, 'A');
}

// ---------- le joueur ----------
async function acGuest() {
  if (R) leaveRace(true);
  R = acRoom(false);
  LAN.mine = null;
  const pc = new RTCPeerConnection(AC_CFG),
    dc = pc.createDataChannel('course', { ordered: true });
  LAN.pc = pc;
  LAN.dc = dc;
  dc.onopen = () => {
    if (!R || !R.lan) return;
    dc.send(acJSON({ t: 'hi', id: R.me, pseudo: S.name || 'Joueur', color: R.color }));
    R.joined = true;
    acScanStop();
    sfx('ok');
    go('lobby');
    renderLobby();
    sendSkin(true);
  };
  dc.onmessage = e => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (x) {
      return;
    }
    if (m.type === 'full') {
      acClose();
      R = null;
      go('raceHome');
      $('acErr').textContent = `La course est pleine : ${AC_MAX} canards au plus.`;
      return;
    }
    onEvent(m);
  };
  dc.onclose = () => {
    if (!R || !R.lan || R.host) return;
    R.joined = false;
    R.players = [];
    renderLobby();
    $('lobbyNote').textContent = "Plus de lien avec l'hôte. Quitte le salon, puis rejoins-le de nouveau.";
  };
  acStep('show');
  acState('Préparation de ton code…');
  await pc.setLocalDescription(await pc.createOffer());
  await acGathered(pc);
  if (LAN.pc !== pc) return;
  LAN.mine = acEncode(pc.localDescription.sdp, 'O');
  acStep('show');
}
// le joueur a scanné la réponse de l'hôte
async function acAnswer(code) {
  const d = acDecode(code);
  if (!d || d.k !== 'A')
    throw new Error("Ce code n'est pas celui de l'hôte. Scanne le code qui s'affiche chez lui.");
  if (!LAN.pc || LAN.pc.signalingState !== 'have-local-offer')
    throw new Error('Touche « Rejoindre » de nouveau.');
  acState('Connexion…');
  await LAN.pc.setRemoteDescription({ type: 'answer', sdp: acSdp(d, 'answer') });
  setTimeout(() => {
    if (LAN.step === 'gwait' && !(R && R.joined))
      acState('Pas de connexion. Vérifiez que vous êtes sur le même Wi-Fi, puis recommencez.', false, true);
  }, 12000);
}
// on quitte : tout se ferme
function acClose() {
  acScanStop();
  for (const p of [...LAN.peers]) {
    try {
      p.pc.close();
    } catch (e) {}
  }
  LAN.peers.clear();
  try {
    LAN.pc && LAN.pc.close();
  } catch (e) {}
  Object.assign(LAN, { pc: null, dc: null, step: null, last: null, mine: null });
}

// ---------- l'écran des QR codes ----------
const acState = (t, ok, err) => {
  const e = $('acState');
  e.textContent = t || '';
  e.className = 'ac-state' + (ok ? ' ok' : err ? ' err' : '');
};
// les étapes : scan (l'hôte scanne un joueur), answer (l'hôte montre sa réponse), show (le joueur montre son code),
// gscan (le joueur scanne la réponse), gwait (connexion en cours)
function acStep(step, code) {
  LAN.step = step;
  const host = step === 'scan' || step === 'answer',
    scan = step === 'scan' || step === 'gscan',
    qr = step === 'answer' ? code : step === 'show' ? LAN.mine : null;
  $('acTitle').textContent = host ? 'Ajouter un joueur' : 'Rejoindre la course';
  $('acTxt').innerHTML = {
    scan: `Sur son téléphone&nbsp;: Jeux → Canard Race → Jouer à côté → <b>Rejoindre</b>. Vise son code avec la caméra.`,
    answer: 'Montre-lui ce code&nbsp;: il le scanne pour entrer dans la course.',
    show: "Montre ce code à celui qui a créé la course. Quand il l'a scanné, scanne le code qui s'affiche chez lui.",
    gscan: "Vise le code qui s'affiche sur le téléphone de l'hôte.",
    gwait: 'Connexion à la course…'
  }[step];
  $('acQR').hidden = !qr;
  $('acQR').innerHTML = qr ? acQR(qr) : '';
  $('acCam').hidden = !scan;
  $('acMain').hidden = !(step === 'answer' || (step === 'show' && LAN.mine));
  $('acMain').textContent = step === 'answer' ? 'Joueur suivant' : 'Scanner son code';
  $('acAlt').hidden = !(host || step === 'gscan');
  $('acAlt').textContent = host ? 'Retour au salon' : 'Revoir mon code';
  $('acHand').hidden = step === 'gwait';
  $('acCopy').hidden = !qr;
  $('acPaste').hidden = !scan;
  $('acHandT').textContent = scan ? 'Pas de caméra ?' : 'Copier le code à la place';
  $('acHandTxt').textContent = scan
    ? "Demande-lui de copier son code (sous le QR code) et de te l'envoyer, puis colle-le ici."
    : "Copie ce code et envoie-le par message : l'autre le colle sous sa caméra.";
  $('acIn').value = '';
  LAN.copy = qr;
  acState(
    step === 'scan'
      ? `${R ? R.players.length : 1} / ${AC_MAX} canards`
      : step === 'answer'
        ? 'En attente du joueur…'
        : step === 'gwait'
          ? 'Connexion…'
          : ''
  );
  go('acote');
  if (scan) acScan(step === 'scan' ? acGotPlayer : acGotHost);
  else acScanStop();
}
async function acGotPlayer(code) {
  try {
    acState('Lecture du code…');
    const a = await acAccept(code);
    sfx('tap');
    acStep('answer', a);
  } catch (e) {
    acState(e.message, false, true);
    setTimeout(() => LAN.step === 'scan' && acScan(acGotPlayer), 1500);
  }
}
async function acGotHost(code) {
  try {
    acStep('gwait');
    await acAnswer(code);
  } catch (e) {
    acStep('gscan');
    acState(e.message, false, true);
  }
}
// ---------- la caméra : le QR code est lu par le téléphone (BarcodeDetector) ou par jsQR (iPhone) ----------
const acLoad = src =>
  new Promise((ok, ko) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = ko;
    document.head.append(s);
  });
async function acScan(onCode) {
  acScanStop();
  const v = $('acCam'),
    run = ++LAN.scanT;
  try {
    LAN.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
  } catch (e) {
    acState("La caméra n'est pas disponible. Utilise « Pas de caméra ? » plus bas.", false, true);
    $('acHand').open = true;
    $('acCam').hidden = true;
    return;
  }
  if (run !== LAN.scanT) return acScanStop();
  v.srcObject = LAN.stream;
  v.play().catch(() => {});
  let det = null;
  try {
    if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code'))
      det = new BarcodeDetector({ formats: ['qr_code'] });
  } catch (e) {}
  if (!det) await acLoad('js/vendor/jsqr.js').catch(() => {});
  const cv = document.createElement('canvas'),
    cx = cv.getContext('2d', { willReadFrequently: true });
  const tick = async () => {
    if (run !== LAN.scanT) return;
    let txt = null;
    if (v.readyState >= 2 && v.videoWidth) {
      if (det) txt = ((await det.detect(v).catch(() => []))[0] || {}).rawValue;
      else if (window.jsQR) {
        const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
        cv.width = Math.round(v.videoWidth * k);
        cv.height = Math.round(v.videoHeight * k);
        cx.drawImage(v, 0, 0, cv.width, cv.height);
        const im = cx.getImageData(0, 0, cv.width, cv.height),
          r = jsQR(im.data, im.width, im.height, { inversionAttempts: 'dontInvert' });
        txt = r && r.data;
      }
    }
    if (run !== LAN.scanT) return;
    if (txt && txt.startsWith(AC_PRE)) {
      buzz(30);
      acScanStop();
      onCode(txt);
      return;
    }
    setTimeout(tick, 150);
  };
  tick();
}
function acScanStop() {
  LAN.scanT++;
  if (LAN.stream) LAN.stream.getTracks().forEach(t => t.stop());
  LAN.stream = null;
  const v = $('acCam');
  if (v) v.srcObject = null;
}

// ---------- les boutons ----------
$('acNew').onclick = () => {
  sfx('tap');
  $('acErr').textContent = '';
  if (!window.RTCPeerConnection) return ($('acErr').textContent = 'Ce navigateur ne sait pas jouer à côté.');
  acHost();
};
$('acJoin').onclick = () => {
  sfx('tap');
  $('acErr').textContent = '';
  if (!window.RTCPeerConnection) return ($('acErr').textContent = 'Ce navigateur ne sait pas jouer à côté.');
  acGuest().catch(e => acState(e.message, false, true));
};
$('acMain').onclick = () => {
  sfx('tap');
  acStep(LAN.step === 'answer' ? 'scan' : 'gscan');
};
$('acAlt').onclick = () => {
  sfx('tap');
  if (LAN.step === 'gscan') return acStep('show');
  acScanStop();
  LAN.step = null;
  go('lobby');
  renderLobby();
};
$('acBack').onclick = () => {
  sfx('tap');
  if (R && R.lan && R.host) return $('acAlt').click();
  // le joueur pas encore entré : il abandonne
  acClose();
  R = null;
  go('raceHome');
};
$('acCopy').onclick = () => LAN.copy && shareText(LAN.copy, $('acCopy'));
$('acInGo').onclick = () => {
  const t = $('acIn').value.trim();
  if (!t) return;
  if (!acDecode(t)) return acState("Ce code n'est pas complet. Copie-le de nouveau.", false, true);
  acScanStop();
  (LAN.step === 'scan' ? acGotPlayer : acGotHost)(t);
};
$('acIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('acInGo').click();
});
