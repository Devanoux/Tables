// Les quatre opérations du calcul mental : multiplication (x), addition (+), soustraction (-) et division (:).
// Chargé par l'app et par les jeux, juste après outils.js. L'opération choisie avec le bouton du milieu
// de la barre d'onglets est rangée dans la sauvegarde de l'app (S.op, « x » par défaut).
//
// Les calculs suivis (S.facts, mêmes niveaux 0 à 5 pour les quatre opérations) :
//  - multiplication : une clé par calcul, « 7x8 » ;
//  - division liée aux tables : une clé par calcul, « 56:8 » (56 ÷ 8) ; au-delà (reste, nombre caché, grands
//    nombres), une clé par compétence (« :@r », « :@mf »…) ;
//  - addition et soustraction jusqu'à 20 : une clé par calcul, « 7+8 », « 13-5 » ;
//  - au-delà, une clé par COMPÉTENCE (« +@21r » = 2 chiffres + 1 chiffre avec retenue) : on n'apprend pas
//    47 + 8 par cœur, on apprend la méthode. Le dernier calcul raté (ex) revient pour être retravaillé.
//
// Le parcours de l'addition et de la soustraction : 12 étapes en 3 chapitres (OPU), du plus simple
// (jusqu'à 10) aux milliers (2450 + 1375), avec une révision à la fin de chaque chapitre.
// La division (lot C) : 9 étapes en 2 chapitres, du nombre caché (5 × ? = 35) à la division avec un reste.

const IV = [0, 1, 2, 4, 7, 14]; // jours avant de revoir un calcul selon son niveau
const OPSYM = { x: '×', '+': '+', '-': '−', ':': '÷' };
const OPNAME = { x: 'Multiplication', '+': 'Addition', '-': 'Soustraction', ':': 'Division' };
const OPLIST = ['x', '+', '-', ':'];
const OPPRE = { x: 't', '+': 'a', '-': 's', ':': 'd' }; // début des identifiants de leçons (t7-d, a3-p, s5-c, d2-d)
const opNext = op => OPLIST[(OPLIST.indexOf(op) + 1) % OPLIST.length];
const opOf = S => (S && OPSYM[S.op] ? S.op : 'x');
// la division donne le quotient (38 ÷ 7 → 5 ; le reste est demandé à part, voir opAns)
const opCalc = (op, a, b) =>
  op === '+' ? a + b : op === '-' ? a - b : op === ':' ? (b ? Math.floor(a / b) : 0) : a * b;
const keyOp = k =>
  /^\d+x\d+$/.test(k)
    ? 'x'
    : k[0] === ':' || /^\d+:\d+$/.test(k)
      ? ':'
      : k[0] === '+' || k.includes('+')
        ? '+'
        : '-';
const isSkill = k => k.includes('@');
const opSplit = k => k.split(keyOp(k) === 'x' ? 'x' : keyOp(k)).map(Number); // « 56:8 » → [56, 8]
// l'ordre compte (on ne montre pas 8 − 13 ni 8 ÷ 56)
const opComm = op => op === 'x' || op === '+';

// ---------- les étapes du parcours (addition et soustraction) ----------
// f : liste des calculs de base (clés) ; sk : la compétence entraînée ; t : secondes pour « rapide »
const OPU = {
  '+': [
    {
      id: 'a10',
      ch: 1,
      n: "Jusqu'à 10",
      ex: '6 + 3',
      c: '#F5E1A4',
      f: () => {
        const r = [];
        for (let a = 1; a <= 5; a++) for (let b = a; a + b <= 10; b++) r.push(a + '+' + b);
        return r;
      },
      tips: [
        'Pars du plus grand nombre et avance : 2 + 7 → 7, 8, 9.',
        'Les compléments à 10 : 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5. Retiens-les par cœur, ils servent partout.',
        'Les doubles : 3 + 3 = 6, 4 + 4 = 8, 5 + 5 = 10.'
      ]
    },
    {
      id: 'a20',
      ch: 1,
      n: 'Passer la dizaine',
      ex: '8 + 5',
      c: '#F8D2B4',
      f: () => {
        const r = [];
        for (let a = 2; a <= 9; a++) for (let b = Math.max(a, 11 - a); b <= 9; b++) r.push(a + '+' + b);
        return r;
      },
      tips: [
        "Complète d'abord jusqu'à 10 : 8 + 5 = 8 + 2 + 3 = 13.",
        'Les doubles aident : 7 + 8 = 7 + 7 + 1 = 15.',
        '+ 9, c’est + 10 − 1 : 6 + 9 = 16 − 1 = 15.'
      ]
    },
    {
      id: 'dz',
      ch: 2,
      n: 'Les dizaines',
      ex: '47 + 20',
      c: '#D5E5B4',
      sk: 'dz',
      t: 7,
      tips: [
        'Les dizaines s’ajoutent comme des petits nombres : 4 dizaines + 3 dizaines = 7 dizaines = 70.',
        'Ajouter 20, c’est avancer de 2 dizaines : 47 → 57 → 67.',
        'Les unités ne bougent pas : 47 + 20 finit par 7.'
      ]
    },
    {
      id: '21s',
      ch: 2,
      n: '2 chiffres + 1 chiffre',
      ex: '43 + 5',
      c: '#BFE6D9',
      sk: '21s',
      t: 7,
      tips: [
        'Ajoute seulement aux unités : 43 + 5 → 3 + 5 = 8, donc 48.',
        'Les dizaines ne changent pas tant que les unités restent sous 10.'
      ]
    },
    {
      id: '21r',
      ch: 2,
      n: 'Avec retenue',
      ex: '47 + 8',
      c: '#C3E1F4',
      sk: '21r',
      t: 8,
      tips: [
        "Complète jusqu'à la dizaine : 47 + 3 = 50, puis il reste 5 : 55.",
        '+ 9, c’est + 10 − 1 : 47 + 9 = 57 − 1 = 56.',
        'Les unités dépassent 10 : la dizaine monte de 1 (7 + 8 = 15, donc 40 + 15 = 55).'
      ]
    },
    {
      id: 'c100',
      ch: 2,
      n: 'Compléments à 100',
      ex: '37 + ? = 100',
      c: '#CCD3F5',
      sk: 'c100',
      t: 9,
      tips: [
        'Les unités font 10 et les dizaines font 9 : 37 + 63 → 7 + 3 = 10 et 3 + 6 = 9.',
        "Ou monte jusqu'à la dizaine, puis jusqu'à 100 : 37 → 40 (+ 3) → 100 (+ 60) : 63.",
        'Les compléments ronds à connaître : 25 + 75, 40 + 60, 15 + 85.'
      ]
    },
    {
      id: '22s',
      ch: 2,
      n: '2 chiffres + 2 chiffres',
      ex: '34 + 25',
      c: '#DCCBF0',
      sk: '22s',
      t: 9,
      tips: [
        'Les dizaines d’abord, puis les unités : 34 + 20 = 54, puis + 5 = 59.',
        'Ou dizaines avec dizaines, unités avec unités : 30 + 20 = 50, 4 + 5 = 9, donc 59.'
      ]
    },
    {
      id: '22r',
      ch: 2,
      n: '2 chiffres + 2 chiffres avec retenue',
      ex: '47 + 38',
      c: '#F6C9D2',
      sk: '22r',
      t: 11,
      tips: [
        'Les dizaines d’abord : 47 + 30 = 77, puis + 8 : 77 + 3 = 80, + 5 = 85.',
        'Arrondis quand ça finit par 8 ou 9 : 38 = 40 − 2, donc 47 + 40 = 87, − 2 = 85.'
      ]
    },
    {
      id: 'ct',
      ch: 3,
      n: 'Les centaines',
      ex: '470 + 50',
      c: '#F3D2BE',
      sk: 'ct',
      t: 9,
      tips: [
        '300 + 400 : 3 centaines + 4 centaines = 7 centaines = 700.',
        'Complète la centaine : 470 + 30 = 500, puis + 20 = 520.',
        'Ou compte en dizaines : 47 dizaines + 5 dizaines = 52 dizaines = 520.'
      ]
    },
    {
      id: '32',
      ch: 3,
      n: '3 chiffres + 2 chiffres',
      ex: '472 + 58',
      c: '#D2E6EE',
      sk: '32',
      t: 12,
      tips: [
        'Les dizaines puis les unités : 472 + 50 = 522, puis + 8 = 530.',
        'Les centaines ne bougent que si les dizaines débordent.'
      ]
    },
    {
      id: '33',
      ch: 3,
      n: '3 chiffres + 3 chiffres',
      ex: '472 + 365',
      c: '#E6E0C4',
      sk: '33',
      t: 15,
      tips: [
        'Découpe le 2e nombre : 472 + 300 = 772, + 60 = 832, + 5 = 837.',
        'Arrondis si c’est tout près : 472 + 398 = 472 + 400 − 2 = 870.'
      ]
    },
    {
      id: '44',
      ch: 3,
      n: 'Les milliers',
      ex: '2450 + 1375',
      c: '#DAD6F2',
      sk: '44',
      t: 18,
      tips: [
        'La même méthode, en partant des milliers : 2450 + 1000 = 3450, + 300 = 3750, + 75 = 3825.',
        'Cherche les compléments : 2450 + 1550 = 4000, car 450 + 550 = 1000.'
      ]
    }
  ],
  '-': [
    {
      id: 's10',
      ch: 1,
      n: "Jusqu'à 10",
      ex: '9 − 4',
      c: '#F5E1A4',
      f: () => {
        const r = [];
        for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) r.push(a + '-' + b);
        return r;
      },
      tips: [
        'Recule depuis le grand nombre : 9 − 3 → 8, 7, 6.',
        'Ou complète : 9 − 4, c’est 4 + ? = 9, donc 5.',
        'Les compléments à 10 marchent à l’envers : 10 − 7 = 3, car 7 + 3 = 10.'
      ]
    },
    {
      id: 's20',
      ch: 1,
      n: 'Passer la dizaine',
      ex: '13 − 5',
      c: '#F8D2B4',
      f: () => {
        const r = [];
        for (let a = 11; a <= 18; a++) for (let b = Math.max(2, a - 9); b <= 9; b++) r.push(a + '-' + b);
        return r;
      },
      tips: [
        "Recule jusqu'à 10, puis le reste : 13 − 5 = 13 − 3 − 2 = 8.",
        'Ou complète : 5 + 5 = 10, + 3 = 13, donc 13 − 5 = 8.',
        '− 9, c’est − 10 + 1 : 15 − 9 = 5 + 1 = 6.'
      ]
    },
    {
      id: 'dz',
      ch: 2,
      n: 'Les dizaines',
      ex: '64 − 20',
      c: '#D5E5B4',
      sk: 'dz',
      t: 7,
      tips: [
        '70 − 30 : 7 dizaines − 3 dizaines = 4 dizaines = 40.',
        'Retirer 20, c’est reculer de 2 dizaines : 64 → 54 → 44.',
        'Les unités ne bougent pas : 64 − 20 finit par 4.'
      ]
    },
    {
      id: '21s',
      ch: 2,
      n: '2 chiffres − 1 chiffre',
      ex: '47 − 5',
      c: '#BFE6D9',
      sk: '21s',
      t: 7,
      tips: [
        'Retire seulement aux unités : 47 − 5 → 7 − 5 = 2, donc 42.',
        'Les dizaines ne bougent pas tant qu’il reste assez d’unités.'
      ]
    },
    {
      id: '21r',
      ch: 2,
      n: 'Avec retenue',
      ex: '43 − 8',
      c: '#C3E1F4',
      sk: '21r',
      t: 8,
      tips: [
        "Recule jusqu'à la dizaine : 43 − 3 = 40, puis encore − 5 = 35.",
        '− 9, c’est − 10 + 1 : 43 − 9 = 33 + 1 = 34.',
        'Ou complète : 8 + 2 = 10, + 33 = 43, donc 35.'
      ]
    },
    {
      id: 'c100',
      ch: 2,
      n: '100 moins',
      ex: '100 − 37',
      c: '#CCD3F5',
      sk: 'c100',
      t: 9,
      tips: [
        "Complète jusqu'à 100 : 37 → 40 (+ 3) → 100 (+ 60), donc 63.",
        'Les unités font 10 et les dizaines font 9 : 100 − 37 → 3 (7 + 3 = 10) et 6 (3 + 6 = 9) : 63.'
      ]
    },
    {
      id: '22s',
      ch: 2,
      n: '2 chiffres − 2 chiffres',
      ex: '68 − 25',
      c: '#DCCBF0',
      sk: '22s',
      t: 9,
      tips: [
        'Retire les dizaines, puis les unités : 68 − 20 = 48, puis − 5 = 43.',
        'Ou dizaines avec dizaines, unités avec unités : 60 − 20 = 40, 8 − 5 = 3, donc 43.'
      ]
    },
    {
      id: '22r',
      ch: 2,
      n: '2 chiffres − 2 chiffres avec retenue',
      ex: '63 − 28',
      c: '#F6C9D2',
      sk: '22r',
      t: 11,
      tips: [
        'Les dizaines d’abord : 63 − 20 = 43, puis − 8 : 43 − 3 = 40, − 5 = 35.',
        'Arrondis : 28 = 30 − 2, donc 63 − 30 = 33, + 2 = 35.',
        'Ou complète : 28 → 30 (+ 2) → 63 (+ 33), donc 35.'
      ]
    },
    {
      id: 'ct',
      ch: 3,
      n: 'Les centaines',
      ex: '520 − 40',
      c: '#F3D2BE',
      sk: 'ct',
      t: 9,
      tips: [
        '700 − 300 : 7 centaines − 3 centaines = 4 centaines = 400.',
        'Recule jusqu’à la centaine : 520 − 20 = 500, puis − 20 = 480.',
        'Ou compte en dizaines : 52 dizaines − 4 dizaines = 48 dizaines = 480.'
      ]
    },
    {
      id: '32',
      ch: 3,
      n: '3 chiffres − 2 chiffres',
      ex: '472 − 58',
      c: '#D2E6EE',
      sk: '32',
      t: 12,
      tips: [
        'Les dizaines puis les unités : 472 − 50 = 422, puis − 8 = 414.',
        'Arrondis : − 58, c’est − 60 + 2 : 412 + 2 = 414.'
      ]
    },
    {
      id: '33',
      ch: 3,
      n: '3 chiffres − 3 chiffres',
      ex: '724 − 365',
      c: '#E6E0C4',
      sk: '33',
      t: 15,
      tips: [
        'Découpe : 724 − 300 = 424, − 60 = 364, − 5 = 359.',
        'Ou complète : 365 → 400 (+ 35) → 724 (+ 324), donc 359.'
      ]
    },
    {
      id: '44',
      ch: 3,
      n: 'Les milliers',
      ex: '5000 − 1250',
      c: '#DAD6F2',
      sk: '44',
      t: 18,
      tips: [
        'En partant des milliers : 5000 − 1000 = 4000, puis − 250 = 3750.',
        'Ou complète : 1250 → 2000 (+ 750) → 5000 (+ 3000), donc 3750.'
      ]
    }
  ],
  // la division (lot C) : d'abord le nombre caché (la multiplication à l'envers), puis les tables à l'envers,
  // puis plus loin (le reste, les dizaines, les grands nombres, ÷ 11 et 12)
  ':': [
    {
      id: 'mf',
      ch: 1,
      n: 'Le nombre caché',
      ex: '5 × ? = 35',
      c: '#F5E1A4',
      sk: 'mf',
      t: 8,
      tips: [
        'Cherche dans la table : 5 × 6 = 30, 5 × 7 = 35. Le nombre caché, c’est 7.',
        'Pars d’un calcul que tu connais : 5 × 10 = 50, c’est trop ; recule de 5 en 5 jusqu’à 35.',
        '5 × ? = 35, c’est la même chose que 35 ÷ 5 : la division, c’est la multiplication à l’envers.'
      ]
    },
    {
      id: 'd25',
      ch: 1,
      n: 'Diviser par 2, 5 et 10',
      ex: '35 ÷ 5',
      c: '#BEE7F2',
      f: () => divFacts([2, 5, 10]),
      tips: [
        '35 ÷ 5, c’est chercher 5 × ? = 35. La table de 5 donne la réponse : 7.',
        '÷ 2, c’est la moitié : 18 ÷ 2 = 9.',
        '÷ 10 : on enlève le 0, 70 ÷ 10 = 7.'
      ]
    },
    {
      id: 'd34',
      ch: 1,
      n: 'Diviser par 3 et 4',
      ex: '24 ÷ 4',
      c: '#F8D2B4',
      f: () => divFacts([3, 4]),
      tips: [
        '24 ÷ 4, c’est chercher 4 × ? = 24 : 4 × 6 = 24, donc 6.',
        '÷ 4, c’est la moitié de la moitié : 24 → 12 → 6.',
        '÷ 3 : compte de 3 en 3 jusqu’au nombre, 3, 6, 9… et compte tes bonds.'
      ]
    },
    {
      id: 'd67',
      ch: 1,
      n: 'Diviser par 6 et 7',
      ex: '42 ÷ 7',
      c: '#D5E5B4',
      f: () => divFacts([6, 7]),
      tips: [
        '42 ÷ 7, c’est chercher 7 × ? = 42 : 7 × 6 = 42, donc 6.',
        'Pars de 7 × 5 = 35 : il manque 7, donc 7 × 6 = 42.',
        '÷ 6, c’est ÷ 2 puis ÷ 3 : 48 → 24 → 8.'
      ]
    },
    {
      id: 'd89',
      ch: 1,
      n: 'Diviser par 8 et 9',
      ex: '72 ÷ 9',
      c: '#CCD3F5',
      f: () => divFacts([8, 9]),
      tips: [
        '72 ÷ 9, c’est chercher 9 × ? = 72 : 9 × 8 = 72, donc 8.',
        '÷ 8, c’est la moitié trois fois : 56 → 28 → 14 → 7.',
        'Avec 9, les chiffres du nombre font 9 : 72 → 7 + 2 = 9, et la réponse vaut le chiffre des dizaines + 1.'
      ]
    },
    {
      id: 'r',
      ch: 2,
      n: 'Avec un reste',
      ex: '38 ÷ 7',
      c: '#F6C9D2',
      sk: 'r',
      t: 12,
      tips: [
        'Cherche le plus grand nombre de la table qui rentre : dans 38, 7 × 5 = 35 (7 × 6 = 42, c’est trop).',
        'Ce qui dépasse, c’est le reste : 38 − 35 = 3. Donc 38 ÷ 7 = 5, reste 3.',
        'Le reste est toujours plus petit que le nombre qui divise : sinon, il rentre encore une fois.'
      ]
    },
    {
      id: 'dz',
      ch: 2,
      n: 'Les dizaines',
      ex: '240 ÷ 6',
      c: '#BFE6D9',
      sk: 'dz',
      t: 9,
      tips: [
        '240 ÷ 6 : 24 dizaines ÷ 6 = 4 dizaines, donc 40.',
        'Cache les zéros, divise, puis remets-les : 800 ÷ 4 → 8 ÷ 4 = 2 → 200.'
      ]
    },
    {
      id: 'g',
      ch: 2,
      n: 'Les grands nombres',
      ex: '84 ÷ 4',
      c: '#DCCBF0',
      sk: 'g',
      t: 14,
      tips: [
        'Découpe le nombre en morceaux faciles : 84 = 80 + 4, 80 ÷ 4 = 20, 4 ÷ 4 = 1, donc 21.',
        'Choisis des morceaux de la table : 96 ÷ 4 = (80 + 16) ÷ 4 = 20 + 4 = 24.',
        'Vérifie en multipliant : 4 × 24 = 96.'
      ]
    },
    {
      id: 'd1112',
      ch: 2,
      n: 'Diviser par 11 et 12',
      ex: '132 ÷ 12',
      c: '#F3D2BE',
      f: () => divFacts([11, 12], 12),
      tips: [
        '132 ÷ 12, c’est chercher 12 × ? = 132 : 12 × 11 = 132, donc 11.',
        'Pars de × 10 : 12 × 10 = 120, il reste 12, encore une fois : 11.',
        '÷ 11 jusqu’à 99 : 77 ÷ 11 = 7, le chiffre répété.'
      ]
    }
  ]
};
// les divisions des tables : 56 ÷ 8 pour chaque diviseur, quotient de 2 à qmax
function divFacts(ds, qmax = 10) {
  const r = [];
  for (const d of ds) for (let q = 2; q <= qmax; q++) r.push(d * q + ':' + d);
  return r;
}
const OPCH = {
  '+': ['', 'Les bases', 'Les nombres à 2 chiffres', 'Les grands nombres'],
  '-': ['', 'Les bases', 'Les nombres à 2 chiffres', 'Les grands nombres'],
  ':': ['', 'Les tables à l’envers', 'Plus loin']
};
const OPCHX = {
  '+': ['', 'Additions jusqu’à 20', 'De 10 à 100', 'Centaines et milliers'],
  '-': ['', 'Soustractions jusqu’à 20', 'De 10 à 100', 'Centaines et milliers'],
  ':': ['', 'Le nombre caché et les divisions des tables', 'Le reste, les dizaines, les grands nombres']
};
const opUnitOfSkill = (op, sk) => (OPU[op] || []).findIndex(u => u.sk === sk) + 1; // numéro d'étape (1 à 12)
// l'étape d'un calcul (0 si on ne la trouve pas) : pour lui donner la couleur de son étape
function opUnitOf(op, a, b, gap) {
  const U = OPU[op] || [],
    sk = opSkill(op, a, b, gap);
  if (sk) return opUnitOfSkill(op, sk);
  const k = opKey(op, a, b, gap);
  return U.findIndex(u => u.f && u.f().includes(k)) + 1;
}

// ---------- à quelle compétence appartient un calcul ----------
// gap : le calcul est montré « à trou » (37 + ? = 100, 5 × ? = 35)
function opSkill(op, a, b, gap) {
  if (op === ':') {
    if (gap) return 'mf'; // le nombre caché
    if (!b || a % b) return 'r'; // avec un reste
    const q = a / b;
    if (b <= 12 && q <= 12) return null; // une division des tables : son propre calcul (56:8)
    return a % 10 === 0 && q % 10 === 0 ? 'dz' : 'g';
  }
  if (op === '+') {
    const s = Math.min(a, b),
      g = Math.max(a, b);
    if (g <= 10) return null;
    if (g >= 1000) return '44';
    if (g >= 100) {
      if (s % 10 === 0 && g % 10 === 0 && (s < 100 || (s % 100 === 0 && g % 100 === 0))) return 'ct';
      return s >= 100 ? '33' : '32';
    }
    if (s + g === 100 && s >= 10) return 'c100';
    // un nombre rond, petit ou grand (15 + 30 aussi : avant, il était rangé dans « 22s »)
    if (s % 10 === 0 || (g % 10 === 0 && s >= 10)) return 'dz';
    if (s < 10) return (g % 10) + s >= 10 ? '21r' : '21s';
    return (s % 10) + (g % 10) >= 10 ? '22r' : '22s';
  }
  if (a <= 20 && b <= 10 && a - b <= 10) return null;
  if (a >= 1000) return '44';
  if (a >= 100) {
    if (a === 100 && b < 100) return 'c100';
    if (b % 10 === 0 && a % 10 === 0 && (b < 100 || (a % 100 === 0 && b % 100 === 0))) return 'ct';
    return b >= 100 ? '33' : '32';
  }
  if (b % 10 === 0) return 'dz';
  if (b < 10) return a % 10 >= b ? '21s' : '21r';
  return a % 10 >= b % 10 ? '22s' : '22r';
}
// la clé d'un calcul dans S.facts
function opKey(op, a, b, gap) {
  if (op === 'x') return ck(a, b);
  const sk = opSkill(op, a, b, gap);
  if (sk) return op + '@' + sk;
  return op === '+' ? Math.min(a, b) + '+' + Math.max(a, b) : a + op + b;
}
// un calcul au hasard pour une compétence (de quoi s'entraîner sans fin)
function opGen(op, sk) {
  const R = Math.random;
  let a, b, gap;
  if (op === ':') {
    if (sk === 'mf') {
      // 5 × ? = 35 : on garde la division (35 ÷ 5) et on la montre à l'envers
      b = ri(2, 10);
      a = b * ri(2, 10);
      return { a, b, op, gap: true };
    }
    if (sk === 'r') {
      b = ri(2, 9);
      a = b * ri(1, 9) + ri(1, b - 1);
      return { a, b, op, rest: true };
    }
    if (sk === 'dz') {
      b = ri(2, 9);
      const q = ri(2, 9) * (R() < 0.7 ? 10 : 100);
      return { a: b * q, b, op };
    }
    // grands nombres : un nombre à 2 ou 3 chiffres qui se découpe en morceaux de la table (84 ÷ 4 = 21)
    b = ri(2, 9);
    const small = Math.floor(99 / b),
      hi = R() < 0.75 && small >= 14 ? small : Math.min(99, Math.floor(999 / b));
    let q;
    do q = ri(13, hi);
    while (q % 10 === 0);
    return { a: b * q, b, op };
  }
  if (op === '+') {
    if (sk === 'dz') {
      if (R() < 0.4) {
        a = 10 * ri(1, 8);
        b = 10 * ri(1, 9 - a / 10);
      } else {
        a = 10 * ri(1, 7) + ri(1, 9);
        b = 10 * ri(1, 9 - Math.floor(a / 10));
      }
    } else if (sk === '21s') {
      const u = ri(1, 8);
      a = 10 * ri(1, 9) + u;
      b = ri(1, 9 - u);
    } else if (sk === '21r') {
      const u = ri(1, 9);
      a = 10 * ri(1, 8) + u;
      b = ri(10 - u, 9);
    } else if (sk === 'c100') {
      a = R() < 0.3 ? 5 * ri(3, 17) : ri(11, 89);
      b = 100 - a;
      gap = true;
    } else if (sk === '22s') {
      const ua = ri(1, 8),
        ta = ri(1, 7);
      a = 10 * ta + ua;
      b = 10 * ri(1, 8 - ta) + ri(1, 9 - ua);
    } else if (sk === '22r') {
      const ua = ri(1, 9),
        ta = ri(1, 7);
      a = 10 * ta + ua;
      b = 10 * ri(1, 8 - ta) + ri(10 - ua, 9);
    } else if (sk === 'ct') {
      if (R() < 0.4) {
        a = 100 * ri(1, 8);
        b = 100 * ri(1, 9 - a / 100);
      } else {
        a = 10 * ri(11, 89);
        if (a % 100 === 0) a += 10;
        b = 10 * ri(1, 9);
      }
    } else if (sk === '32') {
      a = ri(101, 899);
      b = ri(11, 99);
      if (b % 10 === 0) b++;
    } else if (sk === '33') {
      a = ri(101, 699);
      if (a % 10 === 0) a++;
      b = ri(101, 999 - a);
    } else {
      a = 50 * ri(20, 140);
      b = 25 * ri(20, 140);
    }
  } else {
    if (sk === 'dz') {
      if (R() < 0.4) {
        a = 10 * ri(3, 9);
        b = 10 * ri(1, a / 10 - 1);
      } else {
        a = 10 * ri(2, 9) + ri(1, 9);
        b = 10 * ri(1, Math.floor(a / 10) - 1);
      }
    } else if (sk === '21s') {
      const u = ri(1, 9);
      a = 10 * ri(2, 9) + u;
      b = ri(1, u);
    } else if (sk === '21r') {
      const u = ri(0, 8);
      a = 10 * ri(2, 9) + u;
      b = ri(u + 1, 9);
    } else if (sk === 'c100') {
      a = 100;
      b = R() < 0.3 ? 5 * ri(3, 17) : ri(11, 89);
    } else if (sk === '22s') {
      const ta = ri(2, 9),
        ua = ri(1, 9);
      a = 10 * ta + ua;
      b = 10 * ri(1, ta - 1) + ri(1, ua);
    } else if (sk === '22r') {
      const ta = ri(3, 9),
        ua = ri(0, 8);
      a = 10 * ta + ua;
      b = 10 * ri(1, ta - 2) + ri(ua + 1, 9);
    } else if (sk === 'ct') {
      if (R() < 0.4) {
        a = 100 * ri(2, 9);
        b = 100 * ri(1, a / 100 - 1);
      } else {
        a = 10 * ri(11, 99);
        if (a % 100 === 0) a += 10;
        b = 10 * ri(1, 9);
      }
    } else if (sk === '32') {
      a = ri(120, 999);
      b = ri(11, 99);
      if (b % 10 === 0) b++;
    } else if (sk === '33') {
      a = ri(300, 999);
      if (a % 10 === 0) a++;
      b = ri(101, a - 50);
    } else {
      a = 100 * ri(20, 95);
      b = 50 * ri(10, a / 50 - 10);
    }
  }
  return gap ? { a, b, op, gap: true } : { a, b, op };
}
// le dernier calcul raté d'une compétence (f.ex = « 47,38 »), avec sa façon d'être montré
function opExItem(k, f) {
  const op = keyOp(k),
    sk = k.split('@')[1],
    [a, b] = f.ex.split(',').map(Number),
    it = { a, b, op };
  if ((sk === 'c100' && op === '+') || (sk === 'mf' && op === ':')) it.gap = true;
  if (sk === 'r' && op === ':') it.rest = true;
  return it;
}
// un calcul à partir de sa clé (pour une compétence : souvent le dernier raté, sinon un nouveau)
function opItem(k, f) {
  const op = keyOp(k);
  if (isSkill(k)) {
    const sk = k.split('@')[1];
    if (f && f.ex && (f.box ?? 0) <= 1 && Math.random() < 0.5) return opExItem(k, f);
    return opGen(op, sk);
  }
  const [a, b] = opSplit(k);
  return !opComm(op) || Math.random() < 0.5 ? { a, b, op } : { a: b, b: a, op };
}
// les clés d'une étape du parcours (les calculs de base, ou la compétence)
const opUnitKeys = (op, u) => (u.f ? u.f() : [op + '@' + u.sk]);
// un calcul d'une étape : de base (le plus fragile d'abord si prio est donné) ou généré
function opUnitItem(op, u, facts) {
  if (u.sk) return opItem(op + '@' + u.sk, facts && facts[op + '@' + u.sk]);
  return opItem(pickOne(u.f()));
}

// ---------- affichage ----------
// La division a trois façons d'être montrée :
//  - 56 ÷ 8 (la réponse est 7) ;
//  - le nombre caché, 8 × ? = 56 (gap : la réponse est 7) ;
//  - avec un reste (rest) : 38 ÷ 7 = ? reste … (le quotient, 5) ; dans le quiz, une 2e question demande
//    ensuite le reste (rp : 38 ÷ 7 = 5 reste ?, la réponse est 3). Dans les jeux, le reste est donné.
// opQv : le calcul avec la case à remplir (v : ce que la personne a tapé, ou « ? »)
function opQv(it, v = '?') {
  const op = it.op || 'x',
    s = OPSYM[op];
  if (op === ':') {
    if (it.gap) return `${it.b} × ${v} = ${it.a}`;
    if (it.rest)
      return it.rp
        ? `${it.a} ÷ ${it.b} = ${opCalc(op, it.a, it.b)} reste ${v}`
        : `${it.a} ÷ ${it.b} = ${v} reste ${it.ask ? '?' : it.a % it.b}`;
  }
  return it.gap ? `${it.a} ${s} ${v} = ${opCalc(op, it.a, it.b)}` : `${it.a} ${s} ${it.b}`;
}
const opQ = it => opQv(it);
const opAns = it =>
  it.op === ':'
    ? it.rest && it.rp
      ? it.a % it.b
      : opCalc(':', it.a, it.b)
    : it.gap
      ? it.b
      : opCalc(it.op || 'x', it.a, it.b);
const opFull = it => {
  if (it.op === ':') {
    const q = opCalc(':', it.a, it.b);
    if (it.gap) return `${it.b} × ${q} = ${it.a}`;
    return `${it.a} ÷ ${it.b} = ${q}${it.a % it.b ? ' reste ' + (it.a % it.b) : ''}`;
  }
  return it.gap
    ? `${it.a} ${OPSYM[it.op]} ${it.b} = ${opCalc(it.op, it.a, it.b)}`
    : `${opQ(it)} = ${opAns(it)}`;
};
const opSkName = (op, sk) => ((OPU[op] || []).find(u => u.sk === sk) || {}).n || '';
// ce qu'on affiche pour une clé : « 7 × 8 », « 13 − 5 », ou le dernier calcul raté d'une compétence
function opLabel(k, f) {
  const op = keyOp(k);
  if (isSkill(k)) {
    const sk = k.split('@')[1];
    if (f && f.ex) {
      const it = opExItem(k, f);
      return it.rest ? `${it.a} ÷ ${it.b}` : opQ(it);
    }
    return ((OPU[op] || []).find(u => u.sk === sk) || {}).ex || opSkName(op, sk);
  }
  const [a, b] = opSplit(k);
  return `${a} ${OPSYM[op]} ${b}`;
}
// secondes au-delà desquelles une bonne réponse est « lente » (pas encore automatique)
const opSlow = k => {
  if (!isSkill(k)) return keyOp(k) === ':' ? 7 : 6;
  const op = keyOp(k),
    sk = k.split('@')[1];
  return ((OPU[op] || []).find(u => u.sk === sk) || {}).t || 10;
};

// ---------- les astuces pour un calcul précis (addition, soustraction) ----------
const up10 = n => Math.ceil((n + 1) / 10) * 10; // la dizaine juste au-dessus
const parts = n => {
  // 365 → [300, 60, 5] ; 2450 → [2000, 400, 50]
  const r = [];
  let p = 1;
  while (n > 0) {
    const d = n % 10;
    if (d) r.unshift(d * p);
    n = Math.floor(n / 10);
    p *= 10;
  }
  return r;
};
function chain(start, ps, sgn) {
  let x = start,
    s = '';
  ps.forEach((p, i) => {
    x = sgn > 0 ? x + p : x - p;
    s +=
      i === 0
        ? `${start} ${sgn > 0 ? '+' : '−'} ${p} = ${x}`
        : `, ${sgn > 0 ? '+' : '−'} ${p}${i < ps.length - 1 ? ' = ' + x : ''}`;
  });
  return s;
}
// les astuces pour une division (lot C8) : on passe toujours par la table (« 56 ÷ 8, c'est chercher 8 × ? = 56 »)
function divTip(a, b, gap, rest) {
  const q = Math.floor(a / b),
    r = a % b;
  let hint, full;
  if (rest) {
    hint = `cherche le plus grand nombre de la table de ${b} qui rentre dans ${a} : ${b} × ${q + 1} = ${b * (q + 1)}, c'est trop`;
    full = `${b} × ${q} = ${b * q}, et ${a} − ${b * q} = ${r} : ${a} ÷ ${b} = ${q} reste ${r}`;
    return { hint, full };
  }
  if (gap) {
    hint = `cherche dans la table de ${b} : ${b} × 5 = ${b * 5}, puis avance ou recule de ${b} en ${b}`;
    return { hint, full: `${b} × ${q} = ${a}` };
  }
  if (b <= 12 && q <= 12) {
    hint =
      b === 10
        ? `÷ 10 : on enlève le 0 de ${a}`
        : b === 2
          ? `÷ 2, c'est la moitié de ${a}`
          : `${a} ÷ ${b}, c'est chercher ${b} × ? = ${a}`;
    return { hint, full: `${b} × ${q} = ${a}, donc ${a} ÷ ${b} = ${q}` };
  }
  if (a % 10 === 0 && q % 10 === 0) {
    const z = String(q).match(/0+$/)[0].length,
      p = 10 ** z;
    hint = `cache ${z === 1 ? 'le zéro' : 'les zéros'} : ${a / p} ÷ ${b} = ${a / p / b}, puis remets ${z === 1 ? 'le zéro' : 'les zéros'}`;
    return { hint, full: hint + ` : ${q}` };
  }
  // grands nombres : découper en un morceau rond de la table, puis le reste
  const big = Math.floor(q / 10) * 10 * b,
    small = a - big;
  hint = `découpe : ${a} = ${big} + ${small} ; ${big} ÷ ${b} = ${big / b}, puis ${small} ÷ ${b}`;
  return { hint, full: `${big} ÷ ${b} = ${big / b}, ${small} ÷ ${b} = ${small / b}, donc ${q}` };
}
// y a-t-il une retenue en arrivant aux dizaines (p = 10), aux centaines (100), aux milliers (1000) ?
const opCarry = (op, a, b, p) => (op === '+' ? (a % p) + (b % p) >= p : op === '-' ? a % p < b % p : false);
const tipUnit = (n, p) => `${n} ${p === 100 ? 'centaine' : 'dizaine'}${n > 1 ? 's' : ''}`;
// hint : l'indice, sans la réponse ; full : l'astuce entière, avec la réponse. Chaque égalité écrite doit être vraie
// (test « v121-astuces » ; audit v120, B3 : « 4 + ? = 9 = 5 »). full est écrit à la main quand « indice = réponse » ne
// se lit pas bien.
function opTip(op, a, b, gap, rest) {
  if (op === ':') return divTip(a, b, gap, rest);
  let hint,
    full = null;
  const r = opCalc(op, a, b);
  if (op === '+') {
    const s = Math.min(a, b),
      g = Math.max(a, b);
    if (gap) {
      const u = up10(a) > 100 ? 100 : up10(a % 10 ? a - 1 : a);
      if (a % 10 && u < 100)
        hint = `monte jusqu'à ${u} (+ ${u - a}), puis jusqu'à 100 (+ ${100 - u}) : ${u - a} + ${100 - u}`;
      else if (a % 10) hint = `de ${a} à 100, il reste quelques unités`;
      else hint = `${tipUnit(a / 10, 10)} + ? = 10 dizaines`;
      full = a % 10 && u < 100 ? `${hint} = ${b}` : `${a} + ${b} = 100`;
      if (!(a % 10)) full = `${tipUnit(a / 10, 10)} + ${tipUnit(10 - a / 10, 10)} = 10 dizaines, donc ${b}`;
      return { hint, full };
    }
    if (g <= 10) {
      if (r === 10) {
        hint = `${s} et ${g} vont ensemble : ils font un nombre rond`;
        full = `${s} et ${g} se complètent : ils font 10`;
      } else if (s === g) hint = `le double de ${s}`;
      else if (g === 10) {
        hint = `une dizaine et ${s} unité${s > 1 ? 's' : ''}`;
        full = `${hint} : ${r}`;
      } else if (r < 10) {
        hint = `pars de ${g} et avance de ${s}`;
        full = `${hint} : ${r}`;
      } else if (g - s === 1) hint = `un double : ${s} + ${s} = ${2 * s}, puis + 1`;
      else if (g === 9) hint = `+ 9, c'est + 10 − 1 : ${s} + 10 = ${s + 10}, − 1`;
      else hint = `complète à 10 : ${g} + ${10 - g} = 10, puis + ${s - (10 - g)}`;
    } else if (s < 10 && (g % 10) + s >= 10) {
      const m = up10(g) - g;
      hint =
        s === 9
          ? `+ 9, c'est + 10 − 1 : ${g} + 10 = ${g + 10}, − 1`
          : s === m
            ? `${g % 10} et ${s} font une dizaine de plus`
            : `complète la dizaine : ${g} + ${m} = ${g + m}, puis + ${s - m}`;
      if (s === m) full = `${g % 10} et ${s} font 10 : on arrive juste à ${r}`;
    } else if (s < 10) {
      hint = `ajoute seulement aux unités : ${g % 10} + ${s}`;
      full = `ajoute seulement aux unités : ${g % 10} + ${s} = ${(g % 10) + s}, donc ${r}`;
    } else if (s % 10 >= 8 && s < 100)
      hint = `${s} = ${up10(s)} − ${up10(s) - s} : ${g} + ${up10(s)} = ${g + up10(s)}, − ${up10(s) - s}`;
    else if (parts(s).length === 1) {
      const p = s >= 100 ? 100 : 10,
        q = Math.floor(g / p),
        m = g % p;
      hint = `${q} + ${tipUnit(s / p, p)}${m ? `, et on garde ${m}` : ''}`;
      full = `${q} + ${s / p} = ${tipUnit(q + s / p, p)}${m ? `, et on garde ${m} : ${r}` : ` = ${r}`}`;
    } else hint = chain(g, parts(s), 1);
  } else {
    const un = a % 10;
    if (a <= 10) {
      hint = b <= 3 ? `recule de ${b} depuis ${a}` : `complète : ${b} + ? = ${a}`;
      full = b <= 3 ? `${hint} : ${r}` : `complète : ${b} + ${r} = ${a}, donc ${r}`;
    } else if (b === 9 && a < 100) hint = `− 9, c'est − 10 + 1 : ${a} − 10 = ${a - 10}, + 1`;
    else if (a === 100 && b < 100) {
      const u = up10(b);
      if (b % 10 && u < 100)
        hint = `complète : ${b} → ${u} (+ ${u - b}) → 100 (+ ${100 - u}) : ${u - b} + ${100 - u}`;
      else {
        hint = b % 10 ? `complète : ${b} + ? = 100` : `10 dizaines − ${tipUnit(b / 10, 10)}`;
        full =
          b % 10 ? `complète : ${b} + ${r} = 100, donc ${r}` : `${hint} : ${tipUnit(r / 10, 10)}, donc ${r}`;
      }
    } else if (b < 10 && un < b) {
      hint = un
        ? `recule jusqu'à ${a - un} (− ${un}), puis encore − ${b - un}`
        : `− ${b}, c'est − 10 + ${10 - b} : ${a} − 10 = ${a - 10}, + ${10 - b}`;
    } else if (b < 10) {
      hint = `retire seulement aux unités : ${un} − ${b}`;
      full = `retire seulement aux unités : ${un} − ${b} = ${un - b}, donc ${r}`;
    } else if (b % 10 >= 8 && b < 100)
      hint = `${b} = ${up10(b)} − ${up10(b) - b} : ${a} − ${up10(b)} = ${a - up10(b)}, + ${up10(b) - b}`;
    else if (parts(b).length === 1) {
      const p = b >= 100 ? 100 : 10,
        q = Math.floor(a / p),
        m = a % p;
      hint = `${q} − ${tipUnit(b / p, p)}${m ? `, et on garde ${m}` : ''}`;
      full = `${q} − ${b / p} = ${tipUnit(q - b / p, p)}${m ? `, et on garde ${m} : ${r}` : ` = ${r}`}`;
    } else hint = chain(a, parts(b), -1);
  }
  return { hint, full: full || `${hint} = ${r}` };
}

// ---------- pour les jeux : piocher un calcul à ton niveau ----------
// Les étapes vues dans le parcours (découverte faite), ou la première si rien n'est vu.
// Les tables de × vues dans le parcours (leçon Découverte faite) : les jeux libres ne posent que leurs calculs
// (audit v93 : 4 × 9 après la seule table de 1, et ces ratés fermaient la leçon suivante). Au moins deux tables
// en plus de celle de 1 : sinon les premières du parcours (2, puis 3). S.beyond (Réglages) : toutes les tables.
function seenTabs(S) {
  if (S && S.beyond) return Array.from({ length: 15 }, (_, i) => i + 1);
  const p = (S && S.path) || {},
    t = [];
  for (let n = 1; n <= 15; n++) if (p[`t${n}-d`] && p[`t${n}-d`].done) t.push(n);
  for (let n = 2; t.filter(x => x > 1).length < 2 && n <= 15; n++) if (!t.includes(n)) t.push(n);
  return t.sort((a, b) => a - b);
}
// a × b fait partie d'une des tables permises (un des deux nombres est une table vue, l'autre va jusqu'à 12)
const tabOk = (T, a, b) => (T.includes(a) && b <= 12) || (T.includes(b) && a <= 12);
function opSeen(S, op) {
  const U = OPU[op] || [],
    p = (S && S.path) || {},
    r = U.filter((u, i) => p[`${OPPRE[op]}${i + 1}-d`] && p[`${OPPRE[op]}${i + 1}-d`].done);
  return r.length ? r : U.slice(0, 1);
}
// un calcul d'addition ou de soustraction à ton niveau : les étapes fragiles sortent plus souvent
function opPick(S, op, units) {
  const U = units || opSeen(S, op),
    F = (S && S.facts) || {},
    weak = k => {
      const f = F[k];
      return f ? (f.box == null ? 1 : Math.max(0, 3 - f.box) * 0.5) + Math.min(f.w || 0, 6) * 0.2 : 0.8;
    };
  const u = wpick(U, x => 1 + opUnitKeys(op, x).reduce((s, k) => s + weak(k), 0) / opUnitKeys(op, x).length);
  if (u.sk) return opItem(op + '@' + u.sk, F[op + '@' + u.sk]);
  return opItem(wpick(u.f(), k => 0.5 + weak(k)));
}

// ---------- noter un calcul (les jeux, et la même règle dans l'app) ----------
// a, b : le calcul dans le sens où il était affiché ; g : la réponse donnée (pour comprendre une erreur).
// La mémoire du calcul et le type d'erreur sont dans memoire.js (memNote) ; box et next en sont tirés.
// gap : le calcul était montré à trou (37 + ? = 100, 5 × ? = 35) ; rest : { rest, rp } pour une division avec un reste
// ---------- l'argent (audit v93) : l'app paie ce que tu retiens, pas la quantité ----------
// Par jour (S.pay = { d, rev, ok : les calculs différents réussis, g : les jeux payés, c : { rev, ok } les pièces
// gagnées par chaque règle }) :
//  - un calcul revu au bon moment (ta mémoire allait l'oublier) et réussi : 1 pièce, 10 par jour au plus ;
//  - des calculs différents réussis : 1 pièce pour 4, 12 par jour au plus ;
//  - un jeu différent : 2 pièces, 2 jeux par jour au plus.
// Ailleurs : un calcul su par cœur 5 (1 pour les tables de 1 et de 10, Duck.mastery), une leçon réussie 5 (une fois),
// la séance du jour finie 10, plus 1 par jour de série (5 au plus), le bilan de la semaine 10 (dès 3 jours joués).
// Rien pour les records, la vitesse ou les victoires.
const PAY = { rev: 10, per: 4, okMax: 12, game: 2, games: 2 };
function payToday(S, T = wkYmd(new Date())) {
  if (!S.pay || S.pay.d !== T) S.pay = { d: T, rev: 0, ok: [], g: [], c: { rev: 0, ok: 0 } };
  return S.pay;
}
function payCoins(S, n) {
  if (n > 0) {
    S.coins = (S.coins || 0) + n;
    S.earned = (S.earned || 0) + n;
  }
  return Math.max(0, n);
}
// un calcul réussi : due, il était à revoir aujourd'hui
function payCalc(S, k, due, T) {
  const P = payToday(S, T);
  let n = 0;
  if (due && P.rev < PAY.rev) {
    P.rev++;
    P.c.rev++;
    n++;
  }
  if (!P.ok.includes(k) && P.ok.length < PAY.per * PAY.okMax) {
    P.ok.push(k);
    if (P.ok.length % PAY.per === 0) {
      P.c.ok++;
      n++;
    }
  }
  return payCoins(S, n);
}
// une partie d'un jeu (g) : 2 pièces, si c'est un jeu pas encore payé aujourd'hui (2 jeux par jour au plus)
function payGame(S, g) {
  const P = payToday(S);
  if (P.g.includes(g) || P.g.length >= PAY.games) return 0;
  P.g.push(g);
  return payCoins(S, PAY.game);
}
function opRecord(S, op, a, b, ok, ms, src, slowAll, g, gap, rest) {
  const k = opKey(op, a, b, gap),
    T = wkYmd(new Date());
  S.facts = S.facts || {};
  const f = S.facts[k] || (S.facts[k] = { ok: 0, err: 0, w: 0, box: null, next: null }),
    due = f.s != null && f.lr !== T && memR(f, T) < 0.9; // ta mémoire allait l'oublier
  if (ok && !(rest && rest.nopay)) payCalc(S, k, due, T); // nopay : le jeu paie à la fin (Vrai ou faux)
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.src = src;
    f.eday = T;
    if (isSkill(k)) f.ex = a + ',' + b;
  }
  memNote(S, f, k, op, a, b, ok, ms, src, slowAll, g, T, rest || {});
  return k;
}
