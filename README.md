# Tables du jour

Une application web pour s'entraîner au calcul mental (multiplications, additions, soustractions, divisions), avec un
canard à habiller et des jeux. Elle s'installe sur le téléphone (PWA) et marche aussi sans réseau.

Le bouton du milieu de la barre du bas choisit l'opération : un toucher ouvre la liste (**×**, **+**, **−**, **÷**,
**ALL IN**), on touche celle qu'on veut ; appui long : on glisse le doigt et on relâche. Le parcours,
les révisions, les progrès, le bilan et les jeux suivent ce choix (La Pêche, « ? × ? = 36 », reste en multiplication et
sert aussi pour la division). **ALL IN** (`S.all`) mélange les quatre : les révisions et la course prennent les
calculs de toutes les opérations, les jeux s'ouvrent avec les plus fragiles de toutes (comme une partie du programme,
`S.mis` avec `all`), et le parcours montre Mon programme (les 5 niveaux).

**Mon programme** (lot C) relie les quatre parcours en un seul fil de 5 niveaux de 9 étapes (Les bases, Jusqu'à 100,
Les grandes tables, La division, Calcul mental expert ; chaque division juste après ses tables) qui passe d'une opération à l'autre. Le programme du jour est le
même pour toutes les opérations : sa leçon est la prochaine étape du fil. Ses révisions, son échauffement et son
atelier se jouent dans l'opération choisie (en − : des soustractions) ; ils ne mélangent ×, +, − et ÷ que s'il n'y a
encore rien à revoir dans celle-ci. Le test de départ place chacun au bon niveau, toutes opérations confondues.

**Le premier lancement** (`17c-bienvenue.js`, version 111) : 8 écrans, l'œuf en haut de chacun, qui se fend un peu
plus à chaque réponse. L'accueil (avec « J'ai déjà une copie de ma progression »), ce que tu veux faire (`S.pref.goal` :
apprendre tes tables, calculer plus vite, revoir les bases, garder la forme ; il coche d'avance les opérations), les
opérations (tuiles), le plus dur que tu fais de tête (une échelle de calculs par opération, de « Pas encore » à
`12 × 11` : `S.place.seed`, le point de départ du test), le temps par jour (cartes), le chrono (« ça me stresse » :
`S.pref.calm`, sans horloge, révision en calculs plutôt qu'en course, ni course ni Pêche dans la séance) avec les sons et
les vibrations, ton pseudo, puis le test de départ (sauté si tout est à « Pas encore »). « Plus vite » prend le jeu du
jour parmi les jeux de vitesse ; « garder la forme » donne la moitié du jeu du jour aux anciennes. L'app
reste ensuite dans les opérations choisies (`S.pref.ops`, `myOps()`) : le bouton du milieu, ALL IN (seulement s'il y en
a plusieurs), les jeux, Mon programme, le programme du jour et le test de départ. La séance remplit le temps
choisi, en minutes réelles (`BUDGET`, `17-programme.js`) : des étapes plus longues, pas plus nombreuses (révisions, leçon,
jeu sur la table du moment, atelier, les anciennes, jeu du jour ; plus de contrôle des erreurs à la fin : elles reviennent dans les révisions et le retour du soir). Le nombre de calculs suit ton
rythme (`S.rh`) ; une étape peut demander plusieurs parties (`r`, « 2 parties » dans la liste) ; une partie jouée
jusqu'au bout compte, quel que soit le score. Tout se change dans Réglages, « Ma séance ».

**La séance enchaînée** (version 108) : « Commencer » lance la première étape, et la fin de chaque étape propose
« Étape suivante » (ou « Partie suivante »), qui lance la suivante sans repasser par l'accueil (`progSuite`,
`17-programme.js`). Un jeu ouvert par la séance (`?prog`, ou `?suite` pour le jeu du jour) commence sans son menu
(sauf Clash) ; sa fin de partie ajoute ce grand bouton (`lien-app.js`), qui rouvre l'app sur `#suite`. Revenir à
l'accueil arrête l'enchaînement (`progRun`).

**La séance qui fait avancer** (version 109) : chaque jour du nouveau, autant que ta forme le permet. La forme se
mesure sur tes 3 derniers jours d'activité (`S.jr`, `semaine.js`) et sur les calculs fragiles (`progMode`,
`17-programme.js`) : « vite » (90 % de bonnes réponses et peu de fragiles : la moitié du temps pour les leçons),
« normal » (un bon tiers), « doux » (moins de 78 %, ou beaucoup de fragiles : un quart, plus de rattrapage, une seule
nouvelle unité par jour). Les leçons suivent le fil de Mon programme : une nouvelle unité dont la porte est fermée
(`gateFor`) est sautée, et la séance prend la suivante dans le fil, dans une autre opération (`pickLessons`). Une phrase
sous le bouton dit pourquoi la séance est faite comme ça. `npm run simu` fait vivre 30 jours à trois élèves (95, 85 et
70 % de bonnes réponses, `tests/simulation.js`) et le test `progression` vérifie qu'ils avancent.

**Chaque jour, une leçon qui fait avancer** (version 110, après un audit du programme du jour) :

- si les portes sont fermées, la séance prend quand même la leçon suivante du fil, avec l'entraînement de la porte
  juste avant (`pickLessons`) ; seule une vraie pause (7 jours et plus) donne une séance sans nouveau ;
- une leçon ratée n'est pas « faite » : on peut la refaire ou « Passer à la suite » (l'étape dit « Demain »), et les
  leçons qui en dépendent sont passées ce jour-là (`stepDone`) ;
- une leçon ratée 2 jours (`S.lf`) ne bloque plus : un entraînement sur ses calculs vient avant, et la séance avance
  aussi ailleurs dans le fil ; le défi demande une bonne réponse de moins après 3 jours ratés, deux après 6 ;
- en rattrapage (beaucoup de fragiles), le rattrapage vient après la leçon, et une nouvelle unité attend un jour au
  plus ;
- le test de départ donne une mémoire aux calculs des unités qu'il valide (`placeMem`) : la porte suivante est ouverte
  dès le premier jour ;
- la phrase sous le bouton dit ce qui est vraiment prévu (`P.why`) : pause, programme fini, ou un jour pour faire
  tenir ce qui est appris.
  `tests/simulation.js` joue les leçons comme l'app (le défi à 11 sur 12, la révision à 16 sur 20) et sait simuler un
  élève qui progresse (`apprend`), des calculs qui coincent (`cible`) et un jeu tous les 3 jours (`tous`).

Fermé avant la fin, le premier lancement reprend à la question où il s'est arrêté (`S.onb`). Le test de départ
(`PLACE_STEPS`, 17b) prend **une opération à la fois**, dans des calculs de plus en plus durs (× : table de 2 → 12 ;

- et − : sans retenue → 4 chiffres ; ÷ : tables → reste → grands nombres). Chaque opération commence à l'échelon du
  calcul touché sur l'échelle (les échelons d'avant sont comptés comme sus ; « Pas encore » : pas testée). Une seule
  erreur est permise par opération (« encore une chance » : un autre calcul du même échelon) ; à la deuxième, on passe à
  l'opération suivante. Raté dès le premier calcul : l'échelle était trop haute, on redescend en coupant en deux (4
  calculs au plus). Un calcul juste mais lent compte (sa mémoire le garde fragile). Il ne valide jamais une unité ratée
  (test `regle-depart`). Sa fin montre « Ton point
  de départ » : les 5 niveaux de chaque opération et où tu commences. Relancé depuis Réglages, il teste tout depuis le
  début. La table de 1 n'a qu'une leçon (sa découverte) : le premier jour enchaîne avec la table de 2.

**L'éclosion** (`17d-oeuf.js`) termine le premier lancement (après le test, s'il est fait) : un œuf, cinq touchers
pour le fendre, il tombe sur le côté et le caneton sort : « Voici ton mini toi ». Ton canard est unique : son ADN
(`S.dna`, dans `js/duck.js`) fixe sa couleur d'origine, sa houppette, ses joues, une marque, ses yeux et son bec, et lui
donne un numéro. Il grandit avec tes jours de séance depuis l'éclosion (`S.hatch`) : caneton, jeune canard (5 jours),
canard (15 jours). Un joueur d'avant la version 91 voit aussi l'œuf à sa prochaine ouverture : le caneton remplace son ancien canard (pièces et habits gardés). Revoir la scène : `index.html#oeuf` (ton canard) ou `index.html#oeuf-hasard` (un autre au hasard).

**L'accueil** (onglet Parcours) : les pastilles (série, pièces) en haut, le grand bonjour dessous, puis la carte
de la séance du jour : le temps qui reste et le nombre d'étapes, ton canard (il ouvre Mon canard), un seul bouton,
puis les étapes en clair, une par ligne (la prochaine encadrée, l'opération dans une pastille de couleur), la porte de
la nouvelle table et le test de niveau quand il y a lieu. Puis le chemin des leçons : des pastilles rondes
sur une route en pointillés, groupées par table ou par étape (le nom seul, l'ampoule ouvre les astuces), le canard à
côté de la leçon en cours (« Tu es ici »). Le chemin part de là où tu en es : les unités finies avant la leçon en cours ne sont pas
montrées, une petite flèche en haut du chemin les fait revoir. Les zones à toucher font au moins 44 px. **Le retour du soir** : dès 17 h, s'il y a des calculs ratés
aujourd'hui, une carte de nuit sous la séance propose de les reprendre (une minute, sans pièces, une fois par jour :
`S.eve`).

Le texte reste court mais utile (v88 à v90) : Réviser explique la séance et dit combien de fois chaque calcul a été
raté ; Réglages garde un sous-titre quand il apprend quelque chose ; dans Jeux, chaque tuile a un nom et une
description d'une ligne chacun (jamais coupés, même sur un petit téléphone).

**Les pièces** (audit v93, v97) paient ce que tu retiens, pas la quantité : un calcul su par cœur 5 (1 pour les
tables de 1 et de 10, `Duck.mastery`), un calcul revu au bon moment 1 (10 par jour), des calculs différents réussis
1 pour 4 (12 par jour), une leçon réussie 5 (une fois), un jeu différent 2 (2 jeux par jour), la séance du jour 10
plus la série (5 au plus, une fois par jour), le bilan de la semaine 10 (dès 3 jours joués). Rien pour un record, la
vitesse ou une victoire. Les règles du jour sont dans `S.pay` (`payCalc`, `payGame`, `js/commun/operations.js`) ; un
jeu dit à la fin ce que la partie a rapporté (`appCoins`, `lien-app.js`). Les 8 habits de Clash sont « À mériter »
(`Duck.merit`) : une condition (tables sues par cœur, jours de suite…), et ils arrivent seuls dans Mon canard.

**Progrès** montre ce qui est su par cœur, la série, la semaine en cours et, en multiplication, la carte des calculs
(« Ce qui coince » et les étapes de +, − et ÷ en sont retirés en v87 : Réviser montre déjà ce qui est à revoir).

**Le bilan de la semaine** (`18-bilan.js`) s'ouvre seul, au premier plan, à la première ouverture de la semaine (le
lundi en général), si la semaine passée a compté. Une fois par semaine (`S.semSeen`) ; « Passer », en haut à droite,
le ferme tout de suite. Il compare chaque chiffre à la semaine d'avant (jours, calculs, par cœur, vitesse).

**Le bouton retour** du navigateur (ou le geste) ramène à l'accueil au lieu de quitter l'app ; pendant une leçon ou
une course, il demande d'abord (`histSync`, `06-navigation.js`). Une séance commencée avant minuit et finie après
compte pour le jour où elle a commencé (`Q.day`). Dans les jeux, ce qui doit arriver un peu plus tard (calcul
suivant, fin de partie) passe par `gLater` (`lien-app.js`) : relancer ou quitter la partie l'annule.

Les vibrations (coupables dans Réglages) marquent une bonne réponse, une série, une partie gagnée ou parfaite, la
flamme du jour, les pièces, le départ d'une course et le changement d'opération ; jamais un simple toucher.

- **L'app** (`index.html`) : le premier lancement, la séance du jour, le chemin des leçons de chaque opération (et
  Mon programme en ALL IN), les révisions, les progrès, « Mon canard » (la boutique d'habits) et la course **Canard Race**.
- **Clash des Tables** (`clash.html`) : deux cartes multipliées donnent un soldat ; mode histoire avec une grande carte et 4 arènes.
  Cartes fragiles (version 113) : deux cartes dont le calcul t'a déjà piégé (dans Clash, `ST.miss`, ou dans l'app :
  une erreur et une mémoire basse) portent un badge « +10 » ; réussi, ce calcul donne une troupe de 10 plus forte,
  une fois par calcul et par partie, en × seulement.
  Le bot « À ton rythme » garde le même niveau toute la partie ; il monte ou descend d'une partie à l'autre.
- **Bulles** (`bulles.html`) : éclate la bulle qui porte la bonne réponse.
- **La Pêche** (`peche.html`) : un nombre s'affiche (? × ? = 36) et des poissons numérotés nagent ; touche les deux
  qui le forment (4 et 9, ou 6 et 6) ; pour réviser les divisions. Une bonne paire est toujours à l'écran
  (`ensurePair`) ; gros poissons lents, petits rapides ; la vitesse monte avec les bonnes réponses rapides, baisse après
  une erreur et suit la largeur de l'écran.
- **Le Phare** (`phare.html`) : un gros calcul (4370 × 43, 2486 + 739, 864 ÷ 4…) découpé en étapes ; chaque étape
  juste fait monter le canard, et 5 calculs allument le phare. 6 niveaux par opération.
- **Rectangles** (`rectangles.html`, lot D) : chaque multiplication est un rectangle de cases (7 × 8 = 7 rangées
  de 8). On le tourne (8 × 7, le calcul miroir), on lui ajoute une rangée (6 × 8 + 8, la table voisine) ou on le
  coupe (7 × 5 + 7 × 3), selon l'erreur faite sur ce calcul. En division : 56 cases en rangées de 8, combien de
  rangées ? Pour couper (version 113), tu glisses la ligne là où tu veux (au doigt ou avec ← →) : elle part d'une
  coupe facile (à 5, à 10, ou en deux moitiés) et les étapes suivent ta coupe, jusqu'au premier chiffre tapé. Le
  calcul visé (« 7 × 8 = ? ») reste affiché au-dessus du rectangle. En + et −, la partie se joue en multiplication
  (le menu le dit). 3 niveaux, choisis dans le menu :
  les tables, puis 2 chiffres × 1 (7 × 24 = 7 × 20 + 7 × 4 ; 7 × 19 = 7 × 20 − 7) et 2 chiffres × 2 (18 × 15 =
  10 × 15 + 8 × 15) ; en division, jusqu'à 300 puis plus grand (96 ÷ 8 = 80 ÷ 8 + 16 ÷ 8). Les blocs sont dessinés
  à l'échelle, le nombre de cases écrit dedans.
- **Le nombre caché** (`cache.html`, lot D) : le canard saute de 7 en 7 de 0 jusqu'à 56, combien de bonds ?
  (7 × ? = 56) ; en division, 56 ÷ 7. En + et −, de combien est le bond de 6 à 13 ? (6 + ? = 13). Une seule
  question par manche. 3 niveaux, choisis dans le menu : les tables (ou jusqu'à 20), puis de grands bonds
  (13 × ? = 91) et un départ décalé (36 + 5 × ? = 61, 50 − 7 × ? = 29, ? + 5 × 3 = 46) ; en + et −, 2 chiffres puis
  3 chiffres (357 + ? = 700). Les quatre opérations ; prépare la division.

Dans Rectangles, Le nombre caché et Le Phare, une réponse se valide dès qu'elle a le nombre de chiffres attendu (on ne
peut pas essayer jusqu'à tomber juste) ; après une erreur, ta réponse est barrée et la bonne s'affiche en vert.

- **Vrai ou faux express** (`vraifaux.html`, lot D) : 12 cartes, un calcul et un résultat (7 × 8 = 63) ; Vrai ou Faux ?
  Les faux résultats sont des pièges plausibles (table voisine, chiffres inversés, autre opération, à 1 près, dizaine
  oubliée), d'abord ceux qui t'ont déjà eu. Dire « vrai » à un piège est noté comme cette réponse fausse. Les pièces
  ne viennent qu'avec 9 bonnes réponses sur 12, à la fin de la partie (au hasard, on n'y arrive presque jamais).
- **Le mur** (`mur.html`, lot D) : 3 lignes, chacune une table (× 6 : 12, 18, 24…) ; des briques manquent. Une brique
  arrive (42) : touche sa case (ligne de 6, case 7). Une brique posée sur la mauvaise case est notée comme cette
  réponse (« 6 × 8 = 42 » : la table voisine). En ÷ : 42 ÷ 6 = 7, la case de 42 dans la ligne de 6. En + et −, la
  partie se joue en multiplication (le menu le dit). 3 niveaux (version 113) : 4 cases vides par ligne ; le mur nu
  (seules les cases 5 et 10 posées) ; sans repère (aucune brique posée). Toujours 12 briques à poser.
- **Quelle opération ?** (`operation.html`, version 113) : une petite situation dessinée (« 6 boîtes de 4 œufs »,
  « 32 billes partagées entre 4 ») ; tu choisis d'abord l'opération (+, −, ×, ÷), puis tu calcules sous un schéma en
  barres. 8 problèmes, deux par opération, avec des pièges de mots (« il en a perdu 5, il en avait combien avant ? »
  se fait avec +). 3 niveaux : petits nombres ; plus grands nombres ; des problèmes en deux étapes. Joue les quatre
  opérations, quelles que soient celles choisies dans l'app.
- **La chasse au nombre** (`chasse.html`, version 113, D10) : un nombre (24) ; trouve toutes les multiplications des
  tables qui le donnent (3 × 8, 4 × 6…), chacune dessinée en rectangle. Le calcul miroir (8 × 3 après 3 × 8) est un
  petit bonus. « Un indice » donne la table à essayer, puis la multiplication. 6 nombres par partie, dans les tables
  déjà vues (jusqu'à 12 avec les tables de 11 et 12). En ÷, chaque chemin donne deux divisions ; en + et −, la
  partie se joue en multiplication (le menu le dit).

**Chaque jeu vise un type d'erreur** (lot D, `JEUX` et `JEU_POUR` dans `js/commun/memoire.js`) : Rectangles le
calcul miroir, la table voisine et les paires qui se mélangent ; Le mur les paires qui se mélangent (puis la table
voisine) ; La chasse au nombre le calcul miroir ; Quelle opération ? l'opération confondue ; Bulles la table voisine, les chiffres inversés et
l'opération confondue ; Le nombre caché la table voisine et l'opération confondue en division, l'erreur à 1 près et
l'opération confondue en + et − (`JEU_POUR_OP`) ; Vrai ou faux express les chiffres inversés et l'opération confondue
(puis la retenue et l'erreur à 1 près) ; La Pêche et Canard Race les calculs justes mais lents ; Le Phare la retenue et le reste.
`memDiag` dit ce qui coince le plus en ce moment : l'onglet Jeux met « Pour toi » sur le jeu qui aide, et le
programme du jour choisit ce jeu pour son mélange. Après une partie, une phrase dit ce qui a progressé (« Tu ne
confonds plus 7 × 8 et 7 × 9 ») ou ce qu'il faut retenir de l'erreur la plus fréquente (`memLesson`).

Le Radeau et La Mosaïque, deux jeux esquissés, ont été retirés du dépôt (version 73). L'app sait encore lire leurs
anciennes sauvegardes : les pièces et chapeaux du Radeau rejoignent ton canard, et le bilan garde leurs noms.

Aucune compilation : ce sont des pages HTML, du CSS et du JavaScript simples. Node.js ne sert qu'aux outils
(tests, version, mise en forme).

## Lancer l'app

Ouvre `index.html` dans un navigateur, ou sers le dossier avec n'importe quel serveur de fichiers.
Le mode hors ligne (service worker) ne s'active qu'en `https` (ou sur `localhost`).

**Ouverture instantanée des jeux** :

- `sw.js` sert les fichiers depuis le cache du téléphone, sans attendre le réseau. Le navigateur vérifie `sw.js` à
  chaque ouverture de page ; une nouvelle `VERSION` télécharge tous les `FILES` en arrière-plan, et la page ouverte
  ensuite est à jour (une ouverture de décalage).
- L'onglet Jeux demande au navigateur de préparer un jeu dès qu'on pose le doigt sur sa tuile (`speculationrules`
  dans `index.html` ; Chrome et Edge) : il s'affiche alors tout de suite. Si la sauvegarde a changé entre-temps, le
  jeu se recharge (`js/commun/lien-app.js`).
- Un toucher sur un lien qui change de page n'allume pas le son (`js/commun/son.js`).

## Outils

| Commande              | Ce qu'elle fait                                                                                                                                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`            | ouvre l'app et les jeux dans Chromium : pas d'erreur, une leçon jouée en × + − ÷, Canard Race, Rectangles, Le nombre caché, Vrai ou faux, Le mur, Quelle opération ?, La chasse au nombre, thème, jeux ouverts sans réseau (3 min, 3 tests à la fois ; `PAR=1` : un par un) |
| `npm run version`     | vérifie la liste `FILES` de `sw.js`, puis monte la version (`npm run version -- 75` pour la choisir)                                                                                                                                                                        |
| `npm run check:files` | vérifie seulement `FILES` (les fichiers gardés hors ligne)                                                                                                                                                                                                                  |
| `npm run style:ref`   | avant de toucher au CSS : relève le style de chaque élément dans 186 états de l'app (2 min)                                                                                                                                                                                 |
| `npm run style:check` | après : refait le relevé et liste les éléments dont le style a changé                                                                                                                                                                                                       |
| `npm run simu`        | trois élèves simulés, 30 jours de séances : leçons apprises, jour de la première division, calculs fragiles (`JOURS=20 MIN=15 DETAIL=1`)                                                                                                                                    |
| `npm run equilibrage` | équilibrage du mode histoire de Clash (de vraies parties en accéléré)                                                                                                                                                                                                       |
| `npm run format`      | met en forme tout le code avec Prettier                                                                                                                                                                                                                                     |

Les tests ont besoin de Playwright et de Chromium : `npm i -D playwright` puis `npx playwright install chromium`.

## Organisation des fichiers

```
index.html  clash.html  bulles.html  peche.html  phare.html  rectangles.html  cache.html  vraifaux.html  mur.html
operation.html  chasse.html   ← les pages : seulement le HTML
css/
  app.css  clash.css  bulles.css  peche.css  phare.css  rectangles.css  cache.css  vraifaux.css  mur.css
  operation.css  chasse.css   ← les styles, un fichier par page
  menu-jeux.css      ← les menus des jeux, au style de l'app
  police.css         ← la police Nunito, embarquée (marche hors ligne)
fonts/               ← fichiers de la police Nunito + sa licence (OFL)
js/
  duck.js            ← le canard perso (son ADN unique, son âge, couleurs, chapeaux, pièces, garde-robe), partagé par toutes les pages
  commun/
    outils.js        ← petits outils partagés ($, rand, ck…)
    operations.js    ← les quatre opérations : étapes du parcours en +, − et ÷, tirage, affichage, astuces, noter un calcul
    memoire.js       ← la mémoire de chaque calcul, le type de chaque erreur, le jeu qui aide, la phrase de fin de partie
    son.js           ← moteur de sons commun (notes, bruits, vibrations, réglage « Son » partagé)
    sauvegarde.js    ← le filet de la sauvegarde, chargé en premier : relue avant tout, copie de la veille, téléphone plein
    semaine.js       ← ce qu'on note pour le bilan de la semaine (calculs, vitesse, parties), app et jeux
    lien-app.js      ← lien des jeux avec l'app : même sauvegarde, même série de jours, parties du programme du jour
    theme.js         ← le thème choisi dans Réglages (clair, sombre, auto), appliqué dès le <head> de chaque page
  app/               ← l'app (index.html), de 01-donnees.js à 19-demarrage.js (17-programme.js : le programme du jour, 17b-mon-programme.js : le fil par niveaux et le test de départ, 17c-bienvenue.js : le premier lancement et « Ma séance » dans Réglages, 17d-oeuf.js : l'éclosion de ton canard, 18-bilan.js : le bilan de la semaine, ouvert seul le lundi)
  clash/             ← Clash des Tables, de 01-reglages.js à 21-boucle.js
  bulles.js          ← Bulles (un seul fichier)
  peche.js           ← La Pêche (un seul fichier)
  phare.js           ← Le Phare (un seul fichier)
  rectangles.js      ← Rectangles (un seul fichier)
  cache.js           ← Le nombre caché (un seul fichier)
  vraifaux.js        ← Vrai ou faux express (un seul fichier)
  mur.js             ← Le mur (un seul fichier)
  operation.js       ← Quelle opération ? (un seul fichier)
  chasse.js          ← La chasse au nombre (un seul fichier)
img/                 ← les images de la présentation de Clash
sw.js                ← le service worker (cache hors ligne)
scripts/version.js   ← monte la version et vérifie la liste des fichiers hors ligne
tests/               ← run.js (npm test), style.js (relevé de style), equilibrage-histoire.js, serveur.js
docs/                ← cahier-des-charges.md (lots et tâches à venir), plan-prod.md (passer en prod), equilibrage.md (Clash)
manifest.webmanifest, icônes
```

Chaque fichier JavaScript commence par une ligne qui dit ce qu'il contient.

### Clash des Tables en détail

| Fichiers                               | Rôle                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `01-reglages` → `03-etat`              | réglages, sauvegarde, tirage des cartes, état d'une partie                                |
| `04-troupes` → `07-bot`                | troupes, mode histoire (îles, boss, pouvoirs), simulation, bot                            |
| `08-effets-son`, `09-dessin-outils`    | effets, sons, outils de dessin et palettes des thèmes                                     |
| `10-decor`                             | le décor de l'arène (sol, rivière, ponts) et le point d'entrée des arènes à thème (`ART`) |
| `11-arene-pirates` → `14-arene-nuages` | une arène par fichier : ses objets dessinés et ses animations                             |
| `14b-plage-plate`                      | la plage à plat des parties contre le bot : sol, canal, pontons, châteaux vus de face     |
| `15-rendu`                             | le dessin de chaque image (`render()`)                                                    |
| `16-interface` → `19-tuto`             | cartes en main, pavé de calcul, écrans, grande carte, présentation                        |
| `20-en-ligne`, `21-boucle`             | jeu en ligne à deux, boucle d'animation et démarrage                                      |

Pour ajouter une arène : un nouveau fichier `arene-*.js` qui remplit `ART.<thème>`, une palette dans `THEMES`
(`09-dessin-outils.js`) et le thème du secteur dans `SECT` (`05-histoire.js`).

## Règles à suivre

- **L'ordre des `<script>` compte.** Les fichiers d'une page se partagent leurs variables : ils sont chargés dans l'ordre de leur numéro.
  Un fichier peut utiliser au chargement ce que déclarent les fichiers d'avant ; dans une fonction, il peut tout utiliser.
- **Ajouter un fichier** : l'ajouter dans la page HTML (au bon rang) **et** dans la liste `FILES` de `sw.js`.
- **À chaque mise à jour** : `npm run version` (monte `VERSION` dans `sw.js` après avoir vérifié `FILES`), sinon les
  téléphones gardent l'ancienne version en cache, pour toujours (le cache passe avant le réseau). Le numéro affiché dans Réglages vient du cache : rien d'autre à changer.
- **Avant de pousser** : `npm test`. Avant et après un changement de CSS : `npm run style:ref` puis `npm run style:check`.
- **Mise en forme** : le code est formaté avec [Prettier](https://prettier.io) (réglages dans `.prettierrc.json`) :
  `npm run format`.

## Sauvegardes (dans le téléphone, `localStorage`)

| Clé                 | Contenu                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `tables-du-jour-v1` | l'app : calculs et leurs niveaux, parcours, série de jours, pseudo, canard, pièces, habits  |
| `clash-tables-v1`   | Clash : difficulté, records, progression du mode histoire                                   |
| `radeau-v1`         | ancienne sauvegarde du Radeau (jeu retiré) : lue une fois pour reprendre pièces et chapeaux |
| `phare-v1`          | Le Phare : pour chaque opération, les étoiles de chaque niveau et le niveau débloqué        |
| `rect-v1`           | Rectangles : nombre de rectangles faits, de parties sans erreur, niveau choisi (× et ÷)     |
| `cache-v1`          | Le nombre caché : nombres trouvés, parties sans erreur, niveau choisi (× ÷ et + −)          |
| `vf-v1`             | Vrai ou faux express : nombre de cartes jouées et de pièges repérés                         |
| `mur-v1`            | Le mur : nombre de briques posées et de murs sans erreur, niveau choisi (× et ÷)            |
| `qop-v1`            | Quelle opération ? : problèmes résolus, bonnes opérations, parties parfaites, niveau choisi |
| `chasse-v1`         | La chasse au nombre : nombres chassés, chemins trouvés, miroirs                             |
| `tables-theme`      | le thème choisi dans Réglages : `light` ou `dark` (absent : comme le téléphone)             |
| `tables-token`      | le jeton du compte en ligne (créé à la première partie en ligne)                            |

**Ma progression** (Réglages) garde une copie de toutes ces clés, sauf le jeton, dans un fichier JSON (partagé ou
téléchargé), et la reprend (`copyData`, `restoreCopy` dans `09-progres.js`). Si une sauvegarde ne peut pas s'écrire
(téléphone plein), un bandeau le dit (`storeFail`, `js/commun/outils.js`).

Les jeux lisent et écrivent aussi `tables-du-jour-v1` (via `js/commun/lien-app.js`) : les calculs joués comptent dans
l'entraînement de l'app, et les pièces gagnées servent pour le canard. Ils notent aussi chaque calcul et chaque partie
pour le bilan de la semaine (`S.sem`, la semaine en cours, et `S.semH`, les 12 dernières semaines résumées) ; `S.jr` garde tes 7 derniers jours d'activité (`[jour, réponses, bonnes réponses]`), pour la forme de la séance.

Dans `S.facts`, la clé dit l'opération : `7x8` (multiplication), `3+8` (petite addition), `14-6` (petite soustraction),
`56:8` (division des tables), `+@32`, `-@22r` ou `:@r` (une compétence : « 3 chiffres + 2 chiffres », « 2 chiffres − 2
chiffres avec retenue », « division avec un reste »…). `S.op` est l'opération choisie ; le parcours garde les leçons des
quatre opérations dans `S.path` (`t7-d` en ×, `a3-p` en +, `s3-c` en −, `d2-d` en ÷). Le programme du jour, commun aux
quatre opérations, est dans `S.prog` ; `S.place.fil` note le jour du test de départ (`S.place.skip` : test passé au
premier lancement). `S.all` vaut vrai en ALL IN ; `S.pref` garde les choix du premier lancement (`ops` : la liste des opérations
choisies, parmi `x`, `+`, `-` et `:` ; `min` : 5, 10, 15 ou 20 ; `goal` : `tables`, `vite`, `bases` ou `forme` ; `calm` :
sans chrono) ; `S.place.seed` garde l'échelle du premier lancement (`{ op : 0 pour « Pas encore », 1 à 4 }`). `S.lf` note les leçons ratées (`{ id: { n : jours
ratés, d : le dernier } }`) ; `S.rh` est ton rythme (secondes par calcul juste), réglé par le test de départ puis par
les courses.

La division se montre de trois façons : `56 ÷ 8`, le nombre caché `8 × ? = 56` (`gap`, compétence `:@mf`) et la
division avec un reste `38 ÷ 7 = ? reste ?` (`rest`) : dans le quiz, on donne le nombre de fois, puis le reste ; dans
les jeux, le reste est affiché et on cherche le nombre de fois.

La mémoire de chaque calcul (lot B, `js/commun/memoire.js`) : `s` (stabilité en jours : le temps au bout duquel on a
encore 90 % de chances de le retrouver), `df` (difficulté, 1 à 10) et `lr` (dernier jour revu). Les anciens champs
`box` (niveau 0 à 5) et `next` (prochaine révision) en sont tirés, et tout le reste de l'app les lit encore. Chaque
erreur est classée (`f.et`, `f.lt` ; journal `S.errs`) : table voisine, opération confondue, chiffres inversés, calcul
miroir, retenue oubliée, à 1 près, reste trop grand (division), paire qui se gêne (`S.conf`).

**Les jeux libres** (sans `?prog`) ne posent que les tables vues dans le parcours (`seenTabs` dans
`js/commun/operations.js`, au moins deux en plus de la table de 1) ; le réglage « Toutes les tables » (`S.beyond`)
les ouvre toutes. **La porte d'une nouvelle unité** (`gateFor`, `17-programme.js`) et le rattrapage se comptent dans
l'opération de cette leçon, sur ce qui a été appris (pour une division, ses tables de × aussi) ; une leçon n'attend
jamais plus de 3 jours (`S.wait`).

Le programme du jour confie ses révisions et son mélange aux jeux : il range la liste des calculs choisis dans `S.mis`
et ouvre le jeu avec `?prog` (Bulles, La Pêche, Rectangles, Le nombre caché, Vrai ou faux express, Le mur) ou lance Canard Race en solo ; le jeu joue ces calculs et coche
l'étape à la fin. Sans `?prog`, un jeu reste libre.

## Jeu en ligne

Canard Race et Clash utilisent le même serveur (`https://table.devanoux.fr`) : un compte créé avec le pseudo à la
première partie en ligne (rien ne part au serveur avant),
des salons à 4 lettres, des messages et un flux d'événements (SSE). Celui qui crée le salon fait tourner la partie
et envoie l'état à l'autre joueur.

**À côté, sans internet** (`14b-a-cote.js`, version 112) : Canard Race jusqu'à 25 joueurs sur le même Wi-Fi (ou le
partage de connexion d'un téléphone), sans serveur. Les téléphones se parlent directement (WebRTC, un canal de
données) ; celui qui crée la course est le centre et fait suivre les messages, comme le serveur en ligne (mêmes
messages : `onEvent`, `sendRoom`, `track`). Pour se trouver, deux QR codes par joueur : le joueur montre le sien
(« Rejoindre »), l'hôte le scanne et montre sa réponse, le joueur la scanne. Un code ne garde que ce qui change d'un
téléphone à l'autre (environ 130 caractères : un petit QR code facile à lire) ; la description complète est refaite à
l'arrivée. Lecture : `BarcodeDetector` (Android), sinon `js/vendor/jsqr.js` (chargé seulement à ce moment) ; dessin :
`js/vendor/qrcode.js`. Sans caméra, chaque code se copie et se colle. À plus de 8 canards, la piste montre ton
couloir et les 7 plus avancés (« +N canards »). Les bibliothèques de `js/vendor/` (licences en tête de fichier) ne sont
pas reformatées (`.prettierignore`).
