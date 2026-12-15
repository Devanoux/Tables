// Tests de l'app, dans un vrai navigateur (Chromium, via Playwright) : `npm test`.
//
// Ce que ça vérifie, en une minute environ :
//   - FILES (sw.js) contient bien tous les fichiers que chargent les pages ;
//   - l'app et les 4 jeux s'ouvrent sans erreur JavaScript, en clair et en sombre ;
//   - une leçon complète se joue jusqu'à l'écran de fin, en ×, en + et en − ;
//   - Canard Race solo démarre dans les trois opérations, même avec beaucoup de calculs ratés
//     (la liste des calculs a déjà bouclé à l'infini, version 67) ;
//   - une partie de Clash, de Bulles, de La Pêche et du Phare démarre et tourne quelques secondes ;
//   - le thème choisi dans Réglages (clair / sombre) est suivi par l'app et par un jeu ;
//   - lot B : les types d'erreur et la mémoire des calculs (memoire), et le programme du jour joué en jeux,
//     qui reçoivent les calculs choisis et cochent leur étape (programme) ; le test de départ, « Ce qui coince »
//     et l'atelier (depart).
//
// Options : SEUL=lecon,course (ne lancer que ces tests), VOIR=1 (navigateur visible).
// Le relevé de style écran par écran est à part : `npm run style:ref` puis `npm run style:check` (tests/style.js).

const { execFileSync } = require('child_process');
const path = require('path');
const { serve, playwright } = require('./serveur');

const SEUL = process.env.SEUL ? process.env.SEUL.split(',') : null;
const tests = [];
const test = (nom, fn) => tests.push({ nom, fn });

// une sauvegarde de départ : pseudo choisi (pas de fiche « Bienvenue »), des leçons faites, beaucoup de calculs joués
const SETUP = op => `
  const S0 = blank();
  Object.assign(S0, { name: 'Test', coins: 100, earned: 100, op: '${op}' });
  localStorage.setItem(KEY, JSON.stringify(S0));
  load();
  L.slice(0, Math.floor(L.length / 3)).forEach(l => (S.path[l.id] = { done: 1, best: 1, bestTime: 40 }));
  for (let i = 0; i < 200; i++) {
    const l = L[i % Math.max(1, Math.floor(L.length / 3))];
    const it = uItem(l.type === 'cp' ? 2 : l.t, 'x');
    it.t0 = Date.now() - [800, 4000, 9000][i % 3];
    record(it, i % 5 !== 0, false, 'Parcours');
  }
  save();`;

// évalue du code dans la page, mais abandonne s'il ne rend pas la main (boucle infinie)
async function evalMax(p, code, ms = 5000) {
  let t;
  const r = await Promise.race([
    p.evaluate(src => eval(src), code),
    new Promise((_, ko) => (t = setTimeout(() => ko(new Error(`ne rend pas la main après ${ms} ms`)), ms)))
  ]);
  clearTimeout(t);
  return r;
}

async function app(ctx, url, op) {
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  await p.evaluate(() => localStorage.clear());
  await p.goto(url + 'index.html');
  await evalMax(p, SETUP(op));
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    document.querySelectorAll('.sheet.on').forEach(s => s.classList.remove('on'));
    if (typeof closeWrap === 'function' && !document.getElementById('wrap').hidden) closeWrap();
  });
  return p;
}
const sansErreur = p => {
  if (p.errs.length) throw new Error('erreurs JavaScript : ' + p.errs.join(' | '));
};

test('fichiers', async () => {
  execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'version.js'), '--check'], {
    stdio: 'pipe'
  });
});

test('pages', async ({ b, url }) => {
  for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ colorScheme: scheme, viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on(
      'console',
      m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())
    );
    for (const page of ['index.html', 'bulles.html', 'peche.html', 'phare.html', 'clash.html']) {
      await p.goto(url + page);
      await p.waitForTimeout(500);
      if (errs.length) throw new Error(`${page} (${scheme}) : ${errs.join(' | ')}`);
    }
    for (const id of ['home', 'train', 'games', 'stats', 'settings', 'duck', 'raceHome']) {
      await p.goto(url + 'index.html');
      await p.evaluate(i => go(i), id);
      await p.waitForTimeout(150);
      if (errs.length) throw new Error(`écran ${id} (${scheme}) : ${errs.join(' | ')}`);
    }
    await ctx.close();
  }
});

test('lecon', async ({ b, url }) => {
  for (const op of ['x', '+', '-']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await app(ctx, url, op);
    // la première leçon à faire qui n'est pas une découverte
    const i = await p.evaluate(() => L.findIndex(l => l.type !== 'd' && !isDone(l.id)));
    await p.evaluate(i => startLesson(i), i);
    for (let n = 0; n < 60; n++) {
      const st = await p.evaluate(() => ({ quiz: $('quiz').classList.contains('on'), lock: Q.lock }));
      if (!st.quiz) break;
      if (!st.lock)
        await p.evaluate(() => {
          String(opAns(Q.items[Q.i])).split('').forEach(key);
          if (!Q.lock) check();
        });
      await p.waitForTimeout(250);
    }
    const fin = await p.evaluate(
      i => ({
        result: $('result').classList.contains('on'),
        done: isDone(L[i].id),
        first: Q.first,
        total: Q.total
      }),
      i
    );
    if (!fin.result) throw new Error(`${op} : l'écran de fin n'est pas affiché`);
    if (!fin.done) throw new Error(`${op} : la leçon n'est pas marquée faite (${fin.first}/${fin.total})`);
    sansErreur(p);
    await ctx.close();
  }
});

test('course', async ({ b, url }) => {
  for (const op of ['x', '+', '-']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await app(ctx, url, op);
    // 300 courses différentes avec tes calculs fragiles : la liste doit toujours se construire
    await evalMax(
      p,
      `const w = hardFacts().slice(0, 12);
       for (let s = 1; s <= 300; s++)
         if (OP() === 'x') makeQs(s, w.filter(k => /^\\d+x\\d+$/.test(k)), [], 12); else makeOpQs(s, w, OP(), opMaxUnit());`,
      8000
    );
    await evalMax(p, 'startSolo()');
    await p.waitForTimeout(4500);
    const st = await p.evaluate(() => ({ on: $('race').classList.contains('on'), n: R && R.qs.length }));
    if (!st.on || st.n !== 80) throw new Error(`${op} : la course n'a pas démarré (${JSON.stringify(st)})`);
    sansErreur(p);
    await ctx.close();
  }
});

test('jeux', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() =>
    localStorage.setItem(
      'clash-tables-v1',
      JSON.stringify({ tuto: 1, v: 2, diff: 'adapt', story: { top: 1, stars: {} } })
    )
  );
  for (const [page, code] of [
    ['clash.html', `$('playBtn').click()`],
    ['bulles.html', 'start()'],
    ['peche.html', 'start()'],
    ['phare.html', 'start()']
  ]) {
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + page);
    await p.waitForTimeout(400);
    await evalMax(p, code);
    await p.waitForTimeout(2500);
    const g = await p.evaluate(() => typeof G === 'object' && G !== null);
    if (!g) throw new Error(`${page} : la partie n'a pas démarré`);
    if (errs.length) throw new Error(`${page} : ${errs.join(' | ')}`);
    await p.close();
  }
  await ctx.close();
});

// lot B : chaque erreur est classée et la mémoire de chaque calcul suit les réussites
test('memoire', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await app(ctx, url, 'x');
  const r = await p.evaluate(() => {
    const T = {},
      typ = (op, a, b, g) => {
        const S0 = { facts: {} };
        const k = opRecord(S0, op, a, b, false, 3000, 'Test', false, g);
        return S0.facts[k].lt;
      };
    T.voisine = typ('x', 7, 8, 63);
    T.inverse = typ('x', 7, 8, 65);
    T.signe = typ('x', 7, 8, 15);
    T.retenue = typ('+', 47, 38, 75);
    // miroir : 7 × 8 su, 8 × 7 raté
    const S1 = { facts: {} };
    opRecord(S1, 'x', 7, 8, true, 1000, 'Test');
    opRecord(S1, 'x', 8, 7, false, 1000, 'Test', false, 54);
    T.miroir = S1.facts['7x8'].lt;
    // paire qui se gêne : 7 × 8 répondu 48 (6 × 8) deux fois
    const S2 = { facts: {} };
    opRecord(S2, 'x', 7, 8, false, 1000, 'Test', false, 48);
    opRecord(S2, 'x', 7, 8, false, 1000, 'Test', false, 48);
    T.paire = memPairs(S2)
      .map(x => x.slice(0, 2).join('|'))
      .join();
    // une réussite rapide un nouveau calcul : niveau 1, revu demain ; une erreur : niveau 0, revu aujourd'hui
    const S3 = { facts: {} };
    opRecord(S3, 'x', 6, 7, true, 1000, 'Test');
    T.neuf = [S3.facts['6x7'].box, S3.facts['6x7'].next === wkAdd(TODAY(), 1)].join();
    opRecord(S3, 'x', 6, 7, false, 1000, 'Test', false, 48);
    T.rate = [S3.facts['6x7'].box, S3.facts['6x7'].next === TODAY()].join();
    T.journal = (S2.errs || []).length;
    return T;
  });
  const attendu = {
    voisine: 'voisine',
    inverse: 'inverse',
    signe: 'signe',
    retenue: 'retenue',
    miroir: 'miroir',
    paire: '6x8|7x8',
    neuf: '1,true',
    rate: '0,true',
    journal: 2
  };
  for (const [k, v] of Object.entries(attendu))
    if (r[k] !== v) throw new Error(`${k} : ${JSON.stringify(r[k])} au lieu de ${JSON.stringify(v)}`);
  sansErreur(p);
  await ctx.close();
});

// lot B : le programme du jour se joue surtout en jeux, qui reçoivent les calculs choisis et cochent l'étape
test('programme', async ({ b, url }) => {
  for (const op of ['x', '+']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await app(ctx, url, op);
    const st = await p.evaluate(() => {
      S[PK()] = null;
      return prog().steps.map(s => s.k + (s.play ? ':' + s.play : s.g ? ':' + s.g : ''));
    });
    const joues = st.filter(s => /:(race|bulles|peche|clash|phare)$/.test(s)).length;
    if (joues < 2) throw new Error(`${op} : trop peu de jeux dans le programme (${st.join(', ')})`);
    // la course des révisions : les calculs choisis, et l'étape cochée à l'arrivée
    const iRev = st.findIndex(s => s.startsWith('rev'));
    if (iRev < 0) throw new Error(`${op} : pas de révisions (${st.join(', ')})`);
    await p.evaluate(i => runStep(prog().steps[i], i), iRev);
    await p.waitForTimeout(300);
    const rc = await p.evaluate(() => ({ mis: !!(R && R.mis), n: R && R.qs.length }));
    if (!rc.mis || rc.n !== 80) throw new Error(`${op} : course du programme (${JSON.stringify(rc)})`);
    await p.evaluate(() => {
      R.start = Date.now() - 30000;
      finishRace();
    });
    if (!(await p.evaluate(i => stepDone(prog().steps[i]), iRev)))
      throw new Error(`${op} : la course ne coche pas l'étape des révisions`);
    await p.evaluate(() => leaveRace(true));
    // le mélange dans Bulles ou La Pêche : bandeau, calculs choisis, étape cochée à la fin
    const iMix = await p.evaluate(() => prog().steps.findIndex(s => s.k === 'mix'));
    if (iMix >= 0) {
      const game = await p.evaluate(i => prog().steps[i].play, iMix);
      await Promise.all([p.waitForNavigation(), p.evaluate(i => runStep(prog().steps[i], i), iMix)]);
      await p.waitForTimeout(400);
      const g = await p.evaluate(() => ({
        ban: !!document.querySelector('.ac-mis'),
        suite: [...document.querySelectorAll('#over a')].some(a => /Suite du programme/.test(a.textContent)),
        mis: !!MIS
      }));
      if (!g.ban || !g.suite || !g.mis)
        throw new Error(`${op} : ${game} ne reçoit pas la mission (${JSON.stringify(g)})`);
      await evalMax(p, 'start()');
      await p.waitForTimeout(2800);
      const n = await p.evaluate(() => FACTS.length);
      await p.evaluate(() => {
        G.ok = G.score = 3;
        finish();
      });
      const done = await p.evaluate(i => {
        const A = appLoad();
        return !!A[A.mis.pk].steps[i].done;
      }, iMix);
      if (!n || !done) throw new Error(`${op} : ${game} (${n} calculs) ne coche pas l'étape du mélange`);
    }
    sansErreur(p);
    await ctx.close();
  }
});

// lot B8 : le test de départ s'adapte et valide les tables sues ; B9 et B5 : « Ce qui coince » et l'atelier
test('depart', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  await p.evaluate(() => {
    localStorage.clear();
    const S0 = blank();
    S0.name = 'Test';
    localStorage.setItem(KEY, JSON.stringify(S0));
  });
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  if (!(await p.evaluate(() => !!$('placeGo')))) throw new Error("le test de départ n'est pas proposé");
  await p.evaluate(() => startPlace());
  // l'enfant connaît les tables jusqu'à 4, puis se trompe
  for (let n = 0; n < 80; n++) {
    const st = await p.evaluate(() => ({
      quiz: $('quiz').classList.contains('on'),
      lock: Q.lock,
      nb: $('nextBtn').style.display
    }));
    if (!st.quiz) break;
    if (st.nb === 'block') await p.evaluate(() => next());
    else if (!st.lock)
      await p.evaluate(() => {
        const it = Q.items[Q.i],
          v = it.a <= 4 ? opAns(it) : opAns(it) + 1;
        String(v).split('').forEach(key);
        check();
      });
    await p.waitForTimeout(120);
  }
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ cur: L[curIdx()].id, again: placeable() }));
  if (r.cur !== 't5-d' || r.again) throw new Error(`test de départ : ${JSON.stringify(r)}`);
  // une erreur « table voisine » : elle apparaît dans « Ce qui coince », et l'atelier se lance
  await p.evaluate(() => {
    for (let i = 0; i < 3; i++)
      record({ a: 7, b: 8, op: 'x', t0: Date.now() - 2000 }, false, false, 'Test', 63);
    save();
    go('stats');
  });
  const cc = await p.evaluate(() => $('coince').textContent);
  if (!/Table voisine/.test(cc)) throw new Error('« Ce qui coince » ne montre pas la table voisine : ' + cc);
  await p.evaluate(() => $('coinceGo').click());
  if (!(await p.evaluate(() => $('quiz').classList.contains('on') && Q.items.length > 0)))
    throw new Error("l'atelier ne démarre pas");
  sansErreur(p);
  await ctx.close();
});

test('theme', async ({ b, url }) => {
  const ctx = await b.newContext({ colorScheme: 'light', viewport: { width: 390, height: 844 } });
  const p = await app(ctx, url, 'x');
  await p.evaluate(() => go('settings'));
  await p.click('[data-thm="dark"]');
  const fond = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if ((await fond()) !== 'rgb(0, 0, 0)') throw new Error("l'app ne passe pas en sombre");
  await p.goto(url + 'bulles.html');
  await p.waitForTimeout(300);
  const menu = await p.evaluate(() => getComputedStyle($('menu')).backgroundColor);
  if (menu !== 'rgb(0, 0, 0)') throw new Error('Bulles ne suit pas le thème sombre : ' + menu);
  await p.goto(url + 'index.html');
  await p.evaluate(() => themeSet('auto'));
  if ((await fond()) !== 'rgb(255, 255, 255)') throw new Error("l'app ne revient pas en automatique");
  sansErreur(p);
  await ctx.close();
});

(async () => {
  const { chromium } = playwright();
  const { url, srv } = await serve();
  const b = await chromium.launch({ headless: !process.env.VOIR });
  let ko = 0;
  for (const t of tests.filter(t => !SEUL || SEUL.includes(t.nom))) {
    const t0 = Date.now();
    try {
      await t.fn({ b, url });
      console.log(`  ok    ${t.nom} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      ko++;
      console.log(`  ÉCHEC ${t.nom} : ${(e.stderr || e.stdout || e.message).toString().trim()}`);
    }
  }
  await b.close();
  srv.close();
  console.log(ko ? `\n${ko} test(s) en échec.` : '\nTout est bon.');
  process.exit(ko ? 1 : 0);
})();
