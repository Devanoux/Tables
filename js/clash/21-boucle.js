// Taille de l'écran, boucle d'animation et démarrage de la page.

function resize() {
  const r = $('stage').getBoundingClientRect();
  cw = Math.max(1, r.width);
  ch = Math.max(1, r.height);
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(cw * dpr);
  cv.height = Math.round(ch * dpr);
  k = Math.min(cw / (W + 24), ch / (H + 22));
  ox = (cw - W * k) / 2;
  oy = (ch - (H + 8) * k) / 2;
  buildBG();
}
const ro = new ResizeObserver(resize);
let lastDraw = 0;
const MENU = $('menu');
function frame(now) {
  // hors partie (menu, fin), l'arène ne sert que de décor : on la redessine 15 fois par seconde au lieu de 60
  if (mode !== 'play' && (now - lastDraw < 66 || MENU.classList.contains('on'))) {
    requestAnimationFrame(frame);
    return;
  }
  lastDraw = now;
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (G) {
    if (!paused && !G.ended && mode !== 'over') {
      if (G.net === 'guest') guestStep(dt);
      else {
        step(dt);
        ai('e', dt);
        ai('p', dt);
        if (G.net) netTick(dt);
      }
    }
    if (!paused) fx(dt);
    render(now / 1000);
    ui();
  }
  requestAnimationFrame(frame);
}
function start() {
  syncMute();
  addEventListener('pageshow', () => {
    syncMute();
    renderDiff();
    themeBar();
  });
  DARK_MQ.addEventListener('change', themeBar);
  addEventListener('storage', e => e.key === THEME_KEY && themeBar());
  renderDiff();
  themeBar();
  newGame(true);
  ro.observe($('stage'));
  resize();
  requestAnimationFrame(frame);
  if (!ST.tuto) openTuto(); // première visite : la présentation s'ouvre toute seule
  if (document.fonts)
    document.fonts.ready.then(
      () => {
        handKey = '';
      },
      () => {}
    );
  const j = new URLSearchParams(location.search).get('join');
  if (j && /^[A-Z]{4}$/.test(j.toUpperCase())) {
    history.replaceState(null, '', location.pathname);
    openNet(j.toUpperCase());
  }
}
start();
