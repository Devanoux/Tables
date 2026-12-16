// Relevé de style écran par écran : le filet de sécurité quand on touche au CSS.
//
//   npm run style:ref     → relève le style calculé de chaque élément dans 31 états de l'app
//                           (× 3 opérations × clair et sombre) et le garde dans tests/.style-ref.json
//   (on modifie le CSS)
//   npm run style:check   → refait le relevé et liste les éléments dont le style a changé
//
// Le relevé est fait avec un hasard figé et les animations figées au même instant, pour qu'il soit reproductible. Un état où
// quelque chose change est relevé une deuxième fois avant d'être signalé (une animation peut tomber entre deux images).
// Le fichier de référence dépend du navigateur et de la machine : il n'est pas dans le dépôt (.gitignore).

const fs = require('fs');
const path = require('path');
const { serve, playwright } = require('./serveur');

const REF = path.join(__dirname, '.style-ref.json');
const MODE = process.argv[2];
if (!['ref', 'check'].includes(MODE)) {
  console.log('usage : node tests/style.js ref|check');
  process.exit(2);
}

const STATES = [
  ['home', `go('home')`],
  ['train', `go('train')`],
  ['games', `go('games')`],
  ['stats', `go('stats')`],
  [
    'statsCell',
    `go('stats'); const c=document.querySelector('#heat button, #heat [data-k]'); c && c.click()`
  ],
  ['settings', `go('settings')`],
  ['duck', `go('duck')`],
  [
    'duckSel',
    `go('duck'); document.querySelector('[data-dc="h"]').click(); document.querySelector('[data-di="viking"]').click()`
  ],
  [
    'duckX',
    `go('duck'); document.querySelector('[data-dc="h"]').click(); document.querySelector('[data-di="capitaine"]').click()`
  ],
  ['raceHome', `go('raceHome'); document.querySelectorAll('#raceHome details').forEach(d=>d.open=true)`],
  ['lobby', `go('lobby')`],
  ['learn', `openLearn(2, 0)`],
  ['learnHide', `openLearn(2, 0); $('hideToggle').click()`],
  ['quiz', `startLesson(1)`],
  ['quizType', `startLesson(1); key('4'); key('2')`],
  ['quizBad', `startLesson(1); key('9'); key('9'); key('9'); check()`],
  ['quizGood', `startLesson(1); const it=Q.items[Q.i]; String(opAns(it)).split('').forEach(key); check()`],
  ['result', `startLesson(1); Q.first = 9; finish()`],
  ['resultFail', `startLesson(1); Q.first = 2; finish()`],
  ['lessonSheet', `go('home'); openLesson(0)`],
  ['lessonSheetLock', `go('home'); openLesson(L.length - 1)`],
  ['nameSheet', `askName(true)`],
  ['confirm', `confirmBox('Titre', 'Texte', () => {})`],
  ['race', `startSolo()`, 4200],
  ['raceRun', `startSolo()`, 6500],
  ['wrap0', `openWrap(-1)`],
  ['wrap1', `openWrap(-1); wShow(1)`],
  ['wrap2', `openWrap(-1); wShow(2)`],
  ['wrap3', `openWrap(-1); wShow(3)`],
  ['wrapLast', `openWrap(-1); wShow(WR.list.length - 1)`],
  ['opsl', `$('opSw').click()`]
];

const SETUP = op => `
  const S0 = blank();
  Object.assign(S0, { name: 'Léa', coins: 260, earned: 900, streak: 6, best: 9, lastDay: TODAY(), days: [TODAY()], op: '${op}', dna: 'k3x9a1z', hatch: '2026-01-01' });
  S0.duck = { c: 'bleu', h: 'pirate', e: 'soleil', n: 'echarpe' };
  S0.own = ['c:bleu', 'h:pirate', 'e:soleil', 'n:echarpe', 'h:fleur'];
  localStorage.setItem(KEY, JSON.stringify(S0));
  load();
  L.slice(0, Math.floor(L.length / 3)).forEach((l, i) => (S.path[l.id] = { done: 1, best: [1, 0.9, 0.7][i % 3], bestTime: 40 + i }));
  for (let i = 0; i < 200; i++) {
    const l = L[i % Math.max(1, Math.floor(L.length / 3))];
    const it = uItem(l.type === 'cp' ? 2 : l.t, 'x');
    it.t0 = Date.now() - [800, 4000, 9000][i % 3];
    record(it, i % 5 !== 0, false, i % 2 ? 'Parcours' : 'Bulles');
  }
  save();`;

// dans la page : une empreinte du style calculé de chaque élément (propriétés triées, ::before, ::after…)
const PAGE_FN = () => {
  const h = s => {
    let x = 2166136261;
    for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
    return (x >>> 0).toString(36);
  };
  const pathOf = el => {
    const p = [];
    for (; el && el.nodeType === 1; el = el.parentElement) {
      let i = 0;
      for (let s = el; (s = s.previousElementSibling); ) i++;
      p.unshift(el.localName + (el.id ? '#' + el.id : '') + ':' + i);
    }
    return p.join('>');
  };
  const ser = cs => {
    const o = [];
    for (let i = 0; i < cs.length; i++) o.push(cs[i] + ':' + cs.getPropertyValue(cs[i]));
    return o.sort().join(';');
  };
  // chaque animation au même instant, quelle que soit la vitesse de la machine : une animation finie à sa fin,
  // une animation en boucle à son début
  for (const a of document.getAnimations()) {
    a.pause();
    if (a.effect.getComputedTiming().iterations === Infinity) a.currentTime = 0;
    else a.finish();
  }
  const out = {};
  for (const el of document.querySelectorAll('*')) {
    if (el.id === 'dkDefsG' || el.closest('#dkDefsG')) continue;
    let s = ser(getComputedStyle(el));
    for (const ps of ['::before', '::after']) {
      const c = getComputedStyle(el, ps);
      if (c.content !== 'none') s += ps + '{' + ser(c) + '}';
    }
    if (el.localName === 'li') s += '::marker{' + ser(getComputedStyle(el, '::marker')) + '}';
    if (el.localName === 'input') s += '::placeholder{' + ser(getComputedStyle(el, '::placeholder')) + '}';
    out[pathOf(el)] = h(s);
  }
  return out;
};

async function releve(b, url, op, scheme, only) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
  await ctx.addInitScript(() => {
    let s = 42;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const add = () => {
      const st = document.createElement('style');
      // animations en pause, aucune transition en cours (PAGE_FN les fige ensuite au même instant)
      st.textContent =
        '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}';
      document.documentElement.appendChild(st);
    };
    if (document.documentElement) add();
    else document.addEventListener('readystatechange', add, { once: true });
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); // pas de serveur de jeu en ligne
  const p = await ctx.newPage();
  const res = {};
  for (const [name, code, wait] of STATES.filter(s => !only || only.includes(s[0]))) {
    await p.goto(url + 'index.html');
    await p.evaluate(() => localStorage.clear());
    await p.goto(url + 'index.html');
    await p.waitForTimeout(200);
    await p.evaluate(src => eval(src), SETUP(op)).catch(() => {});
    await p.goto(url + 'index.html');
    await p.waitForTimeout(300);
    await p.evaluate(() => {
      document.querySelectorAll('.sheet.on').forEach(s => s.classList.remove('on'));
      const w = document.getElementById('wrap');
      if (w && !w.hidden && typeof closeWrap === 'function') closeWrap();
    });
    await p.evaluate(src => eval(src), code).catch(() => {});
    await p.waitForTimeout(wait || 900);
    res[`${op}|${scheme}|${name}`] = await p.evaluate(PAGE_FN);
  }
  await ctx.close();
  return res;
}

async function toutRelever(b, url, keys) {
  const jobs = [];
  for (const op of ['x', '+', '-'])
    for (const scheme of ['light', 'dark']) {
      const only = keys && keys.filter(k => k.startsWith(`${op}|${scheme}|`)).map(k => k.split('|')[2]);
      if (!only || only.length) jobs.push(releve(b, url, op, scheme, only));
    }
  return Object.assign({}, ...(await Promise.all(jobs)));
}

function differences(a, b) {
  const out = {};
  for (const st of Object.keys(a)) {
    if (!b[st]) continue;
    const els = new Set([...Object.keys(a[st]), ...Object.keys(b[st])]);
    for (const el of els) if (a[st][el] !== b[st][el]) (out[st] = out[st] || []).push(el);
  }
  return out;
}

(async () => {
  const { chromium } = playwright();
  const { url, srv } = await serve();
  const b = await chromium.launch();
  const t0 = Date.now();
  console.log('Relevé du style (186 états, quelques minutes)…');
  const now = await toutRelever(b, url);
  if (MODE === 'ref') {
    fs.writeFileSync(REF, JSON.stringify(now));
    console.log(
      `Référence gardée : ${Object.keys(now).length} états (${Math.round((Date.now() - t0) / 1000)} s).`
    );
  } else {
    if (!fs.existsSync(REF)) {
      console.log("Pas de référence : lance d'abord `npm run style:ref` (avant de toucher au CSS).");
      process.exit(2);
    }
    const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
    let diff = differences(ref, now);
    if (Object.keys(diff).length) {
      // deuxième relevé des seuls états qui ont bougé : écarte une animation prise au mauvais moment
      const again = await toutRelever(b, url, Object.keys(diff));
      diff = differences(ref, again);
    }
    const n = Object.values(diff).reduce((s, l) => s + l.length, 0);
    const total = Object.values(ref).reduce((s, o) => s + Object.keys(o).length, 0);
    if (!n) console.log(`Style identique : ${total} éléments dans ${Object.keys(ref).length} états.`);
    else {
      console.log(`${n} élément(s) ont changé de style :`);
      for (const [st, els] of Object.entries(diff))
        console.log(`  ${st} (${els.length})\n    ${els.slice(0, 5).join('\n    ')}`);
    }
    process.exitCode = n ? 1 : 0;
  }
  await b.close();
  srv.close();
})();
