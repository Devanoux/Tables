// Plume, le canard équipier en mode solo.

const BOT = { t: 0, t2: 0, lv: 'mat', seen: '', clues: null };
function botThink() {
  if (MODE !== 'solo' || !S) return;
  // vote : Plume te suit (elle attend ton choix)
  if (S.vote && S.vote.v.h >= 0 && S.vote.v.g !== S.vote.v.h) {
    clearTimeout(BOT.t2);
    const want = S.vote.v.h,
      k = S.vote.k;
    BOT.t2 = setTimeout(() => {
      if (S && S.vote && S.vote.k === k && S.vote.v.h === want) act('g', { t: 'vote', i: want, e: null });
    }, 900);
  }
  const key = S.ph + ':' + S.eid + ':' + (S.rl ? S.rl.k : '');
  if (key === BOT.seen) return;
  BOT.seen = key;
  clearTimeout(BOT.t);
  const eid = S.eid;
  if (S.ph === 'final') {
    BOT.t = setTimeout(() => act('g', { t: 'fin', e: eid }), rand(2500, 5000));
    return;
  }
  if (S.ph !== 'play') return;
  const k = S.kind,
    KK = K[k];
  if (k === 'chest') {
    const qs = [genQ(BOT.lv), genQ(BOT.lv)];
    BOT.clues = qs;
    act('g', { t: 'clue', ans: qs.map(q => q.ans), e: eid });
    return;
  }
  if (KK.mode === 'relay') {
    if (S.rl.turn === 'g') {
      const T = LV[BOT.lv].T,
        t = rand(3, 7.5),
        ok = Math.random() < 0.88;
      act('g', { t: 'thr', T, e: eid });
      BOT.t = setTimeout(
        () => {
          if (botAlive(eid)) act('g', ok ? { t: 'ans', ok: 1, ms: t * 1000, e: eid } : { t: 'miss', e: eid });
        },
        (ok ? t : T) * 1000
      );
    } else {
      const rk = S.rl.k;
      const help = () => {
        BOT.t = setTimeout(
          () => {
            if (botAlive(eid) && S.rl.k === rk) {
              act('g', { t: 'ans', ok: 1, help: 1, e: eid });
              help();
            }
          },
          rand(3500, 6000)
        );
      };
      help();
    }
    return;
  }
  if (KK.mode === 'lane') botLane(eid);
}
const botAlive = eid => MODE === 'solo' && S && S.eid === eid && S.ph === 'play';
function botLane(eid) {
  if (!botAlive(eid)) return;
  const k = S.kind,
    KK = K[k];
  if (S.ln.g.f) {
    if (KK.help && !S.ln.h.f)
      BOT.t = setTimeout(
        () => {
          if (!botAlive(eid) || S.ln.h.f) return;
          act('g', { t: 'ans', ok: 1, help: 1, e: eid });
          botLane(eid);
        },
        rand(4500, 7000)
      );
    return;
  }
  if (KK.free || !KK.thr) {
    BOT.t = setTimeout(
      () => {
        if (!botAlive(eid)) return;
        act('g', { t: 'ans', ok: 1, e: eid });
        botLane(eid);
      },
      rand(k === 'fish' ? 1800 : 2500, k === 'fish' ? 3200 : 4500)
    );
    return;
  }
  const T = LV[BOT.lv].T + (KK.boss ? 2 : 0) - (S.nv === 'rapids' || k === 'gull' ? 2 : 0),
    t = rand(3, 8),
    ok = Math.random() < 0.87 && t < T;
  act('g', { t: 'thr', T, e: eid });
  BOT.t = setTimeout(
    () => {
      if (!botAlive(eid)) return;
      act('g', ok ? { t: 'ans', ok: 1, ms: t * 1000, e: eid } : { t: 'miss', e: eid });
      BOT.t = setTimeout(() => botLane(eid), 650);
    },
    (ok ? t : T) * 1000
  );
}
