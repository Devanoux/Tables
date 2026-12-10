// Équilibrage du mode histoire de Clash des Tables : de vraies parties (le vrai moteur du jeu, en accéléré)
// jouées par trois « enfants virtuels » (débutant 4,5 s par calcul et 80 % juste, moyen 3 s et 88 %, bon 2 s et 94 %).
//   node tests/equilibrage-histoire.js                 → % de victoires au 1er essai et étoiles, niveaux 1 à 40
//   MODE=camp node tests/equilibrage-histoire.js       → campagne 1→40 : on réessaie jusqu’à gagner (coup de pouce compris)
//   Options : N=8 (parties par niveau), LVS=5,10,15 (niveaux), PROF=moyen,bon, SEEN=15 (tables connues), BAL='{"hpK":10}'
// Les réglages testés sont ceux de BAL dans js/clash/05-histoire.js. Nécessite Playwright (npm i -D playwright).
const { chromium } = require('playwright');
const PAGE = 'file://' + require('path').resolve(__dirname, '..', 'clash.html');
const MODE = process.env.MODE || 'taux',
  N = +process.env.N || 6,
  SEEN = +process.env.SEEN || 10,
  BALO = JSON.parse(process.env.BAL || '{}');
const LVS = (process.env.LVS || [...Array(40)].map((_, i) => i + 1).join(',')).split(',').map(Number);
const PROF = {
  debutant: { ans: 4.5, think: 1.6, acc: 0.8, ahead: 0, atk: 12 },
  moyen: { ans: 3.0, think: 1.1, acc: 0.88, ahead: 4, atk: 10 },
  bon: { ans: 2.0, think: 0.8, acc: 0.94, ahead: 6, atk: 9 }
};
const ONLY = process.env.PROF ? process.env.PROF.split(',') : Object.keys(PROF);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/^https?:/, r => r.abort());
  await p.addInitScript(s => {
    localStorage.setItem(
      'clash-tables-v1',
      JSON.stringify({ tuto: 1, v: 2, diff: 'adapt', story: { top: 99, stars: {} } })
    );
    localStorage.setItem(
      'tables-du-jour-v1',
      JSON.stringify({ v: 2, name: 'Sim', beyond: s >= 15, facts: {}, path: {} })
    );
  }, SEEN);
  await p.goto(PAGE);
  await p.waitForTimeout(800);
  await p.evaluate(BALO => {
    Object.assign(BAL, BALO);
    showOver = () => {};
    window.PLAY = (l, P, fails) => {
      ST.rh = P.ans;
      ST.story.fails = { [l]: fails || 0 };
      CO = { lvl: l };
      startGame(false);
      paused = true;
      G.p.joker = false;
      G.p.hand = G.p.hand.map(d => (d > 0 ? d : 7));
      if (!(G.p.next > 0)) G.p.next = 6;
      G.ai.p = null;
      const me = { cd: 1.5, q: null },
        dt = 0.05;
      let guard = 0;
      const pairs = lim => {
        const h = G.p.hand,
          r = [];
        for (let i = 0; i < 4; i++)
          for (let j = i + 1; j < 4; j++) {
            const a = h[i],
              b = h[j];
            if (a > 0 && b > 0 && a + b <= lim) r.push({ i, j, a, b, P: a * b, c: a + b });
          }
        return r;
      };
      const decide = () => {
        if (G.wait.length) return null;
        const thr = [0, 0],
          def = [0, 0];
        for (const t of G.troops) {
          const l = t.lane;
          if (t.side === 'e' && (t.y > RIVER - 60 || t.boss)) thr[l] += t.hp;
          else if (t.side === 'p' && t.y > RIVER - 60) def[l] += t.hp;
        }
        let lane = -1,
          need = 0;
        for (const l of [0, 1]) {
          const n = thr[l] - def[l];
          if (n > need) {
            need = n;
            lane = l;
          }
        }
        if (G.co.inf.mod === 'pont' && lane > 0) lane = 0;
        if (lane >= 0) {
          const ps = pairs(G.p.el + P.ahead);
          if (!ps.length) return null;
          const ok = ps.filter(x => x.P > need).sort((x, y) => x.c - y.c);
          return { ...(ok[0] || ps.sort((x, y) => y.P - x.P)[0]), lane };
        }
        if (G.p.el < P.atk) return null;
        const ps = pairs(G.p.el).sort((x, y) => y.P - x.P);
        if (!ps.length) return null;
        const L = G.towers.filter(o => o.side === 'e' && !o.king && o.alive).sort((x, y) => x.hp - y.hp);
        let ln = L.length && Math.random() < 0.7 ? L[0].lane : (Math.random() * 2) | 0;
        if (G.co.inf.mod === 'pont') ln = 0;
        return { ...ps[0], lane: ln };
      };
      let nOk = 0,
        nAll = 0;
      while (!G.ended && guard++ < 20000) {
        if (me.q) {
          me.q.t -= dt;
          if (me.q.t <= 0) {
            const q = me.q;
            me.q = null;
            me.cd = P.think * (0.7 + Math.random() * 0.6);
            const big = Math.max(0, Math.max(q.a, q.b) - 9),
              ok = Math.random() < P.acc - 0.025 * big;
            nAll++;
            nOk += ok;
            if (ok) {
              useCards(G.p, q.i, q.j);
              G.streak++;
              if (G.streak % 3 === 0) {
                javelin('p');
                if (G.boost < 3) G.boost++;
                else G.p.el = Math.min(MAXE, G.p.el + 3);
              }
              if (G.p.el >= q.c && !G.wait.length) {
                G.p.el -= q.c;
                spawn('p', q.lane, q.a, q.b, true);
              } else G.wait.push({ a: q.a, b: q.b, lane: q.lane, cost: q.c });
            } else {
              G.p.el = Math.max(0, G.p.el - 3);
              G.streak = 0;
              G.boost = 0;
            }
          }
        } else if ((me.cd -= dt) <= 0) {
          const d = decide();
          if (d)
            me.q = {
              ...d,
              t: P.ans * (1 + 0.1 * Math.max(0, Math.max(d.a, d.b) - 9)) * (0.75 + Math.random() * 0.5)
            };
          else me.cd = 0.3;
        }
        step(dt);
        ai('e', dt);
        G.parts.length = 0;
        G.floats.length = 0;
      }
      const win = G.co.res === 'win',
        lost = G.towers.some(o => o.side === 'p' && !o.alive);
      return {
        win,
        t: Math.round(COT - G.t),
        stars: win ? 1 + (lost ? 0 : 1) + (nAll >= 5 && nOk / nAll >= 0.85 ? 1 : 0) : 0
      };
    };
  }, BALO);
  console.log(MODE, 'seen', SEEN, 'N', N, JSON.stringify(BALO));
  const out = {};
  for (const pn of ONLY) {
    const P = PROF[pn];
    out[pn] = {};
    for (const l of LVS) {
      if (MODE === 'camp') {
        let a = 0,
          r;
        do {
          r = await p.evaluate(([l, P, a]) => PLAY(l, P, a), [l, P, a]);
          a++;
        } while (!r.win && a < 12);
        out[pn][l] = { a, ok: r.win };
      } else {
        let w = 0,
          st = 0,
          t = 0;
        for (let n = 0; n < N; n++) {
          const r = await p.evaluate(([l, P]) => PLAY(l, P, 0), [l, P]);
          w += r.win;
          st += r.stars;
          if (r.win) t += r.t;
        }
        out[pn][l] = { w: w / N, st: w ? st / w : 0, t: w ? Math.round(t / w) : null };
      }
    }
  }
  const f = x =>
    MODE === 'camp'
      ? x.ok
        ? String(x.a).padStart(2) + ' essai' + (x.a > 1 ? 's' : ' ')
        : 'BLOQUÉ  '
      : `${(x.w * 100).toFixed(0).padStart(3)}% ${x.st.toFixed(1)}★ ${String(x.t ?? '-').padStart(3)}s`;
  console.log('niv  ' + ONLY.map(k => k.padEnd(16)).join(' | '));
  for (const l of LVS)
    console.log(String(l).padStart(3) + '  ' + ONLY.map(k => f(out[k][l]).padEnd(16)).join(' | '));
  if (MODE === 'camp')
    for (const k of ONLY) {
      const v = Object.values(out[k]);
      console.log(
        k,
        'essais au total',
        v.reduce((a, x) => a + x.a, 0),
        'bloqué',
        v.filter(x => !x.ok).length
      );
    }
  console.log('errs', errs.slice(0, 3));
  await b.close();
})();
