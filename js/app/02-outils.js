// Petits outils de l'app : dates, mélange, icônes et étoiles en SVG.

const pad2 = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); // date locale
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const TODAY = () => dkey(new Date()),
  YEST = () => dkey(addDays(new Date(), -1));
// 7×3 et 3×7 = le même calcul
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const ICON = {
  d: '<path d="M5 4h10a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
  p: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3"/>',
  c: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  cp: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
  ok: '<path d="M5 12l5 5 9-10"/>',
  lock: '<path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/>'
};
const svg = k =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const star = on =>
  `<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z" fill="${on ? '#F2B53A' : '#E6DCC8'}" stroke="${on ? '#C48619' : '#D3C5A8'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const starsOf = s => (s >= 1 ? 3 : s >= 0.8 ? 2 : 1);
const flameSVG = () =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4c3 10 16 16 16 32a16 16 0 0 1-32 0c0-8 4-13 8-17 0 6 3 9 6 10-2-9 0-17 2-25z" fill="#E8823F"/><path d="M32 30c2 6 9 8 9 16a9 9 0 0 1-18 0c0-5 3-8 5-10 0 3 2 5 3 5-1-4 0-8 1-11z" fill="#F2B53A"/></svg>`;
