# 05 · Les petits jeux (v120)

Méthode : les 9 jeux joués au doigt simulé (vrais touchers, Chromium, 390 × 844), 2 à 4 parties complètes chacun, par un
joueur à **3 s par réponse et 85 % de justes** (tables de 2 à 7 vues). Captures au début, au milieu, après une erreur et à
la fin. Puis des essais ciblés : tout faux, hasard, que des indices, joueur rapide. Scripts et captures : `/tmp/audit-5/`.

**Le fun est mon avis.** Un joueur simulé ne s'amuse pas : je juge les règles, pas un plaisir observé.

## 1. Note : 5,5 / 10

Les jeux sont beaux, justes et utiles, mais **six sur neuf sont des quiz décorés** : rien à perdre, rien qui monte, aucun
choix. Trois sont de vrais jeux (Bulles, La Pêche, Le Phare), et l'ensemble se marche sur les pieds.

## 2. Depuis v93

| Point de v93 | En v120 | Preuve |
| --- | --- | --- |
| Pêche : bons poissons hors de l'écran | corrigé | 0 attente d'une paire sur 50 nombres environ |
| Pêche : trop lente | corrigé | la vitesse atteint 57 % de sa montée à 3 s, 100 % à 1,2 s |
| Nombre caché : 5 s d'attente | en partie | 3,1 s après une bonne réponse, 5,4 s après une erreur |
| Vrai ou faux paie le hasard | corrigé | rien sous 9 sur 12 |
| Le mur trop rempli | en partie | deux niveaux ajoutés, mais le jeu ouvre toujours sur le plus facile |
| Rectangles : calcul visé, coupe au choix | corrigé | vu à l'écran, coupe glissée au doigt |
| Bulles : plus de pièges proches | peu changé | 1,3 à 1,7 bulle ressemblante sur 9 à 12 (J2) |

Régressé : le nombre de jeux. Deux de plus, aucun de retiré.

## 3. Ce qui est bien, à garder

- **Le Phare** : le calcul fait monter le canard et allume la lampe. C'est le meilleur lien entre calcul et histoire.
- **Bulles** : 84 % du temps à chercher la réponse, aucune attente après une bonne réponse.
- **L'explication des erreurs** : « 12, c'est 3 × 4 », « même avec *perdu*, c'est une addition ». Rare et précieux.
- **Quelle opération ?** apprend ce qu'aucun autre jeu n'apprend : quand multiplier, quand partager.
- **La même fin partout** : score, ce qui a progressé, à revoir, pièces, deux boutons (Le Phare n'a pas l'encadré).

## 4. Mesures

Parts de la durée totale, du toucher sur « Jouer » à l'écran de fin. « Calculer » contient les 3 s imposées au joueur : ces
chiffres servent à **comparer les jeux**. « Attendre » = compte à rebours, animations, corrections, fin de partie.

| Jeu | Durée | Calculs par minute | Calculer | Attendre | Autre | Attente après une bonne réponse |
| --- | --- | --- | --- | --- | --- | --- |
| Bulles | 68 s | 18,0 | 84 % | 14 % | viser 1 % | 0 s |
| La Pêche | 68 s | 14,8 | 70 % | 17 % | viser 14 % | 0,4 s |
| Le mur, niveau 1 | 49 s | 14,6 | 72 % | 25 % | recopier 4 % | 0,9 s |
| Le Phare | 71 s | 13,9 | 69 % | 16 % | taper 14 % | 0,4 s |
| Vrai ou faux | 60 s | 12,1 | 64 % | 35 % | – | 1,5 s |
| Rectangles, niveau 1 | 93 s | 11,7 étapes, 5,2 calculs entiers | 63 % | 31 % | taper 4 % | 1,4 s |
| La chasse au nombre | 64 s | 10,3 | 53 % | 42 % | taper 6 % | 2,4 s |
| Le nombre caché, niveau 1 | 60 s | 10,0 | 44 % | **55 %** | taper 1 % | 3,1 s |
| Quelle opération ?, niveau 1 | 98 s | 4,9, plus 4,9 choix | 38 % (choix compris) | 31 % | lire 30 % | 1,7 s |

- Quelle opération ? : j'ai ajouté le temps de lire l'énoncé, 4 mots par seconde. C'est un choix à moi.
- À 1,2 s par réponse et 97 % de justes : Bulles monte à 42 calculs par minute, La Pêche à 27.
- La séance compte 1,5 min par partie, et 2,5 pour Le Phare (`17-programme.js:581`). Réel : 0,8 à 1,6, et 1,2 pour Le
  Phare. Ces durées manquaient au rapport 4 (C8).

## 5. Jeu par jeu

Notes sur 10, fun et apprentissage séparés : ce sont des avis.

| Jeu | Vrai jeu ? | Fun | Apprend | Verdict |
| --- | --- | --- | --- | --- |
| Le Phare | oui, sans tension | 6,5 | 7,5 | garder |
| Bulles | oui | 6,5 | 5,5 | garder, avec les pièges de Vrai ou faux |
| La Pêche | oui | 6,5 | 6,5 | garder |
| Quelle opération ? | quiz | 4,5 | 8 | garder, écrire bien plus de problèmes |
| La chasse au nombre | presque | 5,5 | 6 | fusionner avec Rectangles |
| Rectangles | exercice guidé | 3,5 | 7,5 | fusionner avec La chasse |
| Vrai ou faux | quiz | 5 | 4,5 | fusionner dans Bulles |
| Le nombre caché | quiz décoré | 3,5 | 6 | refondre |
| Le mur | exercice | 4 | 5 | retirer de Jeux, mettre dans les leçons |

Quand la décision, la tension ou la raison de rejouer n'est pas citée, il n'y en a pas.

- **Bulles.** *Boucle* : lire 7 × 8, trouver 56 parmi 9 à 12 bulles. *Décision* : aucune, sauf vite ou sûr.
  *Difficulté* : des bulles en plus jusqu'à 12 points, puis presque plus rien. *Erreur* : 1,1 s perdue, série cassée, le
  calcul revient 3 questions plus tard : la meilleure règle de tous les jeux. *Tension* : le chrono. *Récompense* : +2 s
  toutes les 5 bonnes, le record. *Rejouer* : battre son record. *Apporte* : la reconnaissance rapide. *Limite* : la
  réponse est à l'écran ; dans un quart à deux cinquièmes des cas, une seule bulle a le bon chiffre des unités.
- **La Pêche.** *Boucle* : voir 36, attraper 4 et 9. *Décision* : une petite, quand deux paires conviennent (4 × 9 ou
  6 × 6). *Difficulté* : la vitesse suit tes réponses ; seul jeu qui s'adapte pendant la partie. *Erreur* : 1,2 s,
  ralentit, le nombre revient. *Tension* : chrono et poissons qui partent. *Rejouer* : record. *Apporte* : partir du
  résultat, donc la division, sans jamais l'écrire.
- **Le Phare.** *Boucle* : découper 47 × 7 en 40 × 7, 7 × 7, puis additionner ; le canard monte. *Décision* : aucune, la
  découpe est imposée. *Difficulté* : six phares, la seule vraie progression. *Erreur* : 1,8 s et une étoile en danger.
  *Tension* : faible. *Récompense* : la lampe s'allume. *Rejouer* : le phare suivant, les étoiles. *Apporte* : les
  grands calculs. *Limite* : tout s'arrête au sixième phare.
- **Vrai ou faux.** *Boucle* : une carte, vrai ou faux, 12 fois. *Difficulté* : plate. *Erreur* : 2 à 3 s de lecture.
  *Tension* : la barre de temps, qui ne coûte rien. *Rejouer* : peu de raisons, un compteur de pièges. *Apporte* : les
  pièges bien expliqués. Le hasard remplit la mémoire (rapport 3, B4).
- **Le nombre caché.** *Boucle* : taper combien de bonds, puis regarder le canard les faire. *Difficulté* : plate dans
  la partie, trois bons niveaux. *Erreur* : 5,4 s. *Récompense* : une animation identique à chaque fois. *Apporte* : le
  facteur manquant et la droite des nombres, seul jeu à le faire en + et −. Le canard joue pendant que tu regardes :
  c'est l'inverse d'un jeu.
- **La chasse au nombre.** *Boucle* : trouver toutes les multiplications qui font 24. *Décision* : par où chercher ;
  c'est le seul problème ouvert. *Difficulté* : deux nombres simples, puis des riches, et ça s'arrête là. *Erreur* :
  1,9 s. *Tension* : aucune. *Rejouer* : 32 nombres possibles avec 9 tables, 2,5 sur 6 déjà vus à la partie d'avant.
  *Apporte* : un résultat a plusieurs chemins. *Limite* : le nombre de chemins est annoncé, la recherche est donc
  courte.
- **Rectangles.** *Boucle* : remplir 2 ou 3 lignes sous un dessin. *Décision* : où couper, une bonne idée, mais la ligne
  part déjà au meilleur endroit. *Difficulté* : plate, trois niveaux. *Erreur* : 4 s. *Apporte* : le sens de × et la
  décomposition, le mieux de l'app. *Limite* : 36 % des étapes sont des calculs d'appoint, comme 6 + 3.
- **Le mur.** *Boucle* : poser 42 dans la bonne case. *Décision* : choisir la ligne quand deux conviennent, sans
  conséquence. *Difficulté* : plus facile à mesure que le mur se remplit : la courbe est à l'envers. *Erreur* : la bonne
  case s'allume, on recopie. *Apporte* : la table comme une suite.
- **Quelle opération ?** *Boucle* : lire, choisir +, −, × ou ÷, puis calculer. *Décision* : la meilleure de tous,
  choisir l'opération **est** le jeu. *Difficulté* : plate, trois niveaux. *Erreur* : 3 à 3,5 s, bien expliquée.
  *Rejouer* : non, on retombe sur les mêmes énoncés (J4). *Apporte* : le sens des opérations.

## 6. Problèmes

### J1 · On ne peut pas perdre, même avec zéro bonne réponse — important
- **Mesuré**, tout faux dans six jeux : 1 étoile à chaque fois. « Bien joué ! » (Vrai ou faux, Quelle opération ?),
  « Bien trouvé ! », « Bien construit ! », « Mur fini ! », « Le phare brille ! ». Et +2 pièces, sauf Vrai ou faux.
- Le Phare raté à 15 étapes sur 15 **ouvre le phare 2** (déblocage lu dans `lightUp`).
- La chasse, tout à l'indice : 1 étoile, « Belle chasse ! ».
- **Correction** : ne pas gronder, mais sous 50 %, zéro étoile, « On la refait ? », les calculs ratés en premier, pas de niveau ouvert. Petit.

### J2 · Rien ne monte — important
- Sept jeux sur neuf gardent la même difficulté du début à la fin. La chasse commence seulement par deux nombres simples.
- **Mesuré** : après une partie parfaite, Le mur, Le nombre caché, Rectangles et Quelle opération ? restent au même
  niveau et ne parlent pas du suivant. Il faut penser au menu, que la séance saute.
- **Mesuré**, Bulles (1 200 questions) : de 0 à 7 points, 9,5 bulles et 1,3 réponse ressemblante ; après 16 points, 12
  bulles et 1,7. Ça ne bouge plus ensuite.
- **Correction** : 3 étoiles proposent « Niveau suivant » ; les 3 dernières questions plus dures ; dans Bulles, 2 pièges
  dès 8 points, 4 dès 20. Petit à moyen.

### J3 · On regarde trop — important
- Le nombre caché : 40 % de la partie se passe à attendre après une **bonne** réponse. La chasse : 33 %. Quelle
  opération ? : 24 %. Rectangles : 22 %.
- **Correction** : 0,6 s au plus après une bonne réponse, un toucher passe à la suite (impossible aujourd'hui) ; après une erreur, la correction
  reste jusqu'au toucher. Petit.

### J4 · Quelle opération ? tourne à vide — important
- **Mesuré** : le niveau 3 a six problèmes et en pose six. **Toutes les parties sont les mêmes**, nombres et ordre à part.
- Niveaux 1 et 2 : 20 énoncés. À la 2e partie, 40 % sont déjà vus ; à la 3e, plus de 60 % ; à la 5e, près de 90 %.
- **Correction** : 60 énoncés à une étape, 25 à deux étapes, tirés parmi les moins récents ; des données inutiles et des
  questions sans calcul au niveau 3. Moyen, surtout de l'écriture.

### J5 · Trop de jeux, trop semblables — important
- **Doublons** : Rectangles et La chasse dessinent les mêmes rectangles. La Pêche, Le nombre caché et La chasse posent
  « combien fois combien ? ». Bulles et Vrai ou faux travaillent les mêmes pièges.
- **Mesuré**, jeu du jour sur 70 jours, 4 opérations : chaque petit jeu sort 3 à 8 fois, soit tous les 9 à 23 jours. Trop
  rare pour progresser.
- Le Phare n'est **jamais** jeu du jour avant le niveau 3 du programme, alors qu'il est en tête de l'onglet Jeux.
- En + et −, Quelle opération ? revient 24 fois sur 50 jours de semaine, sur le même stock d'énoncés.
- **Correction** : le catalogue de la partie 8. Gros, en morceaux.

### J6 · Une étoile ne vaut pas la même chose partout — moyen
- Chances calculées, pour le **même** joueur à 85 %, d'avoir 3 étoiles : Le Phare 32 %, La chasse et Le nombre caché
  20 %, Vrai ou faux et Le mur 14 %, Rectangles 5 %, Quelle opération ? niveau 3 : 2 %. (Erreurs supposées indépendantes.)
- Cause : Le Phare tolère une erreur, les autres aucune, que la partie ait 10 réponses ou 24.
- Bulles et La Pêche n'ont pas d'étoiles. Seul Le Phare garde les siennes : ailleurs, elles disparaissent avec l'écran.
- **Correction** : la même règle en pourcentage (partie 7), étoiles gardées par niveau. Petit.

### J7 · Des réponses trouvées sans le calcul visé — moyen
- **Vrai ou faux**, 2 387 pièges : 45 % ont la mauvaise parité, 23 % sont à plus d'un tiers du bon résultat, 16 % ne
  finissent pas par 0 ou 5 dans une table de 5 ou de 10. **63 %** ont au moins un de ces défauts. Repérer cela est une
  vraie compétence, mais ce n'est pas savoir 7 × 8, et l'app le note comme tel.
- **Le mur, niveau 1** : 86 % des briques ont une voisine déjà posée au départ. Il suffit d'ajouter 6.
- **Correction** : pièges de bonne parité et proches en priorité ; ne pas noter « su » une brique dont la voisine est
  visible. Petit.

### J8 · L'onglet Jeux ne guide pas — moyen
- Le premier jour : six pastilles « Nouveau » et une « Pour toi ». Quand tout est nouveau, rien ne l'est.
- Les jeux d'action (Clash, Canard Race, Bulles, La Pêche) sont tout en bas, sous l'écran.
- **Correction** : deux rayons, « Vite » et « Comprendre » ; un jeu s'ouvre avec sa leçon. Moyen.

### Mineurs
- **J9.** Vrai ou faux : la barre de temps **tombe à vide** dès que tu réponds (mesuré : 0,76 puis 0), alors que le code
  veut l'arrêter sur place (`vraifaux.js`, `answer`). On croit avoir répondu trop tard. Lire la position avant de couper
  la transition.
- **J10.** Le nombre caché : titre coupé, « Combien de bon… » (155 px pour 138).
- **J11.** La chasse : le miroir, annoncé comme « un petit bonus », ne donne ni étoile ni pièce à lui seul. Il est
  impossible sur le dernier chemin d'un nombre : 4 miroirs au plus pour 10 chemins.
- **J12.** Le Phare : la bonne réponse est encore écrite en rouge sous les étapes (« 7 × 7 = 49 »).
- **J13.** En ÷, La Pêche et La chasse ne montrent aucune division pendant la partie. Finir par « 36 ÷ 4 = 9 ».
- Voir aussi le rapport 2 : fausse victoire au Phare (I1), schéma faux (I4), « reviendront dans tes révisions » (M5).

## 7. La cohérence de l'ensemble

| | Aujourd'hui | Règle commune proposée |
| --- | --- | --- |
| Familles | chrono et record (2 jeux), étoiles (7) | deux familles nommées : **Vite** et **Comprendre** |
| Durée | 49 à 145 s, non annoncée | 60 à 90 s, écrite dans le menu |
| Étoiles | trois règles, deux jeux sans | 3 dès 90 %, 2 dès 75 %, 1 dès 50 %, sinon 0 ; gardées par niveau |
| Erreur | revient 3 questions plus tard dans 2 jeux | partout ; la correction attend ton toucher |
| Bonne réponse | 0 à 3,1 s d'attente | 0,6 s au plus, un toucher passe |
| Difficulté | plate dans 7 jeux | monte dans la partie ; 3 étoiles proposent la suite |
| Niveaux | phares à ouvrir, 3 boutons, ou rien | 3 niveaux au moins, même affichage, même déblocage |
| Pendant le jeu | chrono, « 7 / 12 », traits ou éclairs | une barre d'avancée, un score, un titre jamais coupé |
| Menu | record, ou totaux sans but | ton meilleur résultat, puis ton prochain but |

**L'univers.** Bulles, La Pêche, Le Phare et la mare du Nombre caché vont ensemble : l'eau et le canard. Les autres sont du
papier, des cartes, un mur, une cible. Ton canard ne joue vraiment que dans deux jeux ; dans Bulles, La Pêche, Rectangles,
Quelle opération ? et La chasse, il n'est pas dans la partie. Proposition : **un seul lieu, la côte**. Le canard plonge
(Bulles), pêche, garde le phare, construit des pontons (Rectangles), saute de nénuphar en nénuphar (Les bonds) et tient
le marché du port (Quelle opération ?). Le ton des textes et les couleurs sont déjà cohérents.

## 8. Le catalogue proposé

**Six petits jeux au lieu de neuf**, plus Clash et Canard Race (rapport 6). Chacun apprend une chose que les autres
n'apprennent pas.

| Jeu | Ce qu'il apprend | D'où il vient | Il s'ouvre |
| --- | --- | --- | --- |
| **Bulles** | reconnaître vite, sans piège | Bulles + les pièges et explications de Vrai ou faux | jour 1 |
| **La Pêche** | partir du résultat | La Pêche, finie par la division | après la table de 3 |
| **Rectangles** | le sens de ×, tous les chemins | La chasse + Rectangles : 24 cases, construis tous les rectangles possibles en tirant un coin | après la table de 3 |
| **Les bonds** | la droite des nombres, + et −, facteur manquant | Le nombre caché : c'est **toi** qui choisis les bonds, le moins possible | jour 1 en + et −, après la table de 3 en × |
| **Quelle opération ?** | quand utiliser +, −, ×, ÷ | le même, 85 énoncés | après 4 unités |
| **Le Phare** | les grands calculs | le même, où l'on choisit sa découpe | après la table de 5, pas au niveau 3 |

- **Le mur** passe dans la Découverte des tables, avec les cases à remplir dans le désordre (rapport 3, B7).
- **Couper et tourner** un rectangle passe aussi dans la Découverte (rapport 3, B9).
- **Rythme** : au lieu d'un jeu différent chaque jour, le même deux ou trois fois dans la semaine, pour progresser.

Pourquoi mettre le calcul dans la règle du jeu : dans une
[étude](https://nottingham-repository.worktribe.com/output/23577510/motivating-children-to-learn-effectively-exploring-the-value-of-intrinsic-integration-in-educational-games)
(58 puis 16 enfants de 7 à 11 ans), cette version a mieux fait apprendre à temps égal, et des enfants libres de choisir
y ont joué environ 7 fois plus longtemps. Limites : petits groupes, et je n'ai lu que le résumé.

**Ordre de travail** : 1. étoiles, attentes et zéro sans bravo (J1, J3, J6, J9, J10 ; petit) ; 2. niveau suivant et Bulles
qui monte (J2 ; petit à moyen) ; 3. les énoncés (J4 ; moyen) ; 4. Vrai ou faux dans Bulles, Le mur dans les leçons
(moyen) ; 5. Rectangles avec La chasse, puis Les bonds (gros).

## 9. Idées

- **Le calcul fragile en or** : une bulle, un poisson ou un étage doré pour un calcul qui t'a déjà piégé, valant double.
  Donne une envie de réussir ce qu'on rate. Petit.
- **Ton propre fantôme** : dans Bulles et La Pêche, un trait montre où tu en étais à ton record. Petit.

## 10. Repartir de zéro ?

**Non pour Bulles, La Pêche, Le Phare et Quelle opération ?.** Oui pour la règle du jeu de Rectangles, La chasse et Le
nombre caché, en gardant leurs dessins, leurs calculs et leurs explications. Le plus dur, des questions justes et de
bonnes corrections, est déjà fait.

## 11. Pas vérifié

- **Le plaisir réel** : aucune personne n'a joué. Une demi-heure avec trois joueurs d'âges différents vaut mieux que ce
  rapport ; regarder à quel jeu ils reviennent seuls.
- **Un vrai iPhone** : sons, vibrations, fluidité, et la difficulté de viser un poisson. Mes touchers visent juste.
- **La Pêche** : dans une partie, un toucher n'a pas été pris par le jeu et mon joueur est resté bloqué ; il a ensuite
  réessayé (1 à 2 fois par partie). Je n'ai pas trouvé si cela vient du jeu ou de mon script : partie écartée.
- Le temps de réflexion est le même dans tous les jeux : en vrai, 47 × 7 prend plus de 3 s, et 3 × 2 moins.
- Vus en partie seulement : + et − (Vrai ou faux en −, Le nombre caché en +), ÷ (Rectangles), les niveaux 2 et 3.
- Pas joués : Le Phare 4 à 6, les niveaux 2 du mur et du Nombre caché, le niveau 3 de Rectangles, le thème sombre.
- Jeu du jour tiré avec un parcours figé pendant 70 jours. Catalogue proposé : aucun prototype.
