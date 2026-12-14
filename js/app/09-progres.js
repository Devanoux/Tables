// Écran Progrès : grille des calculs maîtrisés.

function renderStats() {
  const x = isX();
  $('heat').hidden = $('legend').hidden = !x;
  $('ulist').hidden = x;
  $('mapT').textContent = x ? 'Ta carte des calculs' : `Tes étapes en ${OPNAME[OP()].toLowerCase()}`;
  $('cellInfo').innerHTML =
    `<span class="mute">Touche ${x ? 'une case' : 'une étape'} pour voir le détail.</span>`;
  if (!x) renderUnits();
  renderStatsX();
  renderWeek();
  $('bestStreak').textContent = S.best;
  $('masterCount').textContent = Object.entries(S.facts).filter(([k, f]) => mine(k) && f.box >= 4).length;
  renderWrapList();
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
  $('cellInfo').innerHTML = `<b>${uName(t)}</b><br><span class="mute">${
    ks.length > 1
      ? `${m} calcul${m > 1 ? 's' : ''} par cœur sur ${ks.length}`
      : f && f.box != null
        ? `niveau ${f.box}/5 · ${f.ok} juste${f.ok > 1 ? 's' : ''}, ${f.err} erreur${f.err > 1 ? 's' : ''}`
        : 'pas encore vue'
  }</span><br>`;
  $('cellInfo').append(`Exemple : ${opFull(it)}. ${uTips(t)[0]}`);
};
function renderStatsX() {
  if (!isX()) return;
  const N = isDone('cp10') || isDone('t11-d') ? Math.max(12, seenMax()) : 10,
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
  $('legend').innerHTML =
    `<span><i style="background:var(--card)"></i>pas encore vu</span><span><i style="background:${LEVEL[0]}"></i>à revoir</span><span><i style="background:${LEVEL[1]}"></i>en cours</span><span><i style="background:${LEVEL[4]}"></i>bien</span><span><i style="background:${LEVEL[5]}"></i>maîtrisé</span>`;
}
function renderWeek() {
  const now = new Date(),
    mon = addDays(now, -((now.getDay() + 6) % 7));
  $('week').innerHTML = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    .map((l, i) => {
      const k = dkey(addDays(mon, i)),
        ok = S.days.includes(k);
      return `<div>${l}<i class="${ok ? 'ok' : ''} ${k === TODAY() ? 'now' : ''}">${ok ? flameSVG() : ''}</i></div>`;
    })
    .join('');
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
