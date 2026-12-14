// Écran Progrès : ce qui est su par cœur, la semaine en cours, la carte des calculs et les bilans de la semaine.

function renderStats() {
  const x = isX();
  $('heat').hidden = !x;
  $('ulist').hidden = x;
  $('mapT').textContent = x ? 'Ta carte des calculs' : `Tes étapes en ${OPNAME[OP()].toLowerCase()}`;
  $('mapS').textContent = x ? 'Touche une case' : 'Touche une étape';
  $('cellInfo').hidden = true;
  if (!x) renderUnits();
  renderStatsX();
  renderHero();
  renderWeek();
  renderWrapList();
}
// en haut : combien de calculs sont sus par cœur, et une barre qui montre où en sont tous les autres
const PG_C = [
  ['par cœur', LEVEL[5]],
  ['en cours', LEVEL[2]],
  ['à revoir', LEVEL[0]],
  ['pas vus', 'var(--card2)']
];
function renderHero() {
  const x = isX(),
    N = x ? heatN() : 0,
    keys = [];
  if (x) for (let r = 1; r <= N; r++) for (let c = 1; c <= Math.min(N, 12); c++) keys.push(ck(r, c));
  else OPU[OP()].forEach((u, i) => keys.push(...uKeys(i + 1)));
  const cnt = [0, 0, 0, 0];
  keys.forEach(k => {
    const f = S.facts[k],
      b = f && f.box != null ? f.box : null;
    cnt[b == null ? 3 : b >= 4 ? 0 : b >= 1 ? 1 : 2]++;
  });
  $('pgHero').innerHTML =
    `<small>${x ? `Tables de 1 à ${N}` : OPNAME[OP()]}</small><div class="n"><b>${cnt[0]}</b><span>/ ${keys.length}</span></div><p>${plur(cnt[0], 'calcul connu', 'calculs connus')} par cœur</p>${Duck.icon(Duck.skin(), { cls: 'pg-dk' })}<div class="pg-bar">${cnt
      .map((n, i) => (n ? `<i style="flex:${n};background:${PG_C[i][1]}"></i>` : ''))
      .join('')}</div><div class="pg-lg">${cnt
      .map((n, i) =>
        n && i < 3 ? `<span><i style="background:${PG_C[i][1]}"></i>${PG_C[i][0]} ${n}</span>` : ''
      )
      .join('')}</div>`;
  const W = wkRoll(S),
    pc = W.n ? Math.round((W.ok / W.n) * 100) : null;
  $('pgStats').innerHTML =
    `<div><b>${flameSVG()}${liveStreak()}</b><span>${plur(liveStreak(), 'jour', 'jours')} de suite</span></div><div><b>${S.best}</b><span>record de série</span></div><div><b>${pc == null ? '—' : pc + '&nbsp;%'}</b><span>de justes cette semaine</span></div>`;
}
// addition, soustraction : chaque étape avec son niveau (la moyenne de ses calculs, ou celui de la méthode)
function renderUnits() {
  $('ulist').innerHTML = OPU[OP()]
    .map((u, i) => {
      const t = i + 1,
        seen = isDone(`${OPPRE[OP()]}${t}-d`),
        ks = uKeys(t),
        lv = ks.reduce((s, k) => s + ((S.facts[k] && S.facts[k].box) || 0), 0) / ks.length,
        st = Math.round(lv);
      return `<button data-u="${t}" class="${seen ? '' : 'off'}"><i style="background:${u.c}"></i><span><b>${u.n}</b><small>${u.ex}</small></span><span class="st">${[1, 2, 3, 4, 5].map(n => star(n <= st)).join('')}</span></button>`;
    })
    .join('');
}
$('ulist').onclick = e => {
  const b = e.target.closest('[data-u]');
  if (!b) return;
  const t = +b.dataset.u,
    ks = uKeys(t),
    m = ks.filter(k => S.facts[k] && S.facts[k].box >= 4).length,
    f = S.facts[ks[0]],
    it = uItem(t);
  $('ulist')
    .querySelectorAll('.sel')
    .forEach(x => x.classList.remove('sel'));
  b.classList.add('sel');
  $('cellInfo').hidden = false;
  $('cellInfo').innerHTML = `<b>${uName(t)}</b><br><span class="mute">${
    ks.length > 1
      ? `${m} calcul${m > 1 ? 's' : ''} par cœur sur ${ks.length}`
      : f && f.box != null
        ? `niveau ${f.box}/5 · ${f.ok} juste${f.ok > 1 ? 's' : ''}, ${f.err} erreur${f.err > 1 ? 's' : ''}`
        : 'pas encore vue'
  }</span><br>`;
  $('cellInfo').append(`Exemple : ${opFull(it)}. ${uTips(t)[0]}`);
};
const heatN = () => (isDone('cp10') || isDone('t11-d') ? Math.max(12, seenMax()) : 10);
function renderStatsX() {
  if (!isX()) return;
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
  const lv = f && f.box != null ? `niveau ${f.box}/5` : 'pas encore vu';
  $('cellInfo').hidden = false;
  $('cellInfo').innerHTML =
    `<b>${a} × ${c} = ${a * c}</b><br><span class="mute">${lv}${f ? ` · ${f.ok} juste${f.ok > 1 ? 's' : ''}, ${f.err} erreur${f.err > 1 ? 's' : ''}` : ''}</span><br>`;
  $('cellInfo').append(tipFor(a, c).full);
};
$('resetBtn').onclick = () =>
  confirmBox(
    'Tout effacer ?',
    "Ton parcours, ta série de jours et tes stats seront supprimés (ton pseudo est gardé). Impossible d'annuler.",
    () => {
      S = Object.assign(blank(), { name: S.name, muted: S.muted, noVibe: S.noVibe });
      save();
      go('home');
    }
  );
$('nameBtn').onclick = () => askName(true);
$('setBack').onclick = () => go(setFrom === 'settings' ? 'home' : setFrom);
