// Navigation entre les écrans et fenêtres de confirmation.

function go(id) {
  clearInterval(clockT);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === id));
  $('tabs').classList.toggle('hide', !['home', 'train', 'games', 'stats'].includes(id));
  if (id === 'settings') $('setName').textContent = S.name || '?';
  document.body.classList.toggle('fit', ['quiz', 'race'].includes(id));
  renderSnd();
  if (id === 'home') renderHome();
  if (id === 'duck') renderWard();
  if (id === 'settings') $('setDuck').innerHTML = Duck.icon(Duck.skin(), { cls: 'sd' });
  if (id === 'train') renderTrain();
  if (id === 'stats') renderStats();
  if (id === 'raceHome') renderRaceHome();
  if (id !== 'home') window.scrollTo(0, 0);
}
let setFrom = 'home';
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) {
    go(g.dataset.go);
    return;
  }
  if (e.target.closest('[data-set]')) {
    setFrom = document.querySelector('.screen.on')?.id || 'home';
    sfx('tap');
    go('settings');
    return;
  }
  if (e.target.closest('[data-close]') || e.target.classList.contains('sheet'))
    document.querySelectorAll('.sheet').forEach(s => {
      if (!(s.id === 'nameSheet' && !S.name)) s.classList.remove('on');
    });
});
function confirmBox(t, x, ok) {
  $('cfTitle').textContent = t;
  $('cfText').textContent = x;
  $('cfOk').onclick = () => {
    $('confirmSheet').classList.remove('on');
    ok();
  };
  $('confirmSheet').classList.add('on');
}
