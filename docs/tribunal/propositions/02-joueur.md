# 02 · Le Joueur : ses propositions

Mon test : **si une règle toute faite suffit à bien jouer, c'est un exercice, pas un jeu.** J'ai donc cherché la façon bête de
gagner. Essais dans `/tmp/canard-2/`, joueurs **simulés** : on voit si le choix compte, pas si on s'amuse.

## D'abord, « la tournée » : je vote contre, même améliorée
**Son défaut.** « Prends la plus petite lanterne qui suffit » réussit 100 % des traversées (rapport 10). Plus tu sais tes
tables, moins tu décides. Et le bateau rentre toujours : aucune tension.

**Ma meilleure version, « Pile au port ».** Deux vents visibles (3 ou 8), un seul soufflera ; tu choisis une voile (7) ; le
bateau avance de 21 ou de 56. Tu t'arrêtes quand tu veux. Près du quai : 1 ou 2 points. Pile : 3 ou 5. Trop loin : 0.

| Mesuré (points) | Version 1, sur 5 bateaux (15 au plus) | Version 2, par bateau (5 au plus) |
| --- | --- | --- |
| « La plus grosse voile sans aucun risque » | 8,0 | 1,60 |
| Joueur qui réfléchit et sait ses produits | 7,9 | 1,70 |
| Jeu parfait | 8,4 | 1,89 |
| Tours où prendre un risque est le bon choix | 4 % | 5 % |

Le risque est un décor : jouer sans aucun risque fait presque aussi bien que réfléchir. **Je rejette ma propre version**, et je
garde la nuit, la mer et les lumières pour l'idée 1.

## Idée 1 · Le chenal (ma préférée)

**Ce que vit le joueur.** La nuit, toi et le canard allumez des feux sur la mer. Quatre feux de ta couleur alignés ouvrent
ton chenal, et ton bateau passe. À chaque tour tu avances, tu bloques, et tu fais attention à ce que tu laisses à l'autre.

**D'où elle vient.** C'est le [Product Game](https://nctm.org/classroom-resources/illuminations/interactives/product-game),
publié par une association de profs de maths. J'ajoute les rochers, le feu offert, le coup de vent et le canard qui s'adapte.

**Les règles, avec du papier et deux pions**
1. Grille de 6 × 6 : les 31 résultats des tables de 2 à 9, dans l'ordre (4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25,
   27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 49, 54, 56, 63, 64, 72, 81), et 5 rochers au hasard **sur le bord**.
2. Dessous, les nombres de 2 à 9 et **deux pions communs**, placés au hasard. Le second joueur reçoit un feu au hasard.
3. À ton tour, déplace **un seul** pion. Ils sont sur 6 et 7, tu mets le 7 sur 8 : tu joues 6 × 8. Les deux pions peuvent
   être sur le même nombre, mais un résultat déjà allumé ne se joue pas.
4. Touche 48 sur la grille : il s'allume à ta couleur. Mauvaise case : la bonne réponse s'affiche, le feu reste éteint, les
   pions reviennent où ils étaient, et l'autre joue.
5. Aucun coup possible ? Un coup de vent replace les deux pions au hasard, là où l'on peut jouer.
6. Quatre feux alignés, dans tous les sens : gagné. Grille pleine : égalité.

**Le calcul est la règle.** Tu vois que 42 te ferait gagner. Un pion est sur 6 : il te faut 7. C'est une division, et
personne ne te l'a demandée. **Le risque** : allumer 48 laisse 6 et 8 à l'autre. **Sans punition** : perdre ne coûte rien.

**Mesuré** (1 000 parties par ligne, 200 pour « trois coups » ; « un coup » regarde la grille, « deux » aussi la réponse)

| Question | Résultat |
| --- | --- |
| Réfléchir sert-il ? | un coup bat le hasard 100 % ; deux battent un 86 % ; trois battent deux 67 % |
| Une façon bête gagne-t-elle ? | contre un coup : toujours le plus grand 8 %, le plus petit 5 %, au hasard 0 % ; contre un canard facile : 22, 22 et 12 % |
| De vrais choix ? | 8 coups possibles par tour ; dans 29 % des tours, un piège : la moitié des coups font perdre aussitôt |
| Savoir ses tables sert-il ? | 0, 10, 20, 40 % de fautes : 77, 62, 48, 22 % de victoires |
| Ça monte ? | le même joueur moyen contre 5 canards : 96, 90, 74, 54, puis 25 % |
| Commencer est-il un avantage ? | non : le premier gagne 46 %, le second 47 à 49 %, 5 à 7 % d'égalités |

Le jeu d'origine penchait : le premier gagnait 64 %, le second 34 %. Mes premiers rochers, posés partout, n'y changeaient rien
et donnaient 24 % d'égalités. Les rochers au bord, le coup de vent et le feu offert règlent les deux.

- **La montée** : gagné, le canard monte d'un niveau ; perdu, il redescend. **Rejouer** : les rochers changent à chaque fois.
- **À deux sur un téléphone** : mêmes règles, sans réseau. **Débutant** : les nombres de 2 à 6, grille de 4 × 4, 3 feux.

**Prototype jouable** : `/tmp/canard-2/chenal.html`, 20 parties au doigt simulé sans blocage, tout tient sur 375 × 667.
**Défaut corrigé** : J2 (rien ne monte) et J5 : il **remplace** Le mur et Le nombre caché. Il offre aussi un duel où la
stratégie compte et pas la vitesse, ce qui manque à Clash et à la course (C1, C3, C5), sans les réparer.
**Preuve extérieure** : [un auteur de jeux de maths](https://gamesforyoungminds.com/blog/2018/8/6/the-product-game) raconte des
collégiens aussi pris que des plus jeunes, et un tournoi monté par quatre d'entre eux. C'est un récit, pas une étude. **Coût** : moyen.
**Le plus petit essai** : la grille en papier, trois duos, dix minutes. **Ça vit** si deux duos sur trois redemandent une
partie. **Ça meurt** si on joue sans regarder les feux de l'autre.

**Points faibles**
- **Peu de calculs notés** : 19 feux par partie, dont la moitié pour toi, et 28 % seulement de 6 à 9 fois 6 à 9.
- **On peut réfléchir longtemps** (durée inconnue). **Handicap raté** : avec 3 feux à aligner, le plus faible gagne 85 %, pas 28 %.

## Idée 2 · Le filet, dans La Pêche

**Ce que vit le joueur.** Chaque nombre trouvé met un poisson dans ton filet, et chaque poisson vaut plus que le précédent.
Tu vois le nombre suivant, puis tu décides : remonter le filet, ou en tenter un de plus. Une erreur, et le filet se vide.

**La règle, un seul changement.** Un filet de 1, 2, 3, 4 poissons vaut 1, 3, 6, 10 points, jusqu'à 8 poissons (36).
Remonter prend 1,5 seconde. Les points remontés sont à toi pour toujours. Plus le filet est plein, plus il vient de calculs
fragiles **pour toi**. Le nombre affiché reste après la remontée : on ne peut pas l'esquiver.

**Pourquoi ça marcherait.** La question devient « est-ce que je le sais vraiment ? », le défaut central de l'audit. Le [blackjack](https://js13kgames.com/p/hit-or-stand.html) tient par la même question : encore une ?

**Mesuré** (points en 60 s, 20 000 parties par case ; justesse sur calcul su, puis fragile)

| Joueur | Un par un | Toujours plein | Meilleur nombre fixe | Regarder le nombre suivant |
| --- | --- | --- | --- | --- |
| Hésitant (4,5 s ; 85 et 55 %) | 6,7 | 7,9 | 11,1 (à 4) | **12,4** |
| Moyen (3 s ; 95 et 65 %) | 10,4 | 21,0 | 23,7 (à 5) | **26,2** |
| Rapide (1,8 s ; 98 et 75 %) | 15,2 | 49,1 | 49,2 (à 6) | **52,2** |
| Expert (1,2 s ; 99 et 85 %) | 19,6 | **98,4** | 98,4 (plein) | 98,4 |

Le bon moment change avec le joueur. **Corrige** J2. **Coût** : petit.
**Points faibles** : l'expert remplit toujours, le choix disparaît pour lui. Regarder ne rapporte que 6 à 12 % de plus qu'un bon
nombre fixe. Un filet vidé peut agacer : dire « 6 points à l'abri ».
**Essai** : une version cachée, cinq personnes. Si elles remontent toujours au même moment, on retire.

## Idée 3 · Les autres jeux : un seul changement chacun, ou dehors
Le joueur trouve six petits jeux au lieu de neuf. **À part le filet, rien ici n'est simulé : c'est un avis.**

| Jeu | Je le sauve avec… | Sinon |
| --- | --- | --- |
| **Bulles** | des pièges de plus en plus proches (54, 56, 63 pour 7 × 8), repris de Vrai ou faux | garder tel quel |
| **Le Phare** | **ta** découpe : 98 × 6, tu coupes 90 + 8 ou 100 − 2, et tu en sens le prix | garder tel quel |
| **La chasse + Rectangles** | ne plus dire combien de chemins il reste : « j'ai tout trouvé » devient ton pari | une leçon |
| **Quelle opération ?** | aucun : il lui faut des énoncés, pas une règle | une leçon |
| **Clash** | un calcul rejoué perd 20 % de force (idée du rapport 6, C5) ; à simuler d'abord | garder tel quel |
| **Vrai ou faux, Le mur, Le nombre caché** | rien : je ne les sauve pas | Bulles, la Découverte, retiré |

**Corrige** J2, J5. **Coût** : gros en tout, mais chaque ligne se livre seule. **Point faible** : Le nombre caché était le seul
jeu de bonds, aussi en + et −. Si Le Prof le réclame, je le mets dans la Découverte.

## Ma défense, face au Procureur
- **« Encore un jeu ! »** Un qui entre, trois qui sortent. S'il faut garder les neuf, je retire Le chenal.
- **« C'est copié. »** Oui, et cité. Une règle déjà jouée vaut mieux qu'une belle idée jamais essayée.
- **« Des simulations ne rient pas. »** Exact. Elles ont tué « Pile au port ». Pour le rire, seul le papier le dira.
- **« De 6 à 9 ? »** Je ne le promets pas. Je vise 8 pour Le chenal, 7,5 pour La Pêche. Le 9 se gagne avec de vrais joueurs.

**Pas vérifié** : aucun humain, aucun iPhone, ni Safari. Les trois pages web ont été lues par un outil qui les résume.
