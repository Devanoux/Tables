// La Mosaïque : une grille de la table de multiplication cache une image.
// Chaque calcul juste dévoile une case ; les cases voisines aident (7 × 8 = 7 × 7 + 7) : on apprend les liens
// entre les calculs, pas seulement les réponses. Chaque image finie rejoint l'album (12 tableaux à collectionner).
//
// La grille est un morceau de la table de Pythagore : des tables qui se suivent (lignes) et des nombres qui se suivent
// (colonnes), choisis là où tes calculs sont les plus fragiles.

const TMAX = 15,
  COLS = 5;

// ---------- lien avec l'app Tables : mêmes niveaux de calculs, même série de jours, erreurs dans l'entraînement ----------
function appRecord(a, b, ok, ms) {
  if (!(a >= 1 && b >= 1 && a <= TMAX && b <= TMAX)) return;
  const S = appLoad(),
    T = dkey();
  S.facts = S.facts || {};
  wkLog(S, a, b, ok, ms); // pour le bilan de la semaine
  const f = S.facts[ck(a, b)] || (S.facts[ck(a, b)] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    if (f.up !== T) {
      const lv = ms > 6000 ? Math.max(f.box ?? 0, 1) : Math.min(5, (f.box ?? 0) + 1);
      f.box = lv;
      f.up = T;
      f.next = dkey(IV[lv]);
    }
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = T;
    f.src = 'La Mosaïque';
    f.eday = T;
  }
  appSave(S);
}

// ---------- sauvegarde du jeu : l'album ----------
const SK = 'mosaique-v1';
let ST = { album: {}, done: 0 };
try {
  Object.assign(ST, JSON.parse(localStorage.getItem(SK)) || {});
} catch (e) {}
const saveST = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(ST));
  } catch (e) {}
};
const seen = t => {
  const S = appLoad();
  return !!(S.path && S.path[`t${t}-d`] && S.path[`t${t}-d`].done);
};
function seenMax() {
  let m = 10;
  for (let t = 11; t <= TMAX; t++) if (seen(t)) m = t;
  return m;
}
const gameMax = () => (appLoad().beyond ? TMAX : seenMax());

// ---------- sons ----------
let PREF = { muted: false, noVibe: false };
const up = k => Math.pow(2, Math.min(k, 12) / 12);
const SFX = {
  key: k => tone(620 * up(k * 2), 0.05, 'sine', 0.06, 0),
  del: () => tone(520, 0.06, 'sine', 0.05, 380),
  sel: () => tone(880, 0.05, 'sine', 0.05, 0),
  // une case qui se retourne : un petit « tchic » et une clochette qui monte avec la série
  ok: k => {
    noise(0.08, 0.05, 3200);
    bell(880 * up(k), 0.25, 0.09);
    bell(1320 * up(k), 0.3, 0.06, 0.05);
  },
  bad: () => {
    tone(220, 0.22, 'sine', 0.13, 120);
    tone(165, 0.2, 'triangle', 0.05, 90, 0.04);
  },
  hint: () => {
    bell(1568, 0.25, 0.06);
    bell(2093, 0.3, 0.05, 0.08);
  },
  line: () => arp([784, 988, 1175, 1568], 0.06, 0.3, 0.08),
  win: () => {
    arp([523, 659, 784, 1047], 0.11, 0.3, 0.1);
    [1047, 1319, 1568].forEach(f => bell(f, 0.7, 0.06, 0.48));
  },
  perfect: () => {
    arp([523, 659, 784, 1047], 0.1, 0.3, 0.1);
    arp([1568, 1976, 2637], 0.06, 0.35, 0.07, 0.46);
  }
};
function sfx(n, ...a) {
  if (!soundReady(PREF.muted)) return;
  try {
    SFX[n]?.(...a);
  } catch (e) {}
}
const buzz = ms => vibrate(ms, PREF.noVibe);
function prefs() {
  const A = appLoad();
  PREF = { muted: !!A.muted, noVibe: !!A.noVibe };
}

// ---------- les 12 tableaux de l'album ----------
// chaque tableau : un décor (viewBox 100 × 100) et ton canard habillé pour l'occasion. u = suffixe unique des dégradés.
const duckAt = (k, x = 50, y = 86, s = 1.5) =>
  window.Duck ? `<g transform="translate(${x} ${y}) scale(${s})">${Duck.body(k)}</g>` : '';
const sky = (u, a, b) =>
  `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#sk${u})"/>`;
const stars = (n, seed, col = '#fff') => {
  let s = seed,
    out = '';
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++)
    out += `<circle cx="${(r() * 100).toFixed(1)}" cy="${(r() * 60).toFixed(1)}" r="${(0.4 + r() * 0.9).toFixed(2)}" fill="${col}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  return out;
};
const SCENES = [
  {
    n: 'Au bord du lac',
    d: { c: 'jaune', h: 'paille' },
    bg: u =>
      sky(u, '#8fd0ff', '#e6f6ff') +
      '<circle cx="80" cy="18" r="9" fill="#ffd84d"/><circle cx="80" cy="18" r="13" fill="#ffd84d" opacity=".3"/>' +
      '<path d="M0 58q25-14 50 0t50-4v46H0z" fill="#8fcf6a"/><path d="M0 64q30-10 60 0t40-2v38H0z" fill="#6db54f"/>' +
      '<path d="M0 78h100v22H0z" fill="#4aa3c9"/><path d="M8 84h14M40 90h18M70 85h16" stroke="#bfe8ff" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M90 78V62M93 78V58M87 78V66" stroke="#4f8a3a" stroke-width="1.4"/><ellipse cx="93" cy="58" rx="1.4" ry="3.5" fill="#8a5a2b"/><ellipse cx="90" cy="62" rx="1.4" ry="3.5" fill="#8a5a2b"/>' +
      '<path d="M14 26q4-4 8 0q4-3 6 1h-14z" fill="#fff" opacity=".9"/><path d="M44 14q4-4 8 0q4-3 6 1h-14z" fill="#fff" opacity=".8"/>'
  },
  {
    n: 'Le petit marin',
    d: { c: 'bleu', h: 'marin', n: 'bouee' },
    bg: u =>
      sky(u, '#6ec3ff', '#d6f0ff') +
      '<path d="M0 56h100v44H0z" fill="#2f86c9"/><path d="M0 60q8-4 16 0t16 0 16 0 16 0 16 0 16 0v40H0z" fill="#3c9be0"/>' +
      '<path d="M0 74q8-4 16 0t16 0 16 0 16 0 16 0 16 0v26H0z" fill="#58b3ef"/>' +
      '<path d="M70 52h18l-3 5H73z" fill="#c98f52"/><path d="M79 52V36l8 14z" fill="#fff"/><path d="M78 52V40l-6 10z" fill="#e8504a"/>' +
      '<path d="M18 22q3-3 6 0q3-3 6 0M34 30q2-2 4 0q2-2 4 0" fill="none" stroke="#1f2430" stroke-width="1" stroke-linecap="round"/>' +
      '<circle cx="14" cy="12" r="7" fill="#fff6c2"/>'
  },
  {
    n: 'Le chef cuisinier',
    d: { c: 'orange', h: 'toque', n: 'noeud' },
    bg: u => {
      let t = '';
      for (let y = 0; y < 60; y += 10)
        for (let x = (y / 10) % 2 ? 0 : 10; x < 100; x += 20)
          t += `<rect x="${x}" y="${y}" width="10" height="10" fill="#e6f2ff"/>`;
      return (
        '<rect width="100" height="100" fill="#ffffff"/>' +
        t +
        '<rect y="60" width="100" height="40" fill="#b9814c"/><rect y="60" width="100" height="4" fill="#8a5a2b"/>' +
        '<path d="M8 50h22l-2 10H10z" fill="#5f6878"/><rect x="6" y="47" width="26" height="4" rx="2" fill="#3a3f4c"/>' +
        '<path d="M13 42q-3-4 0-8t0-8M19 42q-3-4 0-8t0-8M25 42q-3-4 0-8t0-8" fill="none" stroke="#c9ced6" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="84" cy="54" r="5" fill="#e8504a"/><circle cx="91" cy="56" r="4" fill="#ffc933"/><circle cx="78" cy="57" r="3.5" fill="#6db54f"/>' +
        '<g opacity=".6"><rect x="70" y="14" width="22" height="16" rx="2" fill="#ffd84d"/><path d="M72 26l5-6 4 4 3-3 6 5" fill="none" stroke="#e07b1f" stroke-width="1.4"/></g>'
      );
    }
  },
  {
    n: 'Vacances à la plage',
    d: { c: 'rose', e: 'soleil' },
    bg: u =>
      sky(u, '#ffd27a', '#fff2c8') +
      '<circle cx="24" cy="30" r="14" fill="#ff9a3d"/><circle cx="24" cy="30" r="20" fill="#ff9a3d" opacity=".25"/>' +
      '<path d="M0 54h100v10H0z" fill="#3ca6d8"/><path d="M0 58q10-3 20 0t20 0 20 0 20 0 20 0" fill="none" stroke="#bfe8ff" stroke-width="1.2"/>' +
      '<path d="M0 64q50-6 100 0v36H0z" fill="#f6d38b"/>' +
      '<path d="M82 92V50" stroke="#8a5a2b" stroke-width="1.6"/><path d="M64 52q18-18 36 0z" fill="#e8504a"/><path d="M76 52q6-17 12 0z" fill="#fff"/>' +
      '<path d="M12 90l3-5 3 5z" fill="#ff8fb8"/><circle cx="30" cy="92" r="2" fill="#fff"/>'
  },
  {
    n: 'Le cowboy du désert',
    d: { c: 'vert', h: 'cowboy', n: 'echarpe' },
    bg: u =>
      sky(u, '#ff8a3d', '#ffd08a') +
      '<circle cx="50" cy="40" r="14" fill="#ffe08a" opacity=".9"/>' +
      '<path d="M0 50h18v-8h14v8h6v50H0z" fill="#c2452f" opacity=".75"/><path d="M70 52h10v-10h12v10h8v48H70z" fill="#c2452f" opacity=".75"/>' +
      '<path d="M0 62q50-8 100 0v38H0z" fill="#e9b26a"/>' +
      '<path d="M14 90V68q0-3 3-3t3 3v22M14 76h-4v-6q0-2 2-2t2 2M20 80h4v-6q0-2 2-2t2 2v8h-8" fill="#4f9a4a" stroke="#2e5714" stroke-width="1"/>' +
      '<path d="M86 92v-12q0-2 2-2t2 2v12" fill="#4f9a4a" stroke="#2e5714" stroke-width="1"/>'
  },
  {
    n: "Le pirate de l'île",
    d: { c: 'jaune', h: 'pirate', e: 'cacheoeil' },
    bg: u =>
      sky(u, '#1e3a6e', '#4a6fb0') +
      '<circle cx="80" cy="16" r="8" fill="#fff6c2"/>' +
      stars(18, 7) +
      '<path d="M0 64h100v36H0z" fill="#183b66"/><path d="M0 68q10-3 20 0t20 0 20 0 20 0 20 0" fill="none" stroke="#4a7fc0" stroke-width="1.2"/>' +
      '<path d="M4 64q10-10 22 0z" fill="#e9c46a"/><path d="M15 58q-1-12 3-18" stroke="#8a5a2b" stroke-width="1.8" fill="none"/><path d="M18 40q-8-2-12 3q6-1 12-3q-4-5-11-5q7 1 11 5q2-7 9-7q-6 3-9 7q8-1 11 4q-6-3-11-4z" fill="#4f9a4a"/>' +
      '<path d="M66 60h28l-4 6H70z" fill="#3a2a1c"/><path d="M80 60V38" stroke="#3a2a1c" stroke-width="1.4"/><path d="M80 40q-10 5 0 16z" fill="#eadfc8"/><path d="M80 38h6l-2 2 2 2h-6" fill="#1f2430"/>'
  },
  {
    n: 'Le viking des neiges',
    d: { c: 'albinos', h: 'viking', e: 'barbe' },
    bg: u =>
      sky(u, '#9fd6ff', '#eaf6ff') +
      '<path d="M0 66l20-30 14 18 18-28 22 32 12-14 14 22v34H0z" fill="#8aa7c8"/><path d="M20 36l-5 8h10zM52 26l-6 9h12zM86 52l-4 6h8z" fill="#fff"/>' +
      '<path d="M0 72q50-10 100 0v28H0z" fill="#f4fbff"/>' +
      stars(16, 3, '#ffffff') +
      '<path d="M10 90l4-12 4 12zM88 92l3-9 3 9z" fill="#3e7a5a"/>'
  },
  {
    n: 'Le sorcier de la tour',
    d: { c: 'violet', h: 'sorcier', n: 'cape' },
    bg: u =>
      sky(u, '#1b1140', '#4a2f8a') +
      stars(30, 11) +
      '<circle cx="20" cy="18" r="9" fill="#fff6c2"/><circle cx="24" cy="15" r="8" fill="#1b1140"/>' +
      '<path d="M78 100V40h-4l9-14 9 14h-4v60z" fill="#2a1d55"/><rect x="81" y="48" width="4" height="6" rx="2" fill="#ffc933"/>' +
      '<path d="M0 82q50-8 100 0v18H0z" fill="#2a1d55"/>' +
      '<path d="M30 30l1 2 2 .3-1.5 1.3.4 2-1.9-1-1.9 1 .4-2-1.5-1.3 2-.3z" fill="#ffc933"/>'
  },
  {
    n: 'Le roi du château',
    d: { c: 'or', h: 'couronne', n: 'medaille' },
    bg: u =>
      sky(u, '#7a1d2e', '#b8344a') +
      '<rect y="0" width="100" height="10" fill="#5c1422"/>' +
      '<path d="M12 10v34l6-5 6 5V10zM76 10v34l6-5 6 5V10z" fill="#ffc933"/><path d="M18 20l2 3h-4zM82 20l2 3h-4z" fill="#7a1d2e"/>' +
      '<path d="M0 70h100v30H0z" fill="#4a3424"/><path d="M38 70h24l8 30H30z" fill="#d7263d"/><path d="M40 70h20" stroke="#ffc933" stroke-width="1.4"/>' +
      '<path d="M32 70V44q0-14 18-14t18 14v26z" fill="#c9a24a" opacity=".55"/>'
  },
  {
    n: "L'astronaute",
    d: { c: 'menthe', h: 'spatial' },
    bg: u =>
      sky(u, '#06081a', '#1c2350') +
      stars(40, 5) +
      '<circle cx="82" cy="22" r="12" fill="#ff9a3d"/><path d="M66 24q16-8 32-2" fill="none" stroke="#ffd08a" stroke-width="2.4"/>' +
      '<circle cx="16" cy="30" r="5" fill="#8db8ff"/>' +
      '<path d="M0 80q50-14 100 0v20H0z" fill="#9aa7b8"/><circle cx="20" cy="88" r="3" fill="#7a8698"/><circle cx="78" cy="86" r="4" fill="#7a8698"/>'
  },
  {
    n: 'La soirée disco',
    d: { c: 'rose', h: 'afro', e: 'etoile' },
    bg: u => {
      let f = '';
      const cols = ['#ff5fa2', '#4f7dff', '#ffc933', '#8ee3c0'];
      for (let x = 0; x < 100; x += 12.5)
        for (let y = 70; y < 100; y += 10)
          f += `<rect x="${x}" y="${y}" width="12.5" height="10" fill="${cols[((x / 12.5 + y / 10) % 4) | 0]}" opacity=".85"/>`;
      return (
        sky(u, '#14082e', '#3a1466') +
        '<path d="M50 14L10 70h12zM50 14L90 70H78zM50 14L44 70h12z" fill="#fff" opacity=".08"/>' +
        '<path d="M50 0v8" stroke="#c9ced6" stroke-width=".8"/><circle cx="50" cy="14" r="7" fill="#c9ced6"/><path d="M43 14h14M50 7v14M45 9l10 10M55 9L45 19" stroke="#fff" stroke-width=".6" opacity=".8"/>' +
        f +
        stars(14, 19, '#ffc933')
      );
    }
  },
  {
    n: 'Le grand arc-en-ciel',
    d: { c: 'arc', h: 'helice', n: 'ailes' },
    bg: u =>
      sky(u, '#9fd6ff', '#fff4fa') +
      ['#ff5f6d', '#ff9a3d', '#ffd84d', '#6dcf6a', '#4f9fe0', '#8a63d2']
        .map(
          (c, i) =>
            `<path d="M${-6 + i * 4} 80A${56 - i * 4} ${56 - i * 4} 0 0 1 ${106 - i * 4} 80" fill="none" stroke="${c}" stroke-width="4"/>`
        )
        .join('') +
      '<path d="M2 82q8-8 18-2q8-8 16 0q6-4 10 2z" fill="#fff"/><path d="M60 84q8-8 18-2q8-8 16 0q6-4 10 2z" fill="#fff"/>' +
      '<path d="M0 86q50-6 100 0v14H0z" fill="#8fcf6a"/>' +
      '<circle cx="12" cy="94" r="2" fill="#ff8fb8"/><circle cx="26" cy="96" r="2" fill="#ffd84d"/><circle cx="84" cy="95" r="2" fill="#c9b0ff"/>'
  }
];
let uid = 0;
const sceneSVG = (i, cls = '') => {
  const S = SCENES[i % SCENES.length],
    u = ++uid;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" class="${cls}" aria-hidden="true">${window.Duck ? Duck.DEFS : ''}${S.bg(u)}${duckAt(S.d)}</svg>`;
};

// ---------- le choix de la grille ----------
// les lignes : des tables qui se suivent ; les colonnes : 5 nombres qui se suivent entre 2 et 10.
// On prend la fenêtre où tes calculs sont les plus fragiles (avec un peu de hasard pour varier).
function weakness(a, b) {
  const f = (appLoad().facts || {})[ck(a, b)];
  const w = !f || f.box == null ? 1.6 : (5 - f.box) * 0.8 + Math.min(f.w || 0, 6) * 0.4;
  return (seen(a) || a <= 2 ? 1 : 0.35) * (seen(b) || b <= 2 ? 1 : 0.6) * w;
}
function pickGrid() {
  const mx = gameMax(),
    nSeen = [...Array(mx - 1)].map((_, i) => i + 2).filter(t => seen(t)).length,
    R = nSeen >= 4 ? 5 : 4, // au tout début, une grille un peu plus petite
    tops = [];
  for (let r0 = 2; r0 + R - 1 <= mx; r0++)
    for (let c0 = 2; c0 + COLS - 1 <= 10; c0++) {
      let s = 0;
      for (let r = r0; r < r0 + R; r++) for (let c = c0; c < c0 + COLS; c++) s += weakness(r, c);
      tops.push({ r0, c0, s: s * (0.75 + Math.random() * 0.5) });
    }
  tops.sort((x, y) => y.s - x.s);
  const g = tops[0];
  return {
    rows: [...Array(R)].map((_, i) => g.r0 + i),
    cols: [...Array(COLS)].map((_, i) => g.c0 + i)
  };
}

// ---------- l'astuce : un voisin déjà trouvé, sinon une stratégie ----------
function hintFor(cell) {
  const { a, b } = cell,
    v = a * b,
    nb = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0]
    ]
      .map(([dr, dc]) => G.cells.find(c => c.r === cell.r + dr && c.c === cell.c + dc && c.done))
      .filter(Boolean);
  if (nb.length) {
    const n = nb[0];
    if (n.a === a) {
      const d = b - n.b;
      return `Voisin : ${a} × ${n.b} = ${n.v}, donc ${a} × ${b} = ${n.v} ${d > 0 ? '+' : '−'} ${a}`;
    }
    const d = a - n.a;
    return `Voisin : ${n.a} × ${b} = ${n.v}, donc ${a} × ${b} = ${n.v} ${d > 0 ? '+' : '−'} ${b}`;
  }
  const m = b,
    t = a; // b : le nombre de la colonne
  const R = {
    2: `le double de ${t}`,
    3: `${t} + ${t} + ${t}`,
    4: `le double du double : ${t} → ${2 * t} → ?`,
    5: `la moitié de ${t} × 10 = ${10 * t}`,
    6: `${t} × 5 + ${t} = ${5 * t} + ${t}`,
    7: `${t} × 5 + ${t} × 2 = ${5 * t} + ${2 * t}`,
    8: `le double, 3 fois : ${t} → ${2 * t} → ${4 * t} → ?`,
    9: `${t} × 10 − ${t} = ${10 * t} − ${t}`,
    10: `${t} suivi d'un 0`
  };
  return `Astuce : ${a} × ${b}, c'est ${R[m] || `${b} × ${a}`}`;
}

// ---------- partie ----------
let G = null,
  clockT = 0;
const show = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const nextScene = () => {
  for (let i = 0; i < SCENES.length; i++) if (!ST.album[i]) return i;
  return (ST.done || 0) % SCENES.length; // album complet : on rejoue les tableaux pour améliorer ses étoiles
};

$('pad').innerHTML =
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('') +
  '<button class="del" data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button>' +
  '<button class="joker" data-k="hint" aria-label="Astuce"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><i id="jk">3</i></button>';
$('pad').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  e.preventDefault();
  key(b.dataset.k);
});
addEventListener('keydown', e => {
  if (!G || !G.playing) return;
  const arrows = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  if (arrows[e.key]) {
    e.preventDefault();
    const [dr, dc] = arrows[e.key],
      c = G.cells.find(x => x.r === G.sel.r + dr && x.c === G.sel.c + dc);
    if (c) select(c);
    return;
  }
  const k = /^[0-9]$/.test(e.key)
    ? e.key
    : e.key === 'Backspace'
      ? 'del'
      : e.key === '?' || e.key === 'h'
        ? 'hint'
        : null;
  if (!k) return;
  e.preventDefault();
  const b = $('pad').querySelector(`[data-k="${k}"]`);
  if (b) {
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 90);
  }
  key(k);
});
$('cells').addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-i]');
  if (!t || !G || !G.playing) return;
  const c = G.cells[+t.dataset.i];
  if (c.done) return;
  sfx('sel');
  select(c);
});

function start(scene) {
  prefs();
  const grid = pickGrid(),
    cells = [];
  grid.rows.forEach((a, r) =>
    grid.cols.forEach((b, c) => cells.push({ a, b, v: a * b, r, c, done: false, err: 0, hint: false }))
  );
  G = {
    scene,
    rows: grid.rows,
    cols: grid.cols,
    cells,
    sel: null,
    input: '',
    errors: 0,
    jokers: 3,
    used: 0,
    streak: 0,
    bestS: 0,
    lines: 0,
    playing: true,
    t0: Date.now(),
    missed: new Map()
  };
  $('over').classList.remove('on');
  show('game');
  $('sceneName').textContent = SCENES[scene % SCENES.length].n;
  const R = grid.rows.length;
  const b = $('board');
  b.style.setProperty('--r', R);
  b.style.setProperty('--c', COLS);
  b.classList.remove('fin');
  $('colH').innerHTML = grid.cols.map((n, i) => `<b data-c="${i}">${n}</b>`).join('');
  $('rowH').innerHTML = grid.rows.map((n, i) => `<b data-r="${i}">${n}</b>`).join('');
  $('pic').innerHTML = sceneSVG(scene, 'pic');
  $('cells').innerHTML = cells
    .map((c, i) => `<button data-i="${i}" class="tile" aria-label="${c.a} × ${c.b}"><span></span></button>`)
    .join('');
  $('jk').textContent = G.jokers;
  $('pad').classList.remove('lock');
  setTip('');
  // on commence par un coin facile : la plus petite table, le plus petit nombre
  select(cells[0]);
  clearInterval(clockT);
  clockT = setInterval(tickClock, 500);
  tickClock();
  renderProg();
}
const secs = () => Math.round((Date.now() - G.t0) / 1000);
function tickClock() {
  if (!G || !G.playing) return;
  $('time').textContent = fmtT(secs());
}
function renderProg() {
  const n = G.cells.filter(c => c.done).length;
  $('cnt').textContent = `${n}/${G.cells.length}`;
}
function setTip(t, cls = '') {
  $('tip').className = 'tip ' + cls;
  $('tip').textContent = t;
}
function select(c) {
  if (!G || c.done) return;
  G.sel = c;
  G.input = '';
  G.tq = performance.now();
  document.querySelectorAll('.tile.sel').forEach(t => t.classList.remove('sel'));
  $('cells').children[G.cells.indexOf(c)].classList.add('sel');
  document.querySelectorAll('#colH b, #rowH b').forEach(h => h.classList.remove('on'));
  $('colH').children[c.c].classList.add('on');
  $('rowH').children[c.r].classList.add('on');
  renderAsk();
  if (!c.err) setTip('');
}
function renderAsk() {
  const c = G.sel;
  $('ask').innerHTML = `${c.a} × ${c.b} = <b class="${G.input ? 'got' : 'want'}">${G.input || '?'}</b>`;
}
function key(k) {
  if (!G || !G.playing || !G.sel || G.wait) return;
  const c = G.sel;
  if (k === 'hint') {
    if (c.hint || !G.jokers) return sfx('del');
    G.jokers--;
    G.used++;
    c.hint = true;
    $('jk').textContent = G.jokers;
    sfx('hint');
    return setTip(hintFor(c), 'hint');
  }
  if (k === 'del') {
    G.input = G.input.slice(0, -1);
    sfx('del');
    return renderAsk();
  }
  if (!G.input && k === '0') return;
  G.input += k;
  sfx('key', G.input.length);
  renderAsk();
  const want = String(c.v);
  if (G.input === want) good(c);
  else if (!want.startsWith(G.input)) bad(c);
}
function good(c) {
  c.done = true;
  G.streak++;
  G.bestS = Math.max(G.bestS, G.streak);
  if (!c.err && !c.hint) appRecord(c.a, c.b, true, performance.now() - G.tq);
  const t = $('cells').children[G.cells.indexOf(c)];
  t.classList.remove('sel', 'bad');
  t.classList.add('done', c.err ? 'was' : 'ok');
  t.querySelector('span').textContent = c.v;
  sfx('ok', G.streak);
  buzz(12);
  $('ask').classList.remove('good');
  void $('ask').offsetWidth;
  $('ask').classList.add('good');
  setTip('');
  // une ligne ou une colonne complète : elle brille
  const row = G.cells.filter(x => x.r === c.r),
    col = G.cells.filter(x => x.c === c.c);
  let line = false;
  for (const set of [row, col])
    if (set.every(x => x.done)) {
      line = true;
      G.lines++;
      set.forEach((x, i) =>
        setTimeout(() => $('cells').children[G.cells.indexOf(x)].classList.add('glow'), i * 50)
      );
    }
  if (line) setTimeout(() => sfx('line'), 140);
  renderProg();
  if (G.cells.every(x => x.done)) return finish();
  // la case suivante : un voisin pas encore trouvé (pour profiter du lien), sinon la première libre
  const nb = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0]
  ]
    .map(([dr, dc]) => G.cells.find(x => x.r === c.r + dr && x.c === c.c + dc && !x.done))
    .find(Boolean);
  G.wait = true;
  setTimeout(() => {
    if (!G) return;
    G.wait = false;
    select(nb || G.cells.find(x => !x.done));
  }, 200);
}
function bad(c) {
  G.errors++;
  G.streak = 0;
  c.err++;
  if (c.err === 1) {
    appRecord(c.a, c.b, false, 0);
    G.missed.set(ck(c.a, c.b), `${Math.min(c.a, c.b)} × ${Math.max(c.a, c.b)} = ${c.v}`);
  }
  sfx('bad');
  buzz([50, 30, 50]);
  const t = $('cells').children[G.cells.indexOf(c)];
  t.classList.remove('bad');
  void t.offsetWidth;
  t.classList.add('bad');
  $('ask').classList.remove('shake');
  void $('ask').offsetWidth;
  $('ask').classList.add('shake');
  G.input = '';
  renderAsk();
  // 1re erreur : une astuce (le voisin si on l'a) ; 2e erreur : la réponse, à taper
  setTip(c.err >= 2 ? `${c.a} × ${c.b} = ${c.v} : tape-le pour le retenir.` : hintFor(c), 'bad');
}
function rating() {
  const p = G.errors + G.used * 0.5;
  return p <= 1 ? 3 : p <= 4 ? 2 : 1;
}
function finish() {
  G.playing = false;
  clearInterval(clockT);
  const t = secs(),
    st = rating(),
    i = G.scene % SCENES.length,
    old = ST.album[i],
    first = !old,
    rec = !old || t < old.t;
  ST.album[i] = { s: Math.max(st, old ? old.s : 0), t: old ? Math.min(old.t, t) : t };
  ST.done = (ST.done || 0) + 1;
  saveST();
  appDay('mosaique');
  const coins = window.Duck ? Duck.earn(4 + st * 2 + (first ? 5 : 0) + Math.min(4, G.lines)) : 0;
  $('pad').classList.add('lock');
  document.querySelectorAll('.tile.sel').forEach(x => x.classList.remove('sel'));
  document.querySelectorAll('#colH b, #rowH b').forEach(h => h.classList.remove('on'));
  setTip('');
  $('ask').innerHTML = `<b class="got">${SCENES[i].n}</b>`;
  setTimeout(() => {
    $('board').classList.add('fin');
    sfx(st === 3 ? 'perfect' : 'win');
  }, 350);
  const all = Object.keys(ST.album).length;
  setTimeout(() => {
    $('resPic').innerHTML = sceneSVG(i);
    $('resT').textContent = first ? 'Nouveau tableau !' : 'Tableau terminé !';
    $('resName').textContent = `${SCENES[i].n} · ${all}/${SCENES.length} dans ton album`;
    $('resStars').innerHTML = [1, 2, 3].map(n => starSVG(n <= st)).join('');
    $('resR').textContent = rec && !first ? `Nouveau record de temps : ${fmtT(t)} !` : '';
    $('resC').innerHTML = coins
      ? `${Duck.coinSVG(18)} +${coins} pièce${coins > 1 ? 's' : ''} pour ton canard`
      : '';
    $('stT').textContent = fmtT(t);
    $('stE').textContent = G.errors;
    $('stJ').textContent = G.used;
    const ms = [...G.missed.values()];
    $('rev').innerHTML = ms.length
      ? `<h3>À revoir</h3><p>Ces calculs reviendront dans ton entraînement.</p><div class="chips">${ms.map(m => `<span>${m}</span>`).join('')}</div>`
      : `<h3>Aucune erreur !</h3><p>Toute la grille du premier coup. Bravo.</p>`;
    $('again').textContent = all >= SCENES.length && first ? 'Rejouer' : 'Tableau suivant';
    $('over').classList.add('on');
  }, 2300);
}
const starSVG = on =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z" fill="${on ? '#F2B53A' : '#E6DCC8'}" stroke="${on ? '#C48619' : '#D3C5A8'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

// ---------- menu et album ----------
function renderMenu() {
  const nx = nextScene(),
    all = Object.keys(ST.album).length;
  $('album').innerHTML = SCENES.map((s, i) => {
    const a = ST.album[i];
    if (a)
      return `<button class="card got" data-sc="${i}" aria-label="${s.n}, ${a.s} étoile${a.s > 1 ? 's' : ''}">${sceneSVG(i)}<span class="st">${[1, 2, 3].map(n => starSVG(n <= a.s)).join('')}</span></button>`;
    if (i === nx)
      return `<button class="card next" data-sc="${i}" aria-label="Tableau suivant"><b>?</b><small>À découvrir</small></button>`;
    return `<div class="card lock" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`;
  }).join('');
  $('albumN').textContent = `${all}/${SCENES.length}`;
  $('play').textContent = all >= SCENES.length ? 'Rejouer un tableau' : `Tableau ${nx + 1} : à découvrir`;
  $('play').dataset.sc = nx;
}
$('album').addEventListener('click', e => {
  const b = e.target.closest('[data-sc]');
  if (b) start(+b.dataset.sc);
});
$('play').addEventListener('click', () => start(+$('play').dataset.sc));
$('again').addEventListener('click', () => start(nextScene()));
function toMenu() {
  G = null;
  clearInterval(clockT);
  $('over').classList.remove('on');
  renderMenu();
  show('menu');
}
$('toMenu').addEventListener('click', toMenu);
$('quit').addEventListener('click', toMenu);

// logo : une petite grille à moitié dévoilée
$('logo').innerHTML =
  `<rect x="4" y="4" width="72" height="72" rx="18" fill="#fff"/><rect x="10" y="10" width="60" height="60" rx="10" fill="#8fd0ff"/><circle cx="54" cy="24" r="7" fill="#ffd84d"/><path d="M10 52q15-10 30 0t30-2v12a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#6db54f"/>${[
    0, 1, 2
  ]
    .map(r =>
      [0, 1, 2]
        .map(c =>
          (r + c) % 2
            ? ''
            : `<rect x="${11 + c * 20}" y="${11 + r * 20}" width="18" height="18" rx="4" fill="#5b4bd6"/><text x="${20 + c * 20}" y="${24.5 + r * 20}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="10" fill="#fff">${[12, 0, 18, 0, 25, 0, 30, 0, 42][r * 3 + c]}</text>`
        )
        .join('')
    )
    .join('')}`;

prefs();
addEventListener('pageshow', prefs);
renderMenu();
