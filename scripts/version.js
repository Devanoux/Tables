// Version de l'app : monte VERSION dans sw.js et vérifie la liste FILES du cache hors ligne.
//
//   npm run version          → vérifie FILES, puis tables-v68 → tables-v69
//   npm run version -- 75    → vérifie FILES, puis tables-v75
//   npm run check:files      → vérifie seulement (ne change rien)
//
// La vérification compare FILES aux fichiers que chargent les pages de l'app (feuilles de style, scripts, icônes,
// polices, images de la présentation de Clash). Le numéro affiché dans Réglages vient du cache : rien d'autre à changer.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGES = [
  'index.html',
  'clash.html',
  'bulles.html',
  'peche.html',
  'phare.html',
  'rectangles.html',
  'cache.html',
  'vraifaux.html',
  'mur.html',
  'operation.html',
  'chasse.html'
];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ce que les pages chargent vraiment
function needed() {
  const out = new Set(['./', ...PAGES.map(p => './' + p)]);
  const add = f => out.add('./' + f.replace(/^\.\//, '').split(/[?#]/)[0]);
  for (const p of PAGES) {
    const h = read(p);
    for (const m of h.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
      if (!/^(https?:|data:|#)/.test(m[1])) add(m[1]);
    }
  }
  // polices déclarées dans les feuilles de style (url(...) relatives au dossier css/)
  for (const f of [...out].filter(f => f.endsWith('.css'))) {
    for (const m of read(f).matchAll(/url\(\s*['"]?(\.\.\/[^'")]+)['"]?\s*\)/g))
      add(path.posix.join('css', m[1]));
  }
  // icônes du manifeste
  for (const i of JSON.parse(read('manifest.webmanifest')).icons || []) add(i.src);
  // images nommées dans le code (img/…)
  const code = [...out]
    .filter(f => f.endsWith('.js'))
    .map(read)
    .join('\n');
  for (const m of code.matchAll(/['"`](img\/[\w.-]+\.(?:webp|png|svg|jpg))['"`]/g)) add(m[1]);
  return out;
}

function check() {
  const sw = read('sw.js');
  const files = [...sw.matchAll(/^\s*'(\.\/[^']*)',?$/gm)].map(m => m[1]);
  const need = needed();
  const missing = [...need].filter(f => !files.includes(f)).sort();
  const absent = files.filter(f => f !== './' && !fs.existsSync(path.join(ROOT, f)));
  const extra = files.filter(f => !need.has(f));
  const dup = files.filter((f, i) => files.indexOf(f) !== i);
  let ok = true;
  if (missing.length) {
    ok = false;
    console.log('Fichiers chargés par les pages mais absents de FILES (sw.js) :\n  ' + missing.join('\n  '));
  }
  if (absent.length) {
    ok = false;
    console.log("Fichiers de FILES qui n'existent pas :\n  " + absent.join('\n  '));
  }
  if (dup.length) {
    ok = false;
    console.log('Fichiers en double dans FILES :\n  ' + dup.join('\n  '));
  }
  if (extra.length)
    console.log('(info) dans FILES sans être chargés directement par une page :\n  ' + extra.join('\n  '));
  if (ok) console.log(`FILES est complet : ${files.length} fichiers.`);
  return ok;
}

const ok = check();
if (process.argv.includes('--check')) process.exit(ok ? 0 : 1);
if (!ok) {
  console.log('\nVersion non changée : corrige FILES dans sw.js, puis relance.');
  process.exit(1);
}
const sw = read('sw.js');
const m = /const VERSION = 'tables-v(\d+)';/.exec(sw);
if (!m) {
  console.log("VERSION introuvable dans sw.js (attendu : const VERSION = 'tables-vNN';)");
  process.exit(1);
}
const arg = process.argv.slice(2).find(a => /^\d+$/.test(a));
const next = arg ? +arg : +m[1] + 1;
if (next <= +m[1]) {
  console.log(`La nouvelle version (${next}) doit être plus grande que l'actuelle (${m[1]}).`);
  process.exit(1);
}
fs.writeFileSync(path.join(ROOT, 'sw.js'), sw.replace(m[0], `const VERSION = 'tables-v${next}';`));
console.log(`Version ${m[1]} → ${next} (sw.js).`);
