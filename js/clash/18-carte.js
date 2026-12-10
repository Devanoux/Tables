// La grande carte du mode histoire (plateau de 40 cases en SVG) et la fiche d'un niveau.

let SEL = 1;
const starSVG = on =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#FFC933' : '#ffffff99'}" stroke="${on ? '#C48619' : '#0000002a'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const foeIcon = (k, vb = '-17 -43 36 45') =>
  `<svg viewBox="${vb}" aria-hidden="true">${Duck.DEFS}${Duck.body(k, true)}</svg>`;
const prizeName = pz => {
  const it = Duck.CAT.find(x => x[0] === pz[0])[2][pz[1]];
  return it ? it.n : '';
};
const hasPrize = pz => Duck.owns(pz[0], pz[1]);
function stTotal() {
  return Object.values(ST.story.stars).reduce((a, b) => a + b, 0);
}
// ---------- la grande carte : un plateau avec 4 secteurs ; ton canard avance d'une case à chaque victoire ----------
const WM = { W: 400, SH: 560, TOP: 150, BOT: 40 },
  WMH = WM.TOP + 4 * WM.SH + WM.BOT;
const TPL = [
  [80, 505],
  [165, 525],
  [255, 500],
  [330, 440],
  [255, 375],
  [150, 350],
  [72, 290],
  [110, 210],
  [205, 180],
  [300, 115]
];
const secTop = s => WMH - WM.BOT - (s + 1) * WM.SH,
  mx = (s, x) => (s % 2 ? WM.W - x : x);
function sqPos(l) {
  if (l > LMAX) return [220, 78];
  const s = ((l - 1) / 10) | 0,
    [x, y] = TPL[(l - 1) % 10];
  return [mx(s, x), secTop(s) + y];
}
// ton canard se pose juste au-dessus de sa case (le numéro reste lisible)
function tokPos(l) {
  const [x, y] = sqPos(l);
  return [x, y - (l > LMAX ? 22 : lvInfo(l).boss ? 30 : 16)];
}
const WS = [
  {
    land: '#F6DDA0',
    cliff: '#D9A85E',
    top: '#8FD46A',
    topC: '#D9A24E',
    patch: '#A6E07C',
    trail: '#FFF4D8',
    trailE: '#C9A266'
  },
  {
    land: '#E4F0FA',
    cliff: '#93B8D8',
    top: '#FFFFFF',
    topC: '#B3CDE4',
    patch: '#EEF6FD',
    trail: '#CFE6F7',
    trailE: '#7FAED3'
  },
  {
    land: '#FFD6E2',
    cliff: '#E07C9E',
    top: '#FFF1D6',
    topC: '#E9B98A',
    patch: '#FFE6EE',
    trail: '#FFFFFF',
    trailE: '#F07FA3'
  },
  {
    land: '#FFFFFF',
    cliff: '#B9AFE8',
    top: '#F7F5FF',
    topC: '#D6CEF7',
    patch: '#FFFFFF',
    trail: '#FFE08A',
    trailE: '#E0A800'
  }
];
let wmSeed = 1;
const wr = () => (wmSeed = (wmSeed * 16807) % 2147483647) / 2147483647;
// une île aux bords irréguliers (super-ellipse bruitée, lissée)
function blob(cx, cy, rx, ry, amp, n = 36) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      c = Math.cos(a),
      s = Math.sin(a),
      e = 0.42,
      k = 1 + ((wr() - 0.5) * amp) / Math.min(rx, ry);
    p.push([cx + Math.sign(c) * Math.abs(c) ** e * rx * k, cy + Math.sign(s) * Math.abs(s) ** e * ry * k]);
  }
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = p[i],
      b = p[(i + 1) % n],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d +=
      (i ? '' : `M${((p[n - 1][0] + a[0]) / 2).toFixed(1)} ${((p[n - 1][1] + a[1]) / 2).toFixed(1)}`) +
      `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return { d: d + 'Z', p };
}
// ----- les décors de la carte (petits dessins SVG) -----
const S_ = {
  palm: (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="1" rx="11" ry="3" fill="#0002"/><path d="M0 0Q-3-14 3-26" stroke="#9B7043" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[
      0, 1, 2, 3, 4, 5
    ]
      .map(i => {
        const a = (i / 6) * 6.28 + 0.3,
          ex = 3 + Math.cos(a) * 14,
          ey = -26 + Math.sin(a) * 7 + 5;
        return `<path d="M3-26Q${(3 + ex) / 2 - Math.sin(a) * 4} ${(-26 + ey) / 2 - 6} ${ex} ${ey}Q${(3 + ex) / 2} ${(-26 + ey) / 2} 3-26" fill="${i % 2 ? '#3F9A4A' : '#5BB85E'}"/>`;
      })
      .join('')}</g>`,
  parasol: (x, y, col) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="5" cy="3" rx="13" ry="5" fill="#0002"/><path d="M0 2v-12" stroke="#8A6A44" stroke-width="1.6"/><path d="M-13-8a13 8 0 0 1 26 0z" fill="${col}"/><path d="M-6.5-14.5L0-8M6.5-14.5L0-8M0-16v8" stroke="#fff" stroke-width="2.2" opacity=".9"/><rect x="10" y="-2" width="16" height="9" rx="1.5" fill="#fff" transform="rotate(14 10 -2)"/><path d="M13-1.3v9M17-.3v9M21 .7v9" stroke="${col}" stroke-width="2" transform="rotate(14 10 -2)"/></g>`,
  ship: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="6" rx="44" ry="15" fill="#5BC0EB"/><ellipse cx="0" cy="6" rx="44" ry="15" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-30-2h60l-8 13h-44z" fill="#8E5A2E" stroke="#5E3A1A" stroke-width="1.2"/><path d="M-30-2h60" stroke="#C9A266" stroke-width="2"/><path d="M-4-2v-38" stroke="#5E3A1A" stroke-width="2.4"/><path d="M-3-38q16 6 0 13zM-3-22q20 6 0 15z" fill="#F4EEE0" stroke="#C9BFA8"/><circle cx="5" cy="-19" r="3" fill="#2B2F3A"/><path d="M-4-40h-10l3 3-3 3h10z" fill="#2B2F3A"/></g>`,
  tower: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="2" rx="14" ry="4" fill="#0002"/><path d="M-8 0l3-34h10l3 34z" fill="#fff"/><path d="M-7.2-9h14.4l-.6-7H-6.6zM-5.6-25h11.2l-.5-6H-5.1z" fill="#E8504A"/><rect x="-7" y="-41" width="14" height="7" rx="2" fill="#FFE38A" stroke="#C48619"/><path d="M-9-41h18l-9-8z" fill="#E8504A"/><path d="M7-38l22-8v14z" fill="#FFF6B0" opacity=".6"/></g>`,
  mountain: (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0L-14-52 6-26 18-40 48 0z" fill="#8FA9C4"/><path d="M-14-52L-4-36-10-32-16-38-22-34zM18-40l9 14-6-2-4 4-6-6z" fill="#fff"/><path d="M-14-52L6-26 0 0h-46z" fill="#7895B3" opacity=".55"/></g>`,
  pine: (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="9" ry="2.6" fill="#0002"/><rect x="-1.6" y="-6" width="3.2" height="6" fill="#7A5228"/><path d="M-11-5L0-20 11-5zM-9-13L0-27 9-13zM-6-21L0-33 6-21z" fill="#2E8B57"/><path d="M-4-17L0-20 4-17 0-16zM-3-25L0-27 3-25 0-24zM-3-31L0-33 3-31z" fill="#fff"/></g>`,
  igloo: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="3" cy="2" rx="22" ry="5" fill="#0002"/><path d="M-20 0a20 17 0 0 1 40 0z" fill="#fff" stroke="#B3CDE4"/><path d="M-19-6h38M-14-12h28M-8-15v3M4-15v3M-14-6v6M0-6v6M12-6v6" stroke="#B3CDE4"/><path d="M4 0a6 8 0 0 1 12 0z" fill="#5B86AD"/></g>`,
  dojo: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="2" rx="28" ry="6" fill="#0002"/><rect x="-18" y="-18" width="36" height="18" fill="#B8463A"/><rect x="-5" y="-12" width="10" height="12" fill="#2B2F3A"/><path d="M-28-17h56l-8-9h-40z" fill="#2B2F3A"/><rect x="-12" y="-36" width="24" height="10" fill="#B8463A"/><path d="M-21-35h42l-6-8h-30z" fill="#2B2F3A"/><path d="M-28-17l-3-4M28-17l3-4M-21-35l-3-4M21-35l3-4" stroke="#2B2F3A" stroke-width="2"/></g>`,
  pond: (x, y, ice) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="40" ry="16" fill="${ice ? '#BFE6FF' : '#6B3A1E'}" stroke="${ice ? '#fff' : '#4A2410'}" stroke-width="2"/><path d="M-20-4q8-4 16 0M6 4q8-4 16 0" stroke="#fff" stroke-width="1.5" opacity=".7" fill="none"/></g>`,
  snowman: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="3" cy="1" rx="9" ry="2.6" fill="#0002"/><circle cy="-7" r="7.5" fill="#fff" stroke="#C9DDEE"/><circle cy="-18" r="5.5" fill="#fff" stroke="#C9DDEE"/><path d="M0-17l6 1-6 1z" fill="#FF9A3D"/><circle cx="-2" cy="-19.5" r=".9"/><circle cx="2" cy="-19.5" r=".9"/><rect x="-6" y="-14" width="12" height="2.4" fill="#E8504A"/></g>`,
  lolly: (x, y, col, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="1" rx="7" ry="2" fill="#0002"/><path d="M0 0v-22" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cy="-30" r="10" fill="${col}"/><path d="M0-30m-6 0a6 6 0 1 1 6 6a3 3 0 1 1-3-3" fill="none" stroke="#fff" stroke-width="2"/></g>`,
  cake: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="2" rx="34" ry="7" fill="#0002"/><path d="M-30 0v-22h60V0z" fill="#F2C79A"/><path d="M-30-22h60v8q-5 5-10 0t-10 0-10 0-10 0-10 0-10 0z" fill="#FF8FB8"/><path d="M-20-22v-18h40v18z" fill="#FFF1D6"/><path d="M-20-40h40v6q-5 4-10 0t-10 0-10 0-10 0z" fill="#8EE3C0"/><rect x="-6" y="-12" width="12" height="12" rx="6" fill="#7A4322"/><path d="M0-40v-9" stroke="#fff" stroke-width="3"/><path d="M0-49q3-4 0-7-3 3 0 7z" fill="#FFC933"/></g>`,
  toque: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="2" rx="26" ry="6" fill="#0002"/><rect x="-20" y="-22" width="40" height="22" fill="#FFF1D6" stroke="#E9B98A"/><rect x="-6" y="-14" width="12" height="14" fill="#E8504A"/><path d="M-20-22h40" stroke="#E8504A" stroke-width="3" stroke-dasharray="5 5"/><rect x="-11" y="-34" width="22" height="12" fill="#fff" stroke="#D7DBE3"/><circle cx="-8" cy="-38" r="7" fill="#fff" stroke="#D7DBE3"/><circle cx="8" cy="-38" r="7" fill="#fff" stroke="#D7DBE3"/><circle cx="0" cy="-42" r="8" fill="#fff" stroke="#D7DBE3"/></g>`,
  disco: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="30" ry="8" fill="#0002"/><path d="M-28 0v-6h56v6z" fill="#6B3FA0"/><path d="M-28-6l6-4h44l6 4z" fill="#9A6BD8"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${-22 + i * 9}" y="-9" width="8" height="3" fill="${['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF'][i]}"/>`).join('')}<path d="M0-10v-22" stroke="#555" stroke-width="1"/><circle cy="-38" r="9" fill="#D7DBE3" stroke="#9AA7B8"/><path d="M-9-38h18M0-47v18M-6-44l12 12M6-44l-12 12" stroke="#fff" stroke-width=".8"/><path d="M-4-28l-20 22M4-28l20 22" stroke="#FFF6B0" stroke-width="5" opacity=".35"/></g>`,
  cane: (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M0 0v-20a6 6 0 0 1 12 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0 0v-20a6 6 0 0 1 12 0" stroke="#E8504A" stroke-width="4" fill="none" stroke-dasharray="3 3"/></g>`,
  donut: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="13" ry="8" fill="#E0A874"/><ellipse cx="0" cy="-1" rx="11" ry="6.5" fill="#FF8FB8"/><ellipse cx="0" cy="-1" rx="4" ry="2.4" fill="#FDE8CC"/><path d="M-7-3l2-1M4-5l2 1M6 1l2-1M-5 3l2 1" stroke="#fff" stroke-width="1.4"/></g>`,
  moon: (x, y) =>
    `<g transform="translate(${x} ${y})"><circle r="30" fill="#FFE7A6"/><circle cx="10" cy="-8" r="6" fill="#F2D27A"/><circle cx="-12" cy="10" r="4.5" fill="#F2D27A"/><circle cx="-6" cy="-14" r="3" fill="#F2D27A"/><path d="M14-26v-20" stroke="#9AA7B8" stroke-width="1.6"/><path d="M14-46h14l-4 4 4 4H14z" fill="#E8504A"/></g>`,
  planet: (x, y, col) =>
    `<g transform="translate(${x} ${y})"><circle r="17" fill="${col}"/><ellipse cx="-6" cy="-6" rx="5" ry="3" fill="#fff6"/><ellipse rx="28" ry="7" fill="none" stroke="#FFD873" stroke-width="3" transform="rotate(-18)"/></g>`,
  palace: (x, y) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="40" ry="8" fill="#0001"/><rect x="-30" y="-26" width="60" height="26" fill="#FFF6DC" stroke="#E0A800"/><rect x="-36" y="-40" width="12" height="40" fill="#FFF6DC" stroke="#E0A800"/><rect x="24" y="-40" width="12" height="40" fill="#FFF6DC" stroke="#E0A800"/><path d="M-38-40l8-12 8 12zM22-40l8-12 8 12z" fill="#FFC933"/><path d="M-14-26l14-20 14 20z" fill="#FFC933"/><rect x="-6" y="-14" width="12" height="14" rx="6" fill="#C48619"/><path d="M-36-28q-24-6-30-22 12 4 18-2 4 10 12 8zM36-28q24-6 30-22-12 4-18-2-4 10-12 8z" fill="#fff" stroke="#C9C0F0"/></g>`,
  rainbow: (x, y) =>
    `<g transform="translate(${x} ${y})">${['#FF8FB8', '#FFC933', '#8EE3C0', '#9CCBFF'].map((c, i) => `<path d="M${-30 + i * 4} 0a${30 - i * 4} ${26 - i * 4} 0 0 1 ${60 - i * 8} 0" fill="none" stroke="${c}" stroke-width="4"/>`).join('')}${S_.cloud(-30, 2, 0.6)}${S_.cloud(30, 2, 0.6)}</g>`,
  cloud: (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="6" rx="26" ry="5" fill="#5E54A81a"/><circle cx="-12" r="10" fill="#fff"/><circle cx="2" cy="-6" r="13" fill="#fff"/><circle cx="15" r="10" fill="#fff"/><rect x="-22" y="-2" width="46" height="10" rx="5" fill="#fff"/></g>`,
  balloon: (x, y) =>
    `<g transform="translate(${x} ${y})" class="wfl"><path d="M-8 10l-5 12M8 10l5 12" stroke="#8A6A44"/><rect x="-7" y="22" width="14" height="9" rx="2" fill="#B8863F"/><path d="M0-30c-18 0-24 14-20 26 3 9 12 14 20 14s17-5 20-14c4-12-2-26-20-26z" fill="#E8504A"/><path d="M0-30c-7 0-10 14-8 26 1 9 4 14 8 14s7-5 8-14c2-12-1-26-8-26z" fill="#fff"/><path d="M-19-8h38" stroke="#FFC933" stroke-width="3"/></g>`,
  star: (x, y, s = 4, col = '#FFE08A') =>
    `<path transform="translate(${x} ${y}) scale(${s / 10})" d="M0-10l2.9 6 6.6.9-4.8 4.6 1.2 6.5L0 4.9-5.9 8 -4.7 1.5-9.5-3.1-2.9-4z" fill="${col}"/>`
};
// le décor de chaque secteur, en coordonnées « non retournées » (les secteurs 2 et 4 sont en miroir)
const WDECO = [
  [
    ['ship', 218, 262],
    ['tower', 352, 222],
    ['palm', 340, 330, 1.1],
    ['palm', 362, 350, 0.9],
    ['palm', 52, 410],
    ['palm', 84, 440, 0.85],
    ['parasol', 58, 128, '#E8504A'],
    ['palm', 366, 535, 0.9],
    ['parasol', 205, 445, '#2F6FD0'],
    ['palm', 30, 250, 0.8]
  ],
  [
    ['mountain', 336, 330, 1.1],
    ['mountain', 300, 300, 0.7],
    ['pond', 215, 268, 1],
    ['snowman', 200, 270],
    ['pine', 56, 410],
    ['pine', 86, 442, 0.8],
    ['pine', 52, 120],
    ['pine', 80, 140, 0.8],
    ['dojo', 350, 226],
    ['igloo', 360, 530],
    ['snowman', 205, 445],
    ['pine', 30, 250, 0.8]
  ],
  [
    ['toque', 345, 330],
    ['cake', 215, 268],
    ['lolly', 56, 410, '#FF5A8A'],
    ['lolly', 86, 444, '#8EE3C0', 0.8],
    ['lolly', 52, 125, '#9CCBFF'],
    ['disco', 352, 222],
    ['cane', 360, 530],
    ['pond', 205, 445, 0],
    ['donut', 30, 255]
  ],
  [
    ['moon', 338, 322],
    ['planet', 215, 262, '#FF8FB8'],
    ['balloon', 62, 420],
    ['palace', 345, 214],
    ['rainbow', 52, 124],
    ['cloud', 362, 528, 0.8],
    ['star', 205, 445, 6],
    ['star', 225, 430, 4],
    ['star', 30, 250, 5]
  ]
];
// décors qui bougent un peu : bateau qui tangue, arbres qui se balancent, phare qui tourne…
const ANIM = {
  ship: 'wm-ship',
  palm: 'wm-sway',
  pine: 'wm-sway2',
  lolly: 'wm-sway2',
  planet: 'wm-float',
  moon: 'wm-float',
  disco: 'wm-glow',
  tower: 'wm-glow',
  snowman: 'wm-sway2',
  rainbow: 'wm-glow'
};
const FLIP = ['ship', 'disco', 'palace', 'dojo', 'tower', 'toque', 'cake', 'moon'];
function decoSVG(s) {
  return WDECO[s]
    .map(([t, x, y, ...a], i) => {
      const X = mx(s, x),
        Y = secTop(s) + y,
        g = FLIP.includes(t)
          ? `<g transform="translate(${X} ${Y}) scale(${s % 2 ? -1 : 1} 1) translate(${-X} ${-Y})">${S_[t](X, Y, ...a)}</g>`
          : S_[t](X, Y, ...a);
      return ANIM[t] ? `<g class="${ANIM[t]}" style="animation-delay:-${(i * 0.7) % 3}s">${g}</g>` : g;
    })
    .join('');
}
const MODIC = {
  pluie: ['#2F8FC9', '<path d="M0-5q4 5 0 8-4-3 0-8z" fill="#fff"/>'],
  brume: [
    '#8C93A3',
    '<path d="M-5 1h10M-4-2h8M-3 4h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'
  ],
  pont: ['#A87B4A', '<path d="M-5 0h10M-3-3v6M3-3v6" stroke="#fff" stroke-width="1.6"/>'],
  joker: [
    '#E0A800',
    '<text y="3.5" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">J</text>'
  ],
  maree: ['#3AA8CF', '<path d="M-5 1q2.5-3 5 0t5 0" stroke="#fff" stroke-width="1.6" fill="none"/>']
};
// ---------- la carte dessinée : mer animée, 4 îles à thème, chemin doré, cases, brouillard des secteurs fermés ----------
const f1 = v => v.toFixed(1);
// couleurs d'accent des secteurs (raccourcis, bannières, drapeaux des boss)
const SECA = ['#E8823F', '#3D8BEA', '#E0607E', '#8A57C8'];
// une case au hasard dans le plateau d'un secteur (pour les petits détails : herbes, fissures, vermicelles…)
const inTop = (s, mx0 = 110, my0 = 190) => [
  206 + (wr() * 2 - 1) * mx0,
  secTop(s) + WM.SH / 2 + 12 + (wr() * 2 - 1) * my0
];
function seaSVG() {
  let o = `<defs>${Duck.DEFS.slice(6, -7)}
<linearGradient id="wmBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2E6E"/><stop offset=".08" stop-color="#5B5FC7"/><stop offset=".17" stop-color="#A9B8FF"/><stop offset=".25" stop-color="#FFD9C2"/><stop offset=".285" stop-color="#9FE3F2"/><stop offset=".55" stop-color="#3FB0D8"/><stop offset="1" stop-color="#1F6FA8"/></linearGradient>
<linearGradient id="wmAur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8EE3C0" stop-opacity="0"/><stop offset=".3" stop-color="#8EE3C0" stop-opacity=".55"/><stop offset=".7" stop-color="#C9B0FF" stop-opacity=".5"/><stop offset="1" stop-color="#C9B0FF" stop-opacity="0"/></linearGradient>
<linearGradient id="wmFogG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3FA" stop-opacity=".75"/><stop offset=".85" stop-color="#EEF3FA" stop-opacity=".5"/><stop offset="1" stop-color="#EEF3FA" stop-opacity="0"/></linearGradient>
<radialGradient id="wmGlow"><stop offset="0" stop-color="#FFF6B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6B0" stop-opacity="0"/></radialGradient>
<pattern id="wmWv" width="60" height="34" patternUnits="userSpaceOnUse"><path d="M0 10q7.5-5 15 0t15 0M30 27q7.5-5 15 0t15 0" stroke="#fff" stroke-opacity=".22" stroke-width="1.6" fill="none" stroke-linecap="round"/></pattern>
<pattern id="wmWv2" width="90" height="52" patternUnits="userSpaceOnUse"><path d="M10 20q10-6 20 0M55 44q10-6 20 0" stroke="#0B4C7A" stroke-opacity=".18" stroke-width="2.2" fill="none" stroke-linecap="round"/></pattern>
</defs>`;
  o += `<rect width="${WM.W}" height="${WMH}" fill="url(#wmBg)"/>`;
  // ciel : aurore, étoiles qui scintillent, étoile filante
  o += `<g class="wm-aur"><path d="M-40 70Q90 20 200 64T440 50v34Q310 100 200 96T-40 106z" fill="url(#wmAur)"/></g>`;
  for (let i = 0; i < 30; i++)
    o += `<g class="wm-tw" style="animation-delay:${f1(wr() * 3)}s">${S_.star(wr() * WM.W, 6 + wr() * WMH * 0.2, 1.6 + wr() * 3, '#fff')}</g>`;
  o += `<g class="wm-shoot"><path d="M330 40l46-16" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><circle cx="376" cy="24" r="2.6" fill="#fff"/></g>`;
  // la mer : deux couches de vagues qui glissent, et des reflets
  const sy = (WMH * 0.29) | 0;
  o += `<g class="wm-wv"><rect x="-120" y="${sy}" width="${WM.W + 240}" height="${WMH - sy}" fill="url(#wmWv)"/></g><g class="wm-wv2"><rect x="-180" y="${sy}" width="${WM.W + 360}" height="${WMH - sy}" fill="url(#wmWv2)"/></g>`;
  for (let i = 0; i < 26; i++)
    o += `<g class="wm-tw" style="animation-delay:${f1(wr() * 3)}s;animation-duration:${f1(2 + wr() * 2)}s"><path transform="translate(${f1(wr() * WM.W)} ${f1(sy + 30 + wr() * (WMH - sy - 40))})" d="M0-4L1 0 0 4-1 0zM-4 0L0 1 4 0 0-1z" fill="#fff" opacity=".85"/></g>`;
  // nuages qui dérivent entre le ciel et la mer
  for (let i = 0; i < 5; i++)
    o += `<g class="wm-drift" style="animation-duration:${f1(12 + wr() * 8)}s;animation-delay:-${f1(wr() * 10)}s">${S_.cloud(20 + wr() * 340, WMH * 0.205 + wr() * 70, 0.7 + wr() * 0.6)}</g>`;
  return o;
}
function islandSVG(s) {
  const t = secTop(s),
    C = WS[s],
    cy = t + WM.SH / 2 + 8,
    A = blob(200, cy, 180, WM.SH / 2 - 24, 16),
    B = blob(206, cy + 4, 148, WM.SH / 2 - 62, 14);
  let o = '';
  // écume autour de l'île
  o += `<path class="wm-foam" d="${A.d}" transform="translate(200 ${cy + 14}) scale(1.045) translate(-200 ${-cy - 14})" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="${A.d}" transform="translate(200 ${cy + 16}) scale(1.02) translate(-200 ${-cy - 16})" fill="#0B4C7A" opacity=".18"/>`;
  if (s === 3)
    o += A.p
      .map(([x, y], i) =>
        i % 2 ? '' : `<circle cx="${f1(x)}" cy="${f1(y + 12)}" r="24" fill="${C.cliff}"/>`
      )
      .join('');
  o += `<path d="${A.d}" transform="translate(0 14)" fill="${C.cliff}"/>`;
  // coulures de glaçage sur la falaise (bonbons) / reflets de glace (glacier)
  if (s === 2)
    o += A.p
      .map(([x, y], i) =>
        y > cy + 40 && i % 2 === 0
          ? `<rect x="${f1(x - 5)}" y="${f1(y + 4)}" width="10" height="${(12 + wr() * 16) | 0}" rx="5" fill="#FF8FB8"/>`
          : ''
      )
      .join('');
  if (s === 1)
    o += A.p
      .map(([x, y], i) =>
        y > cy && i % 3 === 0
          ? `<path d="M${f1(x)} ${f1(y + 3)}l4 9 3-6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>`
          : ''
      )
      .join('');
  o += `<path d="${A.d}" fill="${C.land}"/>`;
  if (s === 3)
    o += A.p
      .map(([x, y], i) => (i % 2 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="24" fill="#fff"/>`))
      .join('');
  o += `<path d="${B.d}" transform="translate(0 10)" fill="${C.topC}"/><path d="${B.d}" fill="${C.top}"/>`;
  // lumière douce en haut à gauche
  o += `<ellipse cx="150" cy="${t + 150}" rx="90" ry="60" fill="#fff" opacity=".16"/>`;
  for (let i = 0; i < 9; i++)
    o += `<ellipse cx="${(60 + wr() * 280).toFixed(0)}" cy="${(t + 70 + wr() * 420).toFixed(0)}" rx="${(18 + wr() * 30).toFixed(0)}" ry="${(8 + wr() * 12).toFixed(0)}" fill="${C.patch}" opacity=".7"/>`;
  // petits détails du sol
  for (let i = 0; i < 26; i++) {
    const [x, y] = inTop(s);
    if (s === 0)
      o +=
        i % 4
          ? `<path d="M${f1(x - 3)} ${f1(y)}l1.5-5 1.5 5 1.5-6 1.5 6" stroke="#5BA83F" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
          : `<g transform="translate(${f1(x)} ${f1(y)})"><circle r="2.4" fill="${i % 8 ? '#FFF' : '#FFD23F'}"/><circle r="1" fill="#F0A500"/></g>`;
    else if (s === 1)
      o +=
        i % 3
          ? ''
          : `<path d="M${f1(x)} ${f1(y)}l6 3 4-2 7 4" stroke="#B3CDE4" stroke-width="1.4" fill="none"/>`;
    else if (s === 2)
      o += `<rect x="${f1(x)}" y="${f1(y)}" width="6" height="2.2" rx="1.1" fill="${['#FF5A8A', '#FFC933', '#8EE3C0', '#9CCBFF', '#C9B0FF'][i % 5]}" transform="rotate(${(wr() * 180) | 0} ${f1(x + 3)} ${f1(y + 1)})"/>`;
    else
      o += `<g class="wm-tw" style="animation-delay:${f1(wr() * 3)}s">${S_.star(x, y, 1.5 + wr() * 2, '#FFE08A')}</g>`;
  }
  if (s === 2)
    o += `<path d="M${mx(s, 30)} ${t + 250}C${mx(s, 60)} ${t + 235} ${mx(s, 110)} ${t + 275} ${mx(s, 170)} ${t + 262}" stroke="#7A4322" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>`;
  return o + decoSVG(s) + lifeSVG(s);
}
// la vie de chaque secteur : mouettes, neige, bulles sucrées, petits nuages
function lifeSVG(s) {
  const t = secTop(s);
  let o = '';
  if (s === 0)
    for (let i = 0; i < 3; i++)
      o += `<g transform="translate(0 ${t + 60 + i * 150})"><g class="wm-gull" style="animation-delay:-${i * 6}s;animation-duration:${18 + i * 4}s"><g class="wm-flap"><path d="M-7 0q3.5-5 7 0q3.5-5 7 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></g></g>`;
  if (s === 1)
    for (let i = 0; i < 26; i++)
      o += `<circle class="wm-snow" cx="${f1(wr() * WM.W)}" cy="${f1(t + 20 + wr() * (WM.SH - 160))}" r="${f1(1.4 + wr() * 2)}" fill="#fff" style="animation-delay:-${f1(wr() * 8)}s;animation-duration:${f1(6 + wr() * 5)}s"/>`;
  if (s === 2)
    for (let i = 0; i < 14; i++)
      o += `<circle class="wm-rise" cx="${f1(60 + wr() * 280)}" cy="${f1(t + 120 + wr() * 380)}" r="${f1(2 + wr() * 3)}" fill="${['#FF8FB8', '#FFF', '#FFC933'][i % 3]}" opacity=".8" style="animation-delay:-${f1(wr() * 6)}s"/>`;
  if (s === 3)
    for (let i = 0; i < 3; i++)
      o += `<g class="wm-drift" style="animation-duration:${14 + i * 5}s;animation-delay:-${i * 4}s">${S_.cloud(mx(s, 40 + i * 120), t + 330 + i * 70, 0.55)}</g>`;
  return o;
}
// segment du chemin entre deux cases voisines
function segD(a, b) {
  return `M${a[0]} ${a[1]}Q${f1((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18)} ${f1((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18)} ${b[0]} ${b[1]}`;
}
function pathSVG(top) {
  let o = '';
  for (let s = 0; s < 4; s++) {
    const C = WS[s];
    for (let l = s * 10 + 1; l < s * 10 + 10; l++) {
      const d = segD(sqPos(l), sqPos(l + 1)),
        done = l + 1 <= top;
      o += `<path d="${d}" stroke="${C.trailE}" stroke-width="15" fill="none" stroke-linecap="round" opacity=".5"/><path d="${d}" stroke="${C.trail}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      o += done
        ? `<path d="${d}" stroke="#FFC933" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#FFF3B8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>`
        : l === top
          ? `<path class="wm-march" d="${d}" stroke="#FFC933" stroke-width="4" fill="none" stroke-linecap="round"/>`
          : `<path d="${d}" stroke="${C.trailE}" stroke-width="2.6" stroke-dasharray="1 9" fill="none" stroke-linecap="round"/>`;
    }
  }
  return o;
}
// les passages entre secteurs : pont de bois, escalier de glace, arc-en-ciel
function linkSVG(a, b, st, top) {
  const [x0, y0] = sqPos(a),
    [x1, y1] = sqPos(b),
    cx = (x0 + x1) / 2 + (x0 < 200 ? -50 : 50),
    d = `M${x0} ${y0}Q${cx} ${(y0 + y1) / 2} ${x1} ${y1}`,
    done = b <= top;
  let o =
    st === 2
      ? ['#FF8FB8', '#FFC933', '#8EE3C0', '#9CCBFF']
          .map(
            (c, i) =>
              `<path d="${d}" transform="translate(${(i - 1.5) * 5} 0)" stroke="${c}" stroke-width="5" fill="none"/>`
          )
          .join('')
      : `<path d="${d}" stroke="#0003" stroke-width="22" fill="none" transform="translate(0 5)"/><path d="${d}" stroke="${st ? '#E4F0FA' : '#8E6236'}" stroke-width="20" fill="none"/><path d="${d}" stroke="${st ? '#9FC2DE' : '#D9A86A'}" stroke-width="16" stroke-dasharray="5 3" fill="none"/>`;
  if (done)
    o += `<path d="${d}" stroke="#FFC933" stroke-width="3" stroke-dasharray="2 7" fill="none" stroke-linecap="round"/>`;
  else if (a === top)
    o += `<path class="wm-march" d="${d}" stroke="#FFC933" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return o;
}
function squaresSVG(S, top) {
  let o = '',
    clip = '';
  for (let l = 1; l <= LMAX; l++) {
    const [x, y] = sqPos(l),
      f = lvInfo(l),
      st = S.stars[l] || 0,
      lock = l > top,
      cur = l === top,
      won = st > 0,
      r = f.boss ? 24 : 17,
      sec = ((l - 1) / 10) | 0;
    const face = lock ? '#ECE7DC' : won ? '#FFC933' : cur ? '#3D8BEA' : f.boss ? '#7C4DC4' : '#fff',
      rim = lock ? '#C9C0AE' : won ? '#C48619' : cur ? '#1F4F9E' : f.boss ? '#3E2266' : '#C9BFA8';
    let g = `<g class="sq${cur ? ' cur' : ''}${lock ? ' lk' : ''}" data-l="${l}">`;
    if (cur)
      g += `<ellipse cx="${x}" cy="${y + 3}" rx="${r + 14}" ry="${(r + 14) * 0.62}" fill="url(#wmGlow)"/><ellipse class="wm-halo" cx="${x}" cy="${y}" rx="${r + 2}" ry="${(r + 2) * 0.62}" fill="none" stroke="#fff" stroke-width="3"/>`;
    // drapeau des boss : couleur du secteur, doré une fois battu
    if (f.boss)
      g += `<g transform="translate(${x + r - 4} ${y - r * 0.4})"><path d="M0 0v-${r + 14}" stroke="#5E3A1A" stroke-width="2.4" stroke-linecap="round"/><path class="wm-flag" d="M1-${r + 14}h18l-5 6 5 6H1z" fill="${won ? '#FFC933' : lock ? '#B9B2A4' : SECA[sec]}"/></g>`;
    g += `<ellipse cx="${x}" cy="${y + 6}" rx="${r + 2}" ry="${r * 0.55}" fill="#0003"/><ellipse cx="${x}" cy="${y + 3}" rx="${r}" ry="${r * 0.62}" fill="${rim}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="${face}"/><ellipse cx="${x - r * 0.25}" cy="${y - r * 0.22}" rx="${r * 0.45}" ry="${r * 0.18}" fill="#fff" opacity="${lock ? 0.3 : 0.35}"/>`;
    if (f.boss) {
      clip += `<clipPath id="bc${l}"><ellipse cx="${x}" cy="${y - 6}" rx="${r - 3}" ry="${r + 4}"/></clipPath>`;
      g += `<g clip-path="url(#bc${l})" opacity="${lock ? 0.5 : 1}"><g transform="translate(${x - 1} ${y + 12}) scale(1.25)">${Duck.body(f.foe.k, true)}</g></g>`;
      if (won)
        g += `<path transform="translate(${x} ${y - r - 14})" d="M-9 4l-2-10 6 5 5-8 5 8 6-5-2 10z" fill="#FFC933" stroke="#C48619" stroke-width="1.4" stroke-linejoin="round"/>`;
    } else
      g += `<text x="${x}" y="${y + 5}" text-anchor="middle" class="wn" fill="${lock ? '#1E2A3A55' : cur ? '#fff' : '#1E2A3A'}">${l}</text>`;
    if (f.mod && !lock) {
      const [c, ic] = MODIC[f.mod];
      g += `<g transform="translate(${x + r - 2} ${y - r * 0.5})"><circle r="7" fill="${c}" stroke="#fff" stroke-width="1.6"/>${ic}</g>`;
    }
    if (!lock)
      g += [0, 1, 2]
        .map(k => S_.star(x - 10 + k * 10, y + r * 0.62 + 9, 3.6, k < st ? '#FFC933' : '#FFFFFFaa'))
        .join('');
    o += g + '</g>';
  }
  return { o, clip };
}
// bannière d'un secteur : pastille numérotée, nom, étoiles et barre de progression
function bannerSVG(s, S) {
  const t = secTop(s),
    n = [...Array(10)].reduce((a, _, j) => a + (S.stars[s * 10 + j + 1] || 0), 0),
    bx = s % 2 === 1 ? WM.W - 212 : 8;
  return `<g transform="translate(${bx} ${t + 28})"><rect y="3" width="204" height="48" rx="16" fill="#0B2A4A" opacity=".18"/><rect width="204" height="48" rx="16" fill="#fff"/><circle cx="24" cy="24" r="15" fill="${SECA[s]}"/><text x="24" y="30" text-anchor="middle" class="wn" fill="#fff">${s + 1}</text><text x="46" y="21" class="wt">${SECT[s].n}</text><rect x="46" y="30" width="96" height="7" rx="3.5" fill="#EFE9DC"/><rect x="46" y="30" width="${f1((96 * n) / 30)}" height="7" rx="3.5" fill="#FFC933"/><text x="194" y="37" text-anchor="end" class="ws">${n}/30</text></g>`;
}
// un secteur pas encore ouvert est caché sous les nuages ; ils s'envolent quand on y arrive
function fogSVG(s) {
  const t = secTop(s);
  let sh = '',
    p = '';
  for (let i = 0; i < 16; i++) {
    const x = f1((i % 4) * 120 - 20 + wr() * 60),
      y = t + 70 + ((i / 4) | 0) * 118 + wr() * 44,
      r = 54 + wr() * 28;
    sh += `<circle cx="${x}" cy="${f1(y + 10)}" r="${f1(r)}" fill="#C9D6E6"/>`;
    p += `<circle cx="${x}" cy="${f1(y)}" r="${f1(r)}" fill="#fff"/><circle cx="${f1(+x - r * 0.3)}" cy="${f1(y - r * 0.35)}" r="${f1(r * 0.35)}" fill="#fff" opacity=".9"/>`;
  }
  return `<g id="fog${s}" class="wm-fogw"><rect x="0" y="${t + 16}" width="${WM.W}" height="${WM.SH}" fill="url(#wmFogG)"/><g class="wm-fog" opacity=".96">${sh}${p}</g><g transform="translate(200 ${t + WM.SH / 2})"><rect x="-118" y="-30" width="236" height="60" rx="20" fill="#1E2A3Ae6"/><g transform="translate(-92 -1)"><rect x="-9" y="-4" width="18" height="15" rx="3.5" fill="#FFC933"/><path d="M-5.5 -4v-4a5.5 5.5 0 0 1 11 0v4" stroke="#FFC933" stroke-width="3" fill="none"/></g><text x="12" y="-5" text-anchor="middle" class="ws" fill="#ffffffb0">SECTEUR FERMÉ</text><text x="12" y="14" text-anchor="middle" class="wl" fill="#fff">Bats ${ISL[s * 2 - 1].boss.n}</text></g></g>`;
}
// fogTop : jusqu'où les nuages sont déjà partis (pour les faire s'envoler en direct quand on avance)
function worldSVG(fogTop) {
  const S = ST.story,
    top = S.top;
  fogTop = fogTop || top;
  wmSeed = 11;
  let o = seaSVG();
  for (let s = 0; s < 4; s++) o += islandSVG(s);
  o += linkSVG(10, 11, 0, top) + linkSVG(20, 21, 1, top) + linkSVG(30, 31, 2, top);
  o += pathSVG(top);
  const Q = squaresSVG(S, top);
  o += Q.o;
  // les défis des champions, au-dessus du palais
  if (top > LMAX) {
    const [x, y] = sqPos(LMAX + 1);
    o += `<g class="sq cur" data-l="${top}"><ellipse cx="${x}" cy="${y + 3}" rx="56" ry="34" fill="url(#wmGlow)"/><ellipse cx="${x}" cy="${y + 3}" rx="34" ry="20" fill="#C48619"/><ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#FFC933"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="wn" fill="#6B4300">Défi ${top - LMAX}</text></g>`;
  }
  for (let s = 0; s < 4; s++) {
    if (s * 10 + 1 > fogTop) o += fogSVG(s);
    o += bannerSVG(s, S);
  }
  // ton canard
  const [tx, ty] = tokPos(Math.min(top, LMAX + 1));
  o += `<g id="tok" transform="translate(${tx} ${ty})" pointer-events="none"><ellipse class="wm-tsh" cx="0" cy="-2" rx="11" ry="4" fill="#0003"/><g class="bob"><g transform="translate(0 -6) scale(1.35)">${Duck.body(Duck.skin())}</g></g></g>`;
  return `<svg viewBox="0 0 ${WM.W} ${WMH}" id="wmap" role="img" aria-label="Carte du mode histoire"><defs>${Q.clip}</defs>${o}</svg>`;
}
// raccourcis 1 2 3 4 sous le titre : touche un secteur pour y aller
function renderNav() {
  const S = ST.story,
    here = Math.min(3, ((Math.min(S.top, LMAX) - 1) / 10) | 0);
  $('wnav').innerHTML = SECT.map((c, s) => {
    const n = [...Array(10)].reduce((a, _, j) => a + (S.stars[s * 10 + j + 1] || 0), 0),
      lk = s * 10 + 1 > S.top;
    return `<button data-s="${s}" class="${lk ? 'lk' : ''}${s === here ? ' here' : ''}" aria-label="Secteur ${s + 1} : ${c.n}"><i style="background:${SECA[s]}">${s + 1}</i>${lk ? '<svg viewBox="-10 -12 20 24" aria-hidden="true"><rect x="-8" y="-3" width="16" height="13" rx="3" fill="currentColor"/><path d="M-5 -3v-3a5 5 0 0 1 10 0v3" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>' : `<span>${n}/30</span>`}</button>`;
  }).join('');
}
$('wnav').addEventListener('click', e => {
  const b = e.target.closest('[data-s]');
  if (!b) return;
  sfx('tap');
  const s = +b.dataset.s,
    t = ST.story.top;
  // le secteur où tu es : on va droit sur ton canard ; sinon le milieu du secteur
  wScroll(s * 10 < t && t <= s * 10 + 10 ? tokPos(t)[1] : secTop(s) + WM.SH / 2, true);
});
function renderStory() {
  $('stTot').innerHTML = starSVG(1) + stTotal();
  const S = ST.story;
  $('wbox').innerHTML = worldSVG(Math.min(S.seen || S.top, S.top));
  renderNav();
  const t = ST.story.top,
    f = lvInfo(t);
  $('wGo').innerHTML = `Jouer · niveau ${t}<small>${f.foe.n}${f.boss ? ' · boss' : ''}</small>`;
}
function wScroll(y, smooth) {
  const sh = $('boss').querySelector('.sheet'),
    sv = $('wmap');
  if (!sv) return;
  const k = sv.getBoundingClientRect().width / WM.W,
    off = sv.getBoundingClientRect().top - sh.getBoundingClientRect().top + sh.scrollTop;
  sh.scrollTo({
    top: Math.max(0, off + y * k - sh.clientHeight * 0.55),
    behavior: smooth && !reduce ? 'smooth' : 'auto'
  });
}
// ton canard saute de case en case jusqu'à ta nouvelle case
function hop(from, to) {
  const tok = $('tok');
  let l = from;
  const step = () => {
    if (l >= to || !tok.isConnected) {
      ST.story.seen = to;
      saveST();
      return;
    }
    const a = tokPos(l),
      b = tokPos(l + 1),
      t0 = performance.now(),
      D = reduce ? 1 : 430;
    wScroll(b[1], true);
    const f = now => {
      const u = Math.min(1, (now - t0) / D),
        x = a[0] + (b[0] - a[0]) * u,
        y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 38;
      tok.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      if (u < 1) requestAnimationFrame(f);
      else {
        l++;
        sfx('hop', l - from - 1);
        if (l <= LMAX && (l - 1) % 10 === 0 && l > 1) {
          const fog = $('fog' + (l - 1) / 10);
          if (fog) fog.classList.add('lift'); // les nuages s'envolent sur le nouveau secteur
          wToast(`Secteur ${(l - 1) / 10 + 1} : ${SECT[(l - 1) / 10].n} !`, 'unlock');
        }
        setTimeout(step, 160);
      }
    };
    requestAnimationFrame(f);
  };
  setTimeout(step, 450);
}
function wToast(t, snd = 'series') {
  const e = $('wtoast');
  e.textContent = t;
  e.classList.remove('on');
  void e.offsetWidth;
  e.classList.add('on');
  sfx(snd);
}
function openStory() {
  renderStory();
  show('menu', false);
  show('boss', true);
  $('lvp').classList.remove('on');
  const S = ST.story,
    seen = Math.min(S.seen || S.top, S.top);
  if (seen < S.top) {
    const [x, y] = tokPos(seen);
    $('tok').setAttribute('transform', `translate(${x} ${y})`);
    requestAnimationFrame(() => {
      wScroll(y, false);
      hop(seen, S.top);
    });
  } else {
    S.seen = S.top;
    requestAnimationFrame(() => wScroll(sqPos(Math.min(S.top, LMAX + 1))[1], false));
  }
}
function openLevel(l) {
  if (l > ST.story.top) return;
  SEL = l;
  const f = lvInfo(l),
    I = f.isl,
    st = ST.story.stars[l] || 0;
  $('lvFoe').innerHTML = Duck.DEFS + Duck.body(foeK(f), true);
  $('lvIsl').textContent = f.extra
    ? `Défi des champions ${l - LMAX}`
    : `Secteur ${(f.i >> 1) + 1} · ${SECT[f.i >> 1].n}`;
  $('lvN').textContent = f.foe.n;
  $('lvSub').textContent = `Niveau ${l} · ${bossHP(l, true)} PV (${bossHP(l, false)} à deux)`;
  $('lvSt').innerHTML = [0, 1, 2].map(k => starSVG(k < st)).join('');
  const li = [],
    h = helpOf(l);
  if (h)
    li.push(
      `<li><i style="background:#3D8BEA">+</i><span><b>Coup de pouce :</b> ${f.foe.n} arrive avec ${Math.round(h * 100)} % de PV en moins (en jouant seul).</span></li>`
    );
  if (f.pow)
    li.push(
      `<li><i style="background:#6B3FA0">!</i><span><b>Pouvoir : ${POW[f.pow].n}.</b> ${POW[f.pow].d}</span></li>`
    );
  if (f.mod)
    li.push(
      `<li><i style="background:${MODIC[f.mod][0]}"><svg viewBox="-8 -8 16 16" style="width:22px;height:22px">${MODIC[f.mod][1]}</svg></i><span><b>${MODS[f.mod].n}.</b> ${MODS[f.mod].d}</span></li>`
    );
  li.push(
    `<li><i style="background:#F2A72E">E</i><span><b>Ton élixir : ${f.maxe} max</b>, il se remplit ${f.regen > 1.045 ? `${Math.round((f.regen - 1) * 100)} % plus vite` : 'normalement'}. Celui du boss est affiché en haut.</span></li>`
  );
  li.push(
    `<li><i style="background:${DIG[f.cmax]}">${f.cmax}</i><span>${f.cmax > 9 ? `<b>Grandes cartes jusqu'à ${f.cmax} !</b>` : `<b>Cartes de 2 à 9.</b>`}${f.cap > f.cmax ? ` Les cartes jusqu'à ${f.cap} arrivent quand tu auras vu ces tables dans l'app.` : l < 16 ? ' Les grandes cartes arrivent au niveau 16.' : ''}</span></li>`
  );
  li.push(
    `<li><i style="background:#FFC933;color:#6B4300">★</i><span>1 étoile si tu gagnes, 1 si tu ne perds aucun château, 1 si 85 % de tes calculs sont justes.</span></li>`
  );
  if (f.boss && !f.extra) {
    const pz = I.boss.prize;
    li.push(
      `<li><i style="background:none">${foeIcon({ ...DK.me, [pz[0]]: pz[1] })}</i><span><b>Récompense : ${prizeName(pz)}</b>${hasPrize(pz) ? ' (déjà gagné)' : ' pour ton canard !'}</span></li>`
    );
  }
  $('lvR').innerHTML = li.join('');
  $('lvp').classList.add('on');
}
$('wbox').addEventListener('click', e => {
  const b = e.target.closest('[data-l]');
  if (!b) return;
  const l = +b.dataset.l;
  if (l > ST.story.top) {
    sfx('bad');
    return;
  }
  sfx('tap');
  openLevel(l);
});
$('lvX').onclick = () => {
  sfx('tap');
  $('lvp').classList.remove('on');
};
$('lvp').addEventListener('click', e => {
  if (e.target === $('lvp')) $('lvp').classList.remove('on');
});
function renderBoss() {
  const t = ST.story.top,
    f = lvInfo(t);
  $('bossLv').textContent = f.extra ? `Défi ${t - LMAX}` : `${SECT[f.i >> 1].n} · case ${t}`;
}
$('wGo').onclick = () => {
  sfx('tap');
  openLevel(ST.story.top);
};
$('bossBtn').onclick = () => {
  audioOn();
  sfx('tap');
  openStory();
};
$('bossBack').onclick = () => {
  sfx('tap');
  show('boss', false);
  show('menu', true);
};
$('bossSolo').onclick = () => startBoss(SEL);
$('bossDuo').onclick = () => {
  audioOn();
  show('boss', false);
  NET.coop = true;
  openNet();
};
function startBoss(l) {
  CO = { lvl: l || SEL };
  startGame();
}
