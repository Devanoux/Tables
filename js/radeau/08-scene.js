// La scène : décor de chaque étape et animations ponctuelles.

const sv = $('sv');
let VW = 360,
  VH = 300,
  RY = 230;
const LX = { h: 146, g: 214 };
const THEME = {
  roseaux: { w: ['#7DD0EE', '#3F9EDA'], bank: '#F1D79F', edge: '#E2C27E', plant: '#5DAA55' },
  gorges: { w: ['#6CC9C2', '#2C8FA6'], bank: '#A89A8A', edge: '#7C6E60', plant: '#6E8B5A' },
  mer: { w: ['#5BB0E8', '#1F5FA8'], bank: null, edge: null, plant: null }
};
function buildScene() {
  const r = $('scene').getBoundingClientRect();
  VH = Math.max(220, Math.round((VW * r.height) / Math.max(1, r.width)));
  RY = VH - 58;
  sv.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  sv.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  const th = THEME[S ? RIV[S.riv].th : 'roseaux'];
  let waves = '';
  for (let y = -80; y < VH + 80; y += 40)
    for (let x = 48 + ((y / 40) % 2) * 22; x < VW - 48; x += 44)
      waves += `<path d="M${x} ${y}q5-4 10 0t10 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`;
  let bank = '';
  for (let y = -120; y < VH + 120; y += 60) {
    const j = (y / 60) % 2;
    if (th.bank && th === THEME.roseaux) {
      bank += `<path d="M0 ${y}h${30 + j * 6}q10 15 0 30t2 30H0z" fill="${th.bank}"/><path d="M${VW} ${y}h-${34 - j * 5}q-10 15 0 30t-2 30H${VW}z" fill="${th.bank}"/>`;
      bank += j
        ? `<g transform="translate(14 ${y + 28})"><path d="M0 0v-16M-3 0l-3-12M3 0l3-13" stroke="${th.plant}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="0" cy="-18" rx="2" ry="5" fill="#8C5A2E"/></g>`
        : `<g transform="translate(${VW - 16} ${y + 30})"><path d="M0 0v-14M-3 0l-4-11M3 0l2-12" stroke="${th.plant}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="0" cy="-16" rx="2" ry="5" fill="#8C5A2E"/></g><circle cx="${VW - 24}" cy="${y + 48}" r="2.4" fill="#F7A1A8"/>`;
    } else if (th.bank) {
      // falaises
      bank += `<path d="M0 ${y}h${36 + j * 8}l-8 18 10 22-6 20H0z" fill="${th.bank}" stroke="${th.edge}" stroke-width="2"/><path d="M${VW} ${y}h-${40 - j * 6}l8 20-10 18 6 22H${VW}z" fill="${th.bank}" stroke="${th.edge}" stroke-width="2"/>`;
      bank +=
        `<path d="M6 ${y + 12}l10 4M${VW - 12} ${y + 34}l-12 3" stroke="${th.edge}" stroke-width="1.6"/>` +
        (j
          ? `<circle cx="18" cy="${y + 44}" r="4" fill="${th.plant}"/>`
          : `<circle cx="${VW - 20}" cy="${y + 10}" r="5" fill="${th.plant}"/>`);
    } else {
      // pleine mer : écume et petites îles au loin
      bank +=
        `<path d="M${j ? 20 : VW - 60} ${y + 20}q8-5 16 0t16 0" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        (y % 240 === 0
          ? `<g transform="translate(${j ? 28 : VW - 30} ${y + 40})"><ellipse rx="22" ry="7" fill="#F1D79F"/><path d="M0-2q-2-12 4-20" stroke="#9B7043" stroke-width="2.4" fill="none"/><path d="M4-22q-10 0-12 6M4-22q10-1 12 5M4-22q-3-7-10-8" stroke="#3F9A4A" stroke-width="3" fill="none" stroke-linecap="round"/></g>`
          : '');
    }
  }
  const foam = th.bank
    ? `<path d="M${th === THEME.roseaux ? 38 : 44} 0V${VH}M${VW - (th === THEME.roseaux ? 40 : 46)} 0V${VH}" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="6 9" id="foam"/>`
    : '<path id="foam"/>';
  sv.innerHTML = `<defs><linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.w[0]}"/><stop offset="1" stop-color="${th.w[1]}"/></linearGradient>
      <radialGradient id="rock" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#B9C2CE"/><stop offset=".6" stop-color="#8B96A6"/><stop offset="1" stop-color="#5F6A79"/></radialGradient>
      <linearGradient id="parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6DA"/><stop offset="1" stop-color="#F3DFAE"/></linearGradient></defs>
    <rect width="${VW}" height="${VH}" fill="url(#wat)"/>
    <g id="waves">${waves}</g><g id="streaks"></g><g id="bank">${bank}</g>${foam}
    <g id="deco"></g><g id="boss"></g>
    <g id="rk-h" style="display:none"></g><g id="rk-g" style="display:none"></g>
    <g id="raft"></g><g id="fxl"></g><g id="sky"></g><g id="mapv"></g>`;
  raftKey = '';
  drawRaft();
  sceneFor(true);
}
const rockSVG = () =>
  `<ellipse cx="0" cy="14" rx="24" ry="6" fill="#fff" opacity=".55"/><path d="M-21 12c-2-12 6-24 16-25 6-6 17-2 18 6 7 3 9 12 7 19z" fill="url(#rock)" stroke="#4E5866" stroke-width="1.5" stroke-linejoin="round"/><path d="M-11 0c2-5 6-7 10-7" stroke="#D6DCE4" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-22 13q22 6 44 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
const waveSVG = () =>
  `<path d="M-30 14q6-26 30-26 18 0 26 14-10-6-18-2 10 2 14 14z" fill="#2F6FD0" stroke="#1F4F9E" stroke-width="1.5" stroke-linejoin="round"/><path d="M-26 12q6-20 26-21 14 0 22 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="22" cy="2" r="2.4" fill="#fff"/><circle cx="17" cy="-3" r="1.6" fill="#fff"/>`;
const gullSVG = () =>
  `<g><path d="M-22-4q10-10 22 2 12-12 22-2-10-2-22 10-12-12-22-10z" fill="#fff" stroke="#56657A" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="2" r="4.5" fill="#fff" stroke="#56657A" stroke-width="1.2"/><path d="M0 5l3 4-5 0z" fill="#FF9A3D"/><circle cx="-1.5" cy="1" r=".9"/><circle cx="1.5" cy="1" r=".9"/></g>`;
let raftKey = '';
function drawRaft(force) {
  const g = $('raft');
  if (!g || !S) return;
  const mx = plMax(),
    n = S.pl,
    key = [
      n,
      mx,
      S.ph === 'play' ? S.ln.h.sh + ',' + S.ln.g.sh : '',
      Duck.pack(skinOf('h')),
      Duck.pack(skinOf('g'))
    ].join(':');
  if (!force && key === raftKey && g.firstChild) return;
  raftKey = key;
  const sp = Math.min(16, 150 / mx),
    first = Math.floor((mx - n) / 2);
  let logs = '';
  for (let i = 0; i < mx; i++) {
    const x = (i - (mx - 1) / 2) * sp;
    if (i >= first && i < first + n)
      logs += `<g transform="translate(${x.toFixed(1)} 0)"><circle r="${(sp * 0.54).toFixed(1)}" fill="#C98F52" stroke="#7A5228" stroke-width="1.3"/><circle r="${(sp * 0.33).toFixed(1)}" fill="none" stroke="#9B6A38" stroke-width="1"/><circle r="1.8" fill="#9B6A38"/></g>`;
  }
  const half = ((mx - 1) / 2) * sp + sp * 0.6;
  const sh = r =>
    S.ln[r].sh > 0 && S.ph === 'play'
      ? `<g transform="translate(${r === 'h' ? -2 : 2} -12)"><circle r="15" fill="none" stroke="#fff" stroke-width="6"/><circle r="15" fill="none" stroke="#E8504A" stroke-width="6" stroke-dasharray="8 7.7"/>${S.ln[r].sh > 1 ? `<text y="-17" x="${r === 'h' ? -14 : 14}" font-family="Nunito" font-weight="900" font-size="11" fill="#fff" stroke="#E8504A" stroke-width="3" paint-order="stroke" text-anchor="middle">×2</text>` : ''}</g>`
      : '';
  g.innerHTML = `<ellipse cx="0" cy="10" rx="${half + 8}" ry="9" fill="#1B5498" opacity=".22"/><path d="M${-half} 2h${half * 2}" stroke="#E7D3A6" stroke-width="3"/>${logs}
    <path d="M${-half + 6}-3h${half * 2 - 12}" stroke="#8A6236" stroke-width="2.5" stroke-linecap="round" opacity="${n > 0 ? 1 : 0}"/>
    <g transform="translate(0 -4)">${sailSVG(S.gear.h.sail, 0.9)}</g>
    <g id="dk-h" transform="translate(-24 -8)"><g>${duckSVG('h', true)}</g><g id="pd-h"><path d="M-11-13L-27 6" stroke="#8A6236" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="-28" cy="8" rx="3.5" ry="6" transform="rotate(40 -28 8)" fill="#B57A40"/></g>${sh('h')}</g>
    <g id="dk-g" transform="translate(24 -8)"><g>${duckSVG('g', false)}</g><g id="pd-g"><path d="M11-13L27 6" stroke="#8A6236" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="28" cy="8" rx="3.5" ry="6" transform="rotate(-40 28 8)" fill="#B57A40"/></g>${sh('g')}</g>`;
}
// décor de chaque étape
function decoSVG(k) {
  if (k === 'chest')
    return `<g transform="translate(180 64)"><ellipse cx="0" cy="12" rx="92" ry="26" fill="#fff" opacity=".4"/><ellipse cx="0" cy="8" rx="86" ry="22" fill="#F1D79F"/><ellipse cx="0" cy="4" rx="78" ry="17" fill="#F8E6B9"/>
    <g transform="translate(-58 6)"><path d="M0 0Q-3-18 4-34" stroke="#9B7043" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[
      0, 1, 2, 3, 4, 5
    ]
      .map(i => {
        const a = (i / 6) * 6.28 + 0.3;
        return `<path d="M4-34q${(Math.cos(a) * 10).toFixed(1)} ${(Math.sin(a) * 6 - 6).toFixed(1)} ${(Math.cos(a) * 20).toFixed(1)} ${(Math.sin(a) * 10 + 4).toFixed(1)}" stroke="${i % 2 ? '#3F9A4A' : '#5BB85E'}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
      })
      .join('')}</g>
    <g><rect x="-24" y="-16" width="48" height="26" rx="3" fill="#C9843A" stroke="#6E4114" stroke-width="1.6"/><path d="M-14-16v26M14-16v26" stroke="#F4C24D" stroke-width="3"/>
      <g id="lid"><path d="M-24-16c0-12 10-16 24-16s24 4 24 16z" fill="#B8742F" stroke="#6E4114" stroke-width="1.6"/><path d="M-14-28v12M14-28v12" stroke="#F4C24D" stroke-width="3"/></g>
      ${[0, 1, 2, 3].map(i => `<g transform="translate(${-15 + i * 10} -3) scale(.36)"><rect x="-12" y="-12" width="24" height="24" rx="5" fill="#fff" stroke="#9A6A12" stroke-width="2.5"/><g transform="translate(-12 -12)">${SYM[i].s}</g></g>`).join('')}
      <g id="coins" opacity="0">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${-14 + i * 6}" cy="-20" r="4" fill="#FFC933" stroke="#E0A800" stroke-width="1.2"/>`).join('')}</g></g></g>`;
  if (k === 'camp')
    return `<g transform="translate(180 66)"><ellipse cx="0" cy="10" rx="96" ry="26" fill="#fff" opacity=".4"/><ellipse cx="0" cy="6" rx="90" ry="22" fill="#F1D79F"/><ellipse cx="0" cy="2" rx="80" ry="16" fill="#9ED07A"/>
    <g transform="translate(-34 4)"><path d="M-22 6L0-26 22 6z" fill="#E8504A" stroke="#9E2E22" stroke-width="1.6" stroke-linejoin="round"/><path d="M0-26V6M-6 6l6-14 6 14" fill="#FFF4D6" stroke="#9E2E22" stroke-width="1.3" stroke-linejoin="round"/></g>
    <g transform="translate(32 6)"><path d="M-10 4l20-6M-10-2l20 6" stroke="#7A5228" stroke-width="3.4" stroke-linecap="round"/><path id="fire" d="M0 0c-7-4-4-12 0-18 1 5 6 6 5 12 2-2 2-4 2-6 3 4 2 10-7 12z" fill="#FF9A3D" stroke="#E8504A" stroke-width="1.2"/></g></g>`;
  if (k === 'beaver')
    return `<g transform="translate(46 96)"><path d="M-20 6h60" stroke="#8A6236" stroke-width="7" stroke-linecap="round"/><path d="M-14-2h44" stroke="#9B6A38" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(24 -16)"><ellipse cx="0" cy="8" rx="15" ry="13" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.6"/><ellipse cx="14" cy="16" rx="9" ry="4" fill="#6E4524" transform="rotate(-20 14 16)"/><circle cx="-6" cy="-6" r="4" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.2"/><circle cx="6" cy="-6" r="4" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.2"/>
      <circle cx="0" cy="-2" r="11" fill="#B37A48" stroke="#5E3A1C" stroke-width="1.4"/><circle cx="-4" cy="-4" r="1.7"/><circle cx="4" cy="-4" r="1.7"/><ellipse cx="0" cy="1" rx="3.2" ry="2.2" fill="#3A2412"/><rect x="-2.2" y="3" width="4.4" height="4.6" rx="1" fill="#fff" stroke="#5E3A1C" stroke-width=".8"/></g></g>`;
  if (k === 'fish') return `<g id="fishes"></g>`;
  return '';
}
function bossSVG(k) {
  const claw = (
    r,
    x
  ) => `<g id="cl-${r}" transform="translate(${x} 86)"><g class="arm"><path d="M0-30V18" stroke="#D94F3B" stroke-width="9" stroke-linecap="round"/><path d="M0-30V18" stroke="#F0644F" stroke-width="5.5" stroke-linecap="round"/>
      <g transform="translate(0 24)"><path d="M-3-4C-20-2-22 18-6 24-12 14-10 6-1 2Z" fill="#F0644F" stroke="#9E2E22" stroke-width="1.6" stroke-linejoin="round"/><path d="M3-4C20-2 22 18 6 24 12 14 10 6 1 2Z" fill="#F0644F" stroke="#9E2E22" stroke-width="1.6" stroke-linejoin="round"/>
      <path class="crack" d="M-12 6l4 3-3 4M10 4l-3 4 4 3" stroke="#6E1A10" stroke-width="1.6" fill="none" opacity="0"/></g></g></g>`;
  const tent = (
    r,
    x
  ) => `<g id="cl-${r}" transform="translate(${x} 86)"><g class="arm"><path d="M0-34C-12-10 12 4 0 30" stroke="#7B4FC0" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0-34C-12-10 12 4 0 30" stroke="#9B6BD6" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${[-20, -6, 8, 22].map((y, i) => `<circle cx="${i % 2 ? 3 : -3}" cy="${y}" r="2.4" fill="#E2C8FF"/>`).join('')}<path class="crack" d="M-6-4l5 3-4 4" stroke="#3A1F66" stroke-width="2" fill="none" opacity="0"/></g></g>`;
  if (k === 'crab')
    return `<g transform="translate(0 14)"><g id="bossB" transform="translate(180 0)">${[-1, 1].map(s => [0, 1, 2].map(i => `<path d="M${s * 44} ${46 + i * 9}q${s * 22} ${-4 + i * 3} ${s * 30} ${12 + i * 4}" stroke="#C9412F" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="0" cy="48" rx="62" ry="30" fill="#F0644F" stroke="#9E2E22" stroke-width="2"/><ellipse cx="0" cy="56" rx="48" ry="16" fill="#D94F3B" opacity=".55"/><ellipse cx="-18" cy="36" rx="14" ry="6" fill="#fff" opacity=".28"/>
    <path d="M-16 24V8M16 24V8" stroke="#9E2E22" stroke-width="3"/><circle cx="-16" cy="6" r="8" fill="#fff" stroke="#9E2E22" stroke-width="1.6"/><circle cx="16" cy="6" r="8" fill="#fff" stroke="#9E2E22" stroke-width="1.6"/>
    <circle cx="-15" cy="8" r="3.8" fill="#14171F"/><circle cx="17" cy="8" r="3.8" fill="#14171F"/><path d="M-24-1l12 3M24-1l-12 3" stroke="#6E1A10" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-12 50q12 8 24 0" stroke="#6E1A10" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></g>${claw('h', LX.h - 10)}${claw('g', LX.g + 10)}`;
  if (k === 'octo')
    return `<g transform="translate(0 10)"><g id="bossB" transform="translate(180 0)"><path d="M-46 52q-10 20-26 22M46 52q10 20 26 22M-30 60q-4 20-14 28M30 60q4 20 14 28" stroke="#9B6BD6" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M-52 56C-60 10-30-12 0-12S60 10 52 56C30 68-30 68-52 56Z" fill="#9B6BD6" stroke="#5B3596" stroke-width="2"/><ellipse cx="-16" cy="8" rx="16" ry="8" fill="#fff" opacity=".25"/>
    ${[
      [-22, 30],
      [22, 30]
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#5B3596" stroke-width="1.6"/><circle cx="${x + 1}" cy="${y + 2}" r="5.5" fill="#14171F"/><circle cx="${x - 1}" cy="${y}" r="1.8" fill="#fff"/>`
      )
      .join('')}
    <path d="M-34 16l14 6M34 16l-14 6" stroke="#3A1F66" stroke-width="3" stroke-linecap="round"/><path d="M-8 48q8 6 16 0" stroke="#3A1F66" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${[
      [-36, 40],
      [36, 44],
      [-6, 4],
      [10, 12]
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#C9A8F2"/>`)
      .join('')}</g></g>${tent('h', LX.h - 10)}${tent('g', LX.g + 10)}`;
  if (k === 'shark')
    return `<g id="shk" transform="translate(180 40)"><g class="body"><path d="M-46 4C-30-22 30-24 48 0 30 22-30 22-46 4Z" fill="#7D8FA3" stroke="#3E4C5E" stroke-width="2"/><path d="M-44 6C-20 18 24 18 46 2 30 14-30 16-44 6Z" fill="#E9EEF3"/>
    <path d="M-6-14L4-40 18-14" fill="#7D8FA3" stroke="#3E4C5E" stroke-width="2" stroke-linejoin="round"/><path d="M-46 4l-18-16 4 18-4 16z" fill="#7D8FA3" stroke="#3E4C5E" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="30" cy="-4" r="3.4" fill="#14171F"/><circle cx="29" cy="-5" r="1" fill="#fff"/><path d="M24-10l10 2" stroke="#3E4C5E" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M22 8l3 4 3-4 3 4 3-4 3 4 3-4" stroke="#fff" stroke-width="1.6" fill="#3E4C5E" stroke-linejoin="round"/>${[-10, -4, 2].map(x => `<path d="M${x}-4v8" stroke="#3E4C5E" stroke-width="1.4"/>`).join('')}</g></g>`;
  return '';
}
// quel décor pour l'étape en cours
let decoKey = '';
function sceneFor(force) {
  if (!S || !$('deco')) return;
  const k = S.kind,
    ph = S.ph,
    inEv = ph === 'play' || ph === 'clear' || ph === 'final';
  const dk = (inEv ? k : 'none') + ':' + S.eid;
  if (force || dk !== decoKey) {
    decoKey = dk;
    $('deco').innerHTML = inEv ? decoSVG(k) : '';
    $('boss').innerHTML = inEv && K[k] && K[k].boss ? bossSVG(k) : '';
    for (const r of ['h', 'g']) {
      $('rk-' + r).innerHTML = k === 'storm' ? waveSVG() : k === 'gull' ? gullSVG() : rockSVG();
      $('rk-' + r).style.display = 'none';
      RK[r].busy = false;
    }
    if (k === 'chest' && ph === 'clear') {
      $('lid')?.setAttribute('transform', 'translate(0 -6) rotate(-32 24 -16)');
      $('coins')?.setAttribute('opacity', '1');
      $('coins')?.setAttribute('transform', 'translate(0 -20)');
    }
  }
  if (K[k] && K[k].boss && S.bs && k !== 'shark')
    for (const r of ['h', 'g']) {
      const c = $('cl-' + r);
      if (c) {
        const gone = S.bs.hp[r] <= 0;
        c.style.opacity = gone ? '0' : '1';
        c.querySelectorAll('.crack').forEach(e =>
          e.setAttribute('opacity', Math.min(1, ((needOf(k) - S.bs.hp[r]) / needOf(k)) * 1.6).toFixed(2))
        );
      }
    }
  // tempête : ciel sombre et pluie
  const sky = $('sky');
  const stormy = k === 'storm' && inEv;
  if (sky.dataset.on !== String(stormy)) {
    sky.dataset.on = String(stormy);
    sky.innerHTML = stormy
      ? `<rect width="${VW}" height="${VH}" fill="#1B2A44" opacity=".38"/><g id="rain">${Array.from({ length: 46 }, () => `<path d="M${ri(0, VW)} ${ri(-40, VH)}l-5 14" stroke="#CFE3FF" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</g><rect id="flash" width="${VW}" height="${VH}" fill="#fff" opacity="0"/>`
      : '';
  }
  const mv = $('mapv');
  if (ph === 'map') drawMap();
  else if (mv.firstChild) mv.innerHTML = '';
}
// la carte au trésor (sur la scène pendant le choix de la route)
function drawMap() {
  const g = $('mapv');
  if (!S || !S.map) return;
  const M = S.map,
    n = M.rows.length,
    top = 64,
    bot = VH - 44,
    yy = r => bot - ((bot - top) * r) / (n - 1),
    xx = (r, c) => 70 + (220 * (c + 0.5)) / M.rows[r].length;
  const V = S.vote,
    [cr, cc] = S.at,
    opt = new Set(V && V.k === 'map' ? V.opts.map(c => cr + 1 + ',' + c) : []),
    path = new Set(S.path);
  let s = '';
  s += `<rect x="14" y="8" width="${VW - 28}" height="${VH - 16}" rx="18" fill="url(#parch)" stroke="#C9A866" stroke-width="2.5"/><text x="${VW / 2}" y="30" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="15" fill="#8A6A2E">${esc(RIV[S.riv].n)}</text>`;
  for (let r = 0; r < n - 1; r++)
    M.rows[r].forEach((_, c) =>
      M.ed[r][c].forEach(d => {
        const on =
            path.has(r + ',' + c) &&
            path.has(r + 1 + ',' + d) &&
            S.path.indexOf(r + 1 + ',' + d) === S.path.indexOf(r + ',' + c) + 1,
          nx = r === cr && c === cc && opt.has(r + 1 + ',' + d);
        s += `<path d="M${xx(r, c)} ${yy(r)}L${xx(r + 1, d)} ${yy(r + 1)}" stroke="${on ? '#8A5A2B' : nx ? '#E0A800' : '#CDB487'}" stroke-width="${on || nx ? 3.4 : 2}" stroke-dasharray="${on ? '0' : '5 6'}" ${nx ? 'class="ant"' : ''} stroke-linecap="round"/>`;
      })
    );
  M.rows.forEach((row, r) =>
    row.forEach((nd, c) => {
      const id = r + ',' + c,
        inf = nd.t === 'start' ? { ic: 'start' } : nodeInfo(nd),
        cur = r === cr && c === cc,
        op = opt.has(id),
        done = path.has(id) && !cur,
        x = xx(r, c),
        y = yy(r),
        R = nd.t === 'boss' ? 19 : 15;
      const vs =
        op && V
          ? ['h', 'g']
              .filter(p => V.opts[V.v[p]] === c)
              .map(
                (p, i) =>
                  `<g transform="translate(${x + R - 2 + i * 16} ${y - R + 4}) scale(.55)">${duckSVG(p, false)}</g>`
              )
              .join('')
          : '';
      s += `<g ${op ? `data-opt="${V.opts.indexOf(c)}" style="cursor:pointer"` : ''}><circle cx="${x}" cy="${y}" r="${R + (op ? 4 : 0)}" fill="${done ? '#DDF3E2' : '#fff'}" stroke="${op ? '#E0A800' : done ? '#3FA45B' : cur ? '#2F6FD0' : '#CDB487'}" stroke-width="${op || cur ? 3 : 2}" ${op ? 'class="pulse"' : ''}/>
      <svg x="${x - R * 0.72}" y="${y - R * 0.72}" width="${R * 1.44}" height="${R * 1.44}" viewBox="0 0 30 30">${IC[inf.ic]}</svg>${vs}</g>`;
      if (cur)
        s += `<g transform="translate(${x} ${y + R + 2}) scale(.5)"><path d="M-22 0h44" stroke="#8A6236" stroke-width="7" stroke-linecap="round"/><g transform="translate(-9 -3)">${duckSVG('h', true)}</g><g transform="translate(9 -3)">${duckSVG('g', false)}</g></g>`;
    })
  );
  g.innerHTML = s;
}
sv.addEventListener('click', e => {
  const t = e.target.closest('[data-opt]');
  if (!t || !S || !S.vote || S.ph !== 'map') return;
  audioOn();
  sfx('vote');
  me({ t: 'vote', i: +t.dataset.opt, e: null });
});

// petites animations ponctuelles
const NS = 'http://www.w3.org/2000/svg';
function splash(x, y, n = 8, col = '#fff') {
  if (reduce) return;
  const l = $('fxl');
  for (let i = 0; i < n; i++) {
    const c = document.createElementNS(NS, 'circle'),
      a = -Math.PI * rand(0.05, 0.95),
      d = rand(14, 30);
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('r', rand(1.8, 3.6));
    c.setAttribute('fill', col);
    l.append(c);
    c.animate(
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 0 }
      ],
      { duration: 520, easing: 'ease-out' }
    ).onfinish = () => c.remove();
  }
}
function flyLog(inward) {
  if (reduce) return;
  const l = $('fxl'),
    g = document.createElementNS(NS, 'g');
  g.innerHTML = `<circle r="8.6" fill="#C98F52" stroke="#7A5228" stroke-width="1.3"/><circle r="5.2" fill="none" stroke="#9B6A38"/>`;
  l.append(g);
  const dx = rand(-90, 90),
    kf = [
      { transform: `translate(180px,${RY}px) rotate(0)` },
      { transform: `translate(${180 + dx * 0.6}px,${RY - 60}px) rotate(200deg)`, offset: 0.45 },
      { transform: `translate(${180 + dx}px,${RY + 40}px) rotate(400deg)`, opacity: 0 }
    ];
  g.animate(
    inward
      ? [
          { transform: `translate(60px,96px) rotate(0)`, opacity: 1 },
          { transform: `translate(120px,${RY - 80}px) rotate(200deg)`, offset: 0.5 },
          { transform: `translate(180px,${RY}px) rotate(360deg)`, opacity: 0.2 }
        ]
      : kf,
    { duration: 900, easing: 'ease-out' }
  ).onfinish = () => g.remove();
}
function jumpFish(r) {
  if (reduce) return;
  const l = $('fxl'),
    g = document.createElementNS(NS, 'g'),
    x0 = LX[r] + rand(-50, 50),
    y0 = RY - rand(30, 90);
  g.innerHTML = `<path d="M-10 0c4-7 12-8 17-2l5-4v12l-5-4c-5 6-13 5-17-2z" fill="${pickOne(['#4FA3E3', '#FF9A3D', '#F7A1A8'])}" stroke="#1F5E9E" stroke-width="1.2"/><circle cx="-5" cy="-1" r="1.2"/>`;
  l.append(g);
  g.animate(
    [
      { transform: `translate(${x0}px,${y0}px) rotate(-40deg)` },
      { transform: `translate(${(x0 + 180) / 2}px,${y0 - 50}px) rotate(10deg)`, offset: 0.5 },
      { transform: `translate(180px,${RY - 10}px) rotate(60deg) scale(.6)`, opacity: 0.3 }
    ],
    { duration: 700, easing: 'ease-out' }
  ).onfinish = () => {
    g.remove();
    splash(180, RY - 6, 5);
  };
}
function paddle(r) {
  const p = $('pd-' + r);
  if (!p || reduce) return;
  p.animate(
    [
      { transform: 'rotate(0)' },
      { transform: `rotate(${r === 'h' ? 28 : -28}deg)` },
      { transform: 'rotate(0)' }
    ],
    { duration: 380, easing: 'ease-in-out' }
  );
}
function shake() {
  const s = $('scene');
  s.classList.remove('shake');
  void s.offsetWidth;
  s.classList.add('shake');
}
function flash() {
  const f = $('flash');
  if (!f || reduce) return;
  f.animate([{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], {
    duration: 600
  });
}
let toastT = 0;
function toast(txt, gold) {
  const t = $('toast');
  t.textContent = txt;
  t.classList.toggle('gold', !!gold);
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2300);
}
let bigT = 0;
function big(txt, ms = 1500) {
  const b = $('big');
  b.innerHTML = `<b>${txt}</b>`;
  clearTimeout(bigT);
  bigT = setTimeout(() => (b.innerHTML = ''), ms);
}
function tween(ms, fn) {
  if (reduce) {
    fn(1);
    return;
  }
  const t0 = now();
  const f = t => {
    const k = Math.min(1, (t - t0) / ms);
    fn(k);
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
// rocher / vague / mouette qui s'écarte (bonne réponse) ou qui percute (raté)
const RK = { h: { on: false, k: 0, busy: false }, g: { on: false, k: 0, busy: false } };
const rockY = k => -30 + k * (RY - 58 + 30);
function rockOut(r, hitIt) {
  const g = $('rk-' + r);
  if (!g || g.style.display === 'none') return;
  const k = RK[r].k,
    y = rockY(k),
    x = LX[r];
  RK[r].on = false;
  RK[r].busy = true;
  const done = () => {
    g.style.display = 'none';
    RK[r].busy = false;
  };
  if (reduce) {
    done();
    return;
  }
  if (hitIt)
    g.animate(
      [
        { transform: `translate(${x}px,${y}px)` },
        { transform: `translate(${x}px,${RY - 36}px) scale(1.08)`, offset: 0.5 },
        { transform: `translate(${x}px,${RY - 30}px) scale(.3)`, opacity: 0 }
      ],
      { duration: 420, easing: 'ease-in' }
    ).onfinish = done;
  else {
    const dx = r === 'h' ? -110 : 110;
    splash(x, y + 12, 8);
    g.animate(
      [
        { transform: `translate(${x}px,${y}px)` },
        { transform: `translate(${x + dx}px,${y - 26}px) rotate(${dx > 0 ? 40 : -40}deg)`, opacity: 0 }
      ],
      { duration: 480, easing: 'ease-out' }
    ).onfinish = done;
  }
}
function clawHit(r) {
  const c = $('cl-' + r);
  if (!c || reduce) return;
  c.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 260 });
}
