# 07 · La motivation (v120)

Méthode : code lu ; vraie séance de l'app jouée par des joueurs simulés pendant 120 jours (4 types de joueurs, 3 tirages
chacun) ; premier lancement, œuf, « Passer » du bilan joués avec de vrais touchers dans Chromium tactile (390 × 844), les
autres écrans ouverts par script à des dates choisies. Scripts et captures : `/tmp/audit-7/`.

**Ce qui donne envie est un avis.** Aucune vraie personne n'a joué. Chaque constat dit s'il est mesuré, lu ou un avis.

## 1. Note : 5,5 / 10

Le premier mois donne de vraies raisons de revenir (avis : 7,5), sans pièges ni culpabilité. Ensuite tout s'arrête en même
temps : plus de leçon, plus de jeu à découvrir, un canard qui ne grandit plus, et des pièces qui paient surtout la présence.

## 2. Depuis v93

- **Corrigé** : la table de 1 en boucle ne rapporte plus que 3 pièces ; un seul coffre par jour ; Vrai ou faux au hasard ne
  paie presque plus ; les 8 habits impossibles se méritent (tests `audit-argent` et `audit-jeux`, lus).
- **Corrigé** : tout acheter demande environ 180 jours au lieu de 19 (184 promis en v93 : le calcul tient).
- **Fait** : le retour du soir.
- **Reste** : les pièces paient encore peu l'apprentissage (M3). Notifications, installation guidée, défi du jour : à faire.
- **Régressé** : rien trouvé. À noter : les bilans passés se voyaient autrefois dans Progrès (il en reste des traces dans le
  code) ; ils ne se rouvrent plus. L'historique du dépôt est trop court pour dater ce retrait.

## 3. Ce qui est bien, à garder

- **L’œuf** : 9 touchers au moins, puis 5 pour l'ouvrir. Le canard est unique, il a un numéro. C'est le moment « waouh » (avis).
- **Une app saine** : pas de vies, pas d'énergie, pas de publicité, pas de classement, pas d'offre qui expire (lu).
- **Un retour accueilli sans reproche** : après 30 jours, « Tu reviens après une pause : on réveille ce que tu sais »
  (vu), et la séance commence par du connu.
- **La fin est claire** : « Faite ! Bravo. Reviens demain. » L'app ne pousse pas à jouer plus.
- **Le retour du soir** : court, sans pièces, seulement s'il y a des erreurs. Une bonne raison de rouvrir.
- **« À mériter »** : le meilleur rayon de la boutique, il montre ce que l'on sait.

## 4. Mesures

### Les pièces

| Joueur simulé | 40 pièces | 320 | 1 000 | Tout (6 440) | Par jour joué, semaines 11 à 16 |
| --- | --- | --- | --- | --- | --- |
| Enfant débutant, ×, 10 min, tous les jours | jour 2 | jour 8 | jour 20 | jour 179 | 32,5 |
| Adulte, tables validées par le test, ×, 10 min | jour 2 | jour 5 | jour 22 | jour 190 | 32,3 |
| Irrégulier, 3 jours sur 7, ×, 10 min | jour 3 | jour 15 | jour 43 | jour 445 | 30,8 |
| Gros joueur, 4 opérations, 20 min et 4 parties | jour 1 | jour 6 | jour 11 | jour 120 | 32,9 |

Au-delà de 120 jours, les chiffres sont prolongés au même rythme.

**Jour de chaque achat**, du moins cher au plus cher, sans rien garder de côté :

| Rayon fini | Enfant | Adulte | Irrégulier | Gros joueur |
| --- | --- | --- | --- | --- |
| 8 habits à 40 | 8 | 5 | 15 | 6 |
| 11 à 100 | 28 | 35 | 64 | 15 |
| 6 à 180 | 59 | 69 | 145 | 31 |
| 7 à 320 | 127 | 137 | 315 | 69 |
| arc-en-ciel (700) | 148 | 159 | 369 | 90 |
| or (1 000) | 179 | 190 | 445 | 120 |

**D'où viennent les pièces, sur 120 jours** (apprendre = par cœur, leçons, révisions au bon moment ; présence = coffre, jeux
du jour, bilan) :

| | Apprendre | Calculs différents | Présence |
| --- | --- | --- | --- |
| Enfant | 15 % | 31 % | 54 % |
| Adulte | 8 % | 34 % | 58 % |
| Irrégulier | 29 % | 27 % | 44 % |
| Gros joueur | 40 % | 22 % | 38 % |

### Ce qu'un joueur régulier découvre, semaine par semaine

Enfant en × seul, 10 min par jour (un tirage ; les deux autres décalent les dates d'une à deux semaines, parfois plus pour
les habits) :

| Semaine | Tables nouvelles | Jeux vus pour la première fois dans la séance | Habits mérités et canard |
| --- | --- | --- | --- |
| 1 | 1, 2, 3, 4 | 6 jeux | jeune canard (jour 5), coupe disco (jour 7) |
| 2 | 5, 6, 7 | La chasse, La Pêche, Le nombre caché | premier bilan de la semaine |
| 3 | 8, 9, 10 | Quelle opération ? | canard adulte (jour 15) : dernier changement |
| 4 | 11, 12 ; **dernière leçon, jour 27** | Le Phare : dernier jeu | moustache |
| 5 | – | – | ailes, bandeau de ninja |
| 6 | – | – | couronne de givre, bicorne |
| 7 | – | – | – |
| 8 | – | – | casque spatial : dernier à sa portée |
| 9 à 12 | – | – | rien ; seulement des achats avec les pièces |

**L'app s'essouffle en semaine 5.** Il reste quelques habits à mériter jusqu'à la semaine 8, puis plus rien de neuf.

| Joueur | Dernière leçon | Semaine où il n'y a presque plus rien |
| --- | --- | --- |
| Adulte dont le test a validé les tables | aucune leçon (C2 du rapport 4) | 4 à 5, ressenti sans doute dès la 2 (avis) |
| Enfant, × seul | jours 25 à 33 | 5 |
| Gros joueur, 4 opérations | jours 45 à 52 | 8 |
| Irrégulier, × seul | jours 52 à 55 | 9 à 10 |

Ce qui existe mais que la séance ne propose pas : les tables de 13 à 15, les niveaux 2 et 3 des jeux, les 24 niveaux du
Phare, le mode histoire de Clash (caché, rapport 6).

## 5. Problèmes

### M1 · Après la dernière leçon, plus rien n'arrive — important

- **Mesuré** : tableau ci-dessus. La phrase « Tu as fini tout le programme » s'affiche ensuite chaque jour.
- **Vu** : en même temps, le chemin dit « Tu es ici » sur la table de 13, que la séance n'ouvre jamais.
- **Effet** : la même séance, sans but, au moment où l'attrait de la nouveauté tombe. Une étude de 14 semaines sur 756
  étudiants voit l'effet du jeu baisser après 4 semaines environ, puis remonter un peu
  ([article ouvert](https://link.springer.com/article/10.1186/s41239-021-00314-6)). Limite : des adultes en
  programmation, groupes non tirés au sort.
- **Correction** : une suite au choix (idée 1). Moyen.

### M2 · Un jour manqué efface toute la série — important

- **Reproduit** : 30 jours de suite, un jour manqué : la flamme passe à 0 (`04-sons.js:136`). Aucun pardon, aucune
  explication. Le record reste dans Progrès.
- **Effet** : sur 7 expériences et plus de 4 000 personnes, montrer une série cassée donne moins envie de continuer ;
  pouvoir la réparer réduit cet effet
  ([INSEAD](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive)).
- **À noter** : la série rapporte 5 pièces par jour au plus. La perdre coûte donc peu de pièces, c'est bien.
- **Correction** : un jour de repos par semaine, gratuit et automatique (« Hier : jour de repos »), et afficher aussi
  « 84 jours joués », un nombre qui ne baisse jamais. Ne pas vendre ce pardon. Petit. À faire avec I1 du rapport 1.

### M3 · Les pièces paient la présence plus que le savoir — important

- **Mesuré** : au plateau, tous gagnent 31 à 33 pièces par jour joué, quel que soit leur niveau. Le coffre en fait 46 %.
- **Mesuré** : « revu au bon moment », la règle la plus utile, donne 1 à 7 % des pièces. L'app revoit les calculs avant
  qu'ils passent sous le seuil de 90 % (`operations.js:1013`).
- **Reproduit par script** : leçon et atelier rendus avec 0 bonne réponse, étapes de jeu cochées : coffre plein (15
  pièces), et 5 pièces de « leçon réussie » (B5 du rapport 3).
- **Source** : une récompense matérielle promise pour avoir fait l'activité baisse l'envie de la refaire librement, plus
  chez les enfants (d = −0,43) que chez les étudiants (−0,21) ; une surprise ne la baisse pas (0,01)
  ([Deci, Koestner et Ryan 2001](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf)).
  Limite : ce résultat est discuté, et l'effet n'est pas significatif sur une tâche jugée ennuyeuse.
- **Correction** : coffre 6 ; « un calcul revenu après 7 jours, 21 jours, 60 jours » : 1, 2 et 3 pièces ; rien pour une
  leçon sous 60 %. Dire d'abord ce qui est appris, les pièces ensuite. Petit, à resimuler.

### M4 · Le canard ne change plus après 15 jours — important

- **Lu** : trois tailles, à 5 et 15 jours joués (`GROW`, `duck.js`). L'œuf promet : « Plus tu avances, plus il grandit »,
  « pendant tout ton apprentissage ». En fait, il grandit avec les jours, pas avec ce qu'on sait, puis s'arrête.
- **Lu** : il saute quand on le touche et sourit en fin de séance ; aucun souvenir, aucun lien avec les tables apprises.
- **Correction** : idée 2. Moyen.

### M5 · Progrès ne montre pas qu'on progresse — important

- **Vu** : un total, la semaine en cours, la carte. Aucune comparaison avec il y a un mois. L'app garde pourtant 12
  semaines de résumés (`S.semH`), qu'aucun écran ne montre une fois le bilan fermé.
- **Pas honnête** : « par cœur » vient trop tôt et ne redescend pas avec le temps (B2 du rapport 3).
- **Correction** : une courbe « calculs qui tiennent » sur 12 semaines, puis le test témoin de l'audit v93. Petit pour la
  courbe, moyen pour le test.

### M6 · Le bilan de la semaine exagère, et son objectif est oublié — moyen

- **Reproduit** : la table de 7 passe de 60 à 65 % : « La table de 7 te posait problème, maintenant tu la maîtrises »
  (`18-bilan.js`, seuil de 5 points sur 6 calculs).
- **Reproduit** : 2,5 s puis 2,5 s : « Un peu moins vite que la semaine d'avant ».
- **Lu** : « Objectif de la semaine prochaine » n'est enregistré nulle part ; le bilan suivant n'en parle pas.
- **Reproduit au doigt** : « Passer » fait perdre les 10 pièces, sans le dire, et le bilan ne se rouvre pas.
- **Lu** : 9 pages au plus, 6,5 s chacune : environ une minute avant la première séance de la semaine.
- **Correction** : « maîtrises » à 90 % et 20 calculs au moins ; donner les pièces à l'ouverture ; 4 pages ; objectif gardé et
  suivi ; rouvrir le bilan depuis Progrès. Petit.

### M7 · Rien ne rappelle de revenir — moyen

- **Lu** : aucun code de notification, aucune aide pour installer l'app.
- **Possible sur iPhone** : oui, depuis iOS 16.4, si l'app est sur l'écran d'accueil et si l'accord est demandé après un
  toucher ; pas besoin d'un compte développeur Apple ([WebKit](https://webkit.org/?p=13878)).
- **Limites** : il faut un serveur qui envoie, et chaque envoi s'affiche ; depuis iOS 18.4, un service worker n'est plus
  nécessaire ([WebKit](https://webkit.org/?p=16535)). La pastille sur l'icône demande aussi l'accord aux notifications
  ([WebKit](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)) : E7 ne contourne donc pas le problème.
- Je n'ai trouvé dans ces pages aucun rappel programmé par l'app seule, sans serveur.
- **Sans serveur** : un fichier d'agenda « tous les jours à 18 h », créé dans Réglages. Petit, à essayer sur iPhone.
- **Avec serveur** : un rappel par jour au plus, à l'heure choisie, jamais « ta série est en danger », et arrêt tout seul
  après 3 rappels sans réponse. Moyen.

### M8 · Les amis n'existent que pendant la course — moyen

- **Lu** : un code de salon, une course, puis rien : pas de liste d'amis, pas de revanche plus tard.
- **Correction** : un défi à envoyer par lien (« mes 10 calculs, en 34 s »), sans compte ni classement. Moyen.

### M9 · La boutique est vite vue — mineur

- **Mesuré** : 34 habits à acheter, 8 à mériter, tous visibles dès le premier jour. Un habit ne change rien d'autre que
  l'image. Après deux mois, un achat à 320 pièces demande 10 jours.
- **Correction** : un objectif d'achat à épingler (« encore 80 »), et quelques surprises non annoncées. Petit.

### Ce qui culpabilise ou pousse à jouer sans apprendre

| Mécanique | Avis | Quoi faire |
| --- | --- | --- |
| Série à 0 après un jour manqué | punition sèche | jour de repos (M2) |
| « Ce que tu as fait ici ne comptera pas pour ta série » en quittant | pression légère | « Tes réponses sont gardées. La leçon sera à refaire. » |
| Un quiz avec 0 bonne réponse prolonge la série (reproduit par script) | acceptable : on récompense l'essai | garder |
| Coffre plein sans bonne réponse | présence payée | M3 |
| 2 pièces pour une partie à 0 (M4 du rapport 2) | jouer sans apprendre | payer dès une bonne réponse |
| Jusqu'à 12 pièces par jour avec des calculs trop faciles (48 différents) | petite faille, limitée | ne compter que les calculs pas encore solides |

Aucune faille sans limite trouvée. Le plus qu'un jour ordinaire peut rapporter, hors calculs et leçons nouveaux : 41
pièces (10 + 12 + 4 + 15).

## 6. Idées

| Idée | Ce qu'elle apporte | Coût |
| --- | --- | --- |
| **1. Une suite au choix** : chaque lundi, choisir 1 but sur 3 (passer 8 calculs sous 3 s, ouvrir la division, finir un phare, tables de 13 à 15), suivi sur l'accueil et dans le bilan | un but, un choix, une fin ; la semaine 5 redevient une première semaine | moyen |
| **2. La mare du canard** : chaque table qui tient vraiment fait pousser quelque chose (un nénuphar pour × 7) ; un calcul oublié la fait pâlir, une révision la ravive | le canard montre ce que l'on sait ; jamais triste ni malade | moyen à gros |
| **3. « Avant, maintenant »** : la courbe sur 12 semaines, puis les mêmes 20 calculs au départ, à 1 mois et à 3 mois | la preuve qu'on progresse, pour l'enfant comme pour l'adulte | petit, puis moyen |
| 4. Le défi du jour (D7) : le même pour tous, 5 calculs, résultat à partager | une raison courte de revenir, un lien entre amis | moyen |
| 5. Rouvrir le mode histoire de Clash, après les corrections du rapport 6 | des semaines de contenu déjà écrit | petit à moyen |
| 6. Séance courte quand tout tient (C3 du rapport 4) | respecte le temps de l'adulte | moyen |

**Pourquoi ces trois-là** (avis) : elles s'appuient sur choisir, réussir et comprendre. L'étude de 2001 trouve qu'un retour
qui informe renforce l'envie (d = 0,66), alors qu'un retour qui fait pression la baisse (−0,44).

**À éviter** : série payante, canard triste, classement, rappel alarmant, coffre au contenu tiré au hasard.

**Ordre conseillé** : M2, M6 et la courbe de M5 d'abord (petits), puis l'idée 1, M3 et l'idée 2.

## 7. Repartir de zéro ?

**Non.** Le premier mois fonctionne et l'app est saine. Il manque une deuxième saison. Les données nécessaires existent
déjà : mémoire de chaque calcul, 12 semaines de résumés, jours joués.

## 8. Pas vérifié

- **L'envie réelle.** Il faudrait 5 à 10 personnes pendant 6 semaines, avec une question : « qu'est-ce qui t'a fait ouvrir
  l'app aujourd'hui ? »
- **Un vrai iPhone** : notifications, agenda, installation, vibrations. Les règles d'Apple viennent des pages de WebKit,
  lues avec un outil qui résume.
- Les joueurs sont simulés : bonnes réponses et vitesse sont mes choix, et les parties de jeux sont remplacées par leurs
  calculs. Les jours comparent des profils, ils ne prédisent pas une personne.
- La séance « tout faux » : les leçons sont finies par script, les étapes de jeu cochées à la main.
- Le jeu en ligne et la course à côté : code lu, pas joués.
- Sources : 5 recherches, 6 pages ouvertes, lues avec un outil qui résume les pages. Un élève de 8 ans qui apprend ses
  tables n'est le sujet d'aucune.
