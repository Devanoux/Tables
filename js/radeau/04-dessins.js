// Dessins : canards, chapeaux, voiles, icônes des étapes.

// h = celui qui crée le salon (canard jaune), g = celui qui rejoint (canard menthe)
const COL = {
  h: { c: '#FFD23F', d: '#F0A500', ink: '#6B4300' },
  g: { c: '#8EE3C0', d: '#3FB58A', ink: '#14553D' }
};
const SAILS = {
  '': { n: 'Voile blanche', c: 0 },
  rayee: { n: 'Voile rayée', c: 15 },
  etoile: { n: 'Voile étoilée', c: 20 },
  arc: { n: 'Voile arc-en-ciel', c: 35 }
};
function sailSVG(id, s = 1) {
  const p = 'M1-44c15 4 23 15 21 28-8-6-15-6-21-4z';
  const g = `<g transform="scale(${s})"><path d="M0-6V-48" stroke="#8A6236" stroke-width="2.4" stroke-linecap="round"/>`;
  if (id === 'rayee')
    return (
      g +
      `<clipPath id="sc${s}"><path d="${p}"/></clipPath><path d="${p}" fill="#fff"/><g clip-path="url(#sc${s})">${[0, 1, 2, 3].map(i => `<rect x="0" y="${-44 + i * 8}" width="30" height="4" fill="#E8504A"/>`).join('')}</g><path d="${p}" fill="none" stroke="#C9B48A" stroke-width="1"/></g>`
    );
  if (id === 'etoile')
    return (
      g +
      `<path d="${p}" fill="#2F6FD0" stroke="#1F4F9E" stroke-width="1"/><path d="M11-36l1.6 3.4 3.7.5-2.7 2.5.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.5 3.7-.5z" fill="#FFC933"/></g>`
    );
  if (id === 'arc')
    return (
      g +
      `<clipPath id="sa${s}"><path d="${p}"/></clipPath><g clip-path="url(#sa${s})">${['#E8504A', '#FF9A3D', '#FFC933', '#4FB06A', '#2F6FD0', '#9B6BD6'].map((c, i) => `<rect x="0" y="${-46 + i * 5.4}" width="30" height="5.6" fill="${c}"/>`).join('')}</g><path d="${p}" fill="none" stroke="#fff" stroke-width="1"/></g>`
    );
  return g + `<path d="${p}" fill="#fff" stroke="#C9B48A" stroke-width="1.2"/></g>`;
}
// le canard d'un joueur : celui qu'il a habillé dans l'app (h = qui a créé le salon, g = qui a rejoint)
const skinOf = r =>
  S && S.gear && S.gear[r] && S.gear[r].skin ? Duck.clean(S.gear[r].skin) : r === 'h' ? Duck.skin() : GUEST0;
function duckSVG(r, flip, k) {
  return Duck.body(k || skinOf(r), flip);
}
const duckIcon = (r, k) => `<svg viewBox="-17 -43 36 45" aria-hidden="true">${duckSVG(r, false, k)}</svg>`;
const SYM = [
  {
    n: 'le coquillage',
    s: '<path d="M12 21L3.5 9.5A9.5 9.5 0 0 1 20.5 9.5Z" fill="#F7A1A8" stroke="#B5525C" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 21L8 6.5M12 21V5M12 21l4-14.5M12 21L5 8M12 21l7-13" stroke="#B5525C" stroke-width="1"/>'
  },
  {
    n: 'l’étoile',
    s: '<path d="M12 2.5l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3 1.2-6.4-4.7-4.4 6.4-.8z" fill="#FFB43D" stroke="#C2771C" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="1.6" fill="#fff" opacity=".6"/>'
  },
  {
    n: 'le poisson',
    s: '<path d="M3 12c3-5 9-6.5 14-2l4-3v10l-4-3c-5 4.5-11 3-14-2z" fill="#4FA3E3" stroke="#1F5E9E" stroke-width="1.3" stroke-linejoin="round"/><circle cx="7.5" cy="11" r="1.3" fill="#14171F"/>'
  },
  {
    n: 'l’ancre',
    s: '<circle cx="12" cy="4.5" r="2.3" fill="none" stroke="#56657A" stroke-width="2"/><path d="M12 7v14M7.5 10.5h9M4 14.5c1 4 4.5 6.5 8 6.5s7-2.5 8-6.5" fill="none" stroke="#56657A" stroke-width="2.2" stroke-linecap="round"/>'
  }
];
const symSVG = i => `<svg viewBox="0 0 24 24" aria-hidden="true">${SYM[i].s}</svg>`;
// icônes des étapes (contenu d'un carré 30 × 30)
const IC = {
  start:
    '<circle cx="15" cy="15" r="11" fill="#DDF3E2" stroke="#3FA45B" stroke-width="1.6"/><path d="M11 21V9l9 4-9 4" fill="#3FA45B" stroke="#22663A" stroke-width="1.2" stroke-linejoin="round"/>',
  rocks:
    '<path d="M4 24c0-6 3-11 8-12 2-5 9-5 11 0 3 1 4 6 3 12z" fill="#8B96A6" stroke="#55606F" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 17c1-2 3-3 5-3" stroke="#C3CBD6" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M2 25h26" stroke="#4FA3E3" stroke-width="2.4" stroke-linecap="round"/>',
  rapids:
    '<path d="M6 24c0-5 2-9 6-10 2-4 7-4 9 0 2 1 3 5 2 10z" fill="#8B96A6" stroke="#55606F" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 9q4-3 8 0t8 0 8 0M3 15q3-2 5 0" stroke="#2F6FD0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2 25h26" stroke="#4FA3E3" stroke-width="2.4" stroke-linecap="round"/>',
  chest:
    '<path d="M5 13c0-5 4-7 10-7s10 2 10 7z" fill="#B8742F" stroke="#6E4114" stroke-width="1.3"/><rect x="5" y="13" width="20" height="11" rx="1.5" fill="#C9843A" stroke="#6E4114" stroke-width="1.3"/><path d="M5 13h20M10 7v17M20 7v17" stroke="#F4C24D" stroke-width="1.8"/><rect x="13" y="12" width="4" height="5" rx="1" fill="#F4C24D" stroke="#9A6A12" stroke-width=".9"/>',
  storm:
    '<path d="M8 15a5 5 0 0 1 1-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8z" fill="#6E7A8C" stroke="#3E4756" stroke-width="1.3"/><path d="M15 15l-3 6h4l-2 6" stroke="#FFC933" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 18l-1 3M21 18l-1 3" stroke="#4FA3E3" stroke-width="1.8" stroke-linecap="round"/>',
  event:
    '<circle cx="15" cy="15" r="11" fill="#FFF0C2" stroke="#E0A800" stroke-width="1.6"/><path d="M11.5 12a3.5 3.5 0 1 1 5 3c-1.2.6-1.5 1.3-1.5 2.5" fill="none" stroke="#8A5A00" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="21.5" r="1.5" fill="#8A5A00"/>',
  camp: '<path d="M4 24L15 6l11 18z" fill="#E8504A" stroke="#9E2E22" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 6v18M12 24l3-7 3 7" fill="#FFF4D6" stroke="#9E2E22" stroke-width="1.1" stroke-linejoin="round"/><path d="M3 25h24" stroke="#8A6236" stroke-width="2" stroke-linecap="round"/>',
  fish: '<path d="M4 15c3-6 10-7 15-2l5-4v12l-5-4c-5 5-12 4-15-2z" fill="#4FA3E3" stroke="#1F5E9E" stroke-width="1.3" stroke-linejoin="round"/><circle cx="9" cy="13.5" r="1.4" fill="#14171F"/><path d="M5 24q5-3 10 0t10 0" stroke="#7FB2F0" stroke-width="2" fill="none" stroke-linecap="round"/>',
  beaver:
    '<ellipse cx="15" cy="17" rx="9" ry="8" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.3"/><circle cx="9" cy="10" r="2.6" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.1"/><circle cx="21" cy="10" r="2.6" fill="#A0673A" stroke="#5E3A1C" stroke-width="1.1"/><circle cx="12" cy="15" r="1.3"/><circle cx="18" cy="15" r="1.3"/><ellipse cx="15" cy="19" rx="2.4" ry="1.6" fill="#3A2412"/><rect x="13.3" y="20.4" width="3.4" height="3.6" rx=".8" fill="#fff" stroke="#5E3A1C" stroke-width=".7"/>',
  gull: '<path d="M3 14q6-6 12 1 6-7 12-1-6-2-12 5-6-7-12-5z" fill="#fff" stroke="#56657A" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 15l2 2-2 1" fill="#FF9A3D"/><circle cx="21" cy="22" r="4" fill="#FFC933" stroke="#E0A800" stroke-width="1.2"/>',
  current:
    '<path d="M4 10q5-4 10 0t10 0M4 17q5-4 10 0t10 0M4 24q5-4 10 0t10 0" stroke="#2F6FD0" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M22 6l4 4-4 4" stroke="#3FA45B" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  crab: '<ellipse cx="15" cy="19" rx="10" ry="6.5" fill="#F0644F" stroke="#9E2E22" stroke-width="1.3"/><path d="M6 15C2 13 2 8 5 7c0 2 1 3 3 3M24 15c4-2 4-7 1-8 0 2-1 3-3 3" fill="#F0644F" stroke="#9E2E22" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 13V9M18 13V9" stroke="#9E2E22" stroke-width="1.4"/><circle cx="12" cy="8.5" r="2" fill="#fff" stroke="#9E2E22"/><circle cx="18" cy="8.5" r="2" fill="#fff" stroke="#9E2E22"/><circle cx="12.4" cy="8.7" r=".9"/><circle cx="18.4" cy="8.7" r=".9"/>',
  octo: '<path d="M7 16a8 8 0 1 1 16 0" fill="#9B6BD6" stroke="#5B3596" stroke-width="1.3"/><path d="M7 16q-2 6-5 7M11 16q-1 6-3 9M15 16v10M19 16q1 6 3 9M23 16q2 6 5 7" stroke="#9B6BD6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="#fff"/><circle cx="18" cy="12" r="2" fill="#fff"/><circle cx="12.3" cy="12.3" r="1"/><circle cx="18.3" cy="12.3" r="1"/>',
  shark:
    '<path d="M2 20q12-9 26 0-13 5-26 0z" fill="#7D8FA3" stroke="#3E4C5E" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 15l3-9 4 10" fill="#7D8FA3" stroke="#3E4C5E" stroke-width="1.3" stroke-linejoin="round"/><path d="M20 21l1.5 1.6 1.5-1.6 1.5 1.4" stroke="#fff" stroke-width="1" fill="none"/><circle cx="22" cy="18" r="1.1"/>'
};
const icon = (k, cls = '') =>
  `<svg viewBox="0 0 30 30" aria-hidden="true" class="${cls}">${IC[k] || IC.event}</svg>`;
const coin = () =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFC933" stroke="#E0A800" stroke-width="2"/></svg>';
