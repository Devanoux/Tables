// Sauvegarde de l'app (tables-du-jour-v1) : chargement, enregistrement, série de jours.

let S;
function blank() {
  return { v: 2, streak: 0, best: 0, lastDay: null, days: [], facts: {}, path: {} };
}
function load() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  S = Object.assign(blank(), raw || {});
  if (!S.path) S.path = {};
  if (!S.facts || typeof S.facts !== 'object') S.facts = {}; // une sauvegarde abîmée ne bloque plus l'app
  // v91 : une seule opération préférée (pref.op, « * » pour tout) → la liste de celles que tu travailles
  if (S.pref && !Array.isArray(S.pref.ops) && S.pref.op) {
    S.pref.ops = S.pref.op === '*' ? [...OPLIST] : [S.pref.op];
    delete S.pref.op;
  }
  L = buildL(opOf(S)); // le parcours de l'opération choisie
  // migration v1 → v2 : clés « table x n » fusionnées en clés uniques, et niveau de départ
  if (raw && raw.v !== 2) {
    const nf = {};
    for (const [k, f] of Object.entries(S.facts || {})) {
      const [a, b] = k.split('x').map(Number),
        c = ck(a, b),
        g = nf[c] || (nf[c] = { ok: 0, err: 0, w: 0, box: null, next: null });
      g.ok += f.ok || 0;
      g.err += f.err || 0;
      g.w = Math.max(g.w, f.w || 0);
    }
    for (const g of Object.values(nf)) {
      g.box = g.w > 0 ? 0 : g.ok > 0 ? 1 : null;
      g.next = TODAY();
    }
    S.facts = nf;
    S.v = 2;
    save();
  }
  // lot B : chaque calcul reçoit sa mémoire (stabilité en jours), tirée de son ancien niveau (memoire.js)
  for (const f of Object.values(S.facts)) memInit(f, TODAY());
}
function save() {
  try {
    saveWrite(JSON.stringify(S)); // sauvegarde.js
  } catch (e) {
    storeFail(); // rien n'est enregistré : on le dit (outils.js)
  }
}
