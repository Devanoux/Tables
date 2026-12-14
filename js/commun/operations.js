// Les trois opérations du calcul mental : multiplication (x), addition (+) et soustraction (-).
// Chargé par l'app et par les jeux, juste après outils.js. L'opération choisie avec le bouton du milieu
// de la barre d'onglets est rangée dans la sauvegarde de l'app (S.op, « x » par défaut).
//
// Les calculs suivis (S.facts, mêmes niveaux 0 à 5 pour les trois opérations) :
//  - multiplication : une clé par calcul, « 7x8 » ;
//  - addition et soustraction jusqu'à 20 : une clé par calcul, « 7+8 », « 13-5 » ;
//  - au-delà, une clé par COMPÉTENCE (« +@21r » = 2 chiffres + 1 chiffre avec retenue) : on n'apprend pas
//    47 + 8 par cœur, on apprend la méthode. Le dernier calcul raté (ex) revient pour être retravaillé.
//
// Le parcours de l'addition et de la soustraction : 12 étapes en 3 chapitres (OPU), du plus simple
// (jusqu'à 10) aux milliers (2450 + 1375), avec une révision à la fin de chaque chapitre.

const IV = [0, 1, 2, 4, 7, 14]; // jours avant de revoir un calcul selon son niveau
const OPSYM = { x: '×', '+': '+', '-': '−' };
const OPNAME = { x: 'Multiplication', '+': 'Addition', '-': 'Soustraction' };
const OPLIST = ['x', '+', '-'];
const OPPRE = { x: 't', '+': 'a', '-': 's' }; // début des identifiants de leçons (t7-d, a3-p, s5-c)
const opNext = op => OPLIST[(OPLIST.indexOf(op) + 1) % OPLIST.length];
const opOf = S => (S && OPSYM[S.op] ? S.op : 'x');
const opCalc = (op, a, b) => (op === '+' ? a + b : op === '-' ? a - b : a * b);
const keyOp = k => (/^\d+x\d+$/.test(k) ? 'x' : k[0] === '+' || k.includes('+') ? '+' : '-');
const isSkill = k => k.includes('@');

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
        'Les amis de 10 : 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5. Retiens-les par cœur, ils servent partout.',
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
      n: 'Les amis de 100',
      ex: '37 + ? = 100',
      c: '#CCD3F5',
      sk: 'c100',
      t: 9,
      tips: [
        'Les unités font 10 et les dizaines font 9 : 37 + 63 → 7 + 3 = 10 et 3 + 6 = 9.',
        "Ou monte jusqu'à la dizaine, puis jusqu'à 100 : 37 → 40 (+ 3) → 100 (+ 60) : 63.",
        'Les amis ronds à connaître : 25 + 75, 40 + 60, 15 + 85.'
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
        'Cherche les amis : 2450 + 1550 = 4000, car 450 + 550 = 1000.'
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
        'Les amis de 10 marchent à l’envers : 10 − 7 = 3, car 7 + 3 = 10.'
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
  ]
};
const OPCH = {
  '+': ['', 'Les bases', 'Les nombres à 2 chiffres', 'Les grands nombres'],
  '-': ['', 'Les bases', 'Les nombres à 2 chiffres', 'Les grands nombres']
};
const OPCHX = {
  '+': ['', 'Additions jusqu’à 20', 'De 10 à 100', 'Centaines et milliers'],
  '-': ['', 'Soustractions jusqu’à 20', 'De 10 à 100', 'Centaines et milliers']
};
const opUnitOfSkill = (op, sk) => (OPU[op] || []).findIndex(u => u.sk === sk) + 1; // numéro d'étape (1 à 12)

// ---------- à quelle compétence appartient un calcul ----------
function opSkill(op, a, b) {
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
    if (s % 10 === 0) return 'dz';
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
function opKey(op, a, b) {
  if (op === 'x') return ck(a, b);
  const sk = opSkill(op, a, b);
  if (sk) return op + '@' + sk;
  return op === '+' ? Math.min(a, b) + '+' + Math.max(a, b) : a + '-' + b;
}
// un calcul au hasard pour une compétence (de quoi s'entraîner sans fin)
function opGen(op, sk) {
  const R = Math.random;
  let a, b, gap;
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
// un calcul à partir de sa clé (pour une compétence : souvent le dernier raté, sinon un nouveau)
function opItem(k, f) {
  const op = keyOp(k);
  if (isSkill(k)) {
    const sk = k.split('@')[1];
    if (f && f.ex && (f.box ?? 0) <= 1 && Math.random() < 0.5) {
      const [a, b] = f.ex.split(',').map(Number);
      return Object.assign({ a, b, op }, sk === 'c100' && op === '+' ? { gap: true } : {});
    }
    return opGen(op, sk);
  }
  const [a, b] = k.split(op === 'x' ? 'x' : op).map(Number);
  return op === '-' || Math.random() < 0.5 ? { a, b, op } : { a: b, b: a, op };
}
// les clés d'une étape du parcours (les calculs de base, ou la compétence)
const opUnitKeys = (op, u) => (u.f ? u.f() : [op + '@' + u.sk]);
// un calcul d'une étape : de base (le plus fragile d'abord si prio est donné) ou généré
function opUnitItem(op, u, facts) {
  if (u.sk) return opItem(op + '@' + u.sk, facts && facts[op + '@' + u.sk]);
  return opItem(pickOne(u.f()));
}

// ---------- affichage ----------
const opQ = it => {
  const s = OPSYM[it.op || 'x'];
  return it.gap ? `${it.a} ${s} ? = ${opCalc(it.op, it.a, it.b)}` : `${it.a} ${s} ${it.b}`;
};
const opAns = it => (it.gap ? it.b : opCalc(it.op || 'x', it.a, it.b));
const opFull = it =>
  it.gap ? `${it.a} ${OPSYM[it.op]} ${it.b} = ${opCalc(it.op, it.a, it.b)}` : `${opQ(it)} = ${opAns(it)}`;
const opSkName = (op, sk) => ((OPU[op] || []).find(u => u.sk === sk) || {}).n || '';
// ce qu'on affiche pour une clé : « 7 × 8 », « 13 − 5 », ou le dernier calcul raté d'une compétence
function opLabel(k, f) {
  const op = keyOp(k);
  if (isSkill(k)) {
    const sk = k.split('@')[1];
    if (f && f.ex) {
      const [a, b] = f.ex.split(',').map(Number);
      return opQ({ a, b, op, gap: sk === 'c100' && op === '+' });
    }
    return ((OPU[op] || []).find(u => u.sk === sk) || {}).ex || opSkName(op, sk);
  }
  const [a, b] = k.split(op === 'x' ? 'x' : op).map(Number);
  return `${a} ${OPSYM[op]} ${b}`;
}
// secondes au-delà desquelles une bonne réponse est « lente » (pas encore automatique)
const opSlow = k => {
  if (!isSkill(k)) return 6;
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
function opTip(op, a, b, gap) {
  let hint;
  const r = opCalc(op, a, b);
  if (op === '+') {
    const s = Math.min(a, b),
      g = Math.max(a, b);
    if (gap) {
      const u = up10(a) > 100 ? 100 : up10(a % 10 ? a - 1 : a);
      hint =
        a % 10
          ? `monte jusqu'à ${u} (+ ${u - a}), puis jusqu'à 100 (+ ${100 - u}) : ${u - a} + ${100 - u}`
          : `${a / 10} dizaines + ? = 10 dizaines : ${10 - a / 10} dizaines`;
      return { hint, full: hint + ' = ' + b };
    }
    if (g <= 10) {
      if (r <= 10)
        hint =
          r === 10
            ? `${s} et ${g} sont des amis de 10`
            : s === g
              ? `le double de ${s}`
              : `pars de ${g} et avance de ${s}`;
      else if (g - s <= 1) hint = `un double : ${s} + ${s} = ${2 * s}, puis + ${g - s}`;
      else if (g === 9) hint = `+ 9, c'est + 10 − 1 : ${s} + 10 = ${s + 10}, − 1`;
      else hint = `complète à 10 : ${g} + ${10 - g} = 10, puis + ${s - (10 - g)}`;
    } else if (s < 10 && (g % 10) + s >= 10)
      hint =
        s === 9
          ? `+ 9, c'est + 10 − 1 : ${g} + 10 = ${g + 10}, − 1`
          : `complète la dizaine : ${g} + ${up10(g) - g} = ${up10(g)}, puis + ${s - (up10(g) - g)}`;
    else if (s % 10 >= 8 && s > 10 && s < 100)
      hint = `${s} = ${up10(s)} − ${up10(s) - s} : ${g} + ${up10(s)} = ${g + up10(s)}, − ${up10(s) - s}`;
    else if (parts(s).length === 1) {
      const p = s >= 100 ? 100 : s >= 10 ? 10 : 1;
      hint =
        p > 1 && g % p === 0
          ? `${g / p} + ${s / p} = ${g / p + s / p} ${p === 100 ? 'centaines' : 'dizaines'}`
          : `${g} + ${s}`;
    } else hint = chain(g, parts(s), 1);
  } else {
    if (a <= 10) hint = b <= 3 ? `recule de ${b} depuis ${a}` : `complète : ${b} + ? = ${a}`;
    else if (b === 9 && a < 100) hint = `− 9, c'est − 10 + 1 : ${a} − 10 = ${a - 10}, + 1`;
    else if (a === 100 && b < 100)
      hint =
        b % 10
          ? `complète : ${b} → ${up10(b)} (+ ${up10(b) - b}) → 100 (+ ${100 - up10(b)}) : ${up10(b) - b} + ${100 - up10(b)}`
          : `10 dizaines − ${b / 10} dizaines`;
    else if (b < 10 && a % 10 < b)
      hint = `recule jusqu'à ${a - (a % 10)} (− ${a % 10}), puis encore − ${b - (a % 10)}`;
    else if (b % 10 >= 8 && b > 10 && b < 100)
      hint = `${b} = ${up10(b)} − ${up10(b) - b} : ${a} − ${up10(b)} = ${a - up10(b)}, + ${up10(b) - b}`;
    else if (parts(b).length === 1) {
      const p = b >= 100 ? 100 : b >= 10 ? 10 : 1;
      hint =
        p > 1 && a % p === 0
          ? `${a / p} − ${b / p} = ${a / p - b / p} ${p === 100 ? 'centaines' : 'dizaines'}`
          : `${a} − ${b}`;
    } else hint = chain(a, parts(b), -1);
  }
  const full = hint + (/\d$/.test(hint) ? ' = ' : ' → ') + r;
  return { hint, full };
}

// ---------- pour les jeux : piocher un calcul à ton niveau ----------
// Les étapes vues dans le parcours (découverte faite), ou la première si rien n'est vu.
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
// juste et rapide = +1 niveau (une fois par jour), juste mais lent = niveau 1 au moins, erreur = niveau 0
function opRecord(S, op, a, b, ok, ms, src, slowAll) {
  const k = opKey(op, a, b),
    T = wkYmd(new Date());
  S.facts = S.facts || {};
  const f = S.facts[k] || (S.facts[k] = { ok: 0, err: 0, w: 0, box: null, next: null });
  if (ok) {
    f.ok++;
    f.w = Math.max(0, f.w - 1);
    if (f.up !== T) {
      const lv = slowAll || ms > opSlow(k) * 1000 ? Math.max(f.box ?? 0, 1) : Math.min(5, (f.box ?? 0) + 1);
      f.box = lv;
      f.up = T;
      f.next = wkAdd(T, IV[lv]);
    }
  } else {
    f.err++;
    f.w = Math.min(6, f.w + 2);
    f.box = 0;
    f.up = null;
    f.next = T;
    f.src = src;
    f.eday = T;
    if (isSkill(k)) f.ex = a + ',' + b;
  }
  return k;
}
