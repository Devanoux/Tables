// Thème choisi dans Réglages : clair, sombre ou automatique (comme le téléphone).
// Chargé dans le <head> de l'app et de chaque jeu, pour que la bonne couleur soit là dès le premier affichage.
// Le choix vit dans sa propre clé (pas dans la sauvegarde) : rien à lire de lourd avant d'afficher la page.

const THEME_KEY = 'tables-theme';
const DARK_MQ = matchMedia('(prefers-color-scheme: dark)');

function themeGet() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : 'auto';
  } catch (e) {
    return 'auto';
  }
}
// vrai si l'écran est en sombre en ce moment (choix forcé, sinon le téléphone)
const themeDark = () => {
  const t = themeGet();
  return t === 'auto' ? DARK_MQ.matches : t === 'dark';
};
function themeApply() {
  const t = themeGet(),
    r = document.documentElement;
  if (t === 'auto') r.removeAttribute('data-theme');
  else r.setAttribute('data-theme', t);
  // la barre du navigateur : dans l'app, deux balises (une par mode du téléphone) ; un choix forcé les met d'accord
  document.querySelectorAll('meta[name="theme-color"][media]').forEach(m => {
    const dk = /dark/.test(m.media);
    m.content = t === 'auto' ? (dk ? '#000000' : '#ffffff') : t === 'dark' ? '#000000' : '#ffffff';
  });
}
function themeSet(t) {
  try {
    if (t === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, t);
  } catch (e) {}
  themeApply();
}
themeApply();
// un autre onglet (ou un jeu) a changé le thème
addEventListener('storage', e => e.key === THEME_KEY && themeApply());
// retour sur une page gardée en mémoire (bouton retour) : le thème a pu changer entre-temps
addEventListener('pageshow', themeApply);
