# Canard 1, Le Prof : quatre idées pour apprendre vraiment

Méthode : la vraie séance de l'app (v120), 90 jours, jouée par l'élève simulé du rapport 4, copié dans `/tmp/canard-1/` ;
4 à 8 tirages par cas ; 6 recherches web. **Élèves simulés, aucune vraie personne** : ces chiffres comparent, ils ne prédisent
pas. « De tête » = la réponse vient du souvenir, sans calculer. « Su » = 90 % de tête le lendemain, sur les 36 calculs.

## Ce que j'ai trouvé, et que l'audit ne dit pas

**En × seul, un joueur de tous les jours ne révise presque jamais après une vraie attente.** Le moteur prévoit 1, 4, 11, 26
jours, mais les autres étapes et les jeux reposent les mêmes calculs entre-temps.

| Joueur, × seul, 10 min | Revu dès le lendemain | Après 7 jours ou plus | Après 21 jours |
| --- | --- | --- | --- |
| Adulte | 67 % | 0 % | jamais |
| Débutant | 71 % | 0 % | jamais |
| Adulte, 4 opérations (comparaison) | 12 % | 41 % | jamais |

Donc « tenu 21 jours » n'est jamais **vu** par l'app : c'est une **estimation**. Et elle se trompe pour le débutant : au jour 30,
parmi les calculs estimés à 21 jours et plus, **53 %** seulement seraient retrouvés de tête un mois après (28 calculs en tout ; adulte : 93 %).

## Idée 1 · Tes calculs du moment (ma préférée)

- **Le joueur.** Tu ne fais plus « la table de 7 », mais 4 nouveaux calculs par jour au plus, choisis pour toi. Chacun est montré,
  puis redemandé 2, 5 et 9 calculs plus loin, mêlé à ceux que tu sais. Si trop de calculs sont fragiles, rien de neuf ce jour-là.
- **Défaut corrigé.** Même rythme pour tous (R4 C7), Découverte dans l'ordre (R3 B7), erreur seulement lue (R3, partie 5). En plus :
  chaque table a trois leçons de même taille, mais de 2 à 9 elles apportent 8, 7, 6, 5, 4, 3, 2, puis **1** calcul nouveau. La table
  de 9 est refaite presque en entier pour 9 × 9.
- **Preuve : mesuré en simulation, × seul, 9 min par jour environ.**

| Élève | App : su au jour | Idée 1 : su au jour | 90 jours après l'arrêt, app → idée 1 |
| --- | --- | --- | --- |
| Débutant | 49 | **20** | 73 → 77 % |
| Fragile (11 min dans l'app) | 54 | **27** | 73 → 81 % |
| Adulte, avec le bilan de R4 étalé sur 2 jours | 5 | 4 | 95 → 95 % |

- **La limite de 4 compte** : avec 8 nouveaux par jour, le débutant et le fragile ne sont plus « sus » en 90 jours.
- **En 6 minutes**, le débutant fait au jour 30 comme l'app en 9 (86 et 84 %). Le fragile, non : il lui faut les 9 minutes.
- **Source** : mêler un calcul neuf à des calculs sus fait retenir plus que répéter en bloc, chez 29 élèves
  ([Burns, 2019](https://pubmed.ncbi.nlm.nih.gov/31045406/), résumé lu). Mais **à temps égal, l'écart disparaît**.
- **Coût** : moyen à gros. La mémoire existe ; il faut une séance qui choisit par calcul, et garder les tables comme carte.
- **Point faible.** Ma comparaison avantage l'idée : mon moteur ne travaille que les 36 calculs, sans jeu, sans tables de 10 à 12.
  Une partie du gain vient de là. L'ordre des calculs, lui, ne change rien (jour 20 ou 19), et retaper après une erreur
  presque rien (fragile : 27 au lieu de 32 ; débutant : rien). Je ne vends donc que deux choses : **peu de neuf à la fois, et du temps
  sur ce qui n'est pas su**. **Ma défense** : même
  si la moitié du gain disparaît, le débutant gagne deux semaines.
- **Le plus petit essai.** Dans une copie de l'app, remplacer Découverte et Pratique par cette étape, garder les jeux et les tables
  de 10 à 12, rejouer la même simulation. **Je retire l'idée** si le débutant n'est pas su au jour 40 au plus tard.

## Idée 2 · De tête, à ta vitesse

- **Le joueur.** L'app apprend ta vitesse de doigts sur des calculs évidents, comme 1 × 7 ou 10 × 4. Ensuite, elle sait si 7 × 8 t'est
  venu de tête ou si tu l'as calculé. Elle te le dit sans gronder : « Juste. Tu l'as calculé : on le revoit demain. »
- **Défaut corrigé.** « L'app confond *je le calcule* et *je le sais* » : 5,9 s compte comme 2 s (R3 B2), la lenteur n'est jamais dite
  (R3 B6), le test de départ valide des tables calculées (R4 C1).
- **Preuve : mesuré en simulation.** Au premier mois du débutant, l'app prévoit 92 % de réussite, il a 91 % de justes, mais **70 %
  seulement viennent de tête**. Quel seuil les reconnaît ?

| Seuil | Débutant : « de tête » reconnus | Fragile : reconnus | Adulte : calculés acceptés à tort |
| --- | --- | --- | --- |
| 6 s (l'app) | 100 % | 99 % | **27 %** |
| 3 s (proposé par l'audit) | **35 %** | **15 %** | 0 % |
| 1,75 fois ton temps sur les évidents | 98 % | 88 % | 0 % |

- **Source** : un outil de l'université de Groningue règle déjà ses rappels sur le temps de réponse et l'oubli de chacun, et annonce
  environ 10 % de mots appris en plus ([université](https://www.rug.nl/gmw/research/psychology/mindwise/mindwise-blog/capturing-the-dynamics-of-learning-and-forgetting-through-adaptive-retrieval-practice), qui parle de son propre outil).
- **Coût** : petit. Une médiane à garder, un seuil à changer, une phrase. Avec « Le chrono me stresse » : on note, on ne dit rien.
- **Point faible.** Dans ma simulation, la vitesse d'un élève change tous ses temps de la même façon : le seuil personnel **devait**
  gagner. Une vraie personne peut taper vite et chercher longtemps. **Ma défense** : 3 s pour tous punit les doigts lents.
- **Le plus petit essai.** Cinq personnes, 20 calculs, une question après chacun : « de tête ou calculé ? » L'idée tombe si le seuil
  personnel ne s'accorde pas mieux avec leur réponse que 3 s.

## Idée 3 · Les calculs qui dorment

- **Le joueur.** Quand tu sais presque tout, 6 calculs partent dormir 21 jours : plus aucun jeu ni leçon ne te les pose. À leur réveil,
  tu y réponds une fois. L'app te dit alors une chose vraie : « 6 endormis, 5 retrouvés. »
- **Défaut corrigé.** « Par cœur » trop tôt (R3 B2), aucune preuve qu'on retient (R3, R10), séance qui ne s'arrête plus (R4 C3) :
  l'attente devient un rendez-vous, sans série ni pression.
- **Preuve : mesuré.** Voir le premier tableau : sans sommeil, l'app ne peut rien prouver. Avec 6 dormeurs, l'adulte garde
  95 % à 90 jours, comme avant, et a 7 calculs prouvés au jour 90. Ceux-là sont retrouvés à 97 % un mois plus tard.
- **« Par cœur » voudrait dire** : de tête (idée 2), tapé, estimé à 21 jours, **et** au moins 5 dormeurs sur 6 retrouvés au dernier
  réveil. Sinon l'app écrit « solide ». **Coût** : moyen, car tous les jeux doivent respecter le sommeil.
- **Point faible, et il est sérieux.** Endormir trop, ou trop tôt, **fait oublier**. Débutant, 90 jours après l'arrêt : 73 % sans
  sommeil, 69 % avec 6 dormeurs, 56 % si tout ce qui semble solide dort. D'où la règle : personne ne dort avant 30 calculs sur 36
  venus de tête (pas simulé). **Ma défense** : ces 6 calculs sont un sondage, et l'app n'en a aucun.
- **Le plus petit essai.** Rejouer la simulation avec la règle des 30. L'idée tombe si quelqu'un perd plus de 2 points à 90 jours.

## Idée 4 · Ton point d'appui

- **Le joueur.** Tu rates 7 × 8, ou tu le calcules. L'app cherche un voisin que **toi**, tu sais : 7 × 7. Tu vois ses 7 rangées de 7
  cases, une colonne de 7 s'ajoute, et tu tapes le nouveau total.
- **Défaut corrigé.** Aucun dessin ne dit ce que veut dire 7 × 8 (R3 B9). L'astuce est la même pour tous et change de méthode entre la
  leçon et la correction (R3 B10).
- **Preuve : lue.** 282 élèves, 5 semaines, 10 à 15 minutes par jour : ceux qui travaillaient avec des stratégies gagnent en moyenne
  6,1 calculs par minute, ceux qui répétaient 0,8 ([Brendefur, 2015](https://core.ac.uk/download/61742712.pdf), lu avec un outil qui
  résume). Limites : groupes pas tirés au sort élève par élève, leçons écrites par les chercheurs, **aucun test plus tard**.
- **Preuve : comptée.** Si tu sais les 18 calculs les plus faciles, 10 des 18 autres ont un voisin su. Si tu n'en sais que 6, 5 sur
  30 seulement. Sans voisin, on garde l'astuce actuelle ; chaque calcul appris sert d'appui au suivant.
- **Coût** : moyen. Rectangles sait déjà dessiner et ajouter une rangée.
- **Point faible.** Un détour peut rester une béquille : on calcule toujours 7 × 7 + 7. Il ralentit aussi la leçon. R10 a déjà
  « Ton chemin » ; ici, l'app choisit l'appui d'après ta mémoire. **Ma défense** : tant que tu calcules, l'idée 2 ne dit pas « su ».
- **Le plus petit essai.** Six calculs ratés par personne, tirés au sort : 3 avec appui, 3 avec l'astuce. Lesquels viennent de tête une
  semaine après ? À égalité, on garde seulement le dessin dans la Découverte.

## La mauvaise idée des autres rapports

- **« Par cœur = moins de 3 secondes environ, tenu 21 jours » (audit, et niveau 7 de la grille).** L'intention est bonne, la règle ment
  encore : 3 s refuse 65 % des bons souvenirs du débutant simulé, et 21 jours estimés en acceptent près de la moitié à tort au jour 30.
  R3 retirait au moins le temps de taper ; l'audit l'a perdu. Il faut écrire « 21 jours réels » et « à sa vitesse ».
- **« Le canard se trompe » (R10, idée 5) me gêne aussi** (avis) : montrer « 7 × 8 = 54 » à qui confond déjà les deux, c'est lui
  redonner l'erreur à lire. L'étude citée porte sur la biologie. À n'essayer que sur des calculs déjà redevenus solides.

## Ce que je laisse aux corrections de l'audit

- **Retaper après une erreur** : à faire, c'est petit. Donner la bonne réponse après une faute aide énormément
  ([Pashler, 2005](https://www.yorku.ca/ncepeda/publications/PCWR2005.html), 258 personnes, du vocabulaire, résumé lu). L'étude ne
  dit pas que la **retaper** aide plus, et ma simulation presque pas (voir l'idée 1).
- **La séance courte quand tout tient** : je la soutiens. Avec l'idée 1, en 6 minutes au lieu de 9, l'adulte simulé garde 95 %.
- **Mon ordre** : idée 2, car les autres s'en servent ; puis 1, 4 et 3.
- **Pas vérifié** : aucune vraie personne. L'élève simulé ne confond pas les calculs entre eux et n'apprend rien d'un dessin : rien ici sur l'idée 4.
  Les jeux sont estimés, pas joués. L'idée 1 n'est simulée qu'en × seul.
