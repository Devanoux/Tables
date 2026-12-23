// Ton canard, partout dans l'app : couleur, chapeau, lunettes et accessoire.
// Les pièces se gagnent en jouant et en apprenant ses tables ; elles servent à débloquer les habits.
// Tout est rangé dans la sauvegarde de l'app (tables-du-jour-v1) : S.duck, S.coins, S.own.
(function () {
  const AK = 'tables-du-jour-v1';

  // ---------- le catalogue ----------
  // c = corps, d = aile, k = contour, e = pupille ; p = prix (0 = offert)
  const COLORS = {
    // ta couleur d'origine, celle de ton œuf (o : elle vient de ton ADN, voir plus bas)
    nat: { n: 'Ta couleur', c: '#FFD23F', d: '#F0A500', k: '#6B4300', p: 0, o: 1 },
    jaune: { n: 'Jaune', c: '#FFD23F', d: '#F0A500', k: '#6B4300', p: 0 },
    menthe: { n: 'Menthe', c: '#8EE3C0', d: '#3FB58A', k: '#14553D', p: 0 },
    rose: { n: 'Rose bonbon', c: '#FFB3C7', d: '#F27A9B', k: '#7A2840', p: 100 },
    bleu: { n: 'Bleu ciel', c: '#9CCBFF', d: '#4A90E2', k: '#173F73', p: 100 },
    orange: { n: 'Mandarine', c: '#FFB45E', d: '#F07D1A', k: '#6E3500', p: 100 },
    vert: { n: 'Vert pomme', c: '#A8DD6E', d: '#5FA83A', k: '#2E5714', p: 180 },
    violet: { n: 'Lavande', c: '#C9B0FF', d: '#8A63D2', k: '#3E2266', p: 180 },
    noir: { n: 'Canard noir', c: '#3A3F4C', d: '#1C1F27', k: '#7A8194', p: 320 },
    albinos: { n: 'Albinos', c: '#FFFFFF', d: '#DCDDE6', k: '#8C8FA3', e: '#D7263D', p: 320 },
    arc: { n: 'Arc-en-ciel', c: 'url(#dkRain)', d: '#ffffff', k: '#7A4D9E', p: 700 },
    or: { n: 'Canard en or', c: 'url(#dkGold)', d: '#D99A00', k: '#9A6A12', p: 1000 }
  };
  // les chapeaux sont dessinés autour de la tête (centre 4.2, -21.5, rayon 7.7)
  const HATS = {
    fleur: {
      n: 'Fleur',
      p: 40,
      s:
        '<g transform="translate(-.5 -28.5)">' +
        [0, 1, 2, 3, 4]
          .map(
            i =>
              `<circle cx="${(Math.cos(i * 1.256) * 2.6).toFixed(2)}" cy="${(Math.sin(i * 1.256) * 2.6).toFixed(2)}" r="2.1" fill="#FF8FB8"/>`
          )
          .join('') +
        '<circle r="1.6" fill="#FFD23F"/></g>'
    },
    casquette: {
      n: 'Casquette',
      p: 40,
      s: '<path d="M-2.6-26.4Q4.2-35.2 11-26.4Z" fill="#E8504A" stroke="#9E2E22" stroke-width=".6"/><path d="M9.6-27.2h8q1 1.8-1.2 2.4H9.6z" fill="#C2412F"/><circle cx="4.2" cy="-31.2" r="1" fill="#fff"/>'
    },
    paille: {
      n: 'Chapeau de paille',
      p: 40,
      s: '<ellipse cx="4.2" cy="-27.4" rx="11" ry="2.7" fill="#E9C46A" stroke="#A9822A" stroke-width=".7"/><path d="M-.9-27.8Q-.6-34.2 4.2-34.2T9.3-27.8Z" fill="#F2D27A" stroke="#A9822A" stroke-width=".7"/><path d="M-.6-29h9.6" stroke="#E8504A" stroke-width="1.5"/>'
    },
    marin: {
      n: 'Bonnet de marin',
      p: 40,
      s: '<path d="M-2.2-27.2Q4.2-36.5 10.6-27.2Z" fill="#fff" stroke="#9AA7B8" stroke-width=".7"/><rect x="-2.6" y="-28.4" width="13.6" height="2.6" rx="1.2" fill="#2F6FD0"/><circle cx="4.2" cy="-33.4" r="1.7" fill="#E8504A"/>'
    },
    helice: {
      n: 'Bonnet à hélice',
      p: 100,
      s: '<path d="M-2.6-26.4Q4.2-35.4 11-26.4Z" fill="#4FA3E3" stroke="#1F5E9E" stroke-width=".6"/><path d="M-2.2-27.4Q4.2-31.4 10.6-27.4" fill="none" stroke="#FFC933" stroke-width="1.4"/><path d="M4.2-33.4v-2.6" stroke="#56657A" stroke-width=".9"/><ellipse cx="1.4" cy="-36.2" rx="3" ry=".9" fill="#E8504A"/><ellipse cx="7" cy="-36.2" rx="3" ry=".9" fill="#4FB06A"/>'
    },
    toque: {
      n: 'Toque de chef',
      p: 100,
      s: '<circle cx=".4" cy="-33.6" r="3.6" fill="#fff" stroke="#C9CED6" stroke-width=".6"/><circle cx="8" cy="-33.6" r="3.6" fill="#fff" stroke="#C9CED6" stroke-width=".6"/><circle cx="4.2" cy="-35.6" r="4.2" fill="#fff" stroke="#C9CED6" stroke-width=".6"/><path d="M-1.2-27.4h10.8v-4.6H-1.2z" fill="#fff" stroke="#C9CED6" stroke-width=".6"/>'
    },
    cowboy: {
      n: 'Chapeau de cowboy',
      p: 100,
      s: '<path d="M-1.6-28.4Q-1-36 2-34Q4.2-35.2 6.4-34Q9.4-36 10-28.4Z" fill="#B37A48" stroke="#6E4524" stroke-width=".6"/><path d="M-1.4-29.4Q4.2-28 9.8-29.4v1.4Q4.2-26.6-1.4-28z" fill="#5E3A1C"/><path d="M-7.4-27.6Q4.2-23.4 15.8-27.6Q16.4-29.6 13.4-29.2Q4.2-26.8-5-29.2Q-8-29.6-7.4-27.6Z" fill="#A0673A" stroke="#6E4524" stroke-width=".6"/>'
    },
    pirate: {
      n: 'Tricorne de pirate',
      p: 180,
      s: '<path d="M-6.5-26.8Q4.2-37.5 14.9-26.8Q4.2-30.2-6.5-26.8Z" fill="#2B2F3A" stroke="#7A8194" stroke-width=".6" stroke-linejoin="round"/><path d="M-1.5-28.8Q4.2-36.6 9.9-28.8Z" fill="#2B2F3A" stroke="#7A8194" stroke-width=".6"/><circle cx="4.2" cy="-31" r="1.4" fill="#fff"/><path d="M3.2-30l2 2M5.2-30l-2 2" stroke="#2B2F3A" stroke-width=".5"/>'
    },
    haut: {
      n: 'Haut-de-forme',
      p: 180,
      s: '<rect x="-1.2" y="-38.6" width="10.8" height="11" rx="1" fill="#2B2F3A" stroke="#7A8194" stroke-width=".6"/><rect x="-1.2" y="-30.6" width="10.8" height="2" fill="#E8504A"/><ellipse cx="4.2" cy="-27.6" rx="9" ry="1.9" fill="#2B2F3A" stroke="#7A8194" stroke-width=".6"/><path d="M.4-37.4v6" stroke="#fff" stroke-width=".8" opacity=".35"/>'
    },
    viking: {
      n: 'Casque de viking',
      p: 320,
      s: '<path d="M-2.6-28Q-8-30-7.5-36Q-5-31-1.6-30.6Z" fill="#FFF4D6" stroke="#B8A47A" stroke-width=".6"/><path d="M11-28Q16.4-30 15.9-36Q13.4-31 10-30.6Z" fill="#FFF4D6" stroke="#B8A47A" stroke-width=".6"/><path d="M-3.2-25.6Q4.2-36.6 11.6-25.6Z" fill="#9AA7B8" stroke="#56657A" stroke-width=".7"/><rect x="-3.6" y="-26.8" width="15.6" height="2.2" rx="1" fill="#C9A24A"/>'
    },
    sorcier: {
      n: 'Chapeau de sorcier',
      p: 320,
      s: '<path d="M-1.6-27.4L6.5-41.5 10-27.2Z" fill="#7B4FC0" stroke="#5B3596" stroke-width=".6" stroke-linejoin="round"/><path d="M-4.5-26.6Q4.2-23.8 12.9-26.6Q4.2-29.6-4.5-26.6Z" fill="#5B3596"/><path d="M5-34.4l.6 1.3 1.4.2-1 .9.3 1.4-1.3-.7-1.2.7.2-1.4-1-.9 1.4-.2z" fill="#FFC933"/>'
    },
    capitaine: {
      n: 'Bicorne du Capitaine',
      x: 'Capitaine Coin-Coin',
      s: '<path d="M-7-27.2Q4.2-41 15.4-27.2Q4.2-31.2-7-27.2Z" fill="#1F232D" stroke="#C9A24A" stroke-width=".8"/><path d="M-1-29Q4.2-37.6 9.4-29Z" fill="#1F232D"/><path d="M-1.6-31.4Q-6.4-37.4-2.2-40.8Q-2.6-36.2.2-32.4Z" fill="#E8504A" stroke="#9E2E22" stroke-width=".5"/><circle cx="4.2" cy="-32.4" r="1.8" fill="#fff"/><path d="M3.3-30.4h1.8" stroke="#fff" stroke-width="1"/><circle cx="3.5" cy="-32.5" r=".45" fill="#1F232D"/><circle cx="4.9" cy="-32.5" r=".45" fill="#1F232D"/>'
    },
    givre: {
      n: 'Couronne de givre',
      x: 'Albinos le Givré',
      s: '<path d="M-2.4-27.6L-3.6-35l3.2 3 1.6-6.4 2.8 5.4L7-39.6l1.4 6.6 3-3.6-1 8.6Q4.2-29.8-2.4-27.6Z" fill="#CFEFFF" fill-opacity=".92" stroke="#4F9FD0" stroke-width=".7" stroke-linejoin="round"/><path d="M1.2-30.6l.8-4M6.6-30.4l.4-5" stroke="#fff" stroke-width=".8" stroke-linecap="round"/><circle cx="4.3" cy="-29.4" r="1.1" fill="#8FD3FF" stroke="#4F9FD0" stroke-width=".4"/>'
    },
    afro: {
      n: 'Coupe disco',
      x: 'Disco Coin-Coin',
      s: '<g fill="#4A2E1C"><circle cx="4.2" cy="-30.2" r="7.4"/><circle cx="-2.6" cy="-26.6" r="4.2"/><circle cx="10.2" cy="-29.6" r="3.6"/><circle cx="-.2" cy="-34.6" r="4.4"/><circle cx="8.4" cy="-34.8" r="4.4"/></g><g fill="#6B4630"><circle cx="1.6" cy="-35.6" r="1.3"/><circle cx="7.4" cy="-36.4" r="1.1"/><circle cx="-2.6" cy="-29.4" r="1"/></g><g transform="rotate(18 12.6 -36)"><rect x="10.8" y="-37.2" width="4.4" height="2" rx=".7" fill="#FF5A8A"/><path d="M11.6-37.2v-4M12.9-37.2v-4M14.2-37.2v-4" stroke="#FF5A8A" stroke-width=".9" stroke-linecap="round"/></g>'
    },
    bandeau: {
      n: 'Bandeau de ninja',
      x: 'Ninja Ombre',
      s: '<path d="M-3.4-25.2Q4.2-30.6 11.8-26.6L11.8-24.4Q4.2-28-3.4-22.6Z" fill="#E8504A" stroke="#9E2E22" stroke-width=".5"/><path d="M-3.2-24.2q-4.6-1.2-8 1.6 3.8-.2 5.8 1.4M-3.2-23.4q-4 .8-6.4 4.6" fill="none" stroke="#E8504A" stroke-width="1.7" stroke-linecap="round"/><circle cx="4.4" cy="-27.3" r="1.3" fill="#fff"/><path d="M4.4-28.3v2M3.4-27.3h2" stroke="#E8504A" stroke-width=".6"/>'
    },
    spatial: {
      n: 'Casque spatial',
      x: 'Astro-Coin',
      s: '<circle cx="5" cy="-22" r="12" fill="#BFE6FF" fill-opacity=".3" stroke="#EAF6FF" stroke-width="1.5"/><circle cx="5" cy="-22" r="12.8" fill="none" stroke="#9AA7B8" stroke-width=".6"/><path d="M-2-31.4A12 12 0 0 1 6-33.9" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M-4.2-12.6Q5-8.6 14.2-12.6" fill="none" stroke="#9AA7B8" stroke-width="2.6" stroke-linecap="round"/><path d="M5-34.8v-3.6" stroke="#9AA7B8" stroke-width=".9"/><circle cx="5" cy="-39.2" r="1.4" fill="#E8504A"/>'
    },
    couronne: {
      n: 'Couronne',
      p: 320,
      s: '<path d="M-1.6-27.6l-1.2-6.4 3.4 3 3.6-4.8 3.6 4.8 3.4-3-1.2 6.4z" fill="#FFC933" stroke="#B88A23" stroke-width=".7" stroke-linejoin="round"/><circle cx="4.2" cy="-29.2" r="1" fill="#E8504A"/>'
    }
  };
  // lunettes : un verre sur l'œil (6.5, -23), une branche vers l'arrière de la tête
  const arm = '<path d="M3.4-23.6H-1.6" stroke="#2B2F3A" stroke-width=".9"/>';
  const EYES = {
    rondes: {
      n: 'Lunettes rondes',
      p: 40,
      s:
        '<circle cx="6.9" cy="-23" r="3.3" fill="#fff" fill-opacity=".25" stroke="#2B2F3A" stroke-width=".9"/>' +
        arm
    },
    soleil: {
      n: 'Lunettes de soleil',
      p: 40,
      s:
        '<rect x="3.3" y="-25.8" width="7.4" height="4.4" rx="1.8" fill="#14171F"/><path d="M4.4-25 l1.6 1.3" stroke="#fff" stroke-width=".7" opacity=".7"/>' +
        arm
    },
    coeur: {
      n: 'Lunettes cœur',
      p: 100,
      s:
        '<path d="M6.9-19.9c-3.8-2.5-4.6-4.6-3.3-6 1-1.2 2.7-.8 3.3.5.6-1.3 2.3-1.7 3.3-.5 1.3 1.4.5 3.5-3.3 6z" fill="#FF5A8A" stroke="#B5285A" stroke-width=".7"/>' +
        arm
    },
    etoile: {
      n: 'Lunettes étoile',
      p: 100,
      s:
        '<path d="M6.9-27.2l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#FFC933" stroke="#B88A23" stroke-width=".7" stroke-linejoin="round"/>' +
        arm
    },
    monocle: {
      n: 'Monocle',
      p: 180,
      s: '<circle cx="6.9" cy="-23" r="3.2" fill="#fff" fill-opacity=".2" stroke="#C9A24A" stroke-width="1"/><path d="M6.9-19.8q-1.2 3.6-3.4 6" stroke="#C9A24A" stroke-width=".6" fill="none"/>'
    },
    cacheoeil: {
      n: 'Cache-œil',
      p: 100,
      s: '<path d="M-3.2-27.8L11.8-20.4M-3-21.6L4-23.4" stroke="#1F232D" stroke-width=".9"/><ellipse cx="6.9" cy="-23.1" rx="3.3" ry="3.5" fill="#1F232D"/><path d="M5.6-25.2q1.2-.6 2.2.2" stroke="#fff" stroke-width=".5" opacity=".5" fill="none"/>'
    },
    moustache: {
      n: 'Moustache de chef',
      x: 'Chef Plumeau',
      s: '<path d="M11.2-20.6c-1.5-1.7-3.9-1.6-4.6.4-.4 1.3.7 2.2 1.5 1.5-.8-.2-1-1.3 0-1.7 1.1-.4 2.2.4 3.1 1.3.9-.9 2-1.7 3.1-1.3 1 .4.8 1.5 0 1.7.8.7 1.9-.2 1.5-1.5-.7-2-3.1-2.1-4.6-.4z" fill="#5A3A1E" stroke="#3A230F" stroke-width=".3"/>'
    },
    barbe: {
      n: 'Barbe de viking',
      x: 'Barbe-Rousse',
      s: '<path d="M7.4-18.6Q7.6-11 11.6-8.2Q12.4-10.6 14.2-10.4Q15.8-13.6 16.4-18.4Q12-16.4 7.4-18.6Z" fill="#E8823F" stroke="#A9541A" stroke-width=".6" stroke-linejoin="round"/><path d="M10-16.4l1.2 4.4M12.8-16.6l.6 3.8M15-17l-.4 3" stroke="#A9541A" stroke-width=".5" stroke-linecap="round"/><circle cx="11.7" cy="-9.4" r=".9" fill="#FFC933"/>'
    },
    masque: {
      n: 'Masque de ninja',
      p: 180,
      s: '<path d="M-3.4-25.4Q4.2-27.2 11.8-24.8L11.6-21.2Q4.2-23.6-3.4-21.6Z" fill="#2B2F3A"/><path d="M-3-24l-4 1.6M-3-22.8l-3.6 3" stroke="#2B2F3A" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="6.6" cy="-23.2" rx="2.3" ry="1.7" fill="#fff"/><circle cx="7.2" cy="-23.1" r="1.2" fill="#14171F"/>'
    }
  };
  // accessoires : au cou, autour du ventre, ou dans le dos (b = dessiné derrière le canard)
  const NECK = {
    noeud: {
      n: 'Nœud papillon',
      p: 40,
      s: '<path d="M6-13.4l-4-2.4v4.8zM6-13.4l4-2.4v4.8z" fill="#E8504A" stroke="#9E2E22" stroke-width=".6" stroke-linejoin="round"/><circle cx="6" cy="-13.4" r="1.1" fill="#C2412F"/>'
    },
    echarpe: {
      n: 'Écharpe',
      p: 40,
      s: '<path d="M-2-15.2Q4.2-11.6 11-15.4L11.4-12.6Q4.2-8.8-2.4-12.4Z" fill="#E8504A"/><path d="M-.8-13.4l-2.8 6 2.2.6 2.2-5.8z" fill="#C2412F"/><path d="M1-14.2l1.6.8M5-12.8l.2 1.8M8.6-13.4l-.2 1.8" stroke="#fff" stroke-width=".8"/>'
    },
    collier: {
      n: 'Collier de fleurs',
      p: 100,
      s: [
        [-2, -14.6],
        [0.6, -12.6],
        [3.4, -11.6],
        [6.4, -11.6],
        [9.2, -12.6],
        [11.4, -14.4]
      ]
        .map(
          ([x, y], i) =>
            `<circle cx="${x}" cy="${y}" r="1.7" fill="${['#FF8FB8', '#FFC933', '#8EE3C0', '#FF8A3D', '#C9B0FF', '#FF8FB8'][i]}"/>`
        )
        .join('')
    },
    bouee: {
      n: 'Bouée canard',
      p: 100,
      s: '<ellipse cx="-.5" cy="-5.6" rx="13" ry="4.4" fill="none" stroke="#fff" stroke-width="3.6"/><ellipse cx="-.5" cy="-5.6" rx="13" ry="4.4" fill="none" stroke="#E8504A" stroke-width="3.6" stroke-dasharray="6 6"/>'
    },
    medaille: {
      n: 'Médaille d’or',
      p: 320,
      s: '<path d="M1-15l4 6.2 4-6.2" fill="none" stroke="#2F6FD0" stroke-width="1.6"/><circle cx="5" cy="-8.2" r="2.7" fill="#FFC933" stroke="#B88A23" stroke-width=".7"/><path d="M5-9.6v2.8" stroke="#B88A23" stroke-width=".7"/>'
    },
    ailes: {
      n: 'Ailes du roi',
      x: 'Roi Ailé',
      b: 1,
      s: '<path d="M-4-14Q-11-25-16.5-31Q-15-23.4-16.6-21.4Q-12.6-19.8-14.2-15.4Q-9.4-14.6-8.2-9.4Z" fill="#fff" stroke="#AEB9CF" stroke-width=".7" stroke-linejoin="round"/><path d="M-7.6-15.6Q-11.6-20.6-15.2-23.4M-8.4-12.6Q-11.2-15.6-13.6-16.6" fill="none" stroke="#AEB9CF" stroke-width=".6" stroke-linecap="round"/>'
    },
    cape: {
      n: 'Cape de héros',
      p: 320,
      b: 1,
      s: '<path d="M-1-15.4Q-14-13-15.6 0Q-8-2.6 1-3.6Z" fill="#E8504A" stroke="#9E2E22" stroke-width=".7" stroke-linejoin="round"/><path d="M-4-12Q-11-9-12.4-2" stroke="#fff" stroke-width=".8" fill="none" opacity=".4"/>'
    }
  };
  const CAT = [
    ['c', 'Couleurs', COLORS],
    ['h', 'Chapeaux', HATS],
    ['e', 'Visage', EYES],
    ['n', 'Accessoires', NECK]
  ];
  const catOf = k => CAT.find(x => x[0] === k)[2];
  // Le rayon « À mériter » (audit v93) : ces habits ne s'achètent pas, ils montrent ce que tu sais. Chacun a sa
  // condition : n, la phrase ; f(S), où tu en es : [fait, il faut]. (Le mode histoire de Clash les donne aussi.)
  const sue = (S, k) => !!(S.facts && S.facts[k] && S.facts[k].box >= 4);
  const tabsSues =
    (...T) =>
    S => {
      const ks = [];
      for (const t of T) for (let n = 2; n <= 10; n++) ks.push(t <= n ? t + 'x' + n : n + 'x' + t);
      const u = [...new Set(ks)];
      return [u.filter(k => sue(S, k)).length, u.length];
    };
  const nSues = n => S => [Math.min(n, Object.keys(S.facts || {}).filter(k => sue(S, k)).length), n];
  const MERIT = {
    'h:capitaine': { n: 'Les tables de 2, 3 et 4 sues par cœur.', f: tabsSues(2, 3, 4) },
    'h:givre': { n: 'Les tables de 5 et de 6 sues par cœur.', f: tabsSues(5, 6) },
    'h:bandeau': { n: 'La table de 7 sue par cœur.', f: tabsSues(7) },
    'h:spatial': { n: 'Les tables de 8 et de 9 sues par cœur.', f: tabsSues(8, 9) },
    'h:afro': { n: '7 jours de suite.', f: S => [Math.min(7, S.best || 0), 7] },
    'e:moustache': { n: '50 calculs sus par cœur.', f: nSues(50) },
    'e:barbe': { n: '150 calculs sus par cœur.', f: nSues(150) },
    'n:ailes': {
      n: '30 jours joués.',
      f: S => [Math.min(30, (Array.isArray(S.days) ? S.days : []).length), 30]
    }
  };
  const DEF = { c: 'jaune', h: '', e: '', n: '' };

  // ---------- ton canard unique (son ADN) ----------
  // À l'éclosion (premier lancement), ton canard reçoit un ADN : un nombre tiré au hasard, écrit en base 36
  // (S.dna). Il fixe pour toujours de petits détails : sa couleur d'origine, sa houppette, ses joues, une marque,
  // ses yeux et son bec. Plus de 160 000 mélanges, tous doux : deux canards ne se ressemblent presque jamais, mais
  // aucun n'est laid. Les habits se portent par-dessus ; la couleur d'origine reste dans les Couleurs (« nat »).
  const rng = a => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // [nom, corps, aile, contour, poids] ; les trois dernières sont rares
  const TONES = [
    ['Miel', '#FFD23F', '#F0A500', '#6B4300', 3],
    ['Citron', '#FFE45C', '#E8B400', '#6B4E00', 3],
    ['Beurre', '#FFE9A3', '#EDBE4C', '#7A5A12', 3],
    ['Pêche', '#FFCFA3', '#F29A5E', '#7A3E14', 3],
    ['Abricot', '#FFC46B', '#F08C2E', '#6E3A00', 3],
    ['Crème', '#FFF3D6', '#E6C185', '#8A6A3A', 3],
    ['Paille', '#F7E08E', '#CFA640', '#5E4A12', 3],
    ['Menthe douce', '#CDF2DF', '#6CC79E', '#2A6B4E', 1],
    ['Lilas', '#E5DAFF', '#A68BE0', '#4A3480', 1],
    ['Rosée', '#FFDCE5', '#F29BB5', '#7A3550', 1]
  ];
  // la houppette (cachée sous un chapeau)
  const TUFTS = [
    ['Une mèche', 'M3.7-28.5Q4.7-32 6.8-31.1'],
    ['Deux mèches', 'M3.2-28.6Q3.4-32.2 5.6-32M4.8-28.8Q6.6-31 8.4-29.8'],
    ['Mèche bouclée', 'M3.6-28.6Q3.2-32.4 5.8-32.4Q7.6-32.2 7-30.6Q6.4-29.6 5.4-30.4'],
    ['Épi rebelle', 'M3.4-28.7Q2.4-30.6 2.9-32.4M5.2-28.9Q5.6-31 6.6-32.2'],
    ['Trois plumes', 'M2.6-28.4Q1.8-31 2.8-32.2M4.2-28.9Q4.2-31.8 5.4-33M5.8-28.6Q7.4-30.6 8.6-30.2'],
    ['Mèche en vague', 'M3.4-28.6Q5-30.2 4.4-31.6Q3.8-33 6-33.4Q7.6-33.6 8.4-32.4']
  ];
  const CHEEKS = ['#FF788C', '#FF8A6B', '#F2607F', '#FFA07A'];
  // une marque (ou rien) ; f : sur la tête (h) ou sur le corps (b)
  const MARKS = [
    ['', ''],
    ['Taches de rousseur', 'h'],
    ['Calotte', 'h'],
    ['Plastron clair', 'b'],
    ['Petit cœur', 'b'],
    ["Bout d'aile", 'b']
  ];
  const LOOKS = ['Yeux ronds', 'Yeux pétillants', 'Longs cils', 'Grands yeux'];
  const PUPILS = ['#14171F', '#2A1A12', '#1A2340'];
  const BEAKS = [
    ['#FF9A3D', '#C2611C'],
    ['#FF8A2A', '#B8551A'],
    ['#FFAE5E', '#C7702A'],
    ['#FF8C5A', '#C25A2E']
  ];
  const okDna = d => typeof d === 'string' && /^[0-9a-z]{1,8}$/.test(d);
  const newDna = () =>
    ((Math.random() * 4294967296) >>> 0 || 1).toString(36) + ((Math.random() * 36) | 0).toString(36);
  const mixW = (hex, a) => {
    const n = parseInt(hex.slice(1), 16),
      m = v => Math.round(v + (255 - v) * a);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => m(v).toString(16).padStart(2, '0')).join('');
  };
  const GC = new Map();
  function genes(d) {
    if (!okDna(d)) return null;
    let g = GC.get(d);
    if (g) return g;
    const seed = parseInt(d, 36) >>> 0,
      r = rng(seed),
      one = n => (r() * n) | 0,
      tw = TONES.reduce((a, t) => a + t[4], 0);
    let x = r() * tw,
      t = 0;
    while (x >= TONES[t][4]) x -= TONES[t++][4];
    const T = TONES[t],
      lift = r() * 0.1; // un rien plus clair ou pas : deux « Miel » ne sont pas tout à fait pareils
    g = {
      t,
      col: { n: T[0], c: mixW(T[1], lift), d: T[2], k: T[3] },
      h: one(TUFTS.length),
      j: one(CHEEKS.length),
      js: r() < 0.5 ? 1 : 1.18,
      m: r() < 0.3 ? 0 : 1 + one(MARKS.length - 1),
      y: one(LOOKS.length),
      p: one(PUPILS.length),
      b: one(BEAKS.length),
      no: (seed % 90000) + 10000 // son numéro (de 10000 à 99999)
    };
    // ce qu'on dit de lui à l'éclosion : sa couleur, sa houppette, et sa marque ou ses yeux
    g.traits = [T[0], TUFTS[g.h][0], g.m ? MARKS[g.m][0] : LOOKS[g.y]];
    GC.set(d, g);
    return g;
  }

  // ---------- il grandit ----------
  // 0 : caneton (à l'éclosion), 1 : jeune canard (5 jours de séance), 2 : canard (15 jours).
  // b : taille du corps ; x, y, s : centre et taille de la tête ; k : taille du bec
  const GROW = [5, 15];
  const STAGES = [
    { b: 0.74, x: 3.3, y: -16.6, s: 1.14, k: 0.78 },
    { b: 0.87, x: 3.8, y: -19.2, s: 1.07, k: 0.9 },
    { b: 1, x: 4.2, y: -21.5, s: 1, k: 1 }
  ];
  const STNAME = ['Caneton', 'Jeune canard', 'Canard'];

  // ---------- le dessin (repère : pattes en 0,0 ; le canard regarde à droite) ----------
  const DEFS =
    '<defs><linearGradient id="dkRain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FB8"/><stop offset=".25" stop-color="#FFC933"/><stop offset=".5" stop-color="#8EE3C0"/><stop offset=".75" stop-color="#9CCBFF"/><stop offset="1" stop-color="#C9B0FF"/></linearGradient>' +
    '<linearGradient id="dkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".45" stop-color="#FFC933"/><stop offset="1" stop-color="#E0A000"/></linearGradient></defs>';
  // d : l'ADN (sans lui, un canard « de base », comme avant) ; g : son âge (sans lui, adulte)
  function clean(k) {
    k = k && typeof k === 'object' ? k : {};
    const o = {
      c: COLORS[k.c] ? k.c : 'jaune',
      h: HATS[k.h] ? k.h : '',
      e: EYES[k.e] ? k.e : '',
      n: NECK[k.n] ? k.n : ''
    };
    if (okDna(k.d)) o.d = k.d;
    if (k.g === 0 || k.g === 1) o.g = k.g;
    return o;
  }
  // la couleur portée ; « Ta couleur » prend celle de l'ADN
  const colOf = k => (k.c === 'nat' ? (genes(k.d) || {}).col || COLORS.nat : COLORS[k.c]);
  // le corps seul, en <g> à placer dans un <svg> qui contient DEFS (icon() s'en charge)
  function body(k, flip) {
    k = clean(k);
    const G = genes(k.d),
      C = colOf(k),
      H = HATS[k.h],
      E = EYES[k.e],
      N = NECK[k.n],
      A = STAGES[k.g == null ? 2 : k.g],
      shiny = k.c === 'or' || k.c === 'arc',
      eye = C.e || (G ? PUPILS[G.p] : '#14171F'),
      bk = G ? BEAKS[G.b] : BEAKS[0],
      mk = G ? G.m : 0,
      big = G && G.y === 3,
      hx = A.s === 1 ? '' : ` transform="translate(${A.x} ${A.y}) scale(${A.s}) translate(-4.2 21.5)"`,
      bx = A.b === 1 ? '' : ` transform="scale(${A.b})"`;
    const tuft = G ? TUFTS[G.h][1] : TUFTS[0][1],
      cheek = G ? CHEEKS[G.j] : '#FF788C',
      cs = G ? G.js : 1;
    // les marques
    const mkB =
      mk === 3
        ? '<ellipse cx="6.4" cy="-8.6" rx="2.9" ry="4.3" transform="rotate(-14 6.4 -8.6)" fill="#fff" opacity=".42"/>'
        : mk === 4
          ? '<path d="M-2.6-9.2c-1.4-1-1.8-1.8-1.2-2.4.5-.5 1-.3 1.2.2.2-.5.7-.7 1.2-.2.6.6.2 1.4-1.2 2.4z" fill="#FF6F91" opacity=".9"/>'
          : mk === 5
            ? `<path d="M-7.5-10Q-6-11.5-4.2-11.9Q-5-9.5-7.5-10Z" fill="${C.k}" opacity=".3"/>`
            : '';
    const cap =
      mk === 2
        ? `<path d="M-2.44-25.4A7.7 7.7 0 0 1 10.84-25.4Q4.2-27-2.44-25.4Z" fill="${C.d}" opacity=".5"/>`
        : '';
    const frk =
      mk === 1
        ? '<g fill="#C2611C" opacity=".45"><circle cx="2.3" cy="-19.4" r=".4"/><circle cx="1.5" cy="-18.1" r=".36"/><circle cx="2.9" cy="-17.6" r=".34"/></g>'
        : '';
    // les yeux : les quatre premiers éléments ne changent pas de forme (happyDuck les remplace pour sourire)
    const eyes =
      `<ellipse cx="6.5" cy="-23.1" rx="${big ? 3 : 2.7}" ry="${big ? 3.4 : 3.1}" fill="#fff"/><ellipse cx="7.1" cy="-22.8" rx="${big ? 2.1 : 1.9}" ry="${big ? 2.5 : 2.3}" fill="${eye}"/><circle cx="6.6" cy="-23.7" r="${G && G.y === 1 ? 1 : 0.8}" fill="#fff"/><circle cx="7.7" cy="-21.9" r=".4" fill="#fff"/>` +
      (G && G.y === 1 ? '<circle data-ey="1" cx="5.9" cy="-22.2" r=".3" fill="#fff"/>' : '') +
      (G && G.y === 2
        ? `<path data-ey="1" d="M8.2-25.7l.9-1.2M9-24.8l1.3-.8" stroke="${eye}" stroke-width=".6" stroke-linecap="round"/>`
        : '');
    return `<g${flip ? ' transform="scale(-1,1)"' : ''}><g${bx}>${N && N.b ? N.s : ''}
  <ellipse cx="-4" cy="-.8" rx="3.3" ry="1.8" fill="${bk[0]}"/><ellipse cx="5.6" cy="-.8" rx="3.3" ry="1.8" fill="${bk[0]}"/>
  <path d="M10.5-9C11-1.5 4 0 0 0-8 0-12.5-3-12.5-9-12.5-12-13-15-14-17.5Q-12.5-19.3-10.5-18C-8-16.4-6-15.8-3.5-15.5 3-17 10-15 10.5-9Z" fill="${C.c}" stroke="${C.k}" stroke-width=".9" stroke-linejoin="round"/>
  <path d="M-7.5-10Q-2-14.5 2.5-9.5Q-2-6.5-7.5-10Z" fill="${C.d}" opacity=".55"/>${mkB}${shiny ? '<path d="M-9-12q2-3 5-4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>' : ''}</g><g${hx}>
  <circle cx="4.2" cy="-21.5" r="7.7" fill="${C.c}" stroke="${C.k}" stroke-width=".9"/>${cap}
  <ellipse cx="1.6" cy="-25.9" rx="2.4" ry="1.3" fill="#fff" opacity="${shiny ? 0.85 : 0.55}"/>
  <g${A.k === 1 ? '' : ` transform="translate(9.4 -21) scale(${A.k}) translate(-9.4 21)"`}><path d="M9.4-22.1C13.7-24.1 16.8-22.3 16.2-20.1 15.6-17.9 11.7-17.1 9.2-18.5Z" fill="${bk[0]}" stroke="${bk[1]}" stroke-width=".7" stroke-linejoin="round"/>
  <path d="M10.2-20.2Q13.2-19.3 15.8-20.3" fill="none" stroke="${bk[1]}" stroke-width=".7"/></g>
  ${eyes}
  <ellipse cx="5" cy="-18.5" rx="${2 * cs}" ry="${(1.2 * cs).toFixed(2)}" fill="${cheek}" opacity=".55"/>${frk}
  ${H ? '' : `<path d="${tuft}" fill="none" stroke="${C.d}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`}</g>${N && !N.b ? `<g${bx}>${N.s}</g>` : ''}${E || H ? `<g${hx}>${E ? E.s : ''}${H ? H.s : ''}</g>` : ''}</g>`;
  }
  // les accessoires seuls, en trois couches (derrière le corps, au cou, sur la tête) : pour les jeux qui dessinent eux-mêmes le canard
  function parts(k) {
    k = clean(k);
    const H = HATS[k.h],
      E = EYES[k.e],
      N = NECK[k.n];
    return {
      back: N && N.b ? N.s : '',
      neck: N && !N.b ? N.s : '',
      head: (E ? E.s : '') + (H ? H.s : ''),
      hat: !!H
    };
  }
  // un <svg> complet ; vb = cadre (par défaut le canard et son plus grand chapeau)
  function icon(k, o = {}) {
    return `<svg viewBox="${o.vb || '-17 -43 36 45'}"${o.cls ? ` class="${o.cls}"` : ''} aria-hidden="true">${DEFS}${body(k, o.flip)}</svg>`;
  }
  const pack = k => {
    k = clean(k);
    return [k.c, k.h, k.e, k.n, k.d || '', k.g == null ? '' : k.g].join('.');
  };
  // (les anciennes versions ne lisent que les quatre premiers champs : elles voient un canard « de base »)
  const unpack = s => {
    const [c, h, e, n, d, g] = String(s || '').split('.');
    return clean({ c, h, e, n, d, g: g === '' || g == null ? null : +g });
  };
  // un canard au hasard (pour les adversaires bots)
  const pick = o => {
    const ks = Object.keys(o).filter(k => !o[k].x);
    return ks[(Math.random() * ks.length) | 0];
  };
  function random() {
    return clean({
      d: newDna(),
      c: pick(COLORS),
      h: Math.random() < 0.7 ? pick(HATS) : '',
      e: Math.random() < 0.4 ? pick(EYES) : '',
      n: Math.random() < 0.35 ? pick(NECK) : ''
    });
  }
  // les couleurs proches de la tienne (pour qu'on distingue ses troupes de celles de l'autre)
  const near = (a, b) => {
    const g = ['jaune', 'or', 'orange', 'nat'],
      d = ['noir'],
      w = ['albinos'];
    const grp = x => (g.includes(x) ? 'g' : d.includes(x) ? 'd' : w.includes(x) ? 'w' : x);
    return grp(a) === grp(b);
  };

  // l'âge de ton canard : les jours de séance depuis l'éclosion (S.days, la liste des jours joués) ;
  // sans éclosion (canard d'avant la version 91), il est déjà grand
  const today = () => {
    const d = new Date(),
      p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  };
  function stage(S) {
    if (!S.hatch) return 2;
    const n = (Array.isArray(S.days) ? S.days : []).filter(x => x >= S.hatch).length;
    return n >= GROW[1] ? 2 : n >= GROW[0] ? 1 : 0;
  }

  // ---------- la sauvegarde ----------
  // Dans l'app, la page tient déjà la sauvegarde en mémoire : elle nous la prête avec use(), pour ne pas l'écraser.
  let bound = null;
  function rd() {
    if (bound) return bound.get();
    try {
      const o = JSON.parse(localStorage.getItem(AK));
      return o && typeof o === 'object' ? o : {};
    } catch (e) {
      return {};
    }
  }
  function wr(S) {
    if (bound) {
      bound.save();
      return;
    }
    try {
      saveWrite(JSON.stringify(S)); // commun/sauvegarde.js
    } catch (e) {
      if (typeof storeFail === 'function') storeFail();
    }
  }
  function init(S) {
    if (!S.duck || typeof S.duck !== 'object') S.duck = { ...DEF };
    S.duck = clean(S.duck);
    delete S.duck.d;
    delete S.duck.g;
    if (!Array.isArray(S.own)) S.own = [];
    if (typeof S.coins !== 'number' || !(S.coins >= 0)) S.coins = 0;
    // v97 : les prix ont changé (audit v93) ; tes habits restent, tes pièces sont multipliées par 3 (jusqu'à 600)
    if (!S.migP) {
      S.migP = 1;
      S._dirty = 1;
      S.coins = Math.max(S.coins, Math.min(600, S.coins * 3));
    }
    if (!S.migR) {
      S.migR = 1;
      S._dirty = 1; // les pièces et les chapeaux déjà gagnés au Radeau rejoignent ton canard
      try {
        const R = JSON.parse(localStorage.getItem('radeau-v1'));
        if (R && typeof R === 'object') {
          S.coins += Math.max(0, R.gold | 0);
          for (const o of R.own || [])
            if (/^h:/.test(o)) {
              const id = o.slice(2);
              if (HATS[id] && !S.own.includes('h:' + id)) S.own.push('h:' + id);
              if (id === 'lunettes' && !S.own.includes('e:soleil')) S.own.push('e:soleil');
            }
          if (R.hat && !S.duck.h && !S.duck.e) {
            if (HATS[R.hat]) S.duck.h = R.hat;
            else if (R.hat === 'lunettes') S.duck.e = 'soleil';
          }
          R.gold = 0;
          R.moved = 1;
          localStorage.setItem('radeau-v1', JSON.stringify(R));
        }
      } catch (e) {}
    }
    return S;
  }
  function tx(fn) {
    const S = init(rd()),
      r = fn(S);
    delete S._dirty;
    wr(S);
    return r;
  }
  // lecture seule (n'écrit que si l'ancienne sauvegarde du Radeau vient d'être reprise)
  function view() {
    const S = init(rd());
    if (S._dirty) {
      delete S._dirty;
      wr(S);
    }
    return S;
  }
  const free = (cat, id) => !id || (cat === 'c' && !COLORS[id].p);
  const excl = (cat, id) => {
    const it = id && catOf(cat)[id];
    return it && it.x ? it.x : '';
  };
  // un objet exclusif se gagne (Clash, mode histoire) : il ne s'achète pas
  function grant(cat, id) {
    return tx(S => {
      const k = cat + ':' + id;
      if (S.own.includes(k)) return false;
      S.own.push(k);
      return true;
    });
  }
  const owns = (cat, id) => free(cat, id) || view().own.includes(cat + ':' + id);
  function earn(n) {
    n = Math.max(0, Math.round(n));
    if (!n) return 0;
    tx(S => {
      S.coins += n;
      S.earned = (S.earned || 0) + n;
    });
    try {
      dispatchEvent(new CustomEvent('duckcoins', { detail: n }));
    } catch (e) {}
    return n;
  }
  function spend(n) {
    return tx(S => {
      if (S.coins < n) return false;
      S.coins -= n;
      return true;
    });
  }
  function buy(cat, id) {
    const it = catOf(cat)[id];
    if (!it) return false;
    return tx(S => {
      if (free(cat, id) || S.own.includes(cat + ':' + id)) return true;
      if (it.x || S.coins < it.p) return false;
      S.coins -= it.p;
      S.own.push(cat + ':' + id);
      return true;
    });
  }
  function wear(cat, id) {
    tx(S => {
      S.duck[cat] = id || '';
      if (cat === 'c' && !id) S.duck.c = 'jaune';
      S.duck = clean(S.duck);
    });
  }
  // un calcul su par cœur (niveau 4 et plus) rapporte 5 pièces, une seule fois par calcul ; 1 seulement pour les
  // tables de 1 et de 10, trop faciles (audit v93)
  const easy = k => /^(1|10)x\d+$|^\d+x(1|10)$/.test(k);
  function mastery() {
    return tx(S => {
      const m = S.mast || (S.mast = []);
      let n = 0;
      for (const [k, f] of Object.entries(S.facts || {}))
        if (f && f.box >= 4 && !m.includes(k)) {
          m.push(k);
          n += easy(k) ? 1 : 5;
        }
      if (n) {
        S.coins += n;
        S.earned = (S.earned || 0) + n;
      }
      return n;
    });
  }
  const coinSVG = (s = 18) =>
    `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#FFC933" stroke="#E0A800" stroke-width="2"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" fill="none" stroke="#9A6A12" stroke-width="1.6" stroke-linecap="round"/></svg>`;

  // Les dégradés Arc-en-ciel et Or sont posés une fois en haut de la page, dans un <svg> toujours affiché.
  // Chaque canard répète DEFS (mêmes id) : le navigateur prend le premier de la page ; s'il était dans un écran
  // caché (display: none), le dégradé ne se peignait pas et le canard restait blanc.
  function globalDefs() {
    if (document.getElementById('dkDefsG')) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    g.id = 'dkDefsG';
    g.setAttribute('width', '0');
    g.setAttribute('height', '0');
    g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    g.innerHTML = DEFS;
    document.body.prepend(g);
  }
  if (document.body) globalDefs();
  else document.addEventListener('DOMContentLoaded', globalDefs);

  window.Duck = {
    COLORS,
    HATS,
    EYES,
    NECK,
    CAT,
    DEFS,
    clean,
    body,
    icon,
    parts,
    excl,
    grant,
    pack,
    unpack,
    random,
    near,
    owns,
    earn,
    spend,
    buy,
    wear,
    mastery,
    // la condition d'un habit à mériter : { n, have, need, ok } (null : il s'achète)
    merit(cat, id) {
      const m = MERIT[cat + ':' + id];
      if (!m) return null;
      const [have, need] = m.f(view());
      return { n: m.n, have, need, ok: have >= need };
    },
    // les habits mérités, pas encore à toi, te sont donnés : la liste [cat, id] de ceux qui arrivent
    claimMerits() {
      return tx(S => {
        const got = [];
        for (const [k, m] of Object.entries(MERIT)) {
          const [have, need] = m.f(S);
          if (have >= need && !S.own.includes(k)) {
            S.own.push(k);
            got.push(k.split(':'));
          }
        }
        return got;
      });
    },
    coinSVG,
    use(get, save) {
      bound = { get, save };
    },
    skin: () => {
      const S = view(),
        k = { ...S.duck };
      if (okDna(S.dna)) {
        k.d = S.dna;
        const g = stage(S);
        if (g < 2) k.g = g;
      }
      return k;
    },
    genes,
    stage: () => stage(view()),
    STNAME,
    GROW,
    // l'éclosion : un canard neuf (un ADN tiré au hasard), en caneton, qui porte sa couleur d'origine et rien
    // d'autre. Un joueur d'avant la version 91 voit lui aussi l'œuf : ce canard remplace l'ancien (ses habits
    // restent à lui, dans Mon canard). Rappelé pendant la scène (l'app fermée puis rouverte), il garde le même.
    hatch() {
      return tx(S => {
        if (!S.hatch) {
          S.dna = newDna();
          S.hatch = today();
          S.duck = { c: 'nat', h: '', e: '', n: '' };
        }
        return S.dna;
      });
    },
    hatched: () => !!view().hatch,
    coins: () => view().coins,
    earned: () => view().earned || 0,
    color: k => colOf(clean(k)),
    // une couleur « simple » (pour les endroits qui ne prennent qu'une teinte : contours, barres, canvas)
    flat: k => {
      const c = clean(k).c;
      return c === 'arc' ? '#C9B0FF' : c === 'or' ? '#FFC933' : colOf(clean(k)).c;
    }
  };
})();
