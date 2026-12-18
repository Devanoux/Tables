// Canard Race : menu et salon en ligne.

function renderRaceHome() {
  const l = rlvl(),
    b = getRec(l.id, S.raceTables);
  S.raceTables = okTabs(S.raceTables);
  $('raceTables').innerHTML = tselHTML(S.raceTables, false, seenTabs(S));
  $('beyondRow').hidden = !S.beyond && seenTabs(S).length >= TMAX;
  $('raceTabsBox').hidden = !isX() || ALL(); // addition, soustraction, ALL IN : les calculs suivent ton parcours
  $('raceTabsTxt').textContent = tabTxt(S.raceTables);
  $('beyondTxt').textContent = 'Ajouter les tables pas encore vues';
  $('raceRule').textContent = l.s
    ? "Le premier à 20 bonnes réponses gagne. Une erreur : 2 secondes d'arrêt."
    : 'Fais 20 bonnes réponses le plus vite possible. Ton record court à côté de toi !';
  $('soloRace').textContent = l.s
    ? 'Course contre les ' + (l.id === 'pegase' ? "canards d'or" : l.name.toLowerCase())
    : 'Lancer le chrono';
  $('raceRec').textContent =
    (b
      ? `Record ${l.name.toLowerCase()} : ${(b / 1000).toFixed(1).replace('.', ',')} s`
      : 'Pas encore de record') +
    ' · ' +
    tabTxt(S.raceTables);
  renderLvls();
  $('raceMe').textContent = S.name || '?';
  $('netErr').textContent = '';
}
$('soloRace').onclick = () => startSolo();
$('raceTables').onclick = e => {
  const b = e.target.closest('[data-tb]');
  if (!b) return;
  S.raceTables = toggleTab(S.raceTables, b.dataset.tb);
  save();
  sfx('tap');
  renderRaceHome();
};
$('lobbyTables').onclick = e => {
  const b = e.target.closest('[data-tb]');
  if (!b || !R || !R.host) return;
  R.tables = S.raceTables = toggleTab(R.tables, b.dataset.tb);
  save();
  sfx('tap');
  sendRoom('tables', { tables: R.tables });
  renderLobby();
};
$('newRace').onclick = async () => {
  const b = $('newRace');
  b.disabled = true;
  $('netErr').textContent = '';
  try {
    await ensureAccount();
    await createRace();
  } catch (e) {
    $('netErr').textContent = e.message;
  }
  b.disabled = false;
};
$('joinBtn').onclick = () => {
  $('joinField').hidden = false;
  $('joinIn').focus();
};
$('joinGo').onclick = async () => {
  const c = $('joinIn').value.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(c)) {
    $('netErr').textContent = 'Le code fait 4 lettres.';
    return;
  }
  if (c[0] === 'Z') {
    location.href = 'clash.html?join=' + c;
    return;
  } // code d'un salon Clash des Tables
  try {
    await ensureAccount();
    joinRace(c, false);
  } catch (e) {
    $('netErr').textContent = e.message;
  }
};
$('joinIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('joinGo').click();
});

// ---------- Salon en ligne ----------
const newCode = () =>
  'ABCDEFGHJKLMNPQRSTUVWX'[(Math.random() * 22) | 0] +
  Array.from({ length: 3 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[(Math.random() * 24) | 0]).join(''); // les codes en Z sont ceux de Clash des Tables, en Y ceux du Radeau
async function createRace() {
  const c = newCode();
  await joinRace(c, true);
  return c;
}
async function joinRace(code, host) {
  if (R) await leaveRace(true);
  const color = Duck.flat(Duck.skin());
  R = {
    code,
    host,
    color,
    skins: {},
    me: me.id,
    joined: false,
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
  $('roomCode').textContent = code;
  $('lobbyNote').textContent = 'Connexion…';
  go('lobby');
  renderLobby();
  try {
    const j = await api(`/api/rooms/${code}/join`, 'POST', { color, host, status: 'lobby' });
    if (!R || R.code !== code) return;
    R.joined = true;
    R.players = j.players;
    renderLobby();
    sendSkin();
  } catch (e) {
    $('lobbyNote').textContent = e.message;
  }
}
function renderLobby() {
  if (!R || R.solo) return;
  const ps = R.players.length ? R.players : [{ id: R.me, pseudo: S.name, color: R.color, host: R.host }];
  $('lobbyTables').innerHTML = tselHTML(R.tables, !R.host, R.host ? seenTabs(S) : null);
  $('lobbyTabT').textContent = R.host ? 'Tables de la course' : "Tables choisies par l'hôte";
  // à côté (14b-a-cote.js) : pas de code à taper ; l'hôte ajoute les joueurs un par un, avec leur QR code
  $('roomCode').textContent = R.lan ? `${ps.length} / ${AC_MAX}` : R.code;
  $('roomTxt').textContent = R.lan
    ? R.host
      ? 'Chaque joueur touche « Rejoindre » dans Jouer à côté, puis tu scannes son code.'
      : 'Tu es dans la course. Les autres joueurs passent par le téléphone de l’hôte.'
    : 'Tes amis tapent ce code dans Jeux → Canard Race → Rejoindre';
  $('shareCode').hidden = R.lan && !R.host;
  $('shareCode').textContent = R.lan ? 'Ajouter un joueur' : 'Partager le code';
  $('who').innerHTML = ps
    .map(
      p =>
        `<div>${racerDuck(p)}<span class="pn">${esc(p.pseudo)}${p.id === R.me ? ' (toi)' : ''}</span><small>${p.host ? 'hôte' : ''}</small></div>`
    )
    .join('');
  const running = R.players.some(p => p.status === 'run'),
    hostHere = R.players.some(p => p.host);
  $('startRace').style.display = R.host ? 'block' : 'none';
  $('startRace').disabled = ps.length < 2;
  $('lobbyNote').textContent = !R.joined
    ? 'Connexion…'
    : running && R.status === 'lobby'
      ? 'Une course est en cours : tu pourras jouer la revanche.'
      : R.host
        ? ps.length < 2
          ? "En attente d'au moins un autre joueur…"
          : `${ps.length} canards prêts. C'est toi qui lances !`
        : hostHere
          ? "En attente du départ donné par l'hôte…"
          : "Personne n'a encore créé ce salon. Vérifie le code.";
}
$('shareCode').onclick = () =>
  R && R.lan
    ? R.host && acStep('scan')
    : shareText(
        `Course de multiplications ! Ouvre l'app Tables → Jeux → Canard Race → Rejoindre, code : ${R.code}`,
        $('shareCode')
      );
$('startRace').onclick = async () => {
  if (!R || R.players.length < 2) return;
  const seed = (Math.random() * 2 ** 31) | 0,
    ids = R.players.map(p => p.id);
  // addition, soustraction : les étapes vues par l'hôte (les mêmes calculs pour tous, grâce à la graine)
  const op = OP(),
    max = op === 'x' ? gameMax() : opMaxUnit();
  R.tables = okTabs(R.tables);
  sendRoom('start', { seed, ids, tables: R.tables, max, op });
  countdown(seed, ids, R.tables, max, op);
};
async function leaveRace(silent) {
  clearInterval(rclockT);
  clearInterval(rbotT);
  if (R && R.lan) acClose();
  else if (R && !R.solo && R.joined) api(`/api/rooms/${R.code}/leave`, 'POST', {}).catch(() => {});
  if (R && !R.solo && !R.lan && es) {
    es.close();
    es = null;
  }
  R = null;
  $('count').hidden = true;
  if (!silent) go('raceHome');
}
$('lobbyQuit').onclick = () => leaveRace();
// une course de la séance : « Quitter » ramène à l'accueil (pas au menu de la course)
$('podQuit').onclick = () => {
  if (R && (R.mis || (R.solo && progRun != null))) {
    leaveRace(true);
    return go('home');
  }
  leaveRace();
};
$('raceQuit').onclick = () =>
  confirmBox('Abandonner la course ?', "Ton canard s'arrêtera là où il est.", () => leaveRace());
