// Tests de l'app, dans un vrai navigateur (Chromium, via Playwright) : `npm test`.
//
// Ce que ça vérifie, en une minute environ :
//   - FILES (sw.js) contient bien tous les fichiers que chargent les pages ;
//   - l'app et les 4 jeux s'ouvrent sans erreur JavaScript, en clair et en sombre ;
//   - une leçon complète se joue jusqu'à l'écran de fin, en ×, en +, en − et en ÷ ;
//   - Canard Race solo démarre dans les quatre opérations, même avec beaucoup de calculs ratés
//     (la liste des calculs a déjà bouclé à l'infini, version 67) ;
//   - une partie de Clash, de Bulles, de La Pêche, du Phare, de Rectangles et du Nombre caché démarre et tourne
//     quelques secondes, en × et en ÷ ;
//   - le thème choisi dans Réglages (clair / sombre) est suivi par l'app et par un jeu ;
//   - lot B : les types d'erreur et la mémoire des calculs (memoire), et le programme du jour joué en jeux,
//     qui reçoivent les calculs choisis et cochent leur étape (programme) ; le test de départ, les types
//     d'erreur et l'atelier (depart) ;
//   - lot C : la division (erreurs, reste en deux questions), Mon programme et la révision mélangée (division) ;
//   - lot D : le jeu proposé selon ce qui coince, la phrase de fin de partie, Rectangles (une partie confiée par le
//     programme du jour, jouée jusqu'au bout) (lotd) ; Le nombre caché joué jusqu'au bout dans les quatre
//     opérations, ses erreurs bien classées (cache) ; ses niveaux 2 et 3 et ceux de Rectangles, choisis dans le
//     menu et joués jusqu'au bout (niveaux) ; Vrai ou faux express joué jusqu'au bout dans les quatre
//     opérations, un piège accepté classé comme la réponse fausse (vf) ; Le mur joué jusqu'au bout en × et en ÷,
//     une brique posée sur la case d'à côté classée « table voisine », les calculs du programme (mur) ;
//   - version 113 : Quelle opération ?, La chasse au nombre, les niveaux du mur, la coupe au choix de Rectangles et
//     les cartes fragiles de Clash (idees) ;
//   - version 114 : un défi ne répète plus le même calcul, et le calcul en grand ne sort plus de la carte (defi) ;
//   - le service worker : chaque jeu s'ouvre sans réseau, depuis le cache (horsligne) ;
//   - en −, les révisions et l'atelier du programme restent en −, la fin de séance montre ton canard (moncanard) ;
//   - version 86 : le premier lancement, la séance adaptée à tes choix, ALL IN dans un jeu ; Progrès sans « Ce qui coince » ;
//     version 88 : le bilan du lundi au premier plan, « Passer », la séance repliée (bienvenue).
//
// Options : SEUL=lecon,course (ne lancer que ces tests), VOIR=1 (navigateur visible), PILE=1 (la pile d’un échec),
// PAR=1 (un test à la fois ; 3 par défaut).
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
  Object.assign(S0, { name: 'Test', coins: 100, earned: 100, op: '${op}', dna: 'k3x9a1z', hatch: '2026-01-01' });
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
    for (const page of [
      'index.html',
      'bulles.html',
      'peche.html',
      'phare.html',
      'rectangles.html',
      'cache.html',
      'vraifaux.html',
      'mur.html',
      'operation.html',
      'chasse.html',
      'clash.html'
    ]) {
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
  for (const op of ['x', '+', '-', ':']) {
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
  for (const op of ['x', '+', '-', ':']) {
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
  // les jeux en multiplication, puis en division (lot C) : l'opération est lue au chargement de la page
  for (const op of ['x', ':']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(op => {
      localStorage.setItem(
        'clash-tables-v1',
        JSON.stringify({ tuto: 1, v: 2, diff: 'adapt', story: { top: 1, stars: {} } })
      );
      const A = JSON.parse(localStorage.getItem('tables-du-jour-v1') || '{}');
      A.op = op;
      localStorage.setItem('tables-du-jour-v1', JSON.stringify(A));
    }, op);
    for (const [page, code] of [
      ['clash.html', `$('playBtn').click()`],
      ['bulles.html', 'start()'],
      ['peche.html', 'start()'],
      ['phare.html', 'start()'],
      ['rectangles.html', 'start()'],
      ['cache.html', 'start()'],
      ['vraifaux.html', 'start()'],
      ['mur.html', 'start()'],
      ['operation.html', 'start()'],
      ['chasse.html', 'start()']
    ]) {
      const p = await ctx.newPage();
      const errs = [];
      p.on('pageerror', e => errs.push(e.message));
      await p.goto(url + page);
      await p.waitForTimeout(400);
      await evalMax(p, code);
      await p.waitForTimeout(2500);
      const g = await p.evaluate(() => typeof G === 'object' && G !== null);
      if (!g) throw new Error(`${page} (${op}) : la partie n'a pas démarré`);
      if (errs.length) throw new Error(`${page} (${op}) : ${errs.join(' | ')}`);
      await p.close();
    }
    await ctx.close();
  }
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
    const joues = st.filter(s =>
      /:(race|bulles|peche|clash|phare|rect|cache|vf|mur|qop|chasse)$/.test(s)
    ).length;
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
    // le mélange dans Bulles, La Pêche ou Rectangles : bandeau, calculs choisis, étape cochée à la fin
    const iMix = await p.evaluate(() => prog().steps.findIndex(s => s.k === 'mix'));
    if (iMix >= 0) {
      const game = await p.evaluate(i => prog().steps[i].play, iMix);
      await Promise.all([p.waitForNavigation(), p.evaluate(i => runStep(prog().steps[i], i), iMix)]);
      await p.waitForTimeout(400);
      const g = await p.evaluate(() => ({
        ban: !!document.querySelector('.ac-mis'),
        suite: !!document.querySelector('#over #appNext'),
        mis: !!MIS
      }));
      if (!g.ban || !g.suite || !g.mis)
        throw new Error(`${op} : ${game} ne reçoit pas la mission (${JSON.stringify(g)})`);
      await evalMax(p, 'start()');
      await p.waitForTimeout(2800);
      // Bulles et La Pêche : la liste des calculs (FACTS) ; Rectangles et Le nombre caché : leurs 8 manches ;
      // Vrai ou faux : ses 12 cartes ; Le mur : ses 12 briques
      const n = await p.evaluate(() =>
        typeof FACTS !== 'undefined' ? FACTS.length : (G.rounds || G.cards || G.wall.bricks).length
      );
      // une partie jouée jusqu'au bout compte, même avec 3 bonnes réponses (version 108 : il en fallait 8, une de
      // moins et tout était à refaire) ; l'étape est cochée quand toutes ses parties (r) sont jouées
      let done = false;
      for (let k = 0; k < 4 && !done; k++) {
        const pl = await p.evaluate(i => {
          G.ok = G.score = 3;
          finish();
          const A = appLoad();
          return A[A.mis.pk].steps[i].pl || 0;
        }, iMix);
        if (pl !== k + 1) throw new Error(`${op} : ${game}, partie ${k + 1} pas comptée (${pl})`);
        done = await p.evaluate(i => {
          const A = appLoad();
          return !!A[A.mis.pk].steps[i].done;
        }, iMix);
        if (!done) {
          await evalMax(p, 'start()');
          await p.waitForTimeout(400);
        }
      }
      if (!n || !done) throw new Error(`${op} : ${game} (${n} calculs) ne coche pas l'étape du mélange`);
    }
    sansErreur(p);
    await ctx.close();
  }
});

// lots B8 et C4 : le test de départ, toutes opérations, place au bon niveau ; B9 et B5 : le type d'erreur et l'atelier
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
  // plus de carte « Tu sais déjà calculer ? » dans la séance (version 120) : le test se lance au premier lancement
  if (await p.evaluate(() => !!$('placeGo'))) throw new Error('la séance propose encore le test de départ');
  await p.evaluate(() => startPlace());
  // la personne réussit les niveaux 1 et 2, puis se trompe au niveau 3 (version 113 : une opération à la fois)
  for (let n = 0; n < 500; n++) {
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
          niv = FIL.find(e => e.op === it.op && e.t === +it.pu.split('|')[1]).niv,
          v = niv <= 1 ? opAns(it) : opAns(it) + 1;
        String(v).split('').forEach(key);
        check();
      });
    await p.waitForTimeout(120);
  }
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ cur: FIL[filCur()].id, niv: filNiv(), again: placeable() }));
  // (la première étape du niveau 3 : − compléments à 100)
  if (r.cur !== 's6-d' || r.niv !== 2 || r.again) throw new Error(`test de départ : ${JSON.stringify(r)}`);
  await p.evaluate(() => switchOp('x'));
  // une erreur « table voisine » : elle est reconnue, et l'atelier la reprend
  const cc = await p.evaluate(() => {
    for (let i = 0; i < 3; i++)
      record({ a: 7, b: 8, op: 'x', t0: Date.now() - 2000 }, false, false, 'Test', 63);
    save();
    return {
      ty: memTypes(S, TODAY(), 14, mine).map(([t]) => ERRT[t].n),
      n: atelierItems(10, 'x').length
    };
  });
  if (!cc.ty.includes('Table voisine') || !cc.n)
    throw new Error('table voisine et atelier : ' + JSON.stringify(cc));
  sansErreur(p);
  await ctx.close();
});

// lot C : la division (types d'erreur, reste en deux questions), Mon programme (le fil passe d'une opération
// à l'autre) et la révision mélangée (ALL IN)
test('division', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await app(ctx, url, ':');
  const r = await p.evaluate(() => {
    const T = {},
      typ = (a, b, g, it) => {
        const S0 = { facts: {} };
        const k = opRecord(S0, ':', a, b, false, 3000, 'Test', false, g, it && it.gap, it);
        return k + ' ' + S0.facts[k].lt;
      };
    T.voisine = typ(56, 8, 6);
    T.reste = typ(38, 7, 9, { rest: true, rp: 1 });
    T.cache = typ(56, 8, 6, { gap: true });
    T.cles = [opKey(':', 240, 6), opKey(':', 84, 4), opKey(':', 132, 12)].join();
    // B3 : 56 ÷ 8 démarre plus solide quand 7 × 8 est bien su
    const S1 = { facts: { '7x8': { box: 4, s: 9, ok: 5, err: 0 } } };
    opRecord(S1, ':', 56, 8, true, 1500, 'Test');
    T.lien = S1.facts['56:8'].box >= 2;
    T.ops = OPLIST.join('');
    return T;
  });
  const attendu = {
    voisine: '56:8 voisine',
    reste: ':@r reste',
    cache: ':@mf voisine',
    cles: ':@dz,:@g,132:12',
    lien: true,
    ops: 'x+-:'
  };
  for (const [k, v] of Object.entries(attendu))
    if (r[k] !== v) throw new Error(`${k} : ${JSON.stringify(r[k])} au lieu de ${JSON.stringify(v)}`);
  // la division avec un reste : le nombre de fois, puis le reste
  await p.evaluate(() =>
    startQuiz({ title: 'Test', items: [{ a: 38, b: 7, op: ':', rest: true, label: 'x' }], retry: false })
  );
  const q1 = await p.evaluate(() => $('qText').textContent);
  await p.evaluate(() => {
    key('5');
    check();
  });
  const q2 = await p.evaluate(() => $('qText').textContent);
  await p.evaluate(() => {
    key('3');
    check();
  });
  const fin = await p.evaluate(() => Q.first);
  if (q1 !== '38 ÷ 7 = ? reste ?' || q2 !== '38 ÷ 7 = 5 reste ?' || fin !== 1)
    throw new Error(`reste : ${q1} / ${q2} / ${fin}`);
  // C5 : la révision mélangée
  await p.evaluate(() => {
    for (const [a, b] of [
      [7, 8],
      [6, 9],
      [4, 7]
    ])
      record({ a, b, op: 'x', t0: Date.now() - 2000 }, false, false, 'Test', 50);
    setOp('all'); // ALL IN : Réviser mélange les quatre opérations
    go('train');
    $('trainGo').click();
  });
  const mx = await p.evaluate(() => new Set(Q.items.map(it => it.op)).size);
  if (mx < 2) throw new Error(`révision mélangée : ${mx} opération(s)`);
  // Mon programme : le programme du jour prend sa leçon dans le fil, et la joue dans la bonne opération
  const pg = await p.evaluate(() => {
    Object.assign(S, { prog: null, path: {}, facts: {}, errs: [], conf: {} });
    const P = prog(),
      i = P.steps.findIndex(s => s.k === 'lesson');
    if (i < 0) return { les: 'aucune' };
    const s = P.steps[i];
    runStep(s, i);
    return {
      les: s.op + s.id,
      fil: FIL[filCur()].op + FIL[filCur()].id,
      op: OP(),
      quiz: $('quiz').classList.contains('on') || $('learn').classList.contains('on')
    };
  });
  if (pg.les !== pg.fil || pg.op !== pg.les[0] || !pg.quiz)
    throw new Error(`leçon du programme : ${JSON.stringify(pg)}`);
  // en ALL IN, le parcours est Mon programme : ses 5 niveaux
  await p.evaluate(() => go('home'));
  const nv = await p.evaluate(() => document.querySelectorAll('#pathBox .ch-sec').length);
  if (nv !== 5) throw new Error(`Mon programme : ${nv} niveaux`);
  sansErreur(p);
  await ctx.close();
});

// version 86 : le premier lancement (pseudo, opération préférée, temps par jour, test), la séance qui s'y adapte,
// ALL IN dans un jeu ; le bilan du lundi qu'on passe d'un geste ; la séance du jour repliée
test('bienvenue', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); // pas de serveur de jeu en ligne
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  await p.evaluate(() => localStorage.clear());
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  if (!(await p.evaluate(() => $('onb').classList.contains('on'))))
    throw new Error("le premier lancement ne s'ouvre pas");
  await p.emulateMedia({ reducedMotion: 'reduce' }); // l'éclosion va vite
  // 8 écrans (version 111) : accueil, but, opérations, échelle, temps, chrono, pseudo (le test est sauté : « Pas encore »)
  await p.click('#obGo');
  if (!(await p.evaluate(() => $('obGo').disabled))) throw new Error('but : Continuer sans réponse');
  await p.click('[data-goal="tables"]');
  await p.click('#obGo');
  await p.click('[data-po=":"]'); // cochée (avec × par le but)…
  await p.click('[data-po="x"]'); // …puis × décochée : seulement les divisions
  await p.click('#obGo');
  if (!(await p.evaluate(() => $('obGo').disabled))) throw new Error('échelle : Continuer sans réponse');
  await p.click('[data-seed=":|0"]');
  await p.click('#obGo');
  await p.click('[data-pm="5"]');
  await p.click('#obGo');
  await p.click('#obGo'); // le chrono : « Ça me motive » par défaut
  const der = await p.evaluate(() => $('obGo').textContent);
  if (der !== 'Faire éclore mon œuf') throw new Error(`pseudo sans test : ${der}`);
  await p.fill('#obName', 'Lou');
  await p.click('#obGo');
  // l'œuf : 5 touchers, il éclot ; « Voici ton mini toi », puis l'accueil
  await p.waitForTimeout(300);
  if (!(await p.evaluate(() => $('egg').classList.contains('on')))) throw new Error("l'œuf ne s'ouvre pas");
  for (let i = 0; i < 5; i++) {
    await p.click('#egArt');
    await p.waitForTimeout(350);
  }
  await p.waitForSelector('#egEnd:not([hidden])', { timeout: 10000 });
  const egg = await p.evaluate(() => ({
    dna: S.dna,
    hatch: S.hatch === TODAY(),
    g: Duck.skin().g,
    c: S.duck.c,
    id: $('egId').textContent
  }));
  if (!egg.dna || !egg.hatch || egg.g !== 0 || egg.c !== 'nat' || !/n°/.test(egg.id))
    throw new Error(`éclosion : ${JSON.stringify(egg)}`);
  await p.click('#egGo');
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const P = prog();
    return {
      name: S.name,
      pref: JSON.stringify(S.pref),
      op: OP(),
      home: $('home').classList.contains('on'),
      place: placeable(),
      min: P.steps.reduce((a, s) => a + stepInfo(s).min, 0),
      les: P.steps.filter(s => s.k === 'lesson').length,
      egg: !!S.egg,
      sel: OPSEL().join(),
      clash: document.querySelector('#games [data-g="clash"]').hidden
    };
  });
  if (
    r.name !== 'Lou' ||
    r.pref !== '{"ops":[":"],"min":5,"goal":"tables"}' ||
    r.op !== ':' ||
    !r.home ||
    r.place ||
    r.egg ||
    r.sel !== ':'
  )
    throw new Error(`premier lancement : ${JSON.stringify(r)}`);
  if (r.les !== 1 || r.min > 5) throw new Error(`séance de 5 minutes : ${JSON.stringify(r)}`);
  // 20 minutes : un deuxième jeu ; l'opération préférée passe devant dans le fil
  const r2 = await p.evaluate(() => {
    S.pref = { ops: ['x'], min: 20 };
    S.prog = null;
    const P = prog(),
      l = P.steps.find(s => s.k === 'lesson');
    return {
      games: P.steps.filter(s => s.k === 'game').length,
      min: P.steps.reduce((a, s) => a + stepInfo(s).min, 0),
      les: l && l.op
    };
  });
  if (r2.games !== 1 || r2.les !== 'x' || Math.abs(r2.min - 20) > 1)
    throw new Error(`séance de 20 minutes : ${JSON.stringify(r2)}`);
  // ALL IN : un jeu reçoit les calculs des quatre opérations (sans étape du programme à cocher)
  await p.evaluate(() => {
    for (const k of ['7x8', '6x9', '4x7', '3+8', '9+6', '14-6', '13-7', '56:8'])
      record(Object.assign(opItem(k), { t0: Date.now() - 2000 }), false, false, 'Test', 1);
    S.pref.ops = [...OPLIST]; // ALL IN : seulement quand plusieurs opérations sont choisies
    setOp('all');
    go('games');
    document.querySelector('#games [data-g="bulles"]').click();
  });
  await p.waitForURL(/bulles\.html\?prog/);
  await p.waitForTimeout(400);
  const ban = await p.evaluate(() => document.querySelector('.ac-mis')?.textContent || '');
  if (!/All in/.test(ban)) throw new Error(`ALL IN dans Bulles : « ${ban} »`);
  // le lundi : le bilan de la semaine passée s'ouvre seul au premier plan, « Passer » le ferme, et il ne revient pas
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    S.semH = [
      {
        w: wkAdd(wkKey(), -7),
        n: 40,
        ok: 30,
        days: [wkAdd(wkKey(), -7)],
        newM: [],
        ms: 0,
        nt: 0,
        hard: [],
        g: {}
      }
    ];
    delete S.semSeen;
    save();
  });
  await p.goto(url + 'index.html');
  await p.waitForTimeout(800);
  if (!(await p.evaluate(() => !$('wrap').hidden))) throw new Error("le bilan ne s'ouvre pas seul");
  await p.click('#wClose');
  await p.goto(url + 'index.html');
  await p.waitForTimeout(800);
  const w = await p.evaluate(() => {
    setOp('+');
    go('stats');
    const t = $('stats').textContent;
    return { open: !$('wrap').hidden, coince: /coince/i.test(t), map: !$('mapBox').hidden };
  });
  if (w.open || w.coince || w.map) throw new Error(`bilan passé, Progrès : ${JSON.stringify(w)}`);
  // la séance du jour montre ses étapes tout de suite, sous le bouton (version 106 : plus de liste à déplier)
  const sc = await p.evaluate(() => {
    go('home');
    const g = $('progGo'),
      l = document.querySelector('#prog .sc-list');
    return [document.querySelectorAll('#prog .sc-st').length, !!(g && l && g.compareDocumentPosition(l) & 4)];
  });
  if (sc[0] < 1 || !sc[1]) throw new Error(`séance : ${sc}`);
  sansErreur(p);
  await ctx.close();
});

// lot D : le jeu qui aide selon ce qui coince (D1), la phrase après une partie (D2), le jeu Rectangles (D3)
// un joueur d'avant la version 91 : son œuf s'ouvre au démarrage, et le canard qui en sort remplace l'ancien
test('ancien', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  await p.evaluate(() =>
    localStorage.setItem(
      KEY,
      JSON.stringify({
        v: 2,
        name: 'Max',
        facts: {},
        path: { 'a1-d': { done: true } },
        days: [],
        pref: { op: '*', min: 15 },
        duck: { c: 'rose', h: 'viking', e: '', n: '' },
        own: ['c:rose', 'h:viking']
      })
    )
  );
  await p.goto(url + 'index.html');
  await p.waitForTimeout(400);
  if (!(await p.evaluate(() => $('egg').classList.contains('on'))))
    throw new Error("l'œuf ne s'ouvre pas pour un ancien joueur");
  for (let i = 0; i < 5; i++) {
    await p.click('#egArt');
    await p.waitForTimeout(350);
  }
  await p.waitForSelector('#egEnd:not([hidden])', { timeout: 10000 });
  await p.click('#egGo');
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({
    home: $('home').classList.contains('on'),
    duck: S.duck,
    own: S.own.join(),
    g: Duck.skin().g,
    egg: !!S.egg,
    ops: myOps().join('')
  }));
  if (
    !r.home ||
    r.egg ||
    r.duck.c !== 'nat' ||
    r.duck.h ||
    r.g !== 0 ||
    !/h:viking/.test(r.own) ||
    r.ops !== 'x+-:'
  )
    throw new Error(`ancien joueur : ${JSON.stringify(r)}`);
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  if (await p.evaluate(() => $('egg').classList.contains('on'))) throw new Error("l'œuf revient une 2e fois");
  sansErreur(p);
  await ctx.close();
});

test('lotd', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await app(ctx, url, 'x');
  const r = await p.evaluate(() => {
    const T = {},
      S1 = { facts: {} };
    // D1 : 8 × 7 raté deux fois alors que 7 × 8 est su (calcul miroir) → Rectangles
    for (const [a, b] of [
      [7, 8],
      [6, 9]
    ]) {
      opRecord(S1, 'x', a, b, true, 1000, 'Test');
      opRecord(S1, 'x', b, a, false, 1000, 'Test', false, a * b - 2);
    }
    const d = memDiag(S1, TODAY(), 'x');
    T.diag = d && d.ty + ':' + d.g;
    T.diagPlus = memDiag(S1, TODAY(), '+'); // rien ne coince en addition
    // en division, la table voisine (56 ÷ 8 = 6) se travaille dans Le nombre caché (8 × ? = 56)
    const S4 = { facts: {} };
    opRecord(S4, ':', 56, 8, false, 1000, 'Test', false, 6);
    opRecord(S4, ':', 42, 6, false, 1000, 'Test', false, 8);
    const d4 = memDiag(S4, TODAY(), ':');
    T.diagDiv = d4 && d4.ty + ':' + d4.g;
    // les chiffres inversés (65 pour 7 × 8) se repèrent dans Vrai ou faux express
    const S5 = { facts: {} };
    opRecord(S5, 'x', 7, 8, false, 1000, 'Test', false, 65);
    opRecord(S5, 'x', 6, 9, false, 1000, 'Test', false, 45);
    const d5 = memDiag(S5, TODAY(), 'x');
    T.diagInv = d5 && d5.ty + ':' + d5.g;
    // deux calculs qui se mélangent (7 × 8 répondu 48, c'est 6 × 8) : Le mur les range chacun dans sa ligne
    const S6 = { facts: {} };
    opRecord(S6, 'x', 7, 8, false, 1000, 'Test', false, 48);
    opRecord(S6, 'x', 7, 8, false, 1000, 'Test', false, 48);
    const d6 = memDiag(S6, TODAY(), 'x');
    T.diagPaire = d6 && d6.ty + ':' + d6.g;
    // D2 : 8 × 7 juste pendant la partie → « dans les deux sens »
    let B = memRunStart(S1);
    opRecord(S1, 'x', 8, 7, true, 1500, 'Test');
    T.miroir = (memLesson(B, S1) || {}).t;
    // D2 : une paire qui se mélangeait, démêlée par une réussite rapide un autre jour
    const S2 = { facts: {}, conf: { '6x8|7x8': { n: 2, d: wkAdd(TODAY(), -3) } } };
    B = memRunStart(S2);
    opRecord(S2, 'x', 7, 8, true, 1000, 'Test');
    T.paire = (memLesson(B, S2) || {}).t;
    // D2 : une erreur de table voisine pendant la partie → « À retenir », avec le bon calcul
    const S3 = { facts: {} };
    B = memRunStart(S3);
    opRecord(S3, 'x', 7, 8, false, 1000, 'Test', false, 63);
    T.retenir = (memLesson(B, S3) || {}).t;
    // l'onglet Jeux : « Pour toi » sur la tuile de Rectangles
    Object.assign(S.facts, S1.facts);
    S.errs = S1.errs;
    go('games');
    T.tuile = (document.querySelector('#games .tag.pour') || {}).parentNode?.dataset.g;
    return T;
  });
  const attendu = {
    diag: 'miroir:rect',
    diagPlus: null,
    diagDiv: 'voisine:cache',
    diagInv: 'inverse:vf',
    diagPaire: 'paire:mur',
    miroir: 'Tu sais 7 × 8 dans les deux sens maintenant.',
    paire: 'Tu ne confonds plus 6 × 8 et 7 × 8.',
    retenir: '7 × 8 = 56. 63, c’est 7 × 9 : la table voisine.',
    tuile: 'rect'
  };
  for (const [k, v] of Object.entries(attendu))
    if (r[k] !== v) throw new Error(`${k} : ${JSON.stringify(r[k])} au lieu de ${JSON.stringify(v)}`);
  // Rectangles, confié par le programme : les calculs choisis, une partie jouée en entier, l'étape cochée
  await p.evaluate(() => {
    S.prog = { v: PV, d: TODAY(), steps: [{ k: 'mix', op: 'x', t: 7, play: 'rect', n: 14 }] };
    S.mis = {
      d: TODAY(),
      pk: 'prog',
      i: 0,
      g: 'rect',
      op: 'x',
      keys: ['7x8', '6x7', '7x9'],
      t: 'Mélange',
      ty: 'miroir'
    };
    save();
  });
  await p.goto(url + 'rectangles.html?prog=0');
  await p.waitForTimeout(300);
  const ban = await p.evaluate(() => (document.querySelector('.ac-mis') || {}).textContent || '');
  if (!/calcul miroir/.test(ban))
    throw new Error('Rectangles : le bandeau du programme ne dit pas pourquoi : ' + ban);
  await evalMax(p, 'start()');
  // tous les calculs du programme (le jeu complète avec les siens : chacun 2 fois au plus, version 118)
  const ks = await p.evaluate(() => [...new Set(G.rounds.map(R => R.it.k))]);
  if (!['6x7', '7x8', '7x9'].every(k => ks.includes(k)))
    throw new Error('Rectangles : pas les calculs du programme : ' + ks);
  for (let n = 0; n < 300; n++) {
    if (await p.evaluate(() => $('over').classList.contains('on'))) break;
    await p.evaluate(() => {
      if (G && !G.lock && G.n < G.rounds.length) String(cur().steps[G.si].v).split('').forEach(key);
    });
    await p.waitForTimeout(120);
  }
  const fin = await p.evaluate(() => ({
    over: $('over').classList.contains('on'),
    err: G.err,
    done: !!appLoad().prog.steps[0].done,
    suite: !!document.querySelector('#over #appNext'),
    vu: !!appLoad().facts['7x8']
  }));
  if (!fin.over || fin.err || !fin.done || !fin.suite || !fin.vu)
    throw new Error('Rectangles : partie du programme ' + JSON.stringify(fin));
  sansErreur(p);
  await ctx.close();
});

// lot D, D4 : Le nombre caché, une partie jouée jusqu'au bout dans chaque opération (avec une erreur au 1er calcul)
test('cache', async ({ b, url }) => {
  for (const op of ['x', '+', '-', ':']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(op => {
      // les pauses (bonds du canard, fin de manche), en accéléré
      const st = window.setTimeout;
      window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 150), ...a);
      if (sessionStorage.getItem('ok')) return;
      sessionStorage.setItem('ok', 1);
      localStorage.setItem(
        'tables-du-jour-v1',
        JSON.stringify({ name: 'Test', op, facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' })
      );
    }, op);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + 'cache.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    let faute = false;
    for (let n = 0; n < 400; n++) {
      if (await p.evaluate(() => $('over').classList.contains('on'))) break;
      faute = await p.evaluate(faute => {
        if (!G || G.lock || G.n >= G.rounds.length) return faute;
        const v = cur().steps[G.si].v;
        // la première réponse est fausse d'une unité : 7 × ? = 56 répondu 9 (soit 7 × 9 = 63) ; avec autant de
        // chiffres que la bonne (version 101 : on ne tape pas plus de chiffres qu'elle, 9 + 1 = 10 devenait « 1 »)
        const w = String(v + 1).length === String(v).length ? v + 1 : v - 1;
        String(faute ? v : w)
          .split('')
          .forEach(key);
        if (!faute) key('ok');
        return true;
      }, faute);
      await p.waitForTimeout(100);
    }
    await p
      .waitForFunction(() => $('over').classList.contains('on'), null, { timeout: 8000 })
      .catch(() => {});
    const r = await p.evaluate(() => {
      const A = appLoad();
      return {
        over: $('over').classList.contains('on'),
        err: G && G.err,
        ok: G && G.ok,
        nb: Object.keys(A.facts).length,
        ty: (A.errs || []).map(e => e.ty).join()
      };
    });
    // niveau 1 : 10 manches, une seule question chacune
    if (!r.over || r.err !== 1 || r.ok !== 9 || !r.nb)
      throw new Error(`${op} : partie du Nombre caché ${JSON.stringify(r)}`);
    // l'erreur d'une unité est bien comprise : table voisine en × et ÷, à 1 près en + et −
    const attendu = op === 'x' || op === ':' ? 'voisine' : 'unpres';
    if (r.ty !== attendu) throw new Error(`${op} : erreur classée « ${r.ty} » au lieu de « ${attendu} »`);
    if (errs.length) throw new Error(`${op} : ${errs.join(' | ')}`);
    await ctx.close();
  }
});

// Le nombre caché et Rectangles, niveaux 2 et 3 : le choix dans le menu est gardé, les parties vont jusqu'au bout
test('niveaux', async ({ b, url }) => {
  const jeux = [
    ['cache.html', 'cache-v1', ['x', '+', '-', ':']],
    ['rectangles.html', 'rect-v1', ['x', ':']]
  ];
  for (const [page, cle, ops] of jeux)
    for (const op of ops)
      for (const L of [2, 3]) {
        const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
        await ctx.addInitScript(op => {
          const st = window.setTimeout;
          window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 120), ...a);
          if (sessionStorage.getItem('ok')) return;
          sessionStorage.setItem('ok', 1);
          localStorage.setItem(
            'tables-du-jour-v1',
            JSON.stringify({ name: 'Test', op, facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' })
          );
        }, op);
        const p = await ctx.newPage();
        const errs = [];
        p.on('pageerror', e => errs.push(e.message));
        await p.goto(url + page);
        await p.waitForTimeout(300);
        // sans historique, on commence au niveau 1 ; un toucher sur le niveau le choisit et le garde
        const avant = await p.evaluate(() => document.querySelector('#lvl .on b').textContent);
        if (avant !== '1') throw new Error(`${page} ${op} : niveau proposé ${avant} au lieu de 1`);
        await p.click(`#lvl [data-l="${L}"]`);
        const garde = await p.evaluate(cle => JSON.parse(localStorage.getItem(cle) || '{}').lvl, cle);
        if (!garde || !Object.values(garde).includes(L))
          throw new Error(`${page} ${op} : niveau ${L} pas gardé ${JSON.stringify(garde)}`);
        await evalMax(p, 'start()');
        for (let n = 0; n < 400; n++) {
          if (await p.evaluate(() => $('over').classList.contains('on'))) break;
          await p.evaluate(() => {
            if (G && !G.lock && G.n < G.rounds.length) String(cur().steps[G.si].v).split('').forEach(key);
          });
          await p.waitForTimeout(80);
        }
        await p
          .waitForFunction(() => $('over').classList.contains('on'), null, { timeout: 8000 })
          .catch(() => {});
        const r = await p.evaluate(() => ({
          over: $('over').classList.contains('on'),
          lv: G.lv,
          err: G.err
        }));
        if (!r.over || r.lv !== L || r.err)
          throw new Error(`${page} ${op} niveau ${L} : ${JSON.stringify(r)}`);
        if (errs.length) throw new Error(`${page} ${op} niveau ${L} : ${errs.join(' | ')}`);
        await ctx.close();
      }
});

// lot D, D5 : Vrai ou faux express, une partie jouée jusqu'au bout dans chaque opération ; la 1re carte piège est
// acceptée (« vrai ») : l'erreur est notée avec ce faux résultat et classée comme lui
test('vf', async ({ b, url }) => {
  for (const op of ['x', '+', '-', ':']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(op => {
      // les pauses entre deux cartes, en accéléré
      const st = window.setTimeout;
      window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 150), ...a);
      if (sessionStorage.getItem('ok')) return;
      sessionStorage.setItem('ok', 1);
      localStorage.setItem(
        'tables-du-jour-v1',
        JSON.stringify({ name: 'Test', op, facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' })
      );
    }, op);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + 'vraifaux.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    const piege = await p.evaluate(() => {
      const c = G.cards.find(c => c.trap);
      return c && { q: c.q, g: c.trap.g, ty: c.trap.ty };
    });
    if (!piege) throw new Error(`${op} : aucune carte piège`);
    let faute = false;
    for (let n = 0; n < 12; n++) {
      await p.waitForFunction(() => G && !G.lock, null, { timeout: 5000 });
      faute = await p.evaluate(faute => {
        const c = cur();
        // la première carte piège : « vrai » (une erreur) ; toutes les autres : la bonne réponse
        answer(c.trap ? !faute : true);
        return faute || !!c.trap;
      }, faute);
    }
    await p.waitForSelector('#over.on', { timeout: 5000 });
    const r = await p.evaluate(() => {
      const A = appLoad();
      return {
        err: G.err,
        ok: G.ok,
        nb: Object.keys(A.facts).length,
        e: (A.errs || []).map(e => `${e.q}=${e.g}:${e.ty}`).join()
      };
    });
    if (r.err !== 1 || r.ok !== 11 || !r.nb)
      throw new Error(`${op} : partie de Vrai ou faux ${JSON.stringify(r)}`);
    const attendu = `${piege.q}=${piege.g}:${piege.ty}`;
    if (r.e !== attendu) throw new Error(`${op} : erreur notée « ${r.e} » au lieu de « ${attendu} »`);
    if (errs.length) throw new Error(`${op} : ${errs.join(' | ')}`);
    // confié par le programme du jour : les cartes sont les calculs choisis
    if (op === '+') {
      await p.evaluate(() => {
        const A = appLoad();
        A.mis = { d: dkey(), pk: 'prog', i: 0, g: 'vf', op: '+', keys: ['6+7', '8+9'], t: 'Mélange' };
        appSave(A);
      });
      await p.goto(url + 'vraifaux.html?prog=0');
      await p.waitForTimeout(300);
      await evalMax(p, 'start()');
      const ks = await p.evaluate(() => [...new Set(G.cards.map(c => opKey('+', c.it.a, c.it.b)))]);
      if (!['6+7', '8+9'].every(k => ks.includes(k)))
        throw new Error('Vrai ou faux : pas les calculs du programme : ' + ks);
    }
    await ctx.close();
  }
});

// lot D, D6 : Le mur, une partie jouée jusqu'au bout en × et en ÷ ; une brique posée sur la case d'à côté
// (42 sur 6 × 8) est notée comme cette réponse (« 6 × 8 = 42 », « 42 ÷ 6 = 8 ») : la table voisine
test('mur', async ({ b, url }) => {
  for (const op of ['x', ':']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(op => {
      const st = window.setTimeout;
      window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 150), ...a);
      if (sessionStorage.getItem('ok')) return;
      sessionStorage.setItem('ok', 1);
      const A = { name: 'Test', op, facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' };
      for (const t of [2, 3, 4, 5, 6, 7, 8]) A.path[`t${t}-d`] = { done: 1 };
      localStorage.setItem('tables-du-jour-v1', JSON.stringify(A));
    }, op);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + 'mur.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    let faute = false;
    for (let n = 0; n < 12; n++) {
      await p.waitForFunction(() => G && !G.lock, null, { timeout: 5000 });
      faute = await p.evaluate(faute => {
        const v = cur(),
          H = homes(v);
        // une seule erreur : la case vide juste à côté d'une bonne case, dans la même ligne
        if (!faute)
          for (const [r, c] of H)
            for (const d of [1, -1]) {
              const e = slot(r, c + d);
              if (!faute && e && e.classList.contains('hole')) {
                e.click();
                faute = true;
              }
            }
        slot(...H[0]).click();
        return faute;
      }, faute);
    }
    await p.waitForSelector('#over.on', { timeout: 5000 });
    const r = await p.evaluate(() => {
      const A = appLoad();
      return {
        err: G.err,
        ok: G.ok,
        lignes: document.querySelectorAll('#wall .ln.full').length,
        ty: (A.errs || []).map(e => e.ty).join(),
        mur: JSON.parse(localStorage.getItem('mur-v1')).tot
      };
    });
    if (r.err !== 1 || r.ok !== 11 || r.lignes !== 3 || r.mur !== 12)
      throw new Error(`${op} : partie du mur ${JSON.stringify(r)}`);
    if (r.ty !== 'voisine') throw new Error(`${op} : erreur classée « ${r.ty} » au lieu de « voisine »`);
    if (errs.length) throw new Error(`${op} : ${errs.join(' | ')}`);
    // confié par le programme du jour : les lignes sont les tables de ses calculs, et ses cases sont à remplir
    if (op === 'x') {
      await p.evaluate(() => {
        const A = appLoad();
        A.mis = { d: dkey(), pk: 'prog', i: 0, g: 'mur', op: 'x', keys: ['7x8', '7x9', '6x7'], t: 'Mélange' };
        appSave(A);
      });
      await p.goto(url + 'mur.html?prog=0');
      await p.waitForTimeout(300);
      await evalMax(p, 'start()');
      const w = await p.evaluate(() => ({
        rows: G.wall.rows.join(),
        vides: ['7,8', '7,9', '7,6'].every(rc => G.wall.empty.some(e => e.join() === rc))
      }));
      if (!w.rows.includes('7') || !w.vides)
        throw new Error('Le mur : pas les calculs du programme ' + JSON.stringify(w));
    }
    await ctx.close();
  }
});

// version 113 : les idées de l'audit v93. « Quelle opération ? » joué jusqu'au bout (niveau 1 : 8 problèmes ;
// niveau 3 : 6 problèmes en deux étapes ; une mauvaise opération choisie au début) ; « La chasse au nombre » joué jusqu'au bout en × et en ÷, avec un miroir ; les
// niveaux 2 et 3 du mur (le mur nu : seules les cases 5 et 10 posées) ; la coupe au choix de Rectangles ; les cartes
// fragiles de Clash (+10 de force sur un calcul qui t'a déjà piégé)
test('idees', async ({ b, url }) => {
  const neuf = async (op, extra = {}) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(
      ([op, extra]) => {
        const st = window.setTimeout;
        window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 120), ...a);
        if (sessionStorage.getItem('ok')) return;
        sessionStorage.setItem('ok', 1);
        const A = { name: 'Test', op, facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' };
        for (const t of [2, 3, 4, 5, 6, 7]) A.path[`t${t}-d`] = { done: 1 };
        localStorage.setItem('tables-du-jour-v1', JSON.stringify(Object.assign(A, extra.A)));
        for (const [k, v] of Object.entries(extra.ls || {})) localStorage.setItem(k, JSON.stringify(v));
      },
      [op, extra]
    );
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    return { ctx, p, errs };
  };
  const fin = p => p.evaluate(() => $('over').classList.contains('on'));
  // Quelle opération ?
  for (const L of [1, 3]) {
    const { ctx, p, errs } = await neuf('x', { ls: { 'qop-v1': { lvl: L } } });
    await p.goto(url + 'operation.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    let faux = false;
    for (let n = 0; n < 400 && !(await fin(p)); n++) {
      faux = await p.evaluate(faux => {
        if (!G || G.lock) return faux;
        const s = st();
        if (G.phase === 'op') {
          // une seule fois, la mauvaise opération
          pickOp(faux ? s.op : ['+', '-', 'x', ':'].find(o => o !== s.op));
          return true;
        }
        String(s.v).split('').forEach(key);
        return faux;
      }, faux);
      await p.waitForTimeout(60);
    }
    await p
      .waitForFunction(() => $('over').classList.contains('on'), null, { timeout: 8000 })
      .catch(() => {});
    const r = await p.evaluate(() => ({
      over: $('over').classList.contains('on'),
      pbs: G.pbs.length,
      two: G.pbs.filter(P => P.steps.length > 1).length,
      good: G.good,
      nop: G.nop,
      err: G.err,
      ops: [...new Set(G.pbs.flatMap(P => P.steps.map(s => s.op)))].sort().join(''),
      st: JSON.parse(localStorage.getItem('qop-v1')),
      facts: Object.keys(appLoad().facts).length,
      wrong: $('rev').textContent
    }));
    if (
      !r.over ||
      r.pbs !== (L === 3 ? 6 : 8) ||
      r.err ||
      r.good !== r.nop - 1 ||
      r.ops !== '+-:x' ||
      r.two !== (L === 3 ? 6 : 0) ||
      r.st.tot !== r.pbs ||
      !r.facts ||
      !/hésité/.test(r.wrong)
    )
      throw new Error(`Quelle opération ? niveau ${L} : ${JSON.stringify(r)}`);
    if (errs.length) throw new Error(`Quelle opération ? niveau ${L} : ${errs.join(' | ')}`);
    await ctx.close();
  }
  // La chasse au nombre
  for (const op of ['x', ':']) {
    const { ctx, p, errs } = await neuf(op);
    await p.goto(url + 'chasse.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    const nb = await p.evaluate(() =>
      G.rounds.map(R => [R.n, R.w.every(([a, b]) => a * b === R.n && a >= 2 && b >= 2 && a <= b), R.w.length])
    );
    if (nb.length !== 6 || nb.some(([, ok]) => !ok) || !nb.some(([, , l]) => l > 1))
      throw new Error(`La chasse (${op}) : nombres ${JSON.stringify(nb)}`);
    let mir = false;
    for (let n = 0; n < 200 && !(await fin(p)); n++) {
      mir = await p.evaluate(mir => {
        if (!G || G.lock) return mir;
        const R = cur(),
          i = R.st.findIndex((s, i) => s && !s.mir && R.w[i][0] !== R.w[i][1]);
        // une fois, le miroir d'un chemin déjà trouvé
        if (!mir && i >= 0) {
          key(String(R.st[i].b));
          key(String(R.st[i].a));
          return true;
        }
        const w = R.w.find((w, i) => !R.st[i]);
        if (w) w.forEach(d => key(String(d)));
        return mir;
      }, mir);
      await p.waitForTimeout(60);
    }
    await p
      .waitForFunction(() => $('over').classList.contains('on'), null, { timeout: 8000 })
      .catch(() => {});
    const r = await p.evaluate(() => ({
      over: $('over').classList.contains('on'),
      found: G.found,
      mir: G.mir,
      err: G.err,
      st: JSON.parse(localStorage.getItem('chasse-v1'))
    }));
    const tous = nb.reduce((s, [, , l]) => s + l, 0);
    if (!r.over || r.found !== tous || r.mir !== (mir ? 1 : 0) || r.err || r.st.tot !== 6)
      throw new Error(`La chasse (${op}) : ${JSON.stringify(r)} (${tous} chemins)`);
    if (errs.length) throw new Error(`La chasse (${op}) : ${errs.join(' | ')}`);
    await ctx.close();
  }
  // Le mur nu et Sans repère : plus de cases vides que de briques, 12 briques quand même
  {
    const { ctx, p, errs } = await neuf('x');
    for (const L of [2, 3]) {
      await p.goto(url + 'mur.html');
      await p.waitForTimeout(300);
      await p.click(`#lvl [data-l="${L}"]`);
      await evalMax(p, 'start()');
      const w = await p.evaluate(() => ({
        vides: G.wall.empty.length,
        briques: G.wall.bricks.length,
        posees: [...document.querySelectorAll('#wall .ln:not(.hd) span.br')].map(e => +e.dataset.c),
        place: G.wall.bricks.every(v => G.wall.empty.some(([r, c]) => r * c === v))
      }));
      const bon = L === 2 ? w.vides === 21 && w.posees.every(c => c === 5 || c === 10) : w.vides === 27;
      if (!bon || w.briques !== 12 || !w.place) throw new Error(`Le mur niveau ${L} : ${JSON.stringify(w)}`);
      for (let n = 0; n < 12; n++) {
        await p.waitForFunction(() => G && !G.lock, null, { timeout: 5000 });
        await p.evaluate(() => {
          const v = cur(),
            h = [...document.querySelectorAll('#wall .hole')].find(e => e.dataset.r * e.dataset.c === v);
          h.click();
        });
      }
      await p.waitForSelector('#over.on', { timeout: 5000 });
    }
    if (errs.length) throw new Error(`Le mur : ${errs.join(' | ')}`);
    await ctx.close();
  }
  // Rectangles : la ligne se glisse, les étapes suivent, le 1er chiffre la fixe
  {
    const { ctx, p, errs } = await neuf('x', { ls: { 'rect-v1': { lvl: { x: 1 } } } });
    await p.goto(url + 'rectangles.html');
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    const r = await p.evaluate(() => {
      G.rounds[0] = makeRound({ op: 'x', a: 7, b: 8, k: '7x8' }, 0, {});
      G.n = 0;
      nextRound();
      const R = cur(),
        avant = R.steps.map(s => s.v).join();
      moveCut(5);
      const apres = R.steps.map(s => s.v).join(),
        but = $('goal').textContent;
      String(R.steps[0].v).split('').forEach(key);
      moveCut(2);
      return { avant, apres, but, fixe: R.steps.map(s => s.v).join(), pick: G.pick };
    });
    if (r.apres !== '35,21,56' || r.fixe !== r.apres || !/7 × 8/.test(r.but) || r.pick)
      throw new Error(`Rectangles, coupe au choix : ${JSON.stringify(r)}`);
    if (errs.length) throw new Error(`Rectangles : ${errs.join(' | ')}`);
    await ctx.close();
  }
  // Clash : 7 × 8 t'a piégé dans l'app : badge +10, et la troupe a 66 de force
  {
    const { ctx, p, errs } = await neuf('x', {
      A: { facts: { '7x8': { box: 0, w: 2 } } },
      ls: { 'clash-tables-v1': { tuto: 1, v: 2, diff: 'adapt', story: { top: 1, stars: {} } } }
    });
    await p.goto(url + 'clash.html');
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      $('playBtn').click();
      G.p.hand = [7, 8, 3, 4];
      G.p.el = 20;
      handKey = '';
      tapCard(0);
      ui();
      const badge = [...document.querySelectorAll('#cards .card.frg')].map(c => +c.dataset.i).join();
      tapCard(1);
      deploy(0);
      '56'.split('').forEach(key);
      return {
        badge,
        force: G.troops
          .filter(t => t.side === 'p')
          .map(t => t.max)
          .join(),
        encore: fragile(7, 8)
      };
    });
    if (r.badge !== '1' || r.force !== '66' || r.encore)
      throw new Error(`Clash, cartes fragiles : ${JSON.stringify(r)}`);
    if (errs.length) throw new Error(`Clash : ${errs.join(' | ')}`);
    await ctx.close();
  }
});

// version 114 : dans un défi, une compétence (une étape d'addition, par exemple) redonnait son dernier calcul raté
// une fois sur deux : le même calcul revenait jusqu'à 11 fois sur 12, souvent à la suite. Maintenant, chaque calcul
// une seule fois, et jamais deux fois de suite. Et le calcul en grand ne sort plus de la carte (« 46 ÷ 9 = 5 reste ? »)
test('defi', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 320, height: 640 } });
  const p = await app(ctx, url, '+');
  const r = await p.evaluate(() => {
    const out = [];
    OPU['+'].forEach((u, i) => {
      const ks = uKeysOf('+', i + 1);
      for (const k of ks.filter(isSkill)) {
        const it = opItem(k);
        S.facts[k] = { box: 0, w: 2, s: 1, ex: it.a + ',' + it.b };
      }
      for (let n = 0; n < 20; n++) {
        const L = noRepeat(itemsFor(ks, 12, 'Défi')),
          c = {};
        L.forEach((it, j) => {
          c[itSig(it)] = (c[itSig(it)] || 0) + 1;
          if (j && itSig(it) === itSig(L[j - 1])) out.push(`${u.id} : ${opQ(it)} deux fois de suite`);
        });
        const max = Math.max(...Object.values(c));
        if (max > 1) out.push(`${u.id} : un calcul ${max} fois`);
      }
    });
    // peu de calculs (3 pour 12 questions) : ils reviennent, mais jamais à la suite
    const few = noRepeat(itemsFor(['2+3', '4+1', '5+2'], 12, 'Défi'));
    few.forEach(
      (it, j) => j && itSig(it) === itSig(few[j - 1]) && out.push(`3 calculs : ${opQ(it)} à la suite`)
    );
    return [...new Set(out)];
  });
  if (r.length) throw new Error(r.slice(0, 5).join(' ; '));
  // un calcul trop grand pour la carte (mesure faite avant la police, par exemple) rapetisse
  const f = await p.evaluate(() => {
    S.op = ':';
    save();
    const t = OPU[':'].findIndex(u => u.sk === 'r') + 1;
    startLesson(L.findIndex(l => l.type === 'c' && l.t === t));
    $('qcard').style.setProperty('--qfs', '140px');
    const it = Q.items[0];
    showText(it);
    const r = document.createRange();
    r.selectNodeContents($('qText'));
    return {
      txt: $('qText').textContent,
      w: r.getBoundingClientRect().width,
      card: $('qcard').clientWidth - 32
    };
  });
  if (!(f.w <= f.card)) throw new Error(`le calcul dépasse de la carte : ${JSON.stringify(f)}`);
  // le test de départ ajoute en route des calculs plus longs (« 8900 − 1200 », « 69 ÷ 9 = ? reste ? ») : avant
  // (v113), ils sortaient de la carte ; ils doivent tous tenir
  await p.evaluate(() => {
    S.pref = Object.assign({}, S.pref, { ops: ['x', '+', '-', ':'], calm: true });
    S.place = { seed: { x: 1, '+': 1, '-': 1, ':': 1 } };
    save();
    startPlace();
  });
  const sortis = [];
  for (let n = 0; n < 600; n++) {
    const st = await p.evaluate(() => ({
      quiz: $('quiz').classList.contains('on'),
      lock: Q && Q.lock,
      nb: $('nextBtn').style.display
    }));
    if (!st.quiz) break;
    if (st.nb === 'block') await p.evaluate(() => next());
    else if (!st.lock) {
      const o = await p.evaluate(() => {
        const C = $('qcard').getBoundingClientRect(),
          rg = document.createRange();
        rg.selectNodeContents($('qText'));
        const R = rg.getBoundingClientRect(),
          txt = $('qText').textContent;
        String(opAns(Q.items[Q.i])).split('').forEach(key);
        check();
        return R.left < C.left || R.right > C.right ? txt : null;
      });
      if (o) sortis.push(o);
    }
    await p.waitForTimeout(20);
  }
  if (sortis.length) throw new Error(`test de départ, calculs hors de la carte : ${sortis.join(' ; ')}`);
  sansErreur(p);
  await ctx.close();
});

// en −, les révisions du programme du jour (la course) et son atelier restent en soustraction, même avec beaucoup
// de × déjà joués ; la fin d'une séance montre ton canard (sa couleur, son chapeau), pas un canard tout jaune
test('moncanard', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await app(ctx, url, 'x');
  await p.evaluate(() => {
    for (let i = 0; i < 120; i++) {
      const it = uItem(2 + (i % 8), 'x');
      it.t0 = Date.now() - 3000;
      record(it, i % 4 !== 0, false, 'Parcours');
    }
    switchOp('-');
    L.slice(0, 3).forEach(l => (S.path[l.id] = { done: 1, best: 1, bestTime: 40 }));
    for (let i = 0; i < 30; i++) {
      const it = uItem(1 + (i % 2), '-');
      it.t0 = Date.now() - 3000;
      record(it, i % 3 !== 0, false, 'Parcours');
    }
    S.duck = { c: 'violet', h: 'pirate', e: '', n: '' };
    S.own = ['violet', 'pirate'];
    delete S.prog;
    save();
  });
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const steps = prog().steps,
      i = steps.findIndex(s => s.play === 'race'),
      j = steps.findIndex(s => s.k === 'hard');
    const out = {};
    if (i >= 0) {
      runStep(steps[i], i);
      out.course = [...new Set(R.qs.map(q => q.op))].join();
      leaveRace(true);
    }
    if (j >= 0) {
      runStep(steps[j], j);
      out.atelier = [...new Set(Q.items.map(q => q.op))].join();
    }
    return out;
  });
  if (r.course !== '-' || (r.atelier && r.atelier !== '-'))
    throw new Error('en −, le programme mélange les opérations : ' + JSON.stringify(r));
  // une révision réussie : ton canard, content
  await p.evaluate(() =>
    startQuiz({ title: 'Révision', src: 'Révision', items: ['7-3', '9-4'].map(k => opItem(k, S.facts[k])) })
  );
  for (let n = 0; n < 2; n++) {
    await p.evaluate(() => {
      String(opAns(Q.items[Q.i])).split('').forEach(key);
      key('ok');
    });
    await p.waitForTimeout(1700);
  }
  await p.waitForFunction(() => $('result').classList.contains('on'), null, { timeout: 8000 });
  const dk = await p.evaluate(() =>
    document.querySelector('.resduck').innerHTML.includes(Duck.COLORS.violet.c)
  );
  if (!dk) throw new Error('la fin de séance ne montre pas ton canard');
  sansErreur(p);
  await ctx.close();
});

// le service worker : une fois l'app ouverte, chaque jeu s'ouvre depuis le téléphone, sans le réseau (c'est ce qui
// les rend instantanés), y compris « ?prog=0 » du programme du jour
test('horsligne', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() =>
    localStorage.setItem(
      'tables-du-jour-v1',
      localStorage.getItem('tables-du-jour-v1') ||
        JSON.stringify({ name: 'Test', op: 'x', facts: {}, path: {}, dna: 'k3x9a1z', hatch: '2026-01-01' })
    )
  );
  const p = await ctx.newPage();
  const errs = [],
    rates = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('requestfailed', r => rates.push(r.url().replace(url, '')));
  await p.goto(url + 'index.html');
  await p.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready));
  await p.reload();
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 8000 });
  // réseau branché : le service worker ne redemande rien au serveur (sauf sw.js, la recherche de mise à jour)
  const demandes = [];
  ctx.on(
    'request',
    r => r.serviceWorker() && !/sw\.js$/.test(r.url()) && demandes.push(r.url().replace(url, ''))
  );
  const pages = ['index.html', 'phare.html', 'peche.html?prog=0', 'bulles.html', 'rectangles.html'];
  for (const page of pages.concat(
    'cache.html',
    'vraifaux.html',
    'mur.html',
    'operation.html',
    'chasse.html',
    'clash.html'
  )) {
    await p.goto(url + page);
    await p.waitForTimeout(250);
  }
  if (demandes.length) throw new Error('redemandé au serveur : ' + [...new Set(demandes)].join(', '));
  // sans réseau : tout s'ouvre quand même
  await ctx.setOffline(true);
  for (const page of pages) {
    await p.goto(url + page);
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => ({
      sw: performance.getEntriesByType('navigation')[0].workerStart > 0,
      css: getComputedStyle(document.body).fontFamily
    }));
    if (!r.sw || !/Nunito/.test(r.css)) throw new Error(`${page} hors ligne : ${JSON.stringify(r)}`);
  }
  const vides = rates.filter(u => !/sw\.js$/.test(u));
  if (vides.length) throw new Error('fichiers pas gardés sur le téléphone : ' + vides.join(', '));
  if (errs.length) throw new Error(errs.join(' | '));
  await ctx.close();
});

// audit v93 : ce que l'audit a demandé de corriger, un test par point
// une sauvegarde neuve : pseudo, tes opérations, ton temps ; leçons faites (ids) ; S0 : d'autres champs
async function neuf(b, url, { ops = ['x'], min = 15, done = [], S0 = {} } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  await p.evaluate(
    ([ops, min, done, S0]) => {
      localStorage.clear();
      const S1 = blank();
      Object.assign(
        S1,
        {
          name: 'Test',
          op: ops[0],
          dna: 'k3x9a1z',
          hatch: '2026-01-01',
          pref: { ops, min },
          place: { skip: 1 },
          migP: 1
        },
        S0
      );
      for (const id of done) S1.path[id] = { done: 1, best: 1, bestTime: 40 };
      localStorage.setItem(KEY, JSON.stringify(S1));
    },
    [ops, min, done, S0]
  );
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelectorAll('.sheet.on').forEach(s => s.classList.remove('on')));
  return { ctx, p };
}
const rate = (p, calcs) =>
  p.evaluate(cs => {
    for (const [op, a, b] of cs)
      for (let i = 0; i < 3; i++) record({ op, a, b, t0: Date.now() - 3000 }, false, false, 'Canard Race', 1);
    save();
  }, calcs);

// 1. débloquer les leçons : jeux libres sur les tables vues, porte par opération, jamais fermée plus de 3 jours
test('audit-lecons', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '+'], done: ['t1-d', 't1-p', 't1-c'] });
  // Canard Race en libre, après la seule table de 1 : rien d'une table pas encore vue
  const hors = await p.evaluate(() => {
    startSolo();
    const T = seenTabs(S),
      bad = R.qs.filter(q => !tabOk(T, q.a, q.b)).map(q => q.a + 'x' + q.b);
    leaveRace(true);
    return { T, bad };
  });
  if (hors.bad.length)
    throw new Error(`course libre hors des tables vues ${hors.T} : ${hors.bad.slice(0, 5)}`);
  // ratés sur des tables jamais vues, et des additions : la table de 2 n'est pas fermée pour autant
  await rate(p, [
    ['x', 4, 9],
    ['x', 8, 7],
    ['x', 6, 9],
    ['+', 7, 8],
    ['+', 6, 9],
    ['+', 5, 8]
  ]);
  const g = await p.evaluate(() => gateFor('x', 2));
  if (g.diff) throw new Error(`la porte de la table de 2 compte ${g.diff} ratés hors des leçons apprises`);
  // une porte fermée (4 ratés dans la table de 2, apprise) : la table de 3 vient quand même (une leçon par jour,
  // version 110), mais après l'entraînement de la porte ; au bout de 3 jours, la porte s'ouvre et l'entraînement part
  const porte = await p.evaluate(() => {
    S.pref.ops = ['x'];
    for (const id of ['t2-d', 't2-p', 't2-c']) S.path[id] = { done: 1 };
    for (const n of [3, 4, 5, 6])
      for (let i = 0; i < 3; i++) record({ op: 'x', a: 2, b: n, t0: Date.now() - 3000 }, false);
    const id = FIL[filCur()].id,
      st = () => {
        S[PK()] = null;
        const ks = prog()
          .steps.map(s => (s.k === 'lesson' && s.id === id ? 'L' : s.k === 'hard' && s.gate ? 'G' : ''))
          .join('');
        return ks.includes('L') && (ks.includes('GL') ? 'porte puis leçon' : 'leçon');
      },
      avant = st(),
      d = new Date();
    d.setDate(d.getDate() - 3);
    S.wait = {
      id,
      d: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    };
    return { id, avant, apres: st() };
  });
  if (porte.id !== 't3-d' || porte.avant !== 'porte puis leçon' || porte.apres !== 'leçon')
    throw new Error(`porte de la table de 3 : ${JSON.stringify(porte)}`);
  sansErreur(p);
  await ctx.close();
  // Bulles en libre : les mêmes tables
  const c2 = await b.newContext();
  const q = await c2.newPage();
  await q.goto(url + 'index.html');
  await q.evaluate(() => {
    const S1 = blank();
    Object.assign(S1, { name: 'Test', op: 'x', pref: { ops: ['x'] } });
    S1.path['t1-d'] = { done: 1 };
    localStorage.setItem(KEY, JSON.stringify(S1));
  });
  await q.goto(url + 'bulles.html');
  await q.waitForTimeout(300);
  const bad = await q.evaluate(() => {
    buildFacts();
    const T = seenTabs(appLoad());
    return FACTS.filter(f => !tabOk(T, f.a, f.b)).map(f => f.k);
  });
  if (bad.length) throw new Error(`Bulles en libre hors des tables vues : ${bad.slice(0, 5)}`);
  await c2.close();
});

// 2. les bugs : séance bloquée, minuit, « Tout effacer » depuis +, résultats fantômes, retour du navigateur
test('audit-bugs', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '+'], done: ['t1-d', 't1-p', 't1-c'] });
  // une opération retirée en pleine séance : la suite reste jouable, dans tes opérations
  const seance = await p.evaluate(() => {
    S[PK()] = null;
    const P = prog();
    P.steps[0].done = true;
    save();
    S.pref.ops = ['x'];
    const st = prog().steps,
      nx = st.find(s => !stepDone(s));
    return { ok: st[0].done, nx, mine: !nx.op || isMine(nx.op) };
  });
  if (!seance.ok || !seance.mine) throw new Error(`séance après avoir retiré + : ${JSON.stringify(seance)}`);
  // minuit : une séance commencée hier soir, finie après minuit, continue la série
  const nuit = await p.evaluate(() => {
    const j = n => dkey(addDays(new Date(), n));
    Object.assign(S, { lastDay: j(-2), streak: 4, best: 4, days: [j(-2)] });
    startQuiz({ title: 'Test', items: [uItem(2, 'x')], retry: false });
    Q.day = j(-1);
    finish();
    return { streak: S.streak, lastDay: S.lastDay, ok: S.lastDay === j(-1) };
  });
  if (nuit.streak !== 5 || !nuit.ok) throw new Error(`séance finie après minuit : ${JSON.stringify(nuit)}`);
  // « Tout effacer » depuis + : on reste en +
  const efface = await p.evaluate(() => {
    S.pref.ops = ['x', '+'];
    setOp('+');
    go('settings');
    $('resetBtn').click();
    $('cfOk').click();
    return { op: OP(), bouton: $('opName').textContent, parcours: L[0].id, nom: S.name, adn: S.dna };
  });
  if (
    efface.op !== '+' ||
    efface.bouton !== 'Plus' ||
    !/^a/.test(efface.parcours) ||
    !efface.nom ||
    !efface.adn
  )
    throw new Error(`Tout effacer depuis + : ${JSON.stringify(efface)}`);
  // le retour du navigateur pendant une leçon demande avant de quitter
  await p.evaluate(() => startQuiz({ title: 'Test', items: [uItem(1, 'x'), uItem(1, 'x')] }));
  await p.waitForTimeout(200);
  await p.goBack();
  await p.waitForTimeout(300);
  const retour = await p.evaluate(() => ({
    ecran: document.querySelector('.screen.on').id,
    question: $('confirmSheet').classList.contains('on')
  }));
  if (retour.ecran !== 'quiz' || !retour.question)
    throw new Error(`retour du navigateur dans une leçon : ${JSON.stringify(retour)}`);
  sansErreur(p);
  // résultats fantômes : relancer tout de suite ne montre pas la fin de la partie d'avant
  for (const [page, fin] of [
    ['bulles.html', 'finish()'],
    ['phare.html', 'lightUp()'],
    ['rectangles.html', 'G.n = G.rounds.length - 1; roundDone()']
  ]) {
    await p.goto(url + page);
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    await p.waitForTimeout(300);
    await evalMax(p, fin);
    await evalMax(p, 'start()');
    await p.waitForTimeout(2800);
    const vu = await p.evaluate(() => $('over').classList.contains('on'));
    if (vu) throw new Error(`${page} : la fin de la partie d'avant s'affiche sur la nouvelle`);
    sansErreur(p);
  }
  await ctx.close();
});

// 3. garder une copie de sa progression, la reprendre ; un bandeau si rien ne s'enregistre
test('audit-copie', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d', 't2-p', 't2-c'], S0: { coins: 77 } });
  const txt = await p.evaluate(() => {
    localStorage.setItem('phare-v1', '{"x":1}');
    const c = JSON.stringify(copyData());
    S.path = {};
    S.coins = 0;
    save();
    localStorage.removeItem('phare-v1');
    go('settings');
    restoreCopy(c);
    return $('cfText').textContent;
  });
  if (!/4 leçons, 77 pièces/.test(txt)) throw new Error(`copie : ${txt}`);
  await Promise.all([p.waitForNavigation(), p.click('#cfOk')]);
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({
    n: Object.keys(S.path).length,
    pc: S.coins,
    phare: localStorage.getItem('phare-v1')
  }));
  if (r.n !== 4 || r.pc !== 77 || r.phare !== '{"x":1}')
    throw new Error(`copie reprise : ${JSON.stringify(r)}`);
  // le téléphone est plein : la sauvegarde échoue, un bandeau le dit
  const vu = await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    save();
    return !!$('storeFail');
  });
  if (!vu) throw new Error("rien ne dit que la progression ne s'enregistre plus");
  sansErreur(p);
  await ctx.close();
});

// 4. la première semaine : la table de 1 en une leçon, le test de départ juste, le premier lancement qui reprend
test('audit-debut', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { min: 10 });
  const j1 = await p.evaluate(() => {
    S[PK()] = null;
    return {
      L: buildL('x')
        .slice(0, 3)
        .map(l => l.id),
      st: prog()
        .steps.filter(s => s.k === 'lesson')
        .map(s => s.id)
    };
  });
  if (j1.L.join() !== 't1-d,t2-d,t2-p' || j1.st.join() !== 't1-d,t2-d')
    throw new Error(`premier jour : ${JSON.stringify(j1)}`);
  // le test de départ, en × : une faute de frappe au début (2e chance), la table de 3 ratée deux fois, puis
  // tout faux au niveau 3. La table de 3 n'est pas validée, même si son niveau est réussi.
  await p.evaluate(() => {
    S.path = {};
    save();
    startPlace();
  });
  let tape = 0;
  for (let n = 0; n < 160; n++) {
    const st = await p.evaluate(() => ({
      quiz: $('quiz').classList.contains('on'),
      lock: Q.lock,
      nb: $('nextBtn').style.display
    }));
    if (!st.quiz) break;
    if (st.nb === 'block') await p.evaluate(() => next());
    else if (!st.lock)
      tape = await p.evaluate(tape => {
        const it = Q.items[Q.i],
          faux = !tape++ || it.pu === 'x|3';
        String(opAns(it) + (faux ? 1 : 0))
          .split('')
          .forEach(key);
        check();
        return tape;
      }, tape);
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ t2: isDone('t2-c'), t3: isDone('t3-d'), cur: FIL[filCur()].id }));
  if (!r.t2 || r.t3 || r.cur !== 't3-d') throw new Error(`test de départ : ${JSON.stringify(r)}`);
  sansErreur(p);
  await ctx.close();
  // le premier lancement fermé après le pseudo : il reprend à la question suivante
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 } });
  const q = await c2.newPage();
  await q.goto(url + 'index.html');
  await q.evaluate(() => localStorage.clear());
  await q.goto(url + 'index.html');
  await q.waitForTimeout(300);
  await q.click('#obGo');
  await q.click('[data-goal="vite"]');
  await q.click('#obGo');
  await q.waitForTimeout(200);
  await q.goto(url + 'index.html');
  await q.waitForTimeout(400);
  const o = await q.evaluate(() => ({
    onb: $('onb').classList.contains('on'),
    i: OB.i,
    goal: OB.goal,
    ops: OB.ops.join('')
  }));
  if (!o.onb || o.i !== 2 || o.goal !== 'vite' || o.ops !== 'x+-:')
    throw new Error(`premier lancement repris : ${JSON.stringify(o)}`);
  await c2.close();
});

// le test de départ part de l'échelle du premier lancement (version 111) : une opération à « Pas encore » n'est pas
// testée ; × à « 8 × 9 » commence au niveau 3 (les tables d'avant sont comptées comme sues) ; chaque opération
// s'arrête à son propre niveau raté. Sans chrono : pas d'horloge, la révision en calculs plutôt qu'en course.
test('course-variee', async ({ b, url }) => {
  // un seul calcul vu en ÷ (60 ÷ 6, raté dans un jeu) et l'app sur ÷ : la course des révisions ne posait que lui,
  // 80 fois (v115). Elle doit mélanger tes opérations, sans jamais deux fois le même calcul de suite.
  const { ctx, p } = await neuf(b, url, {
    ops: ['x', '+', '-', ':'],
    min: 15,
    S0: { place: { seed: { x: 3, '+': 1, '-': 1, ':': 1 } } }
  });
  const d = await p.evaluate(() => {
    startPlace();
    for (let g = 0; g < 200 && Q.place.k < Q.place.ops.length; g++) {
      const it = Q.items[Q.items.length - 1];
      placeNext(it.op === 'x' ? it.step < 5 : false, 3000, it);
    }
    placeDone();
    opRecord(S, ':', 60, 6, false, 4000, 'Jeu');
    switchOp(':');
    S.prog = null;
    save();
    const P = prog(),
      i = P.steps.findIndex(s => s.play === 'race');
    if (i < 0) return { pas: P.steps.map(s => s.k) };
    runStep(P.steps[i], i);
    const qs = R.qs.map(opQ),
      r = { diff: new Set(qs).size, suite: qs.some((q, j) => j && q === qs[j - 1]) };
    leaveRace(true);
    return r;
  });
  if (!(d.diff >= 8) || d.suite) throw new Error(`course des révisions : ${JSON.stringify(d)}`);
  sansErreur(p);
  await ctx.close();
});

// ALL IN, onglet Jeux : un jeu reçoit les calculs de tes opérations (allKeys), mais n'en sait jouer que certains
// (Rectangles, La Pêche : pas de × 1 ; Vrai ou faux, Le nombre caché : pas les compétences). Avec la table de 1 vue et
// 2 × 7 raté, la partie entière ne posait que 2 × 7 (8 rectangles, 10 manches, 12 cartes, l'étang « = 14 »).
test('allin-jeux', async ({ b, url }) => {
  const LIST = {
    rect: `pickItems().map(it => it.a + it.op + it.b)`,
    cache: `makeRounds(1).map(r => JSON.stringify(r.jump || r))`,
    vf: `pickItems().map(it => it.a + it.op + it.b)`,
    peche: `(buildFacts(), FACTS.map(f => f.k))`
  };
  const ko = [];
  for (const g of Object.keys(LIST)) {
    const { ctx, p } = await neuf(b, url, { ops: ['x', ':'], done: ['t1-d'], S0: { all: true } });
    await p.evaluate(() => {
      opRecord(S, 'x', 2, 7, false, 4000, 'Jeu');
      save();
      go('games');
    });
    await Promise.all([p.waitForNavigation(), p.click(`a.gtile[data-g="${g}"]`)]);
    await p.waitForTimeout(400);
    const r = await p.evaluate(c => {
      const l = eval(c),
        n = {};
      l.forEach(x => (n[x] = (n[x] || 0) + 1));
      return { mis: !!MIS, diff: Object.keys(n).length, max: Math.max(...Object.values(n)) };
    }, LIST[g]);
    // 4 calculs différents au moins (ou plus de mission : le jeu s'ouvre comme d'habitude)
    if (r.mis && r.diff < 4) ko.push(`${g} : ${JSON.stringify(r)}`);
    sansErreur(p);
    await ctx.close();
  }
  if (ko.length) throw new Error('le même calcul toute la partie : ' + ko.join(' ; '));
});

// ALL IN, 4 calculs vus (ici en ÷) : la course libre (menu Canard Race, ou le jeu du jour) ne posait qu'eux, chacun
// 5 fois sur les 20 de la course (misQs(allKeys), 16-course.js). Elle doit rester variée, comme hors ALL IN.
test('course-allin', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '+', '-', ':'], S0: { all: true, op: ':' } });
  const r = await p.evaluate(() => {
    for (const [a, b] of [
      [60, 6],
      [56, 7],
      [42, 6],
      [81, 9]
    ])
      opRecord(S, ':', a, b, false, 4000, 'Jeu');
    save();
    startSolo();
    const q = R.qs.slice(0, rGoal()).map(opQ),
      o = {
        diff: new Set(q).size,
        suite: q.some((x, j) => j && x === q[j - 1]),
        ex: q.slice(0, 8).join(' | ')
      };
    leaveRace(true);
    return o;
  });
  if (r.diff < 8 || r.suite) throw new Error(`course ALL IN : ${JSON.stringify(r)}`);
  sansErreur(p);
  await ctx.close();
});

// Canard Race en × avec des calculs fragiles : « jamais le même calcul deux fois de suite » (makeQs). Le calcul
// fragile (une question sur trois) venait juste après lui-même quand le tirage d'avant était tombé dessus : la boucle
// « recent » le reprenait 30 fois sans en changer, puis le posait quand même.
test('course-fragiles', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x'] });
  const r = await evalMax(
    p,
    `const out = [];
     for (const weak of [['3x4', '5x6', '6x7', '7x8', '8x9'], ['2x3', '2x4', '2x5', '2x6']])
       for (const allow of [null, [2, 3]])
         for (let s = 1; s <= 200; s++) {
           const q = makeQs(s, weak, [], 10, allow);
           const j = q.findIndex((x, j) => j && ck(x.a, x.b) === ck(q[j - 1].a, q[j - 1].b));
           if (j > 0) out.push(\`graine \${s} : \${q[j].a} × \${q[j].b} deux fois de suite\`);
         }
     out`,
    8000
  );
  if (r.length) throw new Error(`${r.length} courses : ${r.slice(0, 3).join(' ; ')}`);
  sansErreur(p);
  await ctx.close();
});

// Chaque étape de la séance, pour des profils limites (tout neuf ; 1 calcul vu ; 5 vus, juste sous le seuil de 6 ;
// une seule opération ou les quatre ; ALL IN ; sans chrono) : pas d'erreur, pas de boucle infinie, une course ou un
// quiz jamais vide ni avec deux fois le même calcul de suite, une course variée, un jeu qui reçoit 4 calculs au moins.
test('seance-limites', async ({ b, url }) => {
  const OPS4 = ['x', '+', '-', ':'],
    EX = {
      x: [
        [6, 7],
        [7, 8],
        [8, 9],
        [3, 4],
        [5, 6]
      ],
      '+': [
        [8, 5],
        [7, 6],
        [9, 4],
        [6, 6],
        [5, 8]
      ],
      '-': [
        [13, 6],
        [12, 5],
        [15, 7],
        [11, 4],
        [14, 8]
      ],
      ':': [
        [60, 6],
        [56, 7],
        [42, 6],
        [36, 4],
        [81, 9]
      ]
    },
    PROFILS = [];
  for (const ops of [['x'], [':'], OPS4])
    for (const all of ops.length > 1 ? [false, true] : [false])
      for (const op of ops.length > 1 ? [':', '-'] : ops)
        for (const nb of [0, 1, 5]) PROFILS.push({ ops, all, op, nb, calm: nb === 1 && all });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  // un jeu ouvert par la séance : la page reste là (réponse 204), on lit la mission (S.mis)
  await ctx.route(/\.html\?(prog|suite)/, r => r.fulfill({ status: 204, body: '' }));
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(url + 'index.html');
  const ko = [];
  for (const pr of PROFILS) {
    const nom = `${pr.ops.join('')} ALL=${pr.all} ${pr.nb} vus en ${pr.op}${pr.calm ? ' calme' : ''}`;
    const r = await evalMax(
      p,
      `(() => {
        const pr = ${JSON.stringify(pr)}, EX = ${JSON.stringify(EX)};
        localStorage.setItem(KEY, JSON.stringify(Object.assign(blank(), { name: 'T', op: pr.op, all: pr.all,
          dna: 'k3x9a1z', hatch: '2026-01-01', pref: { ops: pr.ops, min: 20, calm: pr.calm }, place: { skip: 1 }, migP: 1 })));
        load();
        for (const [a, b] of EX[pr.op].slice(0, pr.nb)) opRecord(S, pr.op, a, b, false, 4000, 'Jeu');
        S.prog = null;
        prog();
        save();
        const snap = localStorage.getItem(KEY), out = [];
        S.prog.steps.forEach((st, i) => {
          if (st.k === 'lesson' || (st.k === 'game' && st.g !== 'race')) return;
          localStorage.setItem(KEY, snap);
          load();
          const m0 = JSON.stringify(S.mis || null);
          runStep(S.prog.steps[i], i);
          const course = !!(R && R.qs && R.qs.length),
            qs = course ? R.qs.slice(0, rGoal()) : $('quiz').classList.contains('on') ? Q.items : null;
          if (R) leaveRace(true);
          go('home');
          const nom = st.k + (st.play || st.g ? ':' + (st.play || st.g) : '');
          if (qs) {
            const l = qs.map(opQ);
            if (!l.length) out.push(nom + ' : vide');
            if (l.some((x, j) => j && x === l[j - 1])) out.push(nom + ' : deux fois de suite (' + l.join(' | ') + ')');
            if (l.length >= 8 && new Set(l).size < (course ? 8 : 4)) out.push(nom + ' : ' + new Set(l).size + ' calculs');
          } else if (JSON.stringify(S.mis || null) !== m0) {
            // une compétence (« :@mf ») donne un calcul différent à chaque fois : elle compte pour 4
            if (S.mis.keys.reduce((n, k) => n + (isSkill(k) ? 4 : 1), 0) < 4) out.push(nom + ' : jeu ' + S.mis.g + ' avec ' + S.mis.keys.join(' '));
          } else out.push(nom + ' : rien ne se lance');
        });
        return out;
      })()`,
      8000
    );
    await p.waitForTimeout(100);
    r.forEach(x => ko.push(`${nom} · ${x}`));
  }
  if (p.errs.length) ko.push('erreurs JavaScript : ' + p.errs.join(' | '));
  if (ko.length) throw new Error(`${ko.length} problèmes : ${ko.slice(0, 6).join(' ; ')}`);
  await ctx.close();
});

// les petits points de la version 119 : les minutes des étapes font le total, sans chrono pas de temps à l'écran, la
// séance revient à son opération pour le jeu du jour, un calcul de passage reçoit une mémoire, un seul nom par jeu
test('petits-points', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '+'], min: 15, done: ['t1-d', 't2-d'] });
  const d = await p.evaluate(() => {
    const r = {};
    r.parts = [minParts([3.4, 2.6, 2.6, 1.2, 1.1, 2.4, 2.7]), minParts([0.4, 0.3])].map(l => l.join('+'));
    renderProgram();
    const tot = +($('prog').textContent.match(/(\d+)\s*min/) || [])[1],
      steps = [...document.querySelectorAll('.sc-st:not(.ok) small')].map(e => parseInt(e.textContent));
    r.somme = steps.reduce((a, x) => a + x, 0) === tot || !tot;
    // sans chrono : l'écran de fin n'a pas de temps
    S.pref.calm = true;
    startQuiz({ title: 'T', items: [{ a: 2, b: 3, op: 'x' }] });
    '6'.split('').forEach(key);
    check();
    finish();
    r.temps = $('kTime').parentElement.hidden;
    S.pref.calm = false;
    // la séance revient à l'opération du début pour le jeu du jour
    const P = prog();
    P.op0 = '+';
    switchOp('x');
    const g = P.steps.findIndex(s => s.k === 'game');
    if (g >= 0) {
      const href = location.href;
      try {
        P.steps[g].g = 'race';
        runStep(P.steps[g], g);
        r.op = OP();
        leaveRace(true);
      } catch (e) {
        r.err = e.message;
      }
    } else r.op = '+';
    return r;
  });
  if (d.parts[0] !== '4+3+3+1+1+2+2' && d.parts[0].split('+').reduce((a, x) => a + +x, 0) !== 16)
    throw new Error(`minutes : ${JSON.stringify(d)}`);
  if (d.parts[1] !== '1+1' || !d.somme || !d.temps || d.op !== '+' || d.err)
    throw new Error(`petits points : ${JSON.stringify(d)}`);
  const noms = await p.evaluate(() =>
    [...document.querySelectorAll('#games .gtx b')].map(e => e.textContent)
  );
  for (const n of ['Le nombre caché', 'Vrai ou faux', 'Quelle opération ?', 'La chasse au nombre'])
    if (!noms.includes(n)) throw new Error(`nom des jeux : ${noms.join(', ')}`);
  await ctx.close();
});

test('regle-depart', async ({ b, url }) => {
  // la règle du test de départ, pas à pas : une opération à la fois, de plus en plus dur,
  // un seul droit à l'erreur, puis on passe à la suivante ; échelle trop haute : on redescend en coupant en deux
  const { ctx, p } = await neuf(b, url, {
    ops: ['x', '+'],
    min: 10,
    S0: { place: { seed: { x: 4, '+': 1 } } }
  });
  const d = await p.evaluate(() => {
    startPlace();
    const P = Q.place,
      log = [],
      rep = good => {
        const it = Q.items[Q.items.length - 1];
        log.push(
          it.op +
            it.step +
            (good ? '+' : '-') +
            (it.label.includes('encore') ? 'j' : '') +
            (it.newOp ? 'n' : '')
        );
        placeNext(good, 2000, it);
      };
    // × part de « 12 × 7 » (échelon 7) : raté, raté (joker), puis 3 juste, 5 raté, 4 juste → acquis jusqu'à 4
    [false, false, true, false, true].forEach(rep);
    const x = { k: P.k, best: P.ops[0].best };
    // + part du début : 0, 1 justes, 2 raté, 2 raté (joker) → fin, acquis jusqu'à 1
    [true, true, false, false].forEach(rep);
    return { log: log.join(' '), x, k: P.k, plus: P.ops[1].best, n: Q.items.length };
  });
  if (
    d.log !== 'x7-n x7-j x3+ x5- x4+ +0+n +1+ +2- +2-j' ||
    d.x.k !== 1 ||
    d.x.best !== 4 ||
    d.k !== 2 ||
    d.plus !== 1 ||
    d.n !== 9
  )
    throw new Error(`règle : ${JSON.stringify(d)}`);
  await ctx.close();
});

test('test-echelle', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, {
    ops: ['x', '+', '-'],
    min: 10,
    S0: { place: { seed: { x: 3, '+': 0, '-': 2 } } }
  });
  await p.evaluate(() => {
    S.pref.calm = true;
    save();
    startPlace();
  });
  const d = await p.evaluate(() => ({
    ops: Q.place.ops.map(o => o.op + o.s).join(''),
    clock: $('clock').textContent,
    first: Q.items[0].op + Q.items[0].step,
    lab: Q.items[0].label
  }));
  // une opération à la fois : × d'abord (à « 8 × 9 » : l'échelon de la table de 8), puis − (« 43 − 8 »)
  if (
    d.ops !== 'x5-2' ||
    d.clock !== '' ||
    d.first !== 'x5' ||
    d.lab !== 'Multiplications · de plus en plus dur'
  )
    throw new Error(`début du test : ${JSON.stringify(d)}`);
  const seen = new Set();
  for (let n = 0; n < 400; n++) {
    const st = await p.evaluate(() => ({
      quiz: $('quiz').classList.contains('on'),
      lock: Q.lock,
      nb: $('nextBtn').style.display
    }));
    if (!st.quiz) break;
    if (st.nb === 'block') await p.evaluate(() => next());
    else if (!st.lock) {
      const op = await p.evaluate(() => {
        const it = Q.items[Q.i],
          faux = it.op === '-' && it.step >= 3; // − ne passe pas « 100 − 46 »
        String(opAns(it) + (faux ? 1 : 0))
          .split('')
          .forEach(key);
        check();
        return it.op;
      });
      seen.add(op);
    }
    await p.waitForTimeout(30);
  }
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({
    seen: 0,
    t6: isDone('t6-c'),
    t9: isDone('t9-c'),
    t12: isDone('t12-c'),
    add: isDone('a1-d'),
    sub: FIL.find(e => e.op === '-' && !isDone(e.id)).niv,
    card: document.querySelectorAll('#resMiss .pc-op').length,
    title: $('resTitle').textContent,
    rev: prog()
      .steps.filter(s => s.k === 'rev')
      .map(s => s.play || 'quiz')
      .join()
  }));
  if (seen.has('+')) throw new Error("l'addition (« Pas encore ») a été testée");
  if (!r.t6 || !r.t9 || !r.t12 || r.add || r.sub !== 2 || r.card !== 3 || r.title !== 'Ton point de départ')
    throw new Error(`fin du test : ${JSON.stringify(r)}`);
  if (r.rev && r.rev !== 'quiz') throw new Error(`sans chrono, la révision est une course : ${r.rev}`);
  sansErreur(p);
  await ctx.close();
});

// Canard Race à côté (version 112) : trois téléphones, sans serveur ; les codes passent par « Pas de caméra ? »
// (copier, coller), la course se joue, chacun voit le même podium. Le QR code affiché se relit bien (jsQR, iPhone).
test('a-cote', async ({ b, url }) => {
  const ps = [];
  for (const n of ['Hote', 'Lou', 'Max']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); // pas d'internet
    const p = await ctx.newPage();
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url + 'index.html');
    await p.evaluate(n => {
      localStorage.clear();
      const S1 = blank();
      Object.assign(S1, {
        name: n,
        dna: 'k3x9a1z',
        hatch: '2026-01-01',
        pref: { ops: ['x'], min: 10 },
        place: { skip: 1 },
        migP: 1,
        op: 'x'
      });
      localStorage.setItem(KEY, JSON.stringify(S1));
    }, n);
    await p.goto(url + 'index.html');
    await p.waitForTimeout(300);
    ps.push(p);
  }
  const [h, ...gs] = ps;
  await h.evaluate(() => {
    go('raceHome');
    $('acNew').click();
  });
  for (const g of gs) {
    await g.evaluate(() => {
      go('raceHome');
      $('acJoin').click();
    });
    await g.waitForFunction(() => LAN.mine, null, { timeout: 8000 });
    const code = await g.evaluate(() => LAN.mine);
    if (code.length > 220) throw new Error(`code trop long pour un petit QR code : ${code.length}`);
    // le QR code du joueur se relit (jsQR : la lecture sur iPhone)
    const lu = await g.evaluate(async () => {
      await acLoad('js/vendor/jsqr.js');
      const img = new Image();
      img.src = 'data:image/svg+xml,' + encodeURIComponent($('acQR').innerHTML);
      await img.decode();
      const c = document.createElement('canvas');
      c.width = c.height = 360;
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0, 360, 360);
      const r = jsQR(x.getImageData(0, 0, 360, 360).data, 360, 360);
      return r && r.data;
    });
    if (lu !== code) throw new Error('le QR code ne se relit pas');
    await h.evaluate(c => {
      $('acIn').value = c;
      $('acInGo').click();
    }, code);
    await h.waitForFunction(() => LAN.step === 'answer', null, { timeout: 8000 });
    const rep = await h.evaluate(() => LAN.copy);
    await g.evaluate(c => {
      $('acMain').click();
      $('acIn').value = c;
      $('acInGo').click();
    }, rep);
    await g.waitForFunction(() => R && R.joined && $('lobby').classList.contains('on'), null, {
      timeout: 15000
    });
    await h.evaluate(() => $('acMain').click());
  }
  await h.evaluate(() => $('acAlt').click());
  await h.waitForFunction(() => R.players.length === 3, null, { timeout: 5000 });
  await gs[1].waitForFunction(() => R.players.length === 3, null, { timeout: 5000 });
  const salon = await h.evaluate(() => ({ c: $('roomCode').textContent, b: $('shareCode').textContent }));
  if (salon.c !== '3 / 25' || salon.b !== 'Ajouter un joueur')
    throw new Error(`salon : ${JSON.stringify(salon)}`);
  await h.evaluate(() => $('startRace').click());
  await gs[0].waitForFunction(() => R.status === 'run', null, { timeout: 6000 });
  for (let k = 0; k < 22; k++) {
    for (const [i, p] of ps.entries())
      if (k >= i)
        await p.evaluate(() => {
          if (R.status !== 'run' || R.lock) return;
          String(opAns(R.qs[R.i % R.qs.length]))
            .split('')
            .forEach(rkey);
          rkey('ok');
        });
    await h.waitForTimeout(300);
  }
  await h.waitForTimeout(2000);
  const fin = await Promise.all(
    ps.map(p =>
      p.evaluate(() => ({ st: R.status, fins: Object.keys(R.fins).length, t: $('podTitle').textContent }))
    )
  );
  if (
    fin.some(f => f.st !== 'podium' || f.fins !== 3) ||
    fin[0].t !== 'Victoire !' ||
    fin[2].t !== '3e place'
  )
    throw new Error(`podium : ${JSON.stringify(fin)}`);
  // l'hôte quitte : les joueurs le voient
  await h.evaluate(() => leaveRace());
  await gs[0].waitForFunction(() => R && !R.joined, null, { timeout: 8000 });
  for (const p of ps) sansErreur(p);
  for (const p of ps) await p.context().close();
});

// 5. l'argent : ce que tu retiens, pas la quantité ; un coffre par jour ; tes pièces d'avant × 3 ; À mériter
test('audit-argent', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d'], S0: { coins: 0, earned: 0 } });
  const r = await p.evaluate(() => {
    // la table de 1 en boucle : 12 calculs différents au plus, donc 3 pièces, même 10 fois de suite
    for (let i = 0; i < 10; i++)
      for (let n = 1; n <= 12; n++) record({ op: 'x', a: 1, b: n, t0: Date.now() - 1500 }, true);
    const boucle = S.coins;
    // un coffre par jour, même si la séance est refaite
    S[PK()] = null;
    const P = prog();
    P.steps.forEach(s => (s.done = true));
    openChest();
    const c1 = S.coins - boucle;
    S[PK()] = null;
    prog().steps.forEach(s => (s.done = true));
    openChest();
    const c2 = S.coins - boucle - c1;
    // deux jeux différents par jour au plus, 2 pièces chacun
    const g = [payGame(S, 'bulles'), payGame(S, 'bulles'), payGame(S, 'vf'), payGame(S, 'mur')];
    return { boucle, c1, c2, g };
  });
  if (r.boucle !== 3 || r.c1 < 10 || r.c1 > 15 || r.c2 !== 0 || r.g.join() !== '2,0,2,0')
    throw new Error(`barème : ${JSON.stringify(r)}`);
  // une ancienne sauvegarde : pièces × 3 (jusqu'à 600) ; les prix de la boutique ; un habit à mériter
  await p.evaluate(() => {
    const A = JSON.parse(localStorage.getItem(KEY));
    Object.assign(A, { coins: 150, migP: 0, best: 7 });
    localStorage.setItem(KEY, JSON.stringify(A));
  });
  await p.reload();
  await p.waitForTimeout(400);
  const m = await p.evaluate(() => ({
    pc: Duck.coins(),
    or: Duck.CAT[0][2].or.p,
    arc: Duck.CAT[0][2].arc.p,
    disco: Duck.owns('h', 'afro'),
    sept: Duck.merit('h', 'bandeau')
  }));
  if (m.pc !== 450 || m.or !== 1000 || m.arc !== 700 || !m.disco || m.sept.ok || m.sept.need !== 9)
    throw new Error(`pièces, prix, À mériter : ${JSON.stringify(m)}`);
  sansErreur(p);
  await ctx.close();
});

// 6. la séance remplit le temps choisi : la somme des étapes fait 5, 10, 15 ou 20 minutes, avec des révisions ; la
// course des révisions a la longueur prévue ; les erreurs du jour ; une faute n'efface plus un calcul bien su
test('audit-temps', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url);
  const r = await p.evaluate(() => {
    // tables 1 à 5 apprises, leurs calculs sus depuis quelques jours
    const end = FIL.findIndex(l => l.id === 't6-d');
    for (const l of FIL.slice(0, end)) if (l.op === 'x') S.path[l.id] = { done: 1, best: 1, bestTime: 40 };
    const T = TODAY();
    for (let a = 1; a <= 5; a++)
      for (let n = 1; n <= 10; n++)
        S.facts[`${a}x${n}`] = {
          ok: 4,
          err: 0,
          w: 0,
          s: 4,
          df: 5,
          lr: wkAdd(T, -3),
          up: wkAdd(T, -3),
          box: 3,
          next: T
        };
    save();
    const out = {};
    for (const m of [5, 10, 15, 20]) {
      S.pref.min = m;
      S[PK()] = null;
      const st = prog().steps;
      out[m] = {
        min: st.reduce((a, s) => a + stepInfo(s).min, 0),
        k: st.map(s => s.k).join(),
        rev: (st.find(s => s.k === 'rev') || {}).n
      };
    }
    return out;
  });
  for (const m of [5, 10, 15, 20]) {
    const x = r[m];
    if (Math.abs(x.min - m) > 1 || !/rev/.test(x.k))
      throw new Error(`séance de ${m} minutes : ${JSON.stringify(x)}`);
  }
  if (!(r[20].rev > r[5].rev) || !/old/.test(r[15].k) || !/game/.test(r[10].k))
    throw new Error(`séances : ${JSON.stringify(r)}`);
  // la course des révisions : le nombre de bonnes réponses prévu (pas toujours 20)
  const c = await p.evaluate(() => {
    const st = prog().steps,
      i = st.findIndex(s => s.k === 'rev');
    runStep(st[i], i);
    return { n: st[i].n, goal: rGoal() };
  });
  await p.waitForTimeout(300);
  const txt = await p.evaluate(() => $('rprog').textContent);
  if (c.goal !== c.n || txt !== `0 / ${c.n}`)
    throw new Error(`course des révisions : ${JSON.stringify(c)} ${txt}`);
  await p.evaluate(() => leaveRace(true));
  // plus d'étape « erreurs du jour » à la fin de la séance (version 117), même dans un programme déjà fixé
  const e = await p.evaluate(() => {
    S.prog.steps.push({ k: 'errs', n: 4, min: 1 });
    return prog().steps.map(s => s.k);
  });
  if (e.includes('errs')) throw new Error(`erreurs du jour : ${JSON.stringify(e)}`);
  // une faute sur un calcul su depuis longtemps : il revient vite, sans repartir de zéro
  const f = await p.evaluate(() => {
    const T = TODAY(),
      x = { ok: 20, err: 0, w: 0, s: 60, df: 3, lr: wkAdd(T, -30), box: 5 };
    memReview(x, 'err', T);
    return x;
  });
  if (f.s < 2 || f.s > 3 || f.box !== 1) throw new Error(`une faute efface tout : ${JSON.stringify(f)}`);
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

// 7. La Pêche : les deux bons poissons toujours à l'écran, et la nouvelle vitesse
test('audit-peche', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d', 't2-p', 't3-d', 't3-p', 't4-d', 't5-d'] });
  await p.goto(url + 'peche.html');
  await p.evaluate(() => {
    ST.lv = 0;
    start();
  });
  await p.waitForFunction(() => G && G.playing, null, { timeout: 8000 });
  const v0 = await p.evaluate(() => Math.round(speed()));
  if (Math.abs(v0 - 43) > 2) throw new Error(`vitesse de départ : ${v0} px/s`);
  let cache = 0;
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(350);
    const ok = await p.evaluate(() => {
      const on = FS.filter(f => onScreen(f, 0)),
        pr = pairIn(on, G.N);
      if (!pr) return false;
      tap(pr[0]);
      tap(pr[1]);
      return true;
    });
    if (!ok) cache++;
  }
  const r = await p.evaluate(() => ({ L: G.L, score: G.score, v: speed() }));
  if (cache > 1 || r.score < 20 || r.L < 0.9 || r.v < 85)
    throw new Error(`paire cachée ${cache} fois sur 24, ${JSON.stringify(r)}`);
  // une erreur ralentit
  await p.waitForTimeout(400);
  const e = await p.evaluate(() => {
    const L0 = G.L,
      on = FS.filter(f => onScreen(f, 0)),
      a = on[0],
      c = on.find(x => x !== a && a.v * x.v !== G.N);
    tap(a);
    tap(c);
    return { L0, L: G.L };
  });
  if (!(e.L < e.L0)) throw new Error(`une erreur ne ralentit pas : ${JSON.stringify(e)}`);
  // la partie suivante repart à 60 %
  const n = await p.evaluate(() => {
    finish();
    const lv = ST.lv;
    start();
    return { lv, L: G.L };
  });
  if (Math.abs(n.L - n.lv * 0.6) > 0.01) throw new Error(`partie suivante : ${JSON.stringify(n)}`);
  sansErreur(p);
  await ctx.close();
});

// 8. l'accueil : les tables finies repliées, les quatre verbes, le bouton du milieu, « Commencer » visible
test('audit-accueil', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '+'] });
  await p.setViewportSize({ width: 375, height: 667 });
  await p.evaluate(() => {
    for (const l of L)
      if (l.t <= 4 || (l.type === 'cp' && l.to <= 4)) S.path[l.id] = { done: 1, best: 1, bestTime: 40 };
    save();
    homeKey = '';
    go('home');
  });
  await p.waitForTimeout(300);
  const h = await p.evaluate(() => ({
    up: document.querySelectorAll('#pathBox .ch-up').length,
    first: document.querySelector('#pathBox .ch-uh b').textContent,
    done: document.querySelectorAll('#pathBox .ch-n.done').length,
    cur: Math.round($('pathBox').querySelector('.ch-n.cur').getBoundingClientRect().top + scrollY),
    sum: [...document.querySelectorAll('#prog .sc-st b')].map(b =>
      [...b.childNodes]
        .filter(n => !(n.classList && n.classList.contains('ch-op')))
        .map(n => n.textContent)
        .join('')
    )
  }));
  // version 108 : le chemin part de la table en cours (pas de barre « Tables de 1 à 4 »), une petite flèche au-dessus
  if (h.up !== 1 || h.first !== 'Table de 5' || h.done || h.cur > 1400)
    throw new Error(`tables finies : ${JSON.stringify(h)}`);
  // chaque étape commence par un des verbes (les leçons gardent leur nom : Découverte, Pratique, Défi, Révision)
  if (
    !h.sum.length ||
    h.sum.some(
      t =>
        !/^(Réviser|T'entraîner|Jouer|Découverte|Pratique|Défi|Révision)/.test(t.trim()) ||
        /échauffement|atelier|mélange|rattrapage/i.test(t)
    )
  )
    throw new Error(`les quatre verbes : ${h.sum}`);
  await p.click('#pathBox .ch-up');
  await p.waitForTimeout(200);
  const ouvert = await p.evaluate(() => document.querySelectorAll('#pathBox .ch-n.done').length);
  await p.click('#pathBox .ch-up');
  await p.waitForTimeout(200);
  const ferme = await p.evaluate(() => document.querySelectorAll('#pathBox .ch-n.done').length);
  if (!ouvert || ferme) throw new Error(`déplier : ${ouvert}, replier : ${ferme}`);
  // le bouton du milieu : un toucher ouvre la liste, sans changer d'opération ; on choisit dans la liste
  await p.click('#opSw');
  await p.waitForTimeout(250);
  const o1 = await p.evaluate(() => ({ on: $('opSl').classList.contains('on'), op: opSel() }));
  if (!o1.on || o1.op !== 'x') throw new Error(`bouton du milieu : ${JSON.stringify(o1)}`);
  await p.click('#opSl [data-op="+"]');
  await p.waitForTimeout(250);
  const o2 = await p.evaluate(() => ({ on: $('opSl').classList.contains('on'), op: opSel() }));
  if (o2.on || o2.op !== '+') throw new Error(`choisir dans la liste : ${JSON.stringify(o2)}`);
  await p.click('#opSw');
  await p.waitForTimeout(250);
  await p.mouse.click(30, 200);
  await p.waitForTimeout(250);
  if (await p.evaluate(() => $('opSl').classList.contains('on') || opSel() !== '+'))
    throw new Error('toucher ailleurs ne ferme pas la liste');
  // petit écran, séance de 20 minutes : « Commencer » reste au-dessus de la barre du bas, avec toutes les étapes
  await p.evaluate(() => {
    S.pref = Object.assign({}, S.pref, { min: 20 });
    S[PK()] = null;
    setOp('x');
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(300);
  const c = await p.evaluate(() => ({
    go: Math.round($('progGo').getBoundingClientRect().bottom),
    bar: Math.round(document.querySelector('.tabs').getBoundingClientRect().top)
  }));
  if (c.go > c.bar) throw new Error(`« Commencer » sous la barre : ${JSON.stringify(c)}`);
  // les zones à toucher : au moins 44 px
  const petits = await p.evaluate(() => {
    go('settings');
    return [...document.querySelectorAll('#settings button, .tabs button')]
      .filter(e => e.offsetParent)
      .map(e => e.getBoundingClientRect())
      .filter(r => r.width < 44 || r.height < 44).length;
  });
  if (petits) throw new Error(`${petits} zones à toucher de moins de 44 px dans Réglages`);
  sansErreur(p);
  await ctx.close();
});

// 9. les jeux : une réponse se valide dès qu'elle a le bon nombre de chiffres (on ne devine plus), ta réponse barrée
// et la bonne en vert, Vrai ou faux au hasard ne paie rien, le bot de Clash garde son niveau, le rythme du Nombre caché
test('audit-jeux', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d', 't2-p', 't3-d', 't3-p'] });
  for (const [page, nom] of [
    ['rectangles.html', 'Rectangles'],
    ['cache.html', 'Le nombre caché'],
    ['phare.html', 'Le Phare']
  ]) {
    await p.goto(url + page);
    await p.waitForTimeout(300);
    await evalMax(p, 'start()');
    await p.waitForFunction(() => G && !G.lock && (G.c || G.rounds), null, { timeout: 8000 });
    const r = await p.evaluate(() => {
      const s = (G.c || cur()).steps[G.si],
        v = String(s.v),
        faux = v.replace(/.$/, d => (+d + 1) % 10); // le bon nombre de chiffres, mais faux
      for (const d of faux) key(d);
      const li = $('steps').children[G.si];
      return {
        err: G.err,
        s: li.querySelector('.v s')?.textContent,
        b: li.querySelector('.v b')?.textContent
      };
    });
    if (r.err !== 1 || !r.s || !r.b)
      throw new Error(`${nom} : réponse fausse pas validée (${JSON.stringify(r)})`);
  }
  // le rythme du Nombre caché : une bonne réponse, puis la question suivante en 5 secondes au plus
  await p.goto(url + 'cache.html');
  await p.waitForTimeout(300);
  await evalMax(p, 'start()');
  let t = 0;
  for (let n = 0; n < 2; n++) {
    await p.waitForFunction(() => G && !G.lock, null, { timeout: 8000 });
    const t0 = Date.now();
    await p.evaluate(() => {
      for (const d of String(cur().steps[G.si].v)) key(d);
    });
    // les autres étapes de la même question
    for (;;) {
      await p.waitForFunction(n0 => G && (!G.lock || G.n > n0), n, { timeout: 8000 });
      if (await p.evaluate(n0 => G.n > n0, n)) break;
      await p.evaluate(() => {
        for (const d of String(cur().steps[G.si].v)) key(d);
      });
    }
    await p.waitForFunction(() => G && !G.lock, null, { timeout: 8000 });
    t = Math.max(t, Date.now() - t0);
  }
  if (t > 5500) throw new Error(`Le nombre caché : ${t} ms entre deux questions`);
  // Vrai ou faux au hasard : pas de pièces
  await p.goto(url + 'vraifaux.html');
  await p.waitForTimeout(300);
  const vf = await p.evaluate(() => {
    const A = appLoad();
    A.coins = A.earned = 0;
    appSave(A);
    start();
    G.lock = false;
    // une réponse sur deux juste, comme à pile ou face
    for (let n = 0; n < G.cards.length; n++) {
      G.lock = false;
      G.n = n;
      answer(n % 2 ? !cur().trap : !!cur().trap);
    }
    finish();
    return { coins: appLoad().coins, txt: $('resC').textContent };
  });
  if (vf.coins || !/9 bonnes réponses/.test(vf.txt))
    throw new Error(`Vrai ou faux au hasard : ${JSON.stringify(vf)}`);
  // le bot de Clash « À ton rythme » : son niveau ne bouge pas pendant la partie, même quand tu mènes
  await p.goto(url + 'clash.html');
  await p.waitForTimeout(500);
  const cl = await p.evaluate(() => {
    ST.diff = 'adapt';
    newGame();
    const L0 = G.L;
    for (const o of G.towers) if (o.side === 'e') o.hp = o.max / 4;
    for (let i = 0; i < 300; i++) step(0.05);
    return { L0, L: G.L };
  });
  if (cl.L !== cl.L0)
    throw new Error(`Clash : le bot change de niveau pendant la partie (${JSON.stringify(cl)})`);
  sansErreur(p);
  await ctx.close();
});

// 10. le parcours mixte : 9 étapes par niveau, chaque division juste après ses tables, toutes les leçons une fois ;
// avec × seul, la ligne du niveau ne compte que les tables
test('audit-ordre', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x'] });
  const r = await p.evaluate(() => {
    const units = NIV.flatMap(nv => nv.u),
      pos = (op, ref) => units.findIndex(([o, r]) => o === op && r === ref),
      need = { mf: [5], d25: [2, 5, 10], d34: [3, 4], d67: [6, 7], d89: [8, 9], d1112: [11, 12] },
      late = Object.entries(need).filter(([d, ts]) => ts.some(t => pos('x', t) > pos(':', d))),
      ids = FIL.map(e => e.op + e.id);
    return {
      sizes: NIV.map(nv => nv.u.length),
      first: units.findIndex(([o]) => o === ':') + 1,
      late: late.map(x => x[0]),
      dup: ids.length - new Set(ids).size
    };
  });
  if (r.sizes.some(n => n !== 9) || r.first > 15 || r.late.length || r.dup)
    throw new Error(`parcours mixte : ${JSON.stringify(r)}`);
  // × seul : le niveau 1 de Mon programme ne compte que les leçons des tables
  const lv = await p.evaluate(() => {
    S.all = true;
    const m = pathModel()[0];
    S.all = false;
    return [m.dn + '/' + m.all, '0/' + FIL.filter(e => e.niv === 0 && e.op === 'x').length];
  });
  if (lv[0] !== lv[1]) throw new Error(`× seul, niveau 1 : ${lv}`);
  sansErreur(p);
  await ctx.close();
});

// 11. le retour du soir : dès 17 h, les calculs ratés aujourd'hui, une minute pour les reprendre, sans pièces ;
// rien avant 17 h, rien si tout est juste, plus rien une fois fait
test('audit-soir', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d', 't2-p', 't2-c', 't3-d'] });
  const carte = () => p.evaluate(() => (renderProgram(), !!$('eveGo')));
  const vide = await p.evaluate(() => {
    eveOn = () => true;
    renderProgram();
    return !!$('eveGo');
  });
  if (vide) throw new Error('retour du soir sans erreur du jour');
  await p.evaluate(() => {
    for (const [a, n] of [
      [2, 7],
      [3, 8]
    ])
      record({ op: 'x', a, b: n, t0: Date.now() - 3000 }, false, false, 'Test', 1);
    save();
  });
  if (!(await carte())) throw new Error("le retour du soir ne s'affiche pas après des erreurs");
  const tot = await p.evaluate(() => $('prog').querySelector('.eve-n b').textContent);
  if (tot !== '2') throw new Error(`retour du soir : ${tot} calculs`);
  const avant = await p.evaluate(() => {
    eveOn = () => false;
    renderProgram();
    return !!$('eveGo');
  });
  if (avant) throw new Error('retour du soir avant 17 h');
  // on le fait : les calculs ratés, sans pièces, puis la carte disparaît
  const r = await p.evaluate(() => {
    eveOn = () => true;
    renderProgram();
    const c0 = S.coins;
    $('eveGo').click();
    const ks = Q.items.map(it => it.a * it.b);
    for (const it of Q.items) record(Object.assign(it, { t0: Date.now() - 2000 }), true, false, Q.src);
    progAfterQuiz(Q);
    go('home');
    return { ks, coins: S.coins - c0, eve: S.eve === TODAY(), carte: !!$('eveGo') };
  });
  if (r.ks.sort().join() !== '14,24' || r.coins || !r.eve || r.carte)
    throw new Error(`retour du soir : ${JSON.stringify(r)}`);
  sansErreur(p);
  await ctx.close();
});

// version 106 : l'accueil repensé (« je suis perdu ») : la séance montre ses étapes en clair, le bouton juste sous le
// temps, l'opération dans une pastille ; la leçon en cours dit « Tu es ici » (un seul « Commencer » à l'écran).
// Version 107 : le choix du parcours au-dessus du chemin est retiré (il doublait le bouton du milieu).
test('accueil', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['x', '-'], min: 10, S0: { all: true } });
  const a = await p.evaluate(() => ({
    bar: !!document.getElementById('opBar'),
    steps: document.querySelectorAll('#prog .sc-st').length,
    nx: document.querySelectorAll('#prog .sc-st.nx').length,
    badge: !!document.querySelector('#prog .sc-st .ch-op'),
    tag: document.querySelector('#pathBox .ch-tag').textContent,
    go: [...document.querySelectorAll('button')].filter(
      x => x.offsetParent && /^Commencer$/.test(x.textContent.trim())
    ).length
  }));
  if (a.bar || a.steps < 3 || a.nx !== 1 || !a.badge || a.tag !== 'Tu es ici' || a.go !== 1)
    throw new Error(`l'accueil : ${JSON.stringify(a)}`);
  sansErreur(p);
  await ctx.close();
});

// version 108 : la séance enchaînée. Commencer, puis à la fin de chaque étape « Étape suivante » lance la suivante,
// sans repasser par l'accueil : un quiz, un jeu (Bulles, 2 parties : « Partie suivante »), le jeu du jour (« ?suite »),
// puis l'accueil et le coffre. Un jeu de la séance démarre sans son menu ; une partie jouée jusqu'au bout compte,
// même avec peu de bonnes réponses (avant : 8 au moins dans Bulles et La Pêche)
test('seance', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, {
    ops: ['x'],
    done: ['t1-d', 't2-d', 't2-p', 't2-c', 't3-d', 't3-p']
  });
  await p.evaluate(() => {
    S[PK()] = {
      v: PV,
      d: TODAY(),
      chest: false,
      gate: null,
      steps: [
        { k: 'hard', n: 4, min: 1 },
        { k: 'mix', op: 'x', t: 3, play: 'bulles', n: 14, min: 3, r: 2 },
        { k: 'game', g: 'cache', n: 1, min: 2 }
      ]
    };
    save();
    renderProgram();
  });
  await p.click('#progGo');
  // 1. le quiz : tout juste, puis « Étape suivante »
  for (let n = 0; n < 60; n++) {
    const st = await p.evaluate(() => ({
      quiz: $('quiz').classList.contains('on'),
      lock: Q.lock,
      nb: $('nextBtn').style.display
    }));
    if (!st.quiz) break;
    if (st.nb === 'block') await p.evaluate(() => next());
    else if (!st.lock)
      await p.evaluate(() => {
        String(opAns(Q.items[Q.i])).split('').forEach(key);
        check();
      });
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(400);
  const r1 = await p.evaluate(() => [$('result').classList.contains('on'), $('resMain').textContent]);
  if (!r1[0] || r1[1] !== 'Étape suivante') throw new Error(`fin du quiz : ${r1}`);
  await Promise.all([p.waitForURL(/bulles\.html\?prog=1/), p.click('#resMain')]);
  // 2. Bulles : la partie a commencé toute seule ; finie avec 2 bonnes réponses, elle compte (1 sur 2)
  await p.waitForTimeout(400);
  const fin = async () =>
    p.evaluate(() => {
      G.ok = 2;
      finish();
      return { menu: $('menu').classList.contains('on'), next: $('appNext') && $('appNext').textContent };
    });
  const g1 = await fin();
  if (g1.menu || g1.next !== 'Partie suivante') throw new Error(`Bulles, partie 1 : ${JSON.stringify(g1)}`);
  await p.click('#appNext');
  await p.waitForTimeout(400);
  const g2 = await fin();
  if (g2.next !== 'Étape suivante') throw new Error(`Bulles, partie 2 : ${JSON.stringify(g2)}`);
  // 3. retour dans l'app (#suite) : le jeu du jour s'ouvre tout seul
  await Promise.all([p.waitForURL(/cache\.html\?suite/), p.click('#appNext')]);
  await p.waitForTimeout(500);
  const g3 = await p.evaluate(() => {
    const m = $('menu').classList.contains('on');
    finish();
    return { menu: m, next: $('appNext').textContent };
  });
  if (g3.menu || g3.next !== 'Étape suivante') throw new Error(`le jeu du jour : ${JSON.stringify(g3)}`);
  await Promise.all([p.waitForURL(/index\.html|\/$/), p.click('#appNext')]);
  await p.waitForTimeout(600);
  const end = await p.evaluate(() => ({
    home: $('home').classList.contains('on'),
    hash: location.hash,
    done: S[PK()].steps.map(stepDone),
    chest: !!$('progChest')
  }));
  if (!end.home || end.hash || end.done.some(d => !d) || !end.chest)
    throw new Error(`fin de la séance : ${JSON.stringify(end)}`);
  sansErreur(p);
  await ctx.close();
});

// La séance du jour fait avancer (version 109) : trois élèves simulés jour après jour (tests/simulation.js, 10 min
// par jour, les quatre opérations). À l'aise : du nouveau presque chaque jour, jusqu'à la division en 4 semaines.
// Moyen : avance quand même. En difficulté : on consolide, sans jamais arrêter le programme.
test('progression', async ({ b, url }) => {
  const { simulate, resume } = require('./simulation');
  const [vite, moyen, dur, tous3, cible] = await Promise.all([
    simulate(b, url, { p: 0.95, days: 28 }),
    simulate(b, url, { p: 0.85, days: 21 }),
    simulate(b, url, { p: 0.7, days: 21 }),
    // joue tous les 3 jours (version 110 : avant, plus jamais rien de nouveau)
    simulate(b, url, { p: 0.9, tous: 3, days: 10 }),
    // les tables de 7 et 8 ratées une fois sur deux : il avance quand même ailleurs
    simulate(b, url, { p: 0.95, days: 30, cible: '^(7x|8x|\\d+x[78]$)' })
  ]);
  const rv = resume(vite),
    rm = resume(moyen),
    rd = resume(dur),
    r3 = resume(tous3),
    rc = resume(cible),
    news = log => log.map(j => j.kinds.filter(k => /^lesson:.*-d$/.test(k)).length),
    voir = (nom, r) => `${nom} : ${JSON.stringify(r)}`;
  if (
    !rv.division ||
    rv.division > 28 ||
    rv.sansNouveau > 1 ||
    rv.sansLecon ||
    rv.fragiles > 10 ||
    (rv.modes.vite || 0) < 20
  )
    throw new Error(voir('à l’aise', rv));
  if (rm.lecons < 30 || rm.sansNouveau > 3 || rm.sansLecon || rm.fragiles > 15)
    throw new Error(voir('moyen', rm));
  // en difficulté : la séance consolide (doux), mais une leçon presque chaque jour, et jamais plus d'une nouvelle
  // unité par jour (deux tables de × d'un coup, la 1 et la 2, comptent pour une)
  if ((rd.modes.doux || 0) < 15 || rd.sansLecon > 3 || rd.lecons < 12 || news(dur).some(n => n > 2))
    throw new Error(voir('en difficulté', rd));
  if (r3.sansNouveau > 1 || r3.lecons < 15) throw new Error(voir('tous les 3 jours', r3));
  if (rc.lecons < 35 || rc.sansLecon > 1) throw new Error(voir('7 et 8 difficiles', rc));
  if ([vite, moyen, dur, tous3, cible].some(l => resume(l).bloquees))
    throw new Error('une leçon bloquée dans la séance');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }),
    p = await app(ctx, url, 'x');
  // la carte dit pourquoi la séance est faite comme ça
  const why = await p.evaluate(() => $('prog').querySelector('.sc-why')?.textContent);
  if (why !== 'Du nouveau chaque jour, et de quoi le retenir.')
    throw new Error(`phrase de la séance : ${why}`);
  // une leçon ratée dans la séance : « Passer à la suite », l'étape dit « Demain », la suite se lance
  const rate = await p.evaluate(() => {
    S.pref = { ops: ['x'], min: 10 };
    S[PK()] = null;
    const P = prog(),
      i = P.steps.findIndex(s => s.k === 'lesson');
    if (i < 0) return 'pas de leçon';
    const s = P.steps[i];
    runStep(s, i);
    Q.first = 0;
    Q.need = Q.need || 11;
    finish();
    return { alt: $('resAlt').textContent, i, id: s.id };
  });
  if (rate.alt !== 'Passer à la suite') throw new Error(`leçon ratée : ${JSON.stringify(rate)}`);
  await p.click('#resAlt');
  await p.waitForTimeout(500);
  const apres = await p.evaluate(i => {
    const P = S[PK()];
    return {
      fait: stepDone(P.steps[i]),
      lf: !!(S.lf && S.lf[P.steps[i].id]),
      ecran: document.querySelector('.screen.on').id
    };
  }, rate.i);
  if (!apres.fait || !apres.lf || apres.ecran === 'result')
    throw new Error(`après « Passer » : ${JSON.stringify(apres)}`);
  // juste après le test de départ (niveau 2 validé) : une leçon nouvelle dès aujourd'hui, et la porte ouverte
  const test = await p.evaluate(() => {
    localStorage.setItem(
      KEY,
      JSON.stringify(
        Object.assign(blank(), {
          name: 'T',
          dna: 'k3x9a1z',
          hatch: '2026-01-01',
          pref: { ops: ['x', '+', '-', ':'], min: 10 },
          all: true,
          migP: 1
        })
      )
    );
    load();
    // le test réussi jusqu'à la fin du niveau 2 dans les 4 opérations
    const nv = (op, r) => (FIL.find(e => e.op === op && e.t === refT(op, r)) || { niv: 9 }).niv;
    Q = {
      place: {
        ops: OPLIST.map(op => ({
          op,
          s: 0,
          slow: {},
          best: PLACE_STEPS[op].findLastIndex(st => st.u.every(r => nv(op, r) <= 1))
        }))
      }
    };
    placeDone();
    const P = prog(),
      les = P.steps.filter(s => s.k === 'lesson').map(s => s.id);
    return { les, ok: P.gate ? P.gate.ok : null, why: P.why };
  });
  if (!test.les.length || test.ok === false)
    throw new Error(`après le test de départ : ${JSON.stringify(test)}`);
  sansErreur(p);
  await ctx.close();
});

// ---------- étape 1 du plan vers 9/10 (docs/plan-9-sur-10.md) : un test par bug réparé en v121 ----------

// la correction reste à l'écran quand on valide au doigt (avant : le même toucher fermait la correction)
test('v121-doigt', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await app(ctx, url, 'x');
  await p.evaluate(() =>
    startQuiz({
      title: 'Test',
      items: Array.from({ length: 12 }, () => ({ a: 7, b: 8, op: 'x', label: 'Test' }))
    })
  );
  await p.waitForTimeout(400);
  for (let n = 0; n < 10; n++) {
    await p.touchscreen.tap(...(await milieu(p, '#pad [data-k="6"]')));
    await p.touchscreen.tap(...(await milieu(p, '#pad [data-k="3"]')));
    await p.touchscreen.tap(...(await milieu(p, '#pad [data-k="ok"]')));
    await p.waitForTimeout(150);
    const vu = await p.evaluate(() => ({ i: Q.i, fix: $('fix').textContent }));
    if (vu.i !== n || !/56/.test(vu.fix))
      throw new Error(`erreur ${n + 1} : la correction s'est fermée toute seule ${JSON.stringify(vu)}`);
    await p.touchscreen.tap(...(await milieu(p, '#nextBtn')));
    await p.waitForTimeout(80);
    if ((await p.evaluate(() => Q.i)) !== n + 1)
      throw new Error(`erreur ${n + 1} : « Continuer » ne répond pas`);
  }
  // au clavier : la touche Entrée gardée appuyée ne saute pas la correction, un nouvel appui passe à la suite
  await p.keyboard.type('63');
  await p.keyboard.down('Enter');
  await p.keyboard.down('Enter'); // répétition automatique
  const garde = await p.evaluate(() => Q.i);
  await p.keyboard.up('Enter');
  await p.keyboard.press('Enter');
  const suite = await p.evaluate(() => Q.i);
  if (garde !== 10 || suite !== 11) throw new Error(`touche Entrée : ${garde}, puis ${suite}`);
  sansErreur(p);
  await ctx.close();
});
async function milieu(p, sel) {
  const r = await p.locator(sel).boundingBox();
  return [r.x + r.width / 2, r.y + r.height / 2];
}

// minuit : une course ou un jeu commencé hier et fini aujourd'hui continue la série ; horloge reculée : rien n'est perdu
test('v121-minuit', async ({ b, url }) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Paris' });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-10T23:57:00+01:00') });
  const pose = S0 =>
    p.evaluate(S0 => {
      localStorage.clear();
      localStorage.setItem(
        'tables-du-jour-v1',
        JSON.stringify(
          Object.assign(
            { v: 2, facts: {}, path: {}, name: 'T', dna: 'k3x9a1z', hatch: '2026-01-01', op: 'x' },
            S0
          )
        )
      );
    }, S0);
  const lu = () =>
    p.evaluate(() => {
      const { streak, lastDay } = JSON.parse(localStorage.getItem('tables-du-jour-v1'));
      return `${streak} ${lastDay}`;
    });
  const hier = { streak: 12, best: 12, lastDay: '2026-12-09', days: ['2026-12-09'] };
  // un jeu
  await p.goto(url + 'vraifaux.html');
  await pose(hier);
  await p.goto(url + 'vraifaux.html');
  await p.evaluate(() => appRunStart());
  await p.clock.setSystemTime(new Date('2026-12-11T00:03:00+01:00'));
  await p.evaluate(() => appDay('vf'));
  if ((await lu()) !== '13 2026-12-10') throw new Error(`jeu fini après minuit : ${await lu()}`);
  // une course
  await p.clock.setSystemTime(new Date('2026-12-10T23:57:00+01:00'));
  await pose(hier);
  await p.goto(url + 'index.html');
  await p.evaluate(() => {
    R = { solo: true, me: 'moi', players: [{ id: 'moi', pseudo: 'T' }], racers: [], prog: {}, fins: {} };
    countdown(1, ['moi'], [2], 10);
  });
  await p.clock.setSystemTime(new Date('2026-12-11T00:03:00+01:00'));
  await p.evaluate(() => {
    R.start = Date.now() - 60000;
    R.snap = memRunStart(S);
    finishRace();
  });
  if ((await lu()) !== '13 2026-12-10') throw new Error(`course finie après minuit : ${await lu()}`);
  // horloge reculée (ou voyage vers l'ouest) : la série s'affiche, et continue, en leçon comme en jeu
  const demain = { streak: 12, best: 12, lastDay: '2026-12-12', days: ['2026-12-12'] };
  await pose(demain);
  await p.goto(url + 'index.html');
  const affiche = await p.evaluate(() => liveStreak());
  await p.evaluate(() => dayDone());
  if (affiche !== 12 || (await lu()) !== '12 2026-12-11')
    throw new Error(`horloge reculée, leçon : ${affiche}, puis ${await lu()}`);
  await pose(demain);
  await p.goto(url + 'vraifaux.html');
  await p.evaluate(() => appDay('vf'));
  if ((await lu()) !== '12 2026-12-11') throw new Error(`horloge reculée, jeu : ${await lu()}`);
  sansErreur(p);
  await ctx.close();
});

// la sauvegarde : illisible, l'app reprend la copie de la veille et le dit ; une reprise qui échoue ne change rien
test('v121-sauvegarde', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d', 't2-p'], S0: { coins: 77 } });
  const K = 'tables-du-jour-v1';
  for (const page of ['index.html', 'vraifaux.html']) {
    await p.goto(url + 'index.html');
    await p.evaluate(K => localStorage.setItem(K, localStorage.getItem(K).slice(0, 300)), K);
    await p.goto(url + page);
    await p.waitForTimeout(300);
    const r = await p.evaluate(K => {
      const S1 = JSON.parse(localStorage.getItem(K));
      return {
        pc: S1.coins,
        n: Object.keys(S1.path).length,
        dit: document.getElementById('saveNote')?.textContent || '',
        abime: (localStorage.getItem('tables-abime') || '').length
      };
    }, K);
    if (r.pc !== 77 || r.n !== 3 || !/copie/.test(r.dit) || r.abime !== 300)
      throw new Error(`${page}, sauvegarde illisible : ${JSON.stringify(r)}`);
  }
  // un calcul ou une séance abîmés : l'accueil garde son bouton
  await p.goto(url + 'index.html');
  await p.evaluate(K => {
    const S1 = JSON.parse(localStorage.getItem(K));
    S1.facts['7x8'] = null;
    S1.prog = { d: TODAY(), v: PV };
    localStorage.setItem(K, JSON.stringify(S1));
  }, K);
  await p.goto(url + 'index.html');
  await p.waitForTimeout(300);
  if (!(await p.evaluate(() => /Commencer|Continuer/.test($('prog').textContent))))
    throw new Error('une séance abîmée enlève le bouton de l’accueil');
  // téléphone plein : la copie contient ce qui est à l'écran, pas l'ancienne sauvegarde
  const plein = await p.evaluate(K => {
    const vrai = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    S.coins = 99;
    save();
    const c = JSON.parse(copyData().data[K]).coins;
    Storage.prototype.setItem = vrai;
    S.coins = 77;
    save();
    return c;
  }, K);
  if (plein !== 99) throw new Error(`téléphone plein : la copie a ${plein} pièces au lieu de 99`);
  // une reprise trop grande pour le téléphone : tout redevient comme avant
  const rate = await p.evaluate(K => {
    localStorage.setItem('phare-v1', '{"x":1}');
    const avant = COPY_KEYS.map(k => localStorage.getItem(k)).join('|'),
      vrai = Storage.prototype.setItem;
    const c = copyData();
    c.data[K] = JSON.stringify(Object.assign(JSON.parse(c.data[K]), { trop: 'x'.repeat(5000) }));
    Storage.prototype.setItem = function (k, v) {
      if (v.length > 5000) throw new Error('QuotaExceededError');
      return vrai.call(this, k, v);
    };
    restoreCopy(JSON.stringify(c));
    $('cfOk').click();
    Storage.prototype.setItem = vrai;
    return avant === COPY_KEYS.map(k => localStorage.getItem(k)).join('|');
  }, K);
  if (!rate) throw new Error('une reprise ratée a changé la progression');
  // « Tout effacer » efface aussi la copie de la veille
  await p.goto(url + 'index.html');
  const reste = await p.evaluate(() => {
    go('settings');
    $('resetBtn').click();
    $('cfOk').click();
    return [localStorage.getItem('tables-veille'), localStorage.getItem('tables-abime')];
  });
  if (reste.some(x => x !== null)) throw new Error('« Tout effacer » laisse la copie de la veille');
  sansErreur(p);
  await ctx.close();
});

// Le Phare : quitter ou relancer pendant une attente ne donne ni ne perd rien
test('v121-phare', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { done: ['t1-d', 't2-d'] });
  await p.goto(url + 'phare.html');
  await p.waitForTimeout(300);
  // le 5e calcul vient d'être fini : retour au menu tout de suite, la victoire est gardée
  const gagne = await p.evaluate(() => {
    start();
    G.n = 4;
    calcDone();
    toMenu();
    return JSON.stringify(my().st);
  });
  if (gagne !== '{"1":3}') throw new Error(`victoire perdue en quittant : ${gagne}`);
  // relancer : la partie neuve reste à 0
  const neuve = await p.evaluate(async () => {
    LV = 2;
    start();
    await new Promise(r => setTimeout(r, 2800));
    return { st: JSON.stringify(my().st), n: G.n, si: G.si, fin: $('over').classList.contains('on') };
  });
  if (neuve.st !== '{"1":3}' || neuve.n || neuve.si || neuve.fin)
    throw new Error(`victoire fantôme : ${JSON.stringify(neuve)}`);
  // une erreur, puis quitter et relancer : la 1re étape reste à faire
  const etape = await p.evaluate(async () => {
    G.inp = '0';
    check();
    toMenu();
    start();
    await new Promise(r => setTimeout(r, 2100));
    return { si: G.si, n: G.n };
  });
  if (etape.si || etape.n) throw new Error(`étape remplie toute seule : ${JSON.stringify(etape)}`);
  sansErreur(p);
  await ctx.close();
});

// Quelle opération ? : le schéma des paquets dessine le bon nombre de paquets
test('v121-schema', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, {});
  await p.goto(url + 'operation.html');
  const r = await p.evaluate(() =>
    [2, 3, 4, 7].map(n => {
      const h = drawBars('quot', n * 8, 8, null);
      return [n, (h.match(/class="bar b1/g) || []).length, h.includes('…')];
    })
  );
  const ok = r.every(([n, barres, etc]) => (n <= 3 ? barres === n && !etc : barres === 3 && etc));
  if (!ok) throw new Error(`paquets dessinés : ${JSON.stringify(r)}`);
  await ctx.close();
});

// les astuces de + et − : chaque égalité écrite est vraie, l'astuce sert à quelque chose, la retenue existe vraiment
test('v121-astuces', async ({ b, url }) => {
  const { ctx, p } = await neuf(b, url, { ops: ['+', '-'] });
  const faux = await p.evaluate(() => {
    const out = [],
      val = e => {
        const t = e.replace(/ (dizaines?|centaines?|unités?)/g, '').split(' ');
        let v = +t[0];
        for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + +t[i + 1] : v - +t[i + 1];
        return v;
      },
      lire = (op, a, b, gap) => {
        const r = opCalc(op, a, b),
          { hint, full } = opTip(op, a, b, gap),
          dit = m => out.push(`${a} ${op} ${b} : ${full} (${m})`),
          txt = full.replace(/\([^)]*\)/g, '').replace(/ +/g, ' ');
        if (/\? = \d+ = /.test(full)) dit('deux « = » après « ? »');
        if (/[+−] 0\b/.test(full)) dit('+ 0');
        if (/\b1 (dizaines|centaines|unités)/.test(full)) dit('1 au pluriel');
        if (full.trim() === `${a} ${OPSYM[op]} ${b} = ${r}`) dit('répète le calcul');
        if (!new RegExp(`(^|\\D)${gap ? b : r}(\\D|$)`).test(full)) dit('sans la réponse');
        // « 47 + 3 = 50 », « 6 − 2 = 4 dizaines » ; « 52 dizaines = 520 » se relit avec son unité
        for (const m of txt.matchAll(
          /(\d+(?: (?:dizaines?|centaines?))?(?: [+−] \d+(?: (?:dizaines?|centaines?))?)+) = (\d+)(?: (dizaines?|centaines?) = (\d+))?/g
        )) {
          if (val(m[1]) !== +m[2]) dit(m[0]);
          if (m[4] && +m[2] * (m[3][0] === 'd' ? 10 : 100) !== +m[4]) dit(m[0]);
        }
        if (hint === full) dit('l’indice donne la réponse');
      };
    for (const op of ['+', '-'])
      for (const u of OPU[op]) {
        if (u.f)
          for (const k of u.f()) {
            const [a, b] = opSplit(k);
            lire(op, a, b);
          }
        else
          for (let i = 0; i < 1500; i++) {
            const it = opGen(op, u.sk);
            lire(op, it.a, it.b, it.gap);
          }
      }
    return [...new Set(out)];
  });
  if (faux.length)
    throw new Error(`${faux.length} astuces fausses ou vides : ${faux.slice(0, 8).join(' | ')}`);
  const ret = await p.evaluate(() => {
    const t = (op, a, b, g) => [memType(op, a, b, g, {}, -1), errWhy({ op, a, b }, g)];
    return {
      sans: [t('+', 78, 1, 89), t('-', 64, 20, 34), t('+', 47, 20, 57)],
      avec: [t('+', 47, 38, 75), t('-', 43, 8, 45), t('+', 472, 58, 430)]
    };
  });
  if (ret.sans.some(([ty, w]) => ty === 'retenue' || /retenue/.test(w)))
    throw new Error(`une retenue qui n'existe pas : ${JSON.stringify(ret.sans)}`);
  if (ret.avec.some(([ty]) => ty !== 'retenue'))
    throw new Error(`retenue ratée : ${JSON.stringify(ret.avec)}`);
  sansErreur(p);
  await ctx.close();
});

(async () => {
  const { chromium } = playwright();
  const { url, srv } = await serve();
  const b = await chromium.launch({ headless: !process.env.VOIR });
  let ko = 0;
  // plusieurs tests à la fois (chacun dans ses propres contextes : rien de partagé) ; PAR=1 : un par un
  const list = tests.filter(t => !SEUL || SEUL.includes(t.nom)),
    par = Math.max(1, +process.env.PAR || 3);
  let next = 0;
  const one = async t => {
    const t0 = Date.now();
    try {
      await t.fn({ b, url });
      console.log(`  ok    ${t.nom} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      ko++;
      console.log(`  ÉCHEC ${t.nom} : ${(e.stderr || e.stdout || e.message).toString().trim()}`);
      if (process.env.PILE) console.log(e.stack);
    }
  };
  await Promise.all(
    Array.from({ length: par }, async () => {
      while (next < list.length) await one(list[next++]);
    })
  );
  await b.close();
  srv.close();
  console.log(ko ? `\n${ko} test(s) en échec.` : '\nTout est bon.');
  process.exit(ko ? 1 : 0);
})();
