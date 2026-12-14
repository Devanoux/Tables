// Ton côté : ton calcul, ton chrono, bonnes et mauvaises réponses.

function initLocal() {
  L = {
    eid: S.eid,
    kind: S.kind,
    ph: S.ph,
    q: null,
    t: 0,
    T: 10,
    thr: false,
    inp: '',
    lock: 0,
    help: false,
    d: 0,
    seenBs: S.ln[ME].bs,
    miss: L ? L.miss : new Map(),
    sel: -1,
    dl: ['', '', '', ''],
    clues: null,
    resN: 0,
    done: false,
    t0: 0,
    rk: -1,
    end: 0,
    lastSec: 0
  };
  RK.h.on = RK.g.on = false;
  P.h.thr = P.g.thr = -1;
  if (S.ph === 'play') {
    const KK = K[S.kind];
    if (KK.mode === 'lane') {
      if (KK.thr) newThreat();
      else {
        if (KK.free) L.end = now() + FISH_S * 1000;
        newQ();
      }
    } else if (KK.mode === 'relay') syncRelay();
    else if (S.kind === 'chest') {
      L.clues = [genQ(S.lv[ME]), genQ(S.lv[ME])];
      me({ t: 'clue', ans: L.clues.map(q => q.ans) });
      L.sel = typable()[0];
    }
  } else if (S.ph === 'final') newQ();
  renderPanel();
}
const typable = () => (MODE === 'solo' ? [0, 1, 2, 3] : SLOTS[other(ME)]);
const mySlots = () => SLOTS[ME];
function newQ() {
  L.q = genQ(S.lv[ME]);
  L.inp = '';
  L.t0 = now();
}
const myT = () => {
  const k = S.kind,
    KK = K[k];
  return (
    LV[S.lv[ME]].T +
    (RD_OP !== 'x' ? 4 : 0) + // les grands calculs prennent un peu plus de temps
    (S.gear[ME].up.pad | 0) +
    (KK.boss && KK.mode === 'lane' ? 2 : 0) -
    (S.nv === 'rapids' || k === 'gull' ? 2 : 0)
  );
};
function newThreat() {
  if (S.ph !== 'play') return; // le coup final a pu commencer entre-temps
  const KK = K[S.kind];
  if (KK.mode === 'lane' && (S.ln[ME].f || L.d >= S.ln[ME].need)) {
    L.thr = false;
    goHelp();
    return;
  }
  if (KK.mode === 'relay' && S.rl.turn !== ME) return;
  L.T = myT();
  L.help = false;
  newQ();
  if (KK.ink && Math.random() < 0.35 && L.q.tk.some(t => typeof t === 'number')) {
    L.q.ink = L.q.tk.findIndex(t => typeof t === 'number');
    L.T += 3;
    me({ t: 'ink', v: L.q.tk[L.q.ink] });
    sfx('ink');
  }
  L.t = L.T;
  L.thr = true;
  RK[ME].on = true;
  me({ t: 'thr', T: L.T });
  renderPanel();
}
function goHelp() {
  const o = other(ME),
    KK = K[S.kind];
  if (S.ph !== 'play' || S.ln[o].f || !KK.help) {
    L.help = false;
    L.q = null;
    renderPanel();
    return;
  }
  L.help = true;
  newQ();
  renderPanel();
}
function syncRelay() {
  const R = S.rl;
  if (S.ph !== 'play' || !R || !L || R.k === L.rk) return;
  L.rk = R.k;
  L.thr = false;
  if (R.turn === ME) {
    newThreat();
  } else {
    L.help = true;
    newQ();
    renderPanel();
  }
}
function tickLocal(dt) {
  if (!L || L.eid !== S.eid || (S.ph !== 'play' && S.ph !== 'final')) return;
  if (L.lock > 0) {
    L.lock -= dt;
    if (L.lock <= 0) {
      L.lock = 0;
      const f = L.after;
      L.after = null;
      f && f();
    }
  }
  if (S.ph !== 'play') return;
  if (L.end) {
    const left = Math.max(0, (L.end - now()) / 1000),
      i = $('tbar');
    if (i) i.style.transform = `scaleX(${(left / FISH_S).toFixed(3)})`;
    const sec = Math.ceil(left);
    if (sec <= 3 && sec !== L.lastSec && sec > 0) {
      L.lastSec = sec;
      sfx('tick');
    }
    if (left <= 0 && L.q) {
      L.q = null;
      renderPanel();
    }
    return;
  }
  if (!L.thr) return;
  if (L.lock <= 0) L.t -= dt;
  const i = $('tbar');
  if (i) {
    const k = Math.max(0, L.t / L.T);
    i.style.transform = `scaleX(${k.toFixed(3)})`;
    const tm = i.parentNode;
    tm.classList.toggle('mid', k < 0.5 && k >= 0.25);
    tm.classList.toggle('low', k < 0.25);
  }
  const sec = Math.ceil(L.t);
  if (sec <= 3 && sec !== L.lastSec && sec > 0) {
    L.lastSec = sec;
    sfx('tick');
  }
  if (L.t <= 0) {
    L.thr = false;
    L.lastSec = 0;
    missLocal('Trop tard !');
  }
}
// raté (temps écoulé, ou mauvaise réponse à la mouette)
function missLocal(lab) {
  const k = S.kind,
    KK = K[k],
    ln = S.ln[ME],
    shield = ln.sh > 0 && k !== 'gull';
  if (k === 'rocks' || k === 'storm' || k === 'gull') rockOut(ME, !shield);
  else if (KK.boss) clawHit(ME);
  if (shield) {
    sfx('block');
    toast('La bouée t’a protégé !');
  } else if (k === 'gull') {
    sfx('gull');
    toast('La mouette a volé 5 pièces !');
  } else {
    sfx('crash');
    buzz([70, 40, 70]);
    shake();
  }
  if (L.q && L.q.a) {
    appRecord(L.q.a, L.q.b, false, 9999, L.q.op);
    L.miss.set(qText(L.q), L.q);
  }
  if (KK.mode === 'lane' && (k === 'rocks' || k === 'gull')) L.d++;
  showFix(L.q, lab);
  L.thr = false;
  L.lock = 1.4;
  L.after = () => {
    if (KK.mode === 'lane') newThreat();
    else syncRelay();
  };
  me({ t: 'miss' });
}
function showFix(q, lab) {
  const c = $('qcard');
  if (!c || !q) return;
  c.className = 'card bad';
  c.innerHTML = `<div class="lab">${lab}</div><div class="fix">${qFull(q)}</div>`;
}
function answer() {
  if (!L || !L.q || L.lock > 0) return;
  const q = L.q,
    v = +L.inp,
    ok = v === q.ans,
    ms = now() - L.t0,
    k = S.kind,
    KK = K[k] || {};
  if (q.a) appRecord(q.a, q.b, ok, ms, q.op);
  if (S.ph === 'final') {
    if (ok) {
      sfx('ok');
      L.q = null;
      L.done = true;
      me({ t: 'fin' });
      renderPanel();
    } else {
      sfx('bad');
      buzz(80);
      L.miss.set(qText(q), q);
      me({ t: 'bad' });
      showFix(q, 'Pas tout à fait');
      L.lock = 1.4;
      L.after = () => {
        newQ();
        renderPanel();
      };
    }
    return;
  }
  if (L.help) {
    if (ok) {
      sfx('help');
      me({ t: 'ans', ok: 1, help: 1 });
      paddle(ME);
      newQ();
      renderPanel(true);
      flashCard('good');
    } else {
      sfx('bad');
      L.miss.set(qText(q), q);
      showFix(q, 'Pas tout à fait');
      L.lock = 1.2;
      L.after = () => {
        newQ();
        renderPanel();
      };
    }
    return;
  }
  if (KK.mode === 'lane' && !KK.thr) {
    // poissons, castor : pas de chrono
    if (ok) {
      sfx(k === 'fish' ? 'coin' : 'ok');
      L.d++;
      me({ t: 'ans', ok: 1, ms });
      if (k === 'fish') jumpFish(ME);
      else flyLog(true);
      flashCard('good');
      if (L.d >= S.ln[ME].need) {
        if (k === 'fish') {
          L.q = null;
          renderPanel();
          return;
        }
        goHelp();
        return;
      }
      newQ();
      renderPanel(true);
    } else {
      sfx('bad');
      L.miss.set(qText(q), q);
      me({ t: 'ans', ok: 0 });
      showFix(q, 'Pas tout à fait');
      L.lock = 1;
      L.after = () => {
        newQ();
        renderPanel();
      };
    }
    return;
  }
  if (!L.thr) return;
  if (ok) {
    L.thr = false;
    sfx(k === 'rocks' || k === 'storm' ? 'splash' : 'hit');
    buzz(15);
    if (KK.mode === 'lane') L.d++;
    paddle(ME);
    if (k === 'rocks' || k === 'storm' || k === 'gull') rockOut(ME, false);
    else clawHit(ME);
    flashCard('good');
    L.lock = 0.35;
    L.after = () => {
      if (KK.mode === 'lane') newThreat();
      else syncRelay();
    };
    me({ t: 'ans', ok: 1, ms });
  } else if (k === 'gull') {
    missLocal('Raté !');
  } else {
    sfx('bad');
    buzz(80);
    L.miss.set(qText(q), q);
    me({ t: 'ans', ok: 0 });
    L.t = Math.max(0.6, L.t - L.T * 0.25);
    showFix(
      q,
      KK.boss ? 'Il se rapproche…' : k === 'storm' ? 'La vague se rapproche…' : 'Le rocher se rapproche…'
    );
    const ink = q.ink;
    L.lock = 1.3;
    L.after = () => {
      newQ();
      if (ink != null && KK.ink) {
        L.q.ink = L.q.tk.findIndex(t => typeof t === 'number');
        if (L.q.ink >= 0) me({ t: 'ink', v: L.q.tk[L.q.ink] });
      }
      renderPanel();
    };
  }
}
function flashCard(cls) {
  const c = $('qcard');
  if (!c) return;
  c.classList.add(cls);
  setTimeout(() => c.classList.remove(cls), 250);
}
