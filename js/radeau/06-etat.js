// État partagé de la partie (S) et toutes les actions des joueurs.

// S est envoyé tel quel à l'autre joueur à chaque changement. L = ce qui reste sur ton téléphone (ton calcul, ton chrono).
let MODE = null,
  ME = 'h',
  S = null,
  L = null,
  OVER = false;
const lane0 = () => ({ d: 0, need: 0, f: 0, sh: 0, bs: 0, thr: 0, T: 10, ink: null });
const plMax = () => PL0 + (S.gear.h.up.hull | 0) + (S.gear.g.up.hull | 0);
function newState(nm, lv, gear, riv) {
  const map = genMap(riv);
  return {
    v: 0,
    riv,
    map,
    at: [0, 0],
    path: ['0,0'],
    ph: 'map',
    kind: 'start',
    nv: null,
    pl: PL0 + (gear.h.up.hull | 0) + (gear.g.up.hull | 0),
    gold: 0,
    eid: 0,
    nm,
    lv,
    gear,
    vote: { k: 'map', opts: map.ed[0][0].slice(), v: { h: -1, g: -1 } },
    ln: { h: lane0(), g: lane0() },
    ch: null,
    bs: null,
    rl: null,
    fin: { h: 0, g: 0 },
    fx: [],
    fxn: 0,
    pre: 0,
    gf: 0,
    hc: 0,
    step: 0,
    st: { h: st0(), g: st0() },
    syn: 0,
    dis: 0,
    wk: 0,
    chb: 0,
    tro: null
  };
}
const st0 = () => ({
  ok: 0,
  bad: 0,
  help: 0,
  hit: 0,
  blk: 0,
  fast: 0,
  cur: 0,
  best: 0,
  fish: 0,
  bail: 0,
  ink: 0,
  vchg: 0,
  vfirst: 0,
  fin1: 0
});
function pushFx(r, k, x) {
  S.fx.push({ n: ++S.fxn, r, k, x });
  if (S.fx.length > 12) S.fx.shift();
}
function mkVote(k) {
  if (k === 'map') {
    const [r, c] = S.at;
    return { k, opts: S.map.ed[r][c].slice(), v: { h: -1, g: -1 } };
  }
  if (k === 'camp') return { k, opts: [0, 1, 2], v: { h: -1, g: -1 } };
  return { k, opts: [0], v: { h: -1, g: -1 } };
}
function toMap() {
  S.ph = 'map';
  S.kind = 'map';
  S.vote = mkVote('map');
}
const needOf = k => {
  const R = RIV[S.riv];
  return k === 'rocks'
    ? R.need + (S.nv === 'rapids' ? 2 : 0)
    : k === 'crab' || k === 'octo'
      ? R.bhp
      : k === 'beaver'
        ? 4
        : k === 'gull'
          ? 1
          : k === 'fish'
            ? 12
            : k === 'storm'
              ? 10
              : k === 'shark'
                ? R.bhp
                : 0;
};
let hostT = 0;
function startEvent() {
  const nd = node(...S.at),
    k = kindOf(nd);
  S.kind = k;
  S.nv = nd.v || null;
  S.eid++;
  S.ph = 'play';
  S.vote = null;
  S.fin = { h: 0, g: 0 };
  S.gf = 0;
  S.hc = 0;
  nd.seen = 1;
  for (const r of ['h', 'g']) {
    S.ln[r] = lane0();
    S.ln[r].need = needOf(k);
    if (S.pre) S.ln[r].sh = 1;
  }
  if (K[k].mode !== 'auto' && K[k].mode !== 'vote') S.pre = 0;
  S.ch = k === 'chest' ? { dl: ['', '', '', ''], ans: [null, null, null, null], res: null } : null;
  S.bs =
    k === 'crab' || k === 'octo'
      ? { hp: { h: needOf(k), g: needOf(k) } }
      : k === 'shark'
        ? { hp: { t: needOf(k) }, max: needOf(k) }
        : null;
  S.rl =
    K[k].mode === 'relay'
      ? { turn: Math.random() < 0.5 ? 'h' : 'g', k: 1, n: 0, need: needOf(k), hk: 0 }
      : null;
  if (k === 'camp') S.vote = mkVote('camp');
  const eid = S.eid;
  clearTimeout(hostT);
  if (k === 'current') {
    S.gold += 4;
    S.pl = Math.min(plMax(), S.pl + 1);
    hostT = setTimeout(() => {
      if (S && S.eid === eid && S.ph === 'play') {
        eventCleared();
        changed();
      }
    }, 2600);
  }
  if (k === 'fish')
    hostT = setTimeout(
      () => {
        if (S && S.eid === eid && S.ph === 'play') {
          eventCleared();
          changed();
        }
      },
      (FISH_S + 2.5) * 1000
    );
}
let clearT = 0;
function eventCleared() {
  S.ph = 'clear';
  S.step++;
  const eid = S.eid;
  clearTimeout(clearT);
  clearTimeout(hostT);
  clearT = setTimeout(() => {
    if (!S || S.eid !== eid || S.ph !== 'clear') return;
    toMap();
    changed();
  }, 2600);
}
function hurt(r) {
  if (r) S.st[r].hit++;
  S.pl = Math.max(0, S.pl - 1);
  if (S.pl <= 0) {
    S.wk++;
    S.ph = 'wreck';
    S.vote = mkVote('wreck');
    clearTimeout(hostT);
    pushFx('*', 'wreck');
  }
}
function applyVote() {
  const V = S.vote,
    i = V.v.h;
  if (V.k === 'map') {
    const c = V.opts[i];
    S.at = [S.at[0] + 1, c];
    S.path.push(S.at.join(','));
    startEvent();
    return;
  }
  if (V.k === 'wreck') {
    S.pl = Math.max(5, Math.ceil(plMax() * 0.6));
    S.at = S.at.slice();
    startEvent();
    return;
  }
  if (V.k === 'camp') {
    const o = CAMP[V.opts[i]].id;
    if (o === 'repair') S.pl = Math.min(plMax(), S.pl + 3);
    else if (o === 'fish') S.gold += 8;
    else S.pre = 1;
    S.vote = null;
    pushFx('*', 'camp', o);
    eventCleared();
  }
}
const lastOk = { h: -9e9, g: -9e9 };
// toutes les actions passent par ici : les tiennes directement, celles de l'autre par le réseau (ou par Plume en solo)
function act(r, m) {
  if (!S || !m) return;
  const o = other(r),
    play = S.ph === 'play',
    k = S.kind,
    KK = K[k] || {};
  if (m.e != null && m.e !== S.eid) return; // message d'une étape déjà finie
  switch (m.t) {
    case 'hi':
      if (LV[m.lvl]) S.lv[r] = m.lvl;
      if (m.name) S.nm[r] = String(m.name).slice(0, 24);
      if (m.gear && typeof m.gear === 'object') {
        const u = m.gear.up || {};
        S.gear[r] = {
          up: {
            hull: Math.min(3, u.hull | 0),
            pad: Math.min(3, u.pad | 0),
            buoy: Math.min(3, u.buoy | 0),
            eye: Math.min(1, u.eye | 0)
          },
          skin: Duck.clean(m.gear.skin),
          sail: SAILS[m.gear.sail] ? m.gear.sail : ''
        };
        if (S.eid === 0) S.pl = plMax();
      }
      break;
    case 'vote': {
      const V = S.vote;
      if (!V || !(m.i >= -1 && m.i < V.opts.length)) return;
      if (V.v[r] === m.i) return;
      if (V.v[r] >= 0 && V.v[o] >= 0 && m.i === V.v[o]) S.st[r].vchg++;
      if (V.v[r] < 0 && V.v[o] < 0 && V.opts.length > 1) S.st[r].vfirst++;
      V.v[r] = m.i;
      if (V.v[o] >= 0 && m.i >= 0 && m.i !== V.v[o]) S.dis++;
      if (V.v.h >= 0 && V.v.h === V.v.g) applyVote();
      break;
    }
    case 'thr':
      if (!play) return;
      S.ln[r].thr++;
      S.ln[r].T = +m.T || 10;
      break;
    case 'ink':
      if (!play || !KK.ink) return;
      if (m.v != null && S.ln[r].ink == null) S.st[r].ink++;
      S.ln[r].ink = m.v == null ? null : +m.v;
      break;
    case 'ans': {
      if (!play) return;
      const ln = S.ln[r];
      if (m.help) {
        // tu aides ton coéquipier
        if (KK.mode === 'relay') {
          if (r === S.rl.turn || S.rl.hk >= 2) return;
          S.rl.hk++;
          S.ln[o].bs += 2 + (S.gear[r].up.buoy | 0);
          S.st[r].help++;
          pushFx(r, 'help');
          break;
        }
        if (KK.help === 'buoy') {
          if (S.ln[o].f || S.ln[o].sh >= 2) return;
          S.ln[o].sh++;
          S.ln[o].bs += 3 + (S.gear[r].up.buoy | 0);
          S.st[r].help++;
          pushFx(r, 'help');
          break;
        }
        if (KK.help === 'coin') {
          if (S.hc >= 6) return;
          S.hc++;
          S.gold++;
          S.st[r].help++;
          pushFx(r, 'coin');
          break;
        }
        return;
      }
      if (!m.ok) {
        S.st[r].bad++;
        S.st[r].cur = 0;
        break;
      }
      {
        const x = S.st[r];
        x.cur++;
        x.best = Math.max(x.best, x.cur);
        if (m.ms > 0 && m.ms < 2500) x.fast++;
      }
      if (KK.mode === 'relay') {
        const R = S.rl;
        if (r !== R.turn) return;
        S.st[r].ok++;
        R.n++;
        if (k === 'storm') {
          S.gold++;
          S.st[r].bail++;
          pushFx(r, 'bail');
        } else {
          S.bs.hp.t = Math.max(0, S.bs.hp.t - 1);
          pushFx(r, 'bite');
        }
        R.turn = o;
        R.k++;
        R.hk = 0;
        if (R.n >= R.need) {
          if (KK.boss) {
            S.ph = 'final';
            S.fin = { h: 0, g: 0 };
            pushFx('*', 'final');
          } else eventCleared();
        }
        break;
      }
      if (KK.mode !== 'lane' || ln.f) return;
      S.st[r].ok++;
      ln.d++;
      ln.ink = null;
      if (k === 'rocks') {
        S.gold += S.nv === 'rapids' ? 2 : 1;
        pushFx(r, 'dodge');
      } else if (KK.boss) {
        S.bs.hp[r] = Math.max(0, S.bs.hp[r] - 1);
        pushFx(r, S.bs.hp[r] ? 'hit' : 'claw');
      } else if (k === 'fish') {
        S.gold++;
        S.st[r].fish++;
        pushFx(r, 'fish');
      } else if (k === 'beaver') pushFx(r, 'log');
      // synchro : deux bonnes réponses presque en même temps
      if (k === 'rocks' || KK.boss || k === 'fish') {
        const t = now();
        if (t - lastOk[o] < 1300) {
          S.gold++;
          S.syn++;
          pushFx('*', 'sync');
          lastOk[o] = -9e9;
        } else lastOk[r] = t;
      }
      if (ln.d >= ln.need) ln.f = 1;
      laneEnd();
      break;
    }
    case 'miss': {
      if (!play) return;
      const ln = S.ln[r];
      S.st[r].cur = 0;
      if (KK.mode === 'relay') {
        const R = S.rl;
        if (r !== R.turn) return;
        if (ln.sh > 0) {
          ln.sh--;
          S.st[r].blk++;
          pushFx(r, 'block');
        } else {
          pushFx(r, k === 'storm' ? 'wave' : 'bite2');
          hurt(r);
        }
        if (S.ph === 'play') {
          R.turn = o;
          R.k++;
          R.hk = 0;
        }
        break;
      }
      if (KK.mode !== 'lane' || ln.f) return;
      ln.ink = null;
      if (k === 'gull') {
        if (!S.gf) {
          S.gf = 1;
          S.gold = Math.max(0, S.gold - 5);
          pushFx(r, 'steal');
        }
        ln.d++;
      } else {
        if (ln.sh > 0) {
          ln.sh--;
          S.st[r].blk++;
          pushFx(r, 'block');
        } else {
          pushFx(r, 'crash');
          hurt(r);
        }
        if (k === 'rocks') ln.d++;
      }
      if (ln.d >= ln.need) ln.f = 1;
      if (S.ph === 'play') laneEnd();
      break;
    }
    case 'clue':
      if (!play || k !== 'chest' || !Array.isArray(m.ans)) return;
      SLOTS[r].forEach((s, i) => (S.ch.ans[s] = +m.ans[i]));
      break;
    case 'dial':
      if (!play || k !== 'chest') return;
      if (!(m.i >= 0 && m.i < 4)) return;
      if (MODE !== 'solo' && !SLOTS[o].includes(m.i)) return; // on tape les symboles de l'autre
      S.ch.dl[m.i] = String(m.v ?? '')
        .replace(/\D/g, '')
        .slice(0, 3);
      break;
    case 'open': {
      if (!play || k !== 'chest') return;
      const c = S.ch;
      if (c.dl.some(v => v === '') || c.ans.some(v => v == null)) return;
      const ok = c.dl.map((v, i) => +v === c.ans[i]);
      c.res = { n: (c.res ? c.res.n : 0) + 1, ok, by: r };
      if (ok.every(Boolean)) {
        S.gold += 6;
        S.pl = Math.min(plMax(), S.pl + 2);
        for (const rr of ['h', 'g']) S.st[rr].ok += 2;
        pushFx('*', 'chest');
        eventCleared();
      } else {
        ok.forEach((v, i) => {
          if (!v) c.dl[i] = '';
        });
        S.chb++;
        pushFx('*', 'chestbad');
        hurt();
      }
      break;
    }
    case 'bad':
      S.st[r].bad++;
      S.st[r].cur = 0;
      break;
    case 'fin':
      if (S.ph !== 'final' || S.fin[r]) return;
      if (!S.fin[o]) S.st[r].fin1 = 1;
      S.fin[r] = 1;
      S.st[r].ok++;
      if (S.fin.h && S.fin.g) {
        S.ph = 'won';
        S.gold += 10 * (S.riv + 1);
        S.tro = awardTrophies();
        pushFx('*', 'won');
      }
      break;
    default:
      return;
  }
  changed();
}
function laneEnd() {
  if (S.ph !== 'play') return;
  const k = S.kind;
  if (!(S.ln.h.f && S.ln.g.f)) return;
  if (K[k].boss) {
    S.ph = 'final';
    S.fin = { h: 0, g: 0 };
    pushFx('*', 'final');
    return;
  }
  if (k === 'gull' && !S.gf) {
    S.gold += 6;
    pushFx('*', 'gullok');
  }
  if (k === 'beaver') S.pl = Math.min(plMax(), S.pl + 2);
  eventCleared();
}
function changed() {
  S.v++;
  if (MODE === 'host') sendSt();
  onState();
  if (MODE === 'solo') botThink();
}
// ce que tu fais : direct si tu tiens la partie, sinon envoyé à l'autre
let sendQ = Promise.resolve();
function me(m) {
  if (m.e === undefined && S) m.e = S.eid;
  if (MODE === 'guest') {
    sendQ = sendQ.then(() => netSend('a', m));
  } else act(ME, m);
}
