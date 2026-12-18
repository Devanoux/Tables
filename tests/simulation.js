// Simulation de la séance du jour sur plusieurs jours (version 109) : `npm run simu`.
//
// Le cœur de l'app, c'est la séance du jour : chaque jour elle doit faire apprendre quelque chose de nouveau, et
// consolider quand ça coince. Ce fichier le vérifie sur la durée, dans la vraie app (Chromium) : l'horloge avance d'un
// jour à la fois (Date décalé), la vraie séance est construite (prog), chaque étape est jouée par un élève simulé et
// ses réponses passent par la vraie mémoire (record → opRecord → memNote).
//
// L'élève : il répond juste avec la probabilité p (un calcul déjà bien su : p + 0,15) ; une leçon est réussie avec
// 80 % de bonnes réponses (une 2e chance le même jour, comme le bouton « Réessayer »). Le hasard est fixé (graine) :
// deux lancements donnent le même résultat.
//
// Utilisé par `npm test` (test « progression », tests/run.js) et seul : `npm run simu` affiche un tableau par profil.

const { serve, playwright } = require('./serveur');

// le code joué dans la page : un jour de séance, jusqu'au bout
const DAY = `
(function simDay(p) {
  const rnd = window.__rnd;
  const P = prog();
  // les portes fermées dans le fil, devant (pour comprendre une journée sans nouveau)
  const c0 = filCur(),
    blk = FIL.slice(c0, c0 + 13)
      .filter(e => isMine(e.op) && e.type === 'd' && !isDone(e.id))
      .map(e => {
        const g = gateFor(e.op, e.t);
        return g.ok ? null : e.op + e.t + ':' + [g.pairs.length ? 'paire' : '', g.diff > 2 ? 'diff' + g.diff : '', g.solid < g.need ? 'solide' + g.solid + '/' + g.need : '', g.keep < 0.85 ? 'tient' + Math.round(g.keep * 100) : ''].filter(Boolean).join(',');
      })
      .filter(Boolean);
  const kinds = P.steps.map(s => s.k + (s.k === 'lesson' ? ':' + s.id : ''));
  const rec = (k, discover) => {
    const f = S.facts[k],
      pk = f && f.box >= 3 ? Math.min(0.98, p + 0.15) : p,
      g = rnd() < pk,
      it = item(k, 'Simulation');
    it.t0 = Date.now() - (g ? 2500 : 7000);
    record(it, g, discover, 'Parcours');
    return g;
  };
  const sample = (ks, n) => ks.slice().sort(() => rnd() - 0.5).slice(0, n);
  let learned = 0, failed = 0;
  for (let guard = 0; guard < 40; guard++) {
    const i = P.steps.findIndex(s => !stepDone(s));
    if (i < 0) break;
    const s = P.steps[i];
    if (s.k === 'lesson') {
      const l = filEntry(s.op, s.id);
      if (!unlockedOf(s.op, s.id)) { s.done = true; continue; }
      // comme l'app (startLesson) : 12 calculs de l'unité, les plus fragiles d'abord (pickWeak) ; le canard (d) aussi
      const keys = l.type === 'cp' ? sample(trainPool(s.op), 12) : pickWeak(uKeysOf(s.op, l.t), 12);
      let pass = false;
      for (let t = 0; t < 2 && !pass; t++) {
        let ok = 0;
        for (const k of keys) ok += rec(k, l.type === 'd' && t === 0) ? 1 : 0;
        pass = ok >= Math.ceil(keys.length * 0.8);
      }
      if (pass) {
        S.path[s.id] = { done: 1, best: 1, bestTime: 40 };
        learned++;
      } else failed++;
      s.done = true;
      continue;
    }
    // les autres étapes : des calculs de ce que tu as vu (les erreurs du jour d'abord, sinon les plus près d'être oubliés)
    const n = Math.max(6, Math.min(30, (s.n || 10) * (s.r || 1)));
    let keys = s.k === 'errs' ? errsToday().slice(0, n) : [];
    if (s.k === 'hard') keys = (s.gate ? gateItems(n, ...s.gate) : atelierItems(n, s.heavy && s.op ? s.op : '*')).map(it => opKey(it.op, it.a, it.b, it.gap));
    if (!keys.length) keys = byForget(trainPool('*').filter(k => S.facts[k] && S.facts[k].s != null)).slice(0, n);
    for (const k of keys) if (S.facts[k] || keyOp(k)) rec(k, false);
    s.done = true;
    if (s.k === 'game') playedGame(s.g);
  }
  P.chest = true;
  S.lastDay = TODAY();
  save();
  const cur = filCur();
  return {
    kinds,
    learned,
    failed,
    mode: P.mode || null,
    done: FIL.filter(e => isMine(e.op) && isDone(e.id)).length,
    div: FIL.some(e => e.op === ':' && isDone(e.id)),
    niv: filNiv(cur),
    next: cur < FIL.length ? FIL[cur].op + FIL[cur].id : 'fin',
    fragile: gateHard('*').length,
    blk
  };
})`;

// un profil : p (bonnes réponses), jours, opérations, minutes par jour, graine
async function simulate(b, url, { p = 0.9, days = 30, ops = ['x', '+', '-', ':'], min = 10, seed = 7 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(seed => {
    // l'horloge : décalée de __off jours (le jour simulé), à midi pour ne pas tomber sur minuit
    const RD = Date;
    let off = 0;
    window.__day = n => (off = n * 864e5);
    class FD extends RD {
      constructor(...a) {
        if (a.length) super(...a);
        else super(RD.now() + off);
      }
      static now() {
        return RD.now() + off;
      }
    }
    window.Date = FD;
    // un hasard qui se rejoue à l'identique (mulberry32)
    let a = seed >>> 0;
    const mk = a => () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    window.__rnd = mk(a);
    Math.random = mk(a * 31 + 17); // le hasard de l'app aussi (mélanges, jeux) : même graine, même résultat
  }, seed);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(url + 'index.html');
  await page.evaluate(
    ([ops, min]) => {
      localStorage.clear();
      const S1 = blank();
      Object.assign(S1, {
        name: 'Simu',
        op: ops[0],
        all: ops.length > 1,
        dna: 'k3x9a1z',
        hatch: '2026-01-01',
        pref: { ops, min },
        place: { skip: 1 },
        migP: 1
      });
      localStorage.setItem(KEY, JSON.stringify(S1));
    },
    [ops, min]
  );
  await page.goto(url + 'index.html');
  await page.waitForTimeout(200);
  const log = [];
  for (let d = 0; d < days; d++) {
    await page.evaluate(d => window.__day(d), d);
    log.push(await page.evaluate(`${DAY}(${p})`));
  }
  await ctx.close();
  if (errs.length) throw new Error('erreurs JavaScript : ' + errs.join(' | '));
  return log;
}
// le résumé d'un profil : leçons apprises, jour de la première division, calculs fragiles à la fin
const resume = log => ({
  lecons: log[log.length - 1].done,
  division: log.findIndex(j => j.div) + 1 || null,
  fragiles: log[log.length - 1].fragile,
  niveau: log[log.length - 1].niv + 1,
  sansNouveau: log.filter(j => !j.learned).length,
  modes: log.reduce((m, j) => ((m[j.mode] = (m[j.mode] || 0) + 1), m), {})
});

module.exports = { simulate, resume };

if (require.main === module) {
  (async () => {
    const { url, srv } = await serve();
    const b = await playwright().chromium.launch();
    const profils = [
      ['à l’aise (95 %)', { p: 0.95 }],
      ['moyen (85 %)', { p: 0.85 }],
      ['en difficulté (70 %)', { p: 0.7 }]
    ];
    const jours = +(process.env.JOURS || 30),
      min = +(process.env.MIN || 10);
    for (const [nom, o] of profils) {
      const log = await simulate(b, url, Object.assign({ days: jours, min }, o));
      console.log(`\n${nom}, ${min} min par jour, ${jours} jours : ${JSON.stringify(resume(log))}`);
      if (process.env.DETAIL)
        log.forEach((j, d) =>
          console.log(
            `  j${String(d + 1).padStart(2)} ${String(j.mode || '').padEnd(10)} +${j.learned} (${j.failed} ratée) total ${j.done}, fragiles ${j.fragile}, ensuite ${j.next} | ${j.kinds.join(' ')}`
          )
        );
    }
    await b.close();
    srv.close();
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
