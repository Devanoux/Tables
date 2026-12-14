// Écran Progrès : grille des calculs maîtrisés.

function renderStats() {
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
      html += `<button data-k="${r}x${c}" style="${lv == null ? '' : 'background:' + LEVEL[lv]}" aria-label="${r} × ${c}">${r * c}</button>`;
    }
  }
  h.innerHTML = html;
  $('legend').innerHTML =
    `<span><i style="background:var(--line)"></i>pas encore vu</span><span><i style="background:${LEVEL[0]}"></i>à revoir</span><span><i style="background:${LEVEL[1]}"></i>en cours</span><span><i style="background:${LEVEL[4]}"></i>bien</span><span><i style="background:${LEVEL[5]}"></i>maîtrisé</span>`;
  const now = new Date(),
    mon = addDays(now, -((now.getDay() + 6) % 7));
  $('week').innerHTML = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    .map((l, i) => {
      const k = dkey(addDays(mon, i)),
        ok = S.days.includes(k);
      return `<div>${l}<i class="${ok ? 'ok' : ''} ${k === TODAY() ? 'now' : ''}">${ok ? flameSVG() : ''}</i></div>`;
    })
    .join('');
  $('bestStreak').textContent = S.best;
  $('masterCount').textContent = Object.values(S.facts).filter(f => f.box >= 4).length;
  renderWrapList();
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
