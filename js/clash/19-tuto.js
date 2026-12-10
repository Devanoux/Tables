// La présentation « Comment jouer » (4 diapositives).

let tuI = 0,
  tuLock = 0;
const tuN = 4,
  tuT = $('tuTrack');
function tuGo(i, smooth = true) {
  tuI = Math.max(0, Math.min(tuN - 1, i));
  tuLock = smooth ? performance.now() + 600 : 0; // pendant le défilement animé, on ignore les positions intermédiaires
  tuT.scrollTo({ left: tuI * tuT.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  tuUI();
}
function tuUI() {
  $('tuN').textContent = `${tuI + 1} / ${tuN}`;
  [...$('tuDots').children].forEach((d, k) => d.classList.toggle('on', k === tuI));
  $('tuNext').textContent = tuI === tuN - 1 ? 'Jouer !' : 'Suivant';
  document.querySelector('.trow').classList.toggle('first', tuI === 0);
  $('tuSkip').style.visibility = tuI === tuN - 1 ? 'hidden' : 'visible';
}
function openTuto() {
  audioOn();
  show('tuto', true);
  tuGo(0, false);
  sfx('tap');
}
function closeTuto() {
  show('tuto', false);
  if (!ST.tuto) {
    ST.tuto = 1;
    saveST();
  }
}
const tuSync = () => {
  const i = Math.round(tuT.scrollLeft / Math.max(1, tuT.clientWidth));
  if (i !== tuI) {
    tuI = i;
    tuUI();
  }
};
tuT.addEventListener(
  'scroll',
  () => {
    if (performance.now() >= tuLock) tuSync();
  },
  { passive: true }
);
tuT.addEventListener('scrollend', () => {
  tuLock = 0;
  tuSync();
});
$('howBtn').onclick = openTuto;
$('tuBack').onclick = closeTuto;
$('tuSkip').onclick = closeTuto;
$('tuPrev').onclick = () => {
  sfx('tap');
  tuGo(tuI - 1);
};
$('tuNext').onclick = () => {
  if (tuI < tuN - 1) {
    sfx('tap');
    tuGo(tuI + 1);
  } else {
    closeTuto();
    startGame();
  }
};
addEventListener('resize', () => {
  if ($('tuto').classList.contains('on')) tuGo(tuI, false);
});
$('again').onclick = () => {
  if (G && G.net) {
    const co = !!G.co;
    mode = 'menu';
    $('app').classList.add('menu');
    show('over', false);
    newGame(true);
    NET.coop = co;
    openNet();
  } else if (G && G.co && G.co.res === 'win') {
    toMenu();
    openStory();
  } else if (G && G.co) startBoss(G.co.lvl);
  else startGame();
};
$('resC').addEventListener('click', e => {
  if (e.target.id !== 'wearPz') return;
  const pz = G && G.co && G.co.inf.isl.boss.prize;
  if (!pz) return;
  Duck.wear(pz[0], pz[1]);
  DK.me = Duck.skin();
  SKC.clear();
  e.target.textContent = 'Porté !';
  e.target.disabled = true;
  sfx('win');
});
$('toMenu').onclick = () => {
  const st = G && G.co && !G.net;
  if (G && G.net) leaveRoom();
  toMenu();
  if (st) openStory();
};
$('diff').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  ST.diff = b.dataset.d;
  saveST();
  renderDiff();
};
$('snd').onclick = () => {
  ST.muted = !ST.muted;
  saveST();
  const A = appLoad(); // le réglage « Son » est le même que dans l'app
  A.muted = ST.muted;
  appSave(A);
  renderDiff();
  audioOn();
  sfx('tap');
};
$('pauseBtn').onclick = () => {
  if (mode !== 'play') return;
  if (!G.net) paused = true;
  show('pause', true);
}; // en ligne, la partie continue
$('resume').onclick = () => {
  paused = false;
  show('pause', false);
};
$('quit').onclick = () => {
  paused = false;
  if (G.net) {
    netSend('quit', {});
    leaveRoom();
  }
  toMenu();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play' && !G.ended && !G.net) {
    paused = true;
    show('pause', true);
  }
});
if (window.top !== window) $('back').hidden = true;
