// Les dessins des tuiles de l'onglet Jeux (Le Phare, Clash, Bulles, La Pêche), posés au chargement de l'app.
// Canard Race a le sien dans 06-navigation.js (raceArt) parce qu'il porte ton canard.
// Chaque tuile : un <svg class="gart" data-tile="…"> vide dans index.html, rempli ici.

// une bulle de Bulles : le cercle, son reflet, et son nombre (les petites bulles n'en ont pas) ; « on » = la bonne réponse
function tileBubble(cx, cy, r, n, on) {
  const f = v => +v.toFixed(2),
    acc = 'light-dark(#2fa08c, #5fd0b8)';
  const ring = on
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${acc};stroke:${acc}" stroke-width="3px"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:light-dark(#ffffff, #1d4a43);stroke:${acc}" fill-opacity="0.75" stroke-width="3px"/>`;
  const arc = `M${f(cx - 0.55 * r)} ${f(cy - 0.25 * r)}a${f(0.6 * r)} ${f(0.6 * r)} 0 0 1 ${f(0.4 * r)}-${f(0.35 * r)}`;
  const shine = on
    ? `<path d="${arc}" fill="none" stroke="#ffffff" opacity="0.6" stroke-width="2.4px" stroke-linecap="round"/>`
    : `<path d="${arc}" style="stroke:${acc}" fill="none" opacity="0.6" stroke-width="2.4px" stroke-linecap="round"/>`;
  const num =
    n == null
      ? ''
      : `<text x="${cx}" y="${f(cy + 0.34 * r)}" font-size="${f(0.9 * r)}px" style="fill:${on ? 'light-dark(#ffffff, #0b2b25)' : acc};display:block" font-weight="900" text-anchor="middle">${n}</text>`;
  return ring + shine + num;
}

// Rectangles : 3 rangées de 7 coupées en 5 + 2, et le même rectangle tourné (7 rangées de 3) ; le dessin de la
// bannière du jeu (js/rectangles.js, drawArt), resserré pour tenir dans une petite tuile
function tileRect() {
  const ink = 'light-dark(#1c1c1e, #f5f5f7)',
    cells = (x0, y0, rows, cols, cut) => {
      let o = '';
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < cols; k++)
          o += `<rect x="${x0 + k * 15 + (cut && k >= cut ? 7 : 0)}" y="${y0 + r * 15}" width="12.5" height="12.5" rx="3" fill="${cut && k >= cut ? '#ff9f43' : '#ffc933'}"/>`;
      return o;
    },
    t = (x, y, v) =>
      `<text x="${x}" y="${y}" font-size="14px" font-weight="900" text-anchor="middle" style="fill:${ink};display:block">${v}</text>`;
  return (
    cells(84, 52, 3, 7, 5) +
    t(120, 44, 5) +
    t(179.8, 44, 2) +
    t(72, 78, 3) +
    `<path d="M161.3 40v62" stroke-dasharray="4 4" stroke-width="2.5" style="stroke:${ink}" stroke-linecap="round"/>` +
    `<path d="M200 84q12-22 28-6M227.5 69.6L228 78 220 76.5" fill="none" stroke-width="3" style="stroke:${ink}" stroke-linecap="round" stroke-linejoin="round"/>` +
    cells(240, 16, 7, 3)
  );
}
// Le nombre caché : la mare, des nénuphars de 7 en 7, ton canard en route et un « ? » sur le grand bond caché
function tileCache() {
  const ink = 'light-dark(#1c1c1e, #f5f5f7)',
    t = (x, y, v, fs = 14) =>
      `<text x="${x}" y="${y}" font-size="${fs}px" font-weight="900" text-anchor="middle" style="fill:${ink};display:block">${v}</text>`,
    arc = (d, w) =>
      `<path d="${d}" fill="none" stroke-width="${w}" stroke-dasharray="3 4" stroke-linecap="round" style="stroke:${ink}" opacity=".7"/>`;
  return (
    `<path d="M0 96q30-8 60 0t60 0 60 0 60 0 60 0 60 0V134H0z" style="fill:light-dark(#a9e0d3, #1d4a44)"/>` +
    [80, 122, 164, 280].map(x => `<ellipse cx="${x}" cy="100" rx="15" ry="5.5" fill="#5cbf6a"/>`).join('') +
    t(80, 122, 0) +
    t(122, 122, 7) +
    t(164, 122, 14) +
    t(280, 122, 56) +
    arc('M80 92Q101 64 122 92M122 92Q143 64 164 92', 2.2) +
    arc('M164 92Q222 22 280 92', 2.8) +
    t(222, 50, '?', 26) +
    `${Duck.DEFS}<g transform="translate(164 96) scale(.6)">${Duck.body(Duck.skin())}</g>`
  );
}
// Vrai ou faux express : une carte juste tamponnée ✓ et une carte piège tamponnée ✗ (la bannière du jeu, en petit)
function tileVf() {
  const ink = 'light-dark(#1c1c1e, #f5f5f7)',
    card = (x, r, q, v, ok) =>
      `<g transform="translate(${x} 52) rotate(${r})"><rect x="-46" y="0" width="92" height="66" rx="12" style="fill:light-dark(#ffffff, #000000)"/>` +
      `<text x="0" y="27" font-size="16px" font-weight="900" text-anchor="middle" style="fill:${ink};display:block">${q}</text>` +
      `<text x="0" y="54" font-size="20px" font-weight="900" text-anchor="middle" style="fill:${ink};display:block">= ${v}</text>` +
      `<g transform="translate(36 2) rotate(-14)"><circle r="14" fill="${ok ? '#34c068' : '#ef5a4c'}"/>` +
      `<path d="${ok ? 'M-6 0l4 4 8-9' : 'M-5-5l10 10M5-5l-10 10'}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  return card(126, -5, '7 × 8', 56, true) + card(234, 5, '7 × 8', 63, false);
}
// Le mur : deux lignes de briques (les tables de 6 et de 7), une case vide et la brique 35 qui arrive
function tileMur() {
  let o = '';
  const v = [
    [12, 18, 24, 30],
    [14, 21, 28, 35]
  ];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 4; c++) {
      const x = 70 + c * 42,
        y = 56 + r * 36;
      o +=
        r === 1 && c === 3
          ? `<rect x="${x}" y="${y}" width="38" height="31" rx="6" fill="none" stroke-width="2.4" stroke-dasharray="5 4" style="stroke:light-dark(#d9a37f, #a0704f)"/>`
          : `<rect x="${x}" y="${y}" width="38" height="31" rx="6" style="fill:light-dark(#f6c6a8, #6b4330)"/><text x="${x + 19}" y="${y + 21}" font-size="15px" font-weight="900" text-anchor="middle" style="fill:light-dark(#5a2e14, #f7dcc8);display:block">${v[r][c]}</text>`;
    }
  return (
    o +
    `<g transform="translate(240 22) rotate(-10)"><rect x="0" y="0" width="38" height="31" rx="6" fill="#ffc933"/><text x="19" y="21" font-size="15px" font-weight="900" text-anchor="middle" fill="#1c1c1e">35</text></g>`
  );
}
// Quelle opération ? : une boîte de 6 œufs et les quatre boutons d'opération, le × choisi
function tileQop() {
  const btn = (x, y, t, c, on) =>
    `<g transform="translate(${x} ${y})"><rect x="-18" y="-18" width="36" height="36" rx="10" fill="${c}"${on ? ' stroke="#1c1c1e" stroke-width="3"' : ''}/>` +
    `<text y="8" font-size="23px" font-weight="900" text-anchor="middle" fill="#1c1c1e">${t}</text></g>`;
  let o = `<rect x="92" y="58" width="84" height="56" rx="12" style="fill:light-dark(#ffffff, #000000)"/>`;
  for (let i = 0; i < 6; i++)
    o += `<ellipse cx="${106 + (i % 3) * 28}" cy="${74 + Math.floor(i / 3) * 24}" rx="8" ry="10" style="fill:light-dark(#f3dfc1, #e9d3b0)"/>`;
  return (
    o +
    btn(206, 68, '+', '#7fd6a0') +
    btn(248, 68, '−', '#9cc2ff') +
    btn(206, 108, '×', '#ffc933', true) +
    btn(248, 108, '÷', '#c7a6f7')
  );
}
// La chasse au nombre : la cible 24 et deux de ses rectangles, 3 × 8 et 4 × 6
function tileChasse() {
  const grid = (x, y, r, c, f) => {
    let o = '';
    for (let i = 0; i < r; i++)
      for (let j = 0; j < c; j++)
        o += `<rect x="${x + j * 9}" y="${y + i * 9}" width="8" height="8" rx="1.5" fill="${f}"/>`;
    return o;
  };
  return (
    `<circle cx="128" cy="86" r="32" fill="none" stroke-width="6" style="stroke:light-dark(#f2b84b, #b98420)"/>` +
    `<circle cx="128" cy="86" r="23" style="fill:light-dark(#ffffff, #000000)"/>` +
    `<text x="128" y="95" font-size="25px" font-weight="900" text-anchor="middle" style="fill:light-dark(#5a3d0a, #f7e4bd);display:block">24</text>` +
    grid(178, 56, 3, 8, '#f58f6b') +
    grid(178, 90, 4, 6, '#6bb8f5')
  );
}

const TILES = {
  qop: tileQop(),
  chasse: tileChasse(),
  mur: tileMur(),
  rect: tileRect(),
  cache: tileCache(),
  vf: tileVf(),
  // la nuit, des étoiles, le phare rayé et son faisceau
  phare:
    [
      [24, 20, 1.6],
      [70, 44, 1.1],
      [112, 14, 1.3],
      [150, 52, 1],
      [196, 22, 1.5],
      [40, 70, 1],
      [338, 64, 1.2],
      [214, 60, 1]
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/>`)
      .join('') +
    `
    <defs>
    <linearGradient id="gtBeam" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#FFF3B0" stop-opacity=".85"/>
    <stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></linearGradient>
    <radialGradient id="gtGlow">
    <stop offset="0" stop-color="#FFE27A" stop-opacity=".8"/>
    <stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient></defs>
    <path d="M262 39L380 6V72Z" fill="url(#gtBeam)"/>
    <circle cx="262" cy="39" r="26" fill="url(#gtGlow)"/>
    <path d="M224 134q8-20 28-20h22q20 0 28 20z" fill="#2a3552"/>
    <g transform="translate(262 122) scale(.62)">
    <polygon points="-20,0 20,0 12,-110 -12,-110" fill="#F4EFE3"/>
    <polygon points="-20,0 20,0 18.4,-22 -18.4,-22" fill="#E8504A"/>
    <polygon points="-16.8,-44 16.8,-44 15.2,-66 -15.2,-66" fill="#E8504A"/>
    <polygon points="-13.6,-88 13.6,-88 12,-110 -12,-110" fill="#E8504A"/>
    <polygon points="-20,0 20,0 12,-110 -12,-110" fill="none" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="-17" y="-114" width="34" height="5" rx="2" fill="#1f2a44"/>
    <rect x="-11" y="-134" width="22" height="20" rx="3" fill="#FFE27A" stroke="#1f2a44" stroke-width="2.5"/>
    <circle cx="0" cy="-124" r="6" fill="#fff"/>
    <path d="M-14-134l14-12 14 12z" fill="#E8504A" stroke="#1f2a44" stroke-width="2.5" stroke-linejoin="round"/></g>
    <g transform="translate(300 114) scale(.42)">
    <g>
    <ellipse cx="-4" cy="-.8" rx="3.3" ry="1.8" fill="#FF9A3D"/>
    <ellipse cx="5.6" cy="-.8" rx="3.3" ry="1.8" fill="#FF9A3D"/>
    <path d="M10.5-9C11-1.5 4 0 0 0-8 0-12.5-3-12.5-9-12.5-12-13-15-14-17.5Q-12.5-19.3-10.5-18C-8-16.4-6-15.8-3.5-15.5 3-17 10-15 10.5-9Z" fill="#FFD23F" stroke="#6B4300" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M-7.5-10Q-2-14.5 2.5-9.5Q-2-6.5-7.5-10Z" fill="#F0A500" opacity=".55"/>
    <circle cx="4.2" cy="-21.5" r="7.7" fill="#FFD23F" stroke="#6B4300" stroke-width=".9"/>
    <ellipse cx="1.6" cy="-25.9" rx="2.4" ry="1.3" fill="#fff" opacity="0.55"/>
    <path d="M9.4-22.1C13.7-24.1 16.8-22.3 16.2-20.1 15.6-17.9 11.7-17.1 9.2-18.5Z" fill="#FF9A3D" stroke="#C2611C" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M10.2-20.2Q13.2-19.3 15.8-20.3" fill="none" stroke="#C2611C" stroke-width=".7"/>
    <ellipse cx="6.5" cy="-23.1" rx="2.7" ry="3.1" fill="#fff"/>
    <ellipse cx="7.1" cy="-22.8" rx="1.9" ry="2.3" fill="#14171F"/>
    <circle cx="6.6" cy="-23.7" r=".8" fill="#fff"/>
    <circle cx="7.7" cy="-21.9" r=".4" fill="#fff"/>
    <ellipse cx="5" cy="-18.5" rx="2" ry="1.2" fill="#FF788C" opacity=".55"/>
    <path d="M3.7-28.5Q4.7-32 6.8-31.1" fill="none" stroke="#F0A500" stroke-width="1.3" stroke-linecap="round"/></g></g>
    <path d="M0 116q22-9 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" fill="#2f6fd0"/>
    <path d="M0 124q22-8 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" fill="#244f9e"/>
    `,
  // une plage, deux châteaux de sable et les canards qui s'affrontent
  clash: `
    <path transform="translate(92 18) scale(0.9)" d="M0 10a8 8 0 0 1 8-8 10 10 0 0 1 18-1 8 8 0 0 1 10 9z" style="fill:light-dark(#ffffff, #ffffff1f)"/>
    <path transform="translate(244 30) scale(0.7)" d="M0 10a8 8 0 0 1 8-8 10 10 0 0 1 18-1 8 8 0 0 1 10 9z" style="fill:light-dark(#ffffff, #ffffff1f)"/>
    <path d="M0 108Q90 98 180 106T358 102V134H0Z" style="fill:light-dark(#f7e2b4, #4a3a1d)"/>
    <g transform="translate(46 0)">
    <path d="M-28 86v-6h7v6h7v-6h7v6h7v-6h7v6h7v-6h7v6h7V118H-28Z" fill="#ebcb8b"/>
    <path d="M-12 60v-6h7v6h7v-6h7v6h7V86H-12Z" fill="#f2d69c"/>
    <path d="M-28 112h56v6h-56z" fill="#d9b26c"/>
    <path d="M-6 118v-12a6 6 0 0 1 12 0v12z" fill="#a87c3e"/>
    <circle cx="-17" cy="98" r="2.6" fill="#c79a55"/>
    <circle cx="17" cy="98" r="2.6" fill="#c79a55"/>
    <path d="M0 54V28" stroke="#8a6a3a" stroke-width="2.2px" stroke-linecap="round" fill="#000000"/>
    <path d="M0 29l17 6l-17 6z" fill="#ffd23f" stroke="#ffffff" stroke-width="1.4px" stroke-linejoin="round"/></g>
    <g transform="translate(312 0)">
    <path d="M-28 86v-6h7v6h7v-6h7v6h7v-6h7v6h7v-6h7v6h7V118H-28Z" fill="#ebcb8b"/>
    <path d="M-12 60v-6h7v6h7v-6h7v6h7V86H-12Z" fill="#f2d69c"/>
    <path d="M-28 112h56v6h-56z" fill="#d9b26c"/>
    <path d="M-6 118v-12a6 6 0 0 1 12 0v12z" fill="#a87c3e"/>
    <circle cx="-17" cy="98" r="2.6" fill="#c79a55"/>
    <circle cx="17" cy="98" r="2.6" fill="#c79a55"/>
    <path d="M0 54V28" stroke="#8a6a3a" stroke-width="2.2px" stroke-linecap="round" fill="#000000"/>
    <path d="M0 29l-17 6l17 6z" fill="#3a3f4c" stroke="#ffffff" stroke-width="1.4px" stroke-linejoin="round"/></g>
    <g transform="translate(148 110) scale(1.12)">
    <g>
    <ellipse cx="-4" cy="-.8" rx="3.3" ry="1.8" fill="#ff9a3d"/>
    <ellipse cx="5.6" cy="-.8" rx="3.3" ry="1.8" fill="#ff9a3d"/>
    <path d="M10.5-9C11-1.5 4 0 0 0-8 0-12.5-3-12.5-9-12.5-12-13-15-14-17.5Q-12.5-19.3-10.5-18C-8-16.4-6-15.8-3.5-15.5 3-17 10-15 10.5-9Z" fill="#ffd23f" stroke="#6b4300" stroke-width="0.9px" stroke-linejoin="round"/>
    <path d="M-7.5-10Q-2-14.5 2.5-9.5Q-2-6.5-7.5-10Z" fill="#f0a500" opacity="0.55"/>
    <circle cx="4.2" cy="-21.5" r="7.7" fill="#ffd23f" stroke="#6b4300" stroke-width="0.9px"/>
    <ellipse cx="1.6" cy="-25.9" rx="2.4" ry="1.3" fill="#ffffff" opacity="0.55"/>
    <path d="M9.4-22.1C13.7-24.1 16.8-22.3 16.2-20.1 15.6-17.9 11.7-17.1 9.2-18.5Z" fill="#ff9a3d" stroke="#c2611c" stroke-width="0.7px" stroke-linejoin="round"/>
    <path d="M10.2-20.2Q13.2-19.3 15.8-20.3" fill="none" stroke="#c2611c" stroke-width="0.7px"/>
    <ellipse cx="6.5" cy="-23.1" rx="2.7" ry="3.1" fill="#ffffff"/>
    <ellipse cx="7.1" cy="-22.8" rx="1.9" ry="2.3" fill="#14171f"/>
    <circle cx="6.6" cy="-23.7" r=".8" fill="#ffffff"/>
    <circle cx="7.7" cy="-21.9" r=".4" fill="#ffffff"/>
    <ellipse cx="5" cy="-18.5" rx="2" ry="1.2" fill="#ff788c" opacity="0.55"/>
    <path d="M3.7-28.5Q4.7-32 6.8-31.1" fill="none" stroke="#f0a500" stroke-width="1.3px" stroke-linecap="round"/></g></g>
    <g transform="translate(210 110) scale(1.12)">
    <g transform="scale(-1,1)">
    <ellipse cx="-4" cy="-.8" rx="3.3" ry="1.8" fill="#ff9a3d"/>
    <ellipse cx="5.6" cy="-.8" rx="3.3" ry="1.8" fill="#ff9a3d"/>
    <path d="M10.5-9C11-1.5 4 0 0 0-8 0-12.5-3-12.5-9-12.5-12-13-15-14-17.5Q-12.5-19.3-10.5-18C-8-16.4-6-15.8-3.5-15.5 3-17 10-15 10.5-9Z" fill="#3a3f4c" stroke="#0b0d12" stroke-width="0.9px" stroke-linejoin="round"/>
    <path d="M-7.5-10Q-2-14.5 2.5-9.5Q-2-6.5-7.5-10Z" fill="#1c1f27" opacity="0.55"/>
    <circle cx="4.2" cy="-21.5" r="7.7" fill="#3a3f4c" stroke="#0b0d12" stroke-width="0.9px"/>
    <ellipse cx="1.6" cy="-25.9" rx="2.4" ry="1.3" fill="#ffffff" opacity="0.55"/>
    <path d="M9.4-22.1C13.7-24.1 16.8-22.3 16.2-20.1 15.6-17.9 11.7-17.1 9.2-18.5Z" fill="#ff9a3d" stroke="#c2611c" stroke-width="0.7px" stroke-linejoin="round"/>
    <path d="M10.2-20.2Q13.2-19.3 15.8-20.3" fill="none" stroke="#c2611c" stroke-width="0.7px"/>
    <ellipse cx="6.5" cy="-23.1" rx="2.7" ry="3.1" fill="#ffffff"/>
    <ellipse cx="7.1" cy="-22.8" rx="1.9" ry="2.3" fill="#14171f"/>
    <circle cx="6.6" cy="-23.7" r=".8" fill="#ffffff"/>
    <circle cx="7.7" cy="-21.9" r=".4" fill="#ffffff"/>
    <ellipse cx="5" cy="-18.5" rx="2" ry="1.2" fill="#ff788c" opacity="0.55"/>
    <path d="M3.7-28.5Q4.7-32 6.8-31.1" fill="none" stroke="#1c1f27" stroke-width="1.3px" stroke-linecap="round"/>
    <path d="M-3.2-27.8L11.8-20.4M-3-21.6L4-23.4" stroke="#1f232d" stroke-width="0.9px" fill="#000000"/>
    <ellipse cx="6.9" cy="-23.1" rx="3.3" ry="3.5" fill="#1f232d"/>
    <path d="M5.6-25.2q1.2-.6 2.2.2" stroke="#ffffff" stroke-width="0.5px" opacity="0.5" fill="none"/></g></g>
    <path d="M179 70l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3z" fill="#ff8a3d" stroke="#ffffff" stroke-width="1.6px" stroke-linejoin="round"/>
    <rect x="129" y="31" width="38" height="24" rx="12" fill="#ffd23f" stroke="#ffffff" stroke-width="2px"/>
    <text x="148" y="48" fill="#6b4300" style="display:block" font-weight="900" font-size="15px" text-anchor="middle">56</text>
    <rect x="191" y="31" width="38" height="24" rx="12" fill="#3a3f4c" stroke="#ffffff" stroke-width="2px"/>
    <text x="210" y="48" fill="#ffffff" style="display:block" font-weight="900" font-size="15px" text-anchor="middle">42</text>
    <path d="M0 122q22-6 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" style="fill:light-dark(#9ad6f2, #2a5f86)"/>
    <path d="M0 128q22-5 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" style="fill:light-dark(#6cbbe6, #1f4a6b)"/>
  `,
  // des bulles qui portent des réponses ; la pleine est la bonne
  bulles: [
    [57, 48, 34, 48],
    [143, 30, 26, 54],
    [222, 56, 40, 56, true],
    [308, 32, 28, 63],
    [294, 98, 22, 42],
    [107, 96, 16],
    [186, 12, 8],
    [24, 12, 8]
  ]
    .map(b => tileBubble(...b))
    .join(''),
  // des poissons numérotés sous l'eau
  peche: `
    <path d="M0 64q22-9 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" style="fill:light-dark(#ffd3b8, #5a3424)"/>
    <path d="M0 92q22-8 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0V134H0Z" style="fill:light-dark(#ffc29c, #6b3e2b)"/>
    <path d="M318 0V36q0 8-7 7" style="stroke:light-dark(#8a5a2b, #c9a27e)" fill="none" stroke-width="2px" stroke-linecap="round"/>
    <circle cx="179" cy="32" r="25" style="fill:light-dark(#ffffff, #1c1c1e)"/>
    <text x="179" y="41" font-size="24px" style="fill:light-dark(#1c1c1e, #f5f5f7);display:block" font-weight="900" text-anchor="middle">36</text>
    <g transform="translate(14 54) scale(0.78 0.78)">
    <path fill="#e07b1f" d="M18 31L1 12q5 19 0 38z"/>
    <path fill="#e07b1f" d="M36 11q14-14 30-1z"/>
    <path fill="#e07b1f" d="M46 51q8 11 17 1z"/>
    <ellipse fill="#ff9f43" cx="51" cy="31" rx="37" ry="23"/>
    <circle cx="80" cy="24" r="4.6" fill="#ffffff"/>
    <circle cx="81" cy="24" r="2.6" fill="#1f2430"/></g>
    <circle cx="53.78" cy="78.18" r="20.6" style="stroke:light-dark(#e8743d, #ff9f63)" fill="none" opacity="0.3" stroke-width="4px"/>
    <circle cx="53.78" cy="78.18" r="15.6" style="fill:light-dark(#e8743d, #ff9f63)"/>
    <text x="53.78" y="83.8" font-size="15.6px" style="fill:light-dark(#ffffff, #2b1408);display:block" font-weight="900" text-anchor="middle">4</text>
    <g transform="translate(286 70) scale(-0.72 0.72)">
    <path fill="#d9534a" d="M18 31L1 12q5 19 0 38z"/>
    <path fill="#d9534a" d="M36 11q14-14 30-1z"/>
    <path fill="#d9534a" d="M46 51q8 11 17 1z"/>
    <ellipse fill="#ff7a6b" cx="51" cy="31" rx="37" ry="23"/>
    <circle cx="80" cy="24" r="4.6" fill="#ffffff"/>
    <circle cx="81" cy="24" r="2.6" fill="#1f2430"/></g>
    <circle cx="250.72" cy="92.32" r="19.4" style="stroke:light-dark(#e8743d, #ff9f63)" fill="none" opacity="0.3" stroke-width="4px"/>
    <circle cx="250.72" cy="92.32" r="14.4" style="fill:light-dark(#e8743d, #ff9f63)"/>
    <text x="250.72" y="97.5" font-size="14.4px" style="fill:light-dark(#ffffff, #2b1408);display:block" font-weight="900" text-anchor="middle">9</text>
    <g transform="translate(320 4) scale(-0.5 0.5)">
    <path fill="#e0a800" d="M18 31L1 12q5 19 0 38z"/>
    <path fill="#e0a800" d="M36 11q14-14 30-1z"/>
    <path fill="#e0a800" d="M46 51q8 11 17 1z"/>
    <ellipse fill="#ffc933" cx="51" cy="31" rx="37" ry="23"/>
    <circle cx="80" cy="24" r="4.6" fill="#ffffff"/>
    <circle cx="81" cy="24" r="2.6" fill="#1f2430"/></g>
    <circle cx="295.5" cy="19.5" r="10" fill="#ffffff"/>
    <text x="295.5" y="23.1" font-size="10px" style="display:block" fill="#1c1c1e" font-weight="900" text-anchor="middle">7</text>
    <g transform="translate(104 96) scale(0.42 0.42)">
    <path fill="#e0a800" d="M18 31L1 12q5 19 0 38z"/>
    <path fill="#e0a800" d="M36 11q14-14 30-1z"/>
    <path fill="#e0a800" d="M46 51q8 11 17 1z"/>
    <ellipse fill="#ffc933" cx="51" cy="31" rx="37" ry="23"/>
    <circle cx="80" cy="24" r="4.6" fill="#ffffff"/>
    <circle cx="81" cy="24" r="2.6" fill="#1f2430"/></g>
    <circle cx="125.42" cy="109.02" r="8.4" fill="#ffffff"/>
    <text x="125.42" y="112.0" font-size="8.4px" style="display:block" fill="#1c1c1e" font-weight="900" text-anchor="middle">6</text>
  `
};
document.querySelectorAll('.gart[data-tile]').forEach(s => (s.innerHTML = TILES[s.dataset.tile]));
