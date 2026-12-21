# Audit v120, agent 9 : la technique

## 1. Note : 6,5 / 10

L'app est légère, rapide, sans fuite mémoire et sûre hors ligne : le joueur a un bon produit. Mais chaque jeu recopie le
précédent, les tests ne voient pas Clash casser, rien ne se vérifie tout seul à l'envoi, et le serveur est à durcir.

**Repartir de zéro ? Non.** Reconstruire morceau par morceau, dans l'ordre de la partie 6.

## 2. Depuis v93

- **Corrigé** : la copie de la progression et l'alerte « téléphone plein » existent ; le compte en ligne n'est créé qu'à
  la première partie ; 44 tests (19 en v93), avec une simulation d'élèves sur 30 jours.
- **Reste** : pas de vérification automatique à l'envoi (aucun dossier `.github`), pas d'ESLint, la touche 5 de Clash
  plante toujours, le CSS des jeux est toujours recopié, le serveur est toujours à part et sans test.
- **Régressé** : deux jeux de plus (Quelle opération ?, La chasse au nombre) ont été ajoutés par copie. La liste des
  jeux est maintenant écrite à la main dans une dizaine d'endroits.

## 3. Ce qui est bien (à garder même si on repart de zéro)

- **Le poids** (mesuré, gzip) : 684 Ko pour toute l'app hors ligne (99 fichiers), 225 Ko pour l'accueil, environ 100 Ko
  par petit jeu, 185 Ko pour Clash.
- **La vitesse** (mesuré, processeur ×4, serveur local, médiane de 5) :

  | Page | Première image | Page prête | Tâches longues |
  | --- | --- | --- | --- |
  | Accueil | 0,28 s | 0,50 s | 112 ms, une seule |
  | Clash | 0,48 s | 0,48 s | 77 ms, une seule |
  | 9 petits jeux | 0,13 à 0,24 s | 0,15 à 0,27 s | aucune |

  L'objectif I3 (moins d'une seconde) est tenu en simulation. Une sauvegarde coûte 2 ms, noter un calcul 5 ms.
- **Aucune fuite** (mesuré) : 45 parties d'affilée dans chacun des 10 jeux. Entre la 25e et la 45e, au plus 0,02 Mo de
  plus ; autant d'écouteurs qu'au début.
- **Les mises à jour** (mesuré, deux versions servies en local) : une leçon en cours continue sans rechargement, la page
  suivante est à jour, et 12 ouvertures pendant le changement n'ont jamais mélangé deux versions. Si un fichier manque,
  l'ancienne version reste en place, entière.
- **La liste hors ligne est complète** : 99 fichiers, contrôlés par `scripts/version.js`.
- **Des dépendances presque nulles** : deux bibliothèques de QR code, rien d'autre. Rien à mettre à jour.
- **Le savoir écrit dans le code** : `operations.js`, `memoire.js` et `17-programme.js` contiennent vingt versions de
  réglages, avec leur raison en commentaire. C'est ce qu'une réécriture perdrait en premier.

## 4. Problèmes

### Importants

**T1. Les tests ne voient pas Clash casser.** Mesuré : dans une copie, j'ai cassé quatre choses à la fois (l'écran de fin
de Clash plante, son bot ne joue plus, La chasse oubliée dans la copie de la progression, puis dans le bilan). `npm test`
répond « Tout est bon ».

- Couverture mesurée sur toute la suite : 64 % du code. Bot 9 %, jeu en ligne de Clash 8 %, écrans de Clash 16 %,
  bilan de la semaine 13 %, Bulles 35 %, contre 85 à 99 % pour les calculs, la mémoire et la séance.
- Effet : une mise à jour peut rendre Clash injouable sans que personne ne le sache.
- Correction : jouer une partie de Clash jusqu'à l'écran de fin (gagnée, perdue), une partie de Bulles entière, le bilan
  du lundi diapo par diapo, et comparer les clés de sauvegarde des jeux à `COPY_KEYS`. Effort : moyen.

**T2. Rien n'est vérifié tout seul.** Pas de GitHub Actions, et `package.json` ne déclare pas Playwright : sur une machine
neuve, `npm test` demande de l'installer à la main. Correction : une action qui lance les tests à chaque envoi, Playwright
en `devDependencies` avec sa version. Effort : petit.

**T3. Chaque jeu est une copie du précédent.** Mesuré sur les 9 petits jeux (tous sauf Clash et Canard Race) :

| | Recopié ailleurs | Méthode |
| --- | --- | --- |
| CSS | 63 % des déclarations (2 342 sur 3 744) | règle identique (sélecteur, contexte, contenu) dans un autre jeu |
| HTML | 72 % des lignes | 5 lignes de suite identiques dans un autre jeu |
| JavaScript | 26 % des lignes | la même, sans commentaires ni lignes vides |

- Quinze noms (`saveST`, `sfx`, `renderMenu`, `themeBar`, `sndBtn`, `toMenu`…) sont redéclarés dans les 9 fichiers.
  `css/menu-jeux.css` a commencé le travail, mais seulement pour les menus.
- Effet : corriger un bouton ou un bandeau demande 9 corrections, et l'oubli d'un jeu se voit.
- Correction : un `jeu.css` et un `jeu.js` communs, un jeu à la fois. Effort : moyen à gros.

**T4. Le serveur est à durcir avant toute ouverture au public.** Lu et essayé en local seulement. Les points sensibles sont
donnés à Devan à part. En termes généraux : il manque des limites sur plusieurs appels, le serveur croit les résultats
envoyés par le téléphone (F5), un compte ne peut pas être supprimé (H6), et il n'a aucun test. Il garde le pseudo, un code
ami, les victoires, le nombre de courses, le meilleur temps, la date de création et la liste d'amis, sans durée limite.
Changer de pseudo crée un nouveau compte et laisse l'ancien. L'app n'appelle plus ni les amis ni les invitations : ce code
et ces données peuvent partir. Effort : moyen.

### Moyens

**T5. Une progression perdue ne se rattrape pas.** Deux cas reproduits, vus aussi par l'agent 1 (M4, m4) :

- une sauvegarde illisible est écrasée dès l'ouverture (24 Ko deviennent 530 octets, retour au premier lancement) ;
- reprendre une copie efface tout avant d'écrire : si l'écriture échoue, il ne reste rien dans le stockage
  (`09-progres.js:214`).

L'app ne demande pas non plus au navigateur de protéger ses données (`navigator.storage.persist` n'est jamais appelé).
Correction : garder la copie de la veille sous une autre clé, écrire avant d'effacer, demander la protection. Effort : petit.

**T6. La version de la sauvegarde ne sert plus.** `S.v` vaut 2 depuis le début, alors que les champs ont beaucoup changé :
les reprises sont éparpillées (`load`, `memInit`, `migP`, `S.egg`…). Une copie faite avec une version plus récente est
acceptée par une app plus ancienne, sans avertir. L'app et les jeux ont chacun leur lecture, leur écriture et leur règle de
série (`03-sauvegarde.js`, `lien-app.js`) : le bug de minuit I1 de l'agent 1 vient de là. Correction : un seul fichier de
sauvegarde, avec une liste de reprises numérotées. Effort : moyen.

**T7. La séance s'arrête à minuit.** Reproduit avec une horloge simulée : à 23 h 58 le bouton de fin d'étape propose la
suite, à 0 h 01 il dit « Finir la séance » alors qu'il reste des étapes (`progLeft`, `17-programme.js:1118`). `npm test` l'a
aussi montré : le test `seance`, lancé juste avant minuit, a échoué, puis réussi deux fois. Le reste du sujet est dans le
rapport 1 (M1). Correction : une horloge fixe dans les tests, et la séance de la veille finissable. Effort : moyen.

**T8. Tout est global.** Mesuré : 589 noms partagés sur l'accueil, 476 dans Clash, environ 200 par petit jeu. Sur l'accueil,
98 appels visent un fichier chargé plus tard, et 10 variables sont modifiées par un autre fichier que le leur (`S`, `L`,
`R`, `me`, `token`, `progRun`…) ; dans Clash, 20. Aucun nom n'est déclaré deux fois. Effet : on ne sait pas qui change quoi
sans tout chercher. Effort : gros, à étaler.

**T9. Quelques fonctions font trop de choses.** Mesuré sur 2 642 fonctions : la moitié tient en 4 lignes, mais 17 dépassent
100 lignes et 52 ont plus de 20 embranchements. Les plus risquées :

| Fonction | Lignes | Embranchements |
| --- | --- | --- |
| `buildProgram` (`17-programme.js:254`) | 185 | 115 |
| `step` (`clash/06-simulation.js:3`) | 231 | 105 |
| `finish` (`11-quiz.js:356`) | 152 | 89 |
| `wrapSlides` (`18-bilan.js:117`) | 227 | 87 |
| `showOver` (`clash/17-ecrans.js:58`) | 126 | 68 |

`buildProgram` choisit, chronomètre, corrige puis explique la séance dans la même fonction. À découper en étapes testables
sans navigateur. Effort : moyen.

**T10. Le mode histoire de Clash est chargé pour rien.** Son bouton est caché (`clash.html:152`), mais ses fichiers partent
à chaque ouverture : 110 Ko, 33 Ko compressés, soit 38 % du code propre à Clash. Mesuré : les 4 arènes à thème sont
exécutées à 1, 2, 2 et 3 % pendant tous les tests. Le bouton du jeu en ligne est caché au même endroit, mais un lien
d'invitation l'ouvre encore. Correction : trancher. Soit le mode revient, soit il quitte `main` (git le garde). Effort : petit.

### Mineurs

- **T11.** Dans une partie de Clash, la touche 5 (ou `/`) d'un clavier appelle `tapSpell`, qui n'existe pas :
  erreur reproduite (`16-interface.js:606`). Déjà signalé en v93.
- **T12.** Clash, Bulles et La Pêche continuent de se dessiner derrière l'écran de fin : 4 à 8 % de processeur sur la machine de test,
  contre 1 % au menu. À arrêter pour la batterie. Les 7 autres jeux ne consomment rien au repos ; l'accueil non plus.
- **T13.** Code jamais utilisé : `wkShort` (`18-bilan.js`), `opParse`, `opNext`, `N_PB`, `placeable` (tests seulement), et la
  phrase `why` des 11 jeux de `GAMES` (`17-programme.js:27`), qui parle encore du mode histoire. `chasse.html` n'est pas du
  code mort : le jeu est dans l'onglet Jeux et dans la séance.
- **T14.** L'accueil n'exécute que 41 % de ses 424 Ko de JavaScript au démarrage. Sans effet visible aujourd'hui.

### Le chemin pour ajouter un jeu (suivi avec La chasse au nombre)

1. Trois fichiers nouveaux : `chasse.html`, `css/chasse.css`, `js/chasse.js`, surtout copiés d'un autre jeu.
2. Huit fichiers de l'app : `index.html` (tuile), `06-navigation.js` (« Nouveau »), `06b-tuiles.js` (dessin),
   `09-progres.js` (copie), `17-programme.js` (nom, liste, condition), `18-bilan.js` (nom), `memoire.js` (fiche, erreurs
   visées), `sw.js` (3 lignes).
3. Puis `scripts/version.js`, `tests/run.js` (au moins 4 endroits) et le README.

Le nom du jeu est écrit dans quatre de ces fichiers. Deux oublis ne sont signalés par rien (T1).

**Ajouter une opération** (par exemple les fractions) est bien plus dur : 27 fichiers comparent l'opération à `'x'`, `'+'`,
`'-'` ou `':'`, à 186 endroits, dont 27 dans `cache.js` et 23 dans `operations.js`. Ajouter une étape à une opération
existante reste simple : les étapes sont une liste dans `operations.js`.

## 5. Idées

- **Une fiche par jeu** (`js/commun/jeux.js`) : nom, page, clé, opérations, erreurs visées, durée. Les listes d'aujourd'hui
  la lisent. Un jeu de plus = une fiche et ses fichiers. Effort : petit, et le meilleur rapport gain-coût.
- **Les types sans compilation** : TypeScript sait lire ce code tel quel (`checkJs`). Essai : 161 remarques sur l'accueil, 67
  sur Clash, 21 ou moins sur La chasse et Bulles, une fois `Duck` déclaré. Il a trouvé `tapSpell` tout seul. Effort : moyen.
- **Une page de santé dans Réglages** : version, taille de la sauvegarde, dernière erreur, à envoyer si quelque chose casse.
  Rien ne part sans ton accord. Effort : petit.

## 6. Repartir de zéro ?

Le code pèse 24 654 lignes de JavaScript, 14 962 de CSS et 2 574 de HTML.

| | Garder et nettoyer | Reconstruire par morceaux | Tout réécrire |
| --- | --- | --- | --- |
| Coût | petit | moyen, étalé sur plusieurs versions | très gros : 42 000 lignes à refaire |
| Risque | faible | faible si les tests passent avant | fort : règles perdues, sauvegardes à reprendre |
| Pour le joueur | bugs corrigés | bugs corrigés, jeux plus cohérents | rien de neuf avant la fin |
| Pour la suite | le prochain jeu est encore une copie | un jeu coûte beaucoup moins | bases propres, à remplir de nouveau |

**Pour tout réécrire** : les globales, les copies et l'absence de types sont réelles. En TypeScript avec des composants,
T3, T8 et une partie de T1 n'existeraient pas, et c'est un terrain que Devan connaît.

**Contre, et c'est ce qui l'emporte :**

- Les défauts trouvés ne viennent pas des fondations. Vitesse, poids, mémoire et hors ligne sont bons : une réécriture
  ne peut presque rien y gagner, et React ajouterait du poids.
- Les bugs graves (minuit, sauvegarde, serveur) sont des règles mal posées. On les referait dans n'importe quel langage.
- Les tests ne protègent pas une réécriture : `tests/run.js` appelle 221 fois l'intérieur des pages (`S`, `Q`, `G`,
  `start()`). Il faudrait les réécrire aussi, donc avancer sans filet au pire moment.
- Le mal est local : la copie est dans 9 petits jeux de 409 à 929 lignes utiles, qu'on peut reprendre un par un.

**Garder et nettoyer** ne suffit pas non plus : le nombre de copies a encore augmenté depuis v93.

**Recommandation : reconstruire par morceaux**, chaque morceau publié seul :

1. **Le filet** : T1, T2, T11, horloge fixe dans les tests. Rien d'autre avant.
2. **La sauvegarde** : un seul fichier pour l'app et les jeux (T5, T6), une seule règle de série.
3. **La fiche des jeux**, puis trancher le mode histoire (T10).
4. **Le moteur commun des petits jeux** (`jeu.css`, `jeu.js` : bandeau, menu, sons, fin de partie). Commencer par La chasse
   et Le mur, les plus courts ; finir par Bulles et La Pêche, qui ont une boucle d'animation.
5. **Le cœur en fonctions pures** : `buildProgram`, la mémoire, les opérations. Une sauvegarde et une date entrent, une séance
   sort. Tests en Node, sans navigateur.
6. **Modules ES et types** dans ces morceaux seulement, au fur et à mesure. Les modules cachent les globales : les tests
   doivent d'abord passer par l'écran ou par les fonctions pures, d'où cet ordre.
7. **Clash en dernier**, et seulement s'il évolue encore.

**Ce qui ferait changer d'avis** : une version avec comptes, classes et espace parent (lot J). Ces écrans-là seraient une
nouvelle app en TypeScript et React, à côté, qui réutiliserait le cœur du point 5. Sans lui, il faudrait le recopier.

## 7. Pas vérifié

- Rien sur un vrai iPhone : vitesse, batterie, mise à jour et effacement des données par Safari restent à constater.
- La batterie est déduite du processeur utilisé sur ordinateur. À ×4, Clash tourne à 37 images par seconde, Bulles à 53 et
  La Pêche à 57, mais sans carte graphique : un téléphone fera autrement.
- Les temps viennent d'un serveur local, sans délai de réseau ni l'hébergement réel.
- Le serveur en ligne n'a pas été touché : je ne sais pas s'il tourne avec ce code, ni avec quels réglages.
- Le jeu en ligne n'a pas été joué à deux téléphones. La part de copie dépend de la méthode : ne pas comparer aux 70 % de v93.
