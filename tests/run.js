// Tests de l'app, dans un vrai navigateur (Chromium, via Playwright) : `npm test`.
//
// Ce que ça vérifie, en une minute environ :
//   - FILES (sw.js) contient bien tous les fichiers que chargent les pages ;
//   - l'app et les 4 jeux s'ouvrent sans erreur JavaScript, en clair et en sombre ;
//   - une leçon complète se joue jusqu'à l'écran de fin, en ×, en + et en − ;
//   - Canard Race solo démarre dans les trois opérations, même avec beaucoup de calculs ratés
//     (la liste des calculs a déjà bouclé à l'infini, version 67) ;
//   - une partie de Clash, de Bulles, de La Pêche et du Phare démarre et tourne quelques secondes ;
//   - le thème choisi dans Réglages (clair / sombre) est suivi par l'app et par un jeu.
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
