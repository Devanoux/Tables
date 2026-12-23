// Écran Progrès : ce qui est su par cœur, la semaine en cours et, en multiplication, la carte des calculs.
// (« Ce qui coince » et les étapes de +, − et ÷ sont retirés en v87 : Réviser montre déjà ce qui est à revoir.)

// les opérations montrées : celle du parcours, ou en ALL IN toutes celles que tu travailles (pas seulement celle de la
// leçon en cours, qui faisait écrire « Division » en ALL IN)
const pgOps = () => (ALL() ? myOps() : [OP()]);
const pgX = () => pgOps().includes('x');
function pgKeysOf(op) {
  if (op !== 'x') return OPU[op].flatMap((u, i) => uKeysOf(op, i + 1));
  const N = heatN(),
    keys = [];
  for (let r = 1; r <= N; r++) for (let c = 1; c <= Math.min(N, 12); c++) keys.push(ck(r, c));
  return keys;
}
// par cœur (boîte 4 et plus), en cours, ratés (boîte 0 : la dernière réponse était fausse), pas vus
function pgCount(keys) {
  const cnt = [0, 0, 0, 0];
  keys.forEach(k => {
    const f = S.facts[k],
      b = f && f.box != null ? f.box : null;
    cnt[b == null ? 3 : b >= 4 ? 0 : b >= 1 ? 1 : 2]++;
  });
  return cnt;
}
function renderStats() {
  const x = pgX();
  $('mapH').hidden = $('mapBox').hidden = !x;
  $('cellInfo').hidden = true;
  renderStatsX();
  renderHero();
  renderWeek();
}
// en haut : combien de calculs sont sus par cœur, et une barre qui montre où en sont tous les autres
const PG_C = [
  ['par cœur', LEVEL[5]],
  ['en cours', LEVEL[2]],
  ['ratés', LEVEL[0]],
  ['pas vus', 'var(--card2)']
];
function renderHero() {
  const ops = pgOps(),
    per = ops.map(op => ({ op, keys: pgKeysOf(op) })),
    keys = per.flatMap(o => o.keys),
    cnt = pgCount(keys),
    tit =
      ops.length > 1 ? 'All in · tout mélangé' : ops[0] === 'x' ? `Tables de 1 à ${heatN()}` : OPNAME[ops[0]],
    // en ALL IN : une ligne par opération, avec sa pastille de couleur
    det =
      ops.length > 1
        ? `<div class="pg-ops">${per
            .map(
              o =>
                `<span><i class="ch-op" style="--c:${OPCOL[o.op]}" aria-label="${OPNAME[o.op]}">${OPSYM[o.op]}</i>${pgCount(o.keys)[0]} / ${o.keys.length}</span>`
            )
            .join('')}</div>`
        : '';
  $('pgHero').innerHTML =
    `<small>${tit}</small><div class="n"><b>${cnt[0]}</b><span>/ ${keys.length}</span></div><p>${plur(cnt[0], 'calcul connu', 'calculs connus')} par cœur</p>${Duck.icon(Duck.skin(), { cls: 'pg-dk' })}<div class="pg-bar">${cnt
      .map((n, i) => (n ? `<i style="flex:${n};background:${PG_C[i][1]}"></i>` : ''))
      .join('')}</div><div class="pg-lg">${cnt
      .map((n, i) =>
        n && i < 3 ? `<span><i style="background:${PG_C[i][1]}"></i>${PG_C[i][0]} ${n}</span>` : ''
      )
      .join('')}</div>${det}`;
  const W = wkRoll(S),
    pc = W.n ? Math.round((W.ok / W.n) * 100) : null;
  $('pgStats').innerHTML =
    `<div><b>${flameSVG()}${liveStreak()}</b><span>${plur(liveStreak(), 'jour', 'jours')} de suite</span></div><div><b>${S.best}</b><span>record de série</span></div><div><b>${pc == null ? '—' : pc + '&nbsp;%'}</b><span>de justes cette semaine</span></div>`;
}
const heatN = () => (isDone('cp10') || isDone('t11-d') ? Math.max(12, seenMax()) : 10);
function renderStatsX() {
  if (!pgX()) return;
  const N = heatN(),
    C = Math.min(N, 12);
  const h = $('heat');
  h.style.gridTemplateColumns = `repeat(${C + 1},minmax(0,1fr))`;
  let html = '<b>×</b>';
  for (let c = 1; c <= C; c++) html += `<b>${c}</b>`;
  for (let r = 1; r <= N; r++) {
    html += `<b>${r}</b>`;
    for (let c = 1; c <= C; c++) {
      const f = S.facts[ck(r, c)],
        lv = f && f.box != null ? f.box : null;
      html += `<button data-k="${r}x${c}" style="${lv == null ? '' : 'background:' + LEVEL[lv]}" aria-label="${r} × ${c} = ${r * c}">${r * c}</button>`;
    }
  }
  h.innerHTML = html;
}
// cette semaine : un bâton par jour, aussi haut que le nombre de calculs du jour
function renderWeek() {
  const W = wkRoll(S),
    d = W.d || [0, 0, 0, 0, 0, 0, 0],
    ti = (new Date().getDay() + 6) % 7,
    mx = Math.max(10, ...d);
  $('wkN').textContent = W.n ? `${W.n} ${plur(W.n, 'calcul')}` : '';
  const bars = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    .map((l, i) => {
      const day = wkAdd(W.w, i),
        v = d[i] || (S.days.includes(day) ? mx * 0.3 : 0),
        cls = (i === ti ? 'now ' : '') + (i > ti ? 'fut' : v ? '' : 'z');
      return `<div class="${cls}"><em>${d[i] || ''}</em><i style="height:${v ? Math.max(10, (v / mx) * 100) : 0}%"></i><span>${l}</span></div>`;
    })
    .join('');
  const sp = W.nt >= 8 ? Math.round(W.ms / W.nt / 100) / 10 : null,
    nd = S.days.filter(k => k >= W.w).length;
  $('week').innerHTML =
    `<div class="pg-bars">${bars}</div><p><span>${sp ? 'Temps moyen' : "Jours d'entraînement"}</span><b>${sp ? nf(sp) + ' s par calcul' : nd + ' / 7'}</b></p>`;
}
$('heat').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  $('heat')
    .querySelectorAll('.sel')
    .forEach(x => x.classList.remove('sel'));
  b.classList.add('sel');
  const [a, c] = b.dataset.k.split('x').map(Number),
    f = S.facts[ck(a, c)];
  const lv = f && f.box != null ? `${f.box} étoile${f.box > 1 ? 's' : ''} sur 5` : 'pas encore vu';
  $('cellInfo').hidden = false;
  $('cellInfo').innerHTML =
    `<b>${a} × ${c} = ${a * c}</b><br><span class="mute">${lv}${f ? ` · ${f.ok} juste${f.ok > 1 ? 's' : ''}, ${f.err} erreur${f.err > 1 ? 's' : ''}` : ''}</span><br>`;
  $('cellInfo').append(tipFor(a, c).full);
};
$('resetBtn').onclick = () =>
  confirmBox(
    'Tout effacer ?',
    "Ton parcours, ta série de jours, tes stats, tes pièces et tes habits seront supprimés (ton pseudo est gardé). Impossible d'annuler.",
    () => {
      // on garde le pseudo, les réglages, l'opération choisie et ton canard (audit v93 : après un « Tout effacer »
      // depuis +, le bouton du milieu disait « + » et le parcours montrait les tables)
      const old = S,
        keep = ['name', 'muted', 'noVibe', 'op', 'all', 'pref', 'beyond', 'dna', 'hatch'];
      S = Object.assign(blank(), Object.fromEntries(keep.filter(k => old[k] != null).map(k => [k, old[k]])));
      if (old.prog && old.prog.chest && old.prog.d === TODAY()) S.prog = old.prog; // pas de 2e coffre le même jour
      L = buildL(opOf(S));
      save();
      for (const k of [SAVE_COPY, SAVE_BAD]) localStorage.removeItem(k); // la copie de la veille aussi (sauvegarde.js)
      renderOpSw();
      go('home');
    }
  );
$('nameBtn').onclick = () => askName(true);
$('setBack').onclick = () => go(setFrom === 'settings' ? 'home' : setFrom);

// ================= Ma progression : garder une copie, la reprendre (audit v93) =================
// Un fichier JSON avec toutes les sauvegardes de l'app et des jeux (pas le jeton du compte en ligne).
const COPY_KEYS = [
  KEY,
  'clash-tables-v1',
  'bulles-v1',
  'peche-v1',
  'phare-v1',
  'rect-v1',
  'cache-v1',
  'vf-v1',
  'mur-v1',
  'qop-v1',
  'chasse-v1',
  'tables-theme'
];
function copyData() {
  const data = {};
  for (const k of COPY_KEYS) {
    const v = localStorage.getItem(k);
    if (v != null) data[k] = v;
  }
  data[KEY] = JSON.stringify(S); // ce qui est à l'écran : téléphone plein, le stockage est en retard (audit v120, I4)
  return { app: 'tables-du-jour', v: 1, d: TODAY(), data };
}
$('copySave').onclick = async () => {
  sfx('tap');
  save();
  const txt = JSON.stringify(copyData()),
    name = `tables-du-jour-${TODAY()}.json`,
    file = new File([txt], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] }))
      return await navigator.share({ files: [file], title: 'Ma progression · Tables du jour' });
  } catch (e) {
    if (e && e.name === 'AbortError') return; // partage annulé
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1000);
};
$('copyLoad').onclick = () => {
  sfx('tap');
  $('copyFile').value = '';
  $('copyFile').click();
};
$('copyFile').onchange = async () => {
  const f = $('copyFile').files[0];
  if (f) restoreCopy(await f.text());
};
// reprendre une copie (le texte du fichier) : on dit ce qu'elle contient, puis elle remplace tout
function restoreCopy(txt) {
  let c = null,
    A = null;
  try {
    c = JSON.parse(txt);
    A = JSON.parse(c.data[KEY]);
  } catch (e) {}
  if (!c || c.app !== 'tables-du-jour' || !A || typeof A !== 'object')
    return confirmBox('Fichier inconnu', "Ce fichier n'est pas une copie de Tables du jour.", () => {});
  const n = Object.values(A.path || {}).filter(r => r && r.done).length,
    pc = A.coins | 0,
    jour = c.d ? new Date(c.d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
  confirmBox(
    'Reprendre cette copie ?',
    `Copie${jour ? ' du ' + jour : ''} : ${n} leçon${n > 1 ? 's' : ''}, ${pc} pièce${pc > 1 ? 's' : ''}. Elle remplace ce qui est sur ce téléphone.`,
    () => {
      // l'ancienne progression reste en mémoire le temps d'écrire la copie : si elle n'entre pas, tout redevient comme
      // avant (audit v120, m4 : on effaçait d'abord, et le téléphone pouvait rester vide)
      const old = COPY_KEYS.map(k => [k, localStorage.getItem(k)]),
        put = l => {
          for (const k of COPY_KEYS) localStorage.removeItem(k);
          for (const [k, v] of l) if (v != null && COPY_KEYS.includes(k)) localStorage.setItem(k, v);
        };
      try {
        localStorage.removeItem(SAVE_COPY); // la copie de la veille est celle de l'ancienne progression
        put(Object.entries(c.data));
      } catch (e) {
        try {
          put(old);
        } catch (e2) {}
        return saveNote(
          'copyFail',
          'Cette copie ne tient pas sur ton téléphone. Rien n’a changé : fais de la place, puis réessaie.'
        );
      }
      location.reload();
    }
  );
}
