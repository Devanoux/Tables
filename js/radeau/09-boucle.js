// Boucle d'animation de la rivière.

let last = 0,
  riverScroll = 0;
const P = { h: { t0: 0, T: 10, thr: -1 }, g: { t0: 0, T: 10, thr: -1 } }; // rocher, vague ou pince de l'autre, vu de chez toi
function threatK(r) {
  if (!S || S.ph !== 'play') return null;
  const k = S.kind,
    KK = K[k];
  if (!KK) return null;
  const active = KK.mode === 'relay' ? S.rl.turn === r : KK.mode === 'lane' && KK.thr && !S.ln[r].f;
  if (!active) return null;
  if (r === ME) return L && L.eid === S.eid && L.thr ? Math.min(1, Math.max(0, 1 - L.t / L.T)) : null;
  return P[r].thr >= 0 ? Math.min(1, Math.max(0, (now() - P[r].t0) / 1000 / P[r].T)) : null;
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - last) / 1000 || 0);
  last = t;
  if (!S || !$('waves')) return;
  const k = S.kind,
    moving = S.ph !== 'wreck' && S.ph !== 'won';
  const sp =
    !moving || reduce
      ? 0
      : k === 'current' || S.nv === 'rapids'
        ? 80
        : k === 'storm'
          ? 50
          : K[k] && K[k].boss
            ? 14
            : 34;
  riverScroll = (riverScroll + dt * sp) % 240;
  $('waves').setAttribute('transform', `translate(0 ${(riverScroll % 40).toFixed(1)})`);
  $('bank').setAttribute('transform', `translate(0 ${(riverScroll % 120).toFixed(1)})`);
  $('foam').setAttribute('stroke-dashoffset', (-riverScroll).toFixed(1));
  const bob = reduce ? 0 : Math.sin(t / 420) * (k === 'storm' ? 4 : 1.6);
  $('raft').setAttribute(
    'transform',
    `translate(180 ${(RY + bob).toFixed(1)}) rotate(${k === 'storm' && !reduce ? (Math.sin(t / 600) * 3).toFixed(2) : 0})`
  );
  if (k === 'storm' && !reduce) {
    const rn = $('rain');
    if (rn)
      rn.setAttribute('transform', `translate(${(-(t / 6) % 14).toFixed(1)} ${((t / 2.2) % 40).toFixed(1)})`);
    if (Math.random() < dt * 0.18) {
      flash();
      sfx('thunder');
    }
  }
  if (L) tickLocal(dt);
  if (S.ph === 'play' || S.ph === 'final') {
    for (const r of ['h', 'g']) {
      const kk = threatK(r);
      if (k === 'rocks' || k === 'storm' || k === 'gull') {
        const g = $('rk-' + r);
        if (kk != null && RK[r].on && !RK[r].busy) {
          g.style.display = '';
          RK[r].k = kk;
          const wob = k === 'gull' ? Math.sin(t / 180) * 14 : 0;
          g.setAttribute('transform', `translate(${(LX[r] + wob).toFixed(1)} ${rockY(kk).toFixed(1)})`);
        } else if (!RK[r].busy) g.style.display = 'none';
      } else if (k === 'crab' || k === 'octo') {
        const c = $('cl-' + r);
        if (c) {
          const e = kk == null ? 0 : Math.pow(kk, 1.6);
          c.setAttribute(
            'transform',
            `translate(${r === 'h' ? LX.h - 10 : LX.g + 10} ${(86 + e * (RY - 170)).toFixed(1)})`
          );
        }
      }
    }
    if (k === 'shark' && S.rl) {
      const s = $('shk');
      if (s) {
        const r = S.rl.turn,
          kk = threatK(r),
          e = kk == null ? 0 : Math.pow(kk, 1.4),
          x = 180 + (r === 'h' ? -1 : 1) * (30 + e * 10),
          y = 40 + e * (RY - 130);
        s.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${r === 'h' ? -1 : 1} 1) rotate(${(e * 20).toFixed(1)})`
        );
      }
    }
    const b = $('bossB');
    if (b)
      b.setAttribute(
        'transform',
        `translate(${180 + (reduce ? 0 : Math.sin(t / 700) * 6)} ${reduce ? 0 : Math.sin(t / 350) * 2})`
      );
    const fire = $('fire');
    if (fire && !reduce)
      fire.setAttribute('transform', `scale(${(1 + Math.sin(t / 120) * 0.08).toFixed(3)})`);
  }
}
