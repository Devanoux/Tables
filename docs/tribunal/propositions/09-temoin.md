# 09 · Le Témoin : trois façons de savoir, puis ce que disent les preuves
22 décembre 2026 · v120. 12 recherches web, 38 pages demandées, 37 ouvertes avec un outil qui **résume**. Propositions 1, 3, 4, 5 et 6 lues ;
2 et 7 pas encore écrites. Calculs : `/tmp/canard-9/puissance.py`, avec des personnes simulées et des effets **supposés** : ils disent combien
de gens il faut, pas ce que l'app fait. **Ma thèse** : l'app ne peut pas encore prouver qu'elle marche, et un petit essai mal compté la flatterait.
## Partie 1 · Mes trois propositions
### 1. Les calculs mis de côté (ma préférée)
**Le joueur.** Au début, il répond aux 36 calculs, sans correction. L'app en met 5 de côté pendant 4 semaines : ni leçon, ni jeu, ni
révision. Puis elle en repose 20 et montre la différence, bonne ou mauvaise.

**Défaut corrigé** : aucune preuve qu'on retient (R3, R10). Sans calculs gardés, un progrès peut venir de l'école ou du test lui-même.
**Le protocole exact**, en mode « essai », allumé seulement si la personne est d'accord :

| Quand | Ce qui se passe |
| --- | --- |
| Jour 0 | les 36 calculs, étalés sur 2 séances. Parmi les ratés ou lents, 5 paires de même difficulté ; **dans chaque paire, le sort** en garde un. On ajoute 10 calculs réussis : cela fait les 20. Moins de 10 ratés : pas de témoins, seulement le contrôle |
| Jours 1 à 27 | les 5 gardés sont absents de **toute** l'app. Ils ne comptent pas dans le but affiché |
| Jour 28 | les 20, dans le désordre, sans correction avant la fin. Puis les 5 gardés entrent en tête des leçons |
| Jour 90 | les mêmes 20, plus jusqu'à 10 « par cœur » **avant** toute révision du jour. On mesure la tenue, plus l'effet : les gardés ont été travaillés |

- **On compte** « juste, et de tête » : la personne le dit après chaque réponse. Le temps est noté à côté.
- **On interroge tout le monde au jour 28, même ceux qui ont arrêté.** La règle est écrite avant, et ne change plus après.
- **L'écran du jour 28** : « Travaillés : 4 sur 5. Mis de côté : 1 sur 5. » / « Avec 5 calculs, le hasard joue encore. » / « Tes 5 calculs
  mis de côté arrivent demain. » À égalité, l'écran le dit pareil : « Pas de différence cette fois. »

**Combien de personnes ?** Simulé : celles qui vont **au bout**, pour voir l'effet 8 fois sur 10 (test à 5 %).

| Justes parmi les gardés → parmi les travaillés | 3 par côté | 5 par côté | 10 par côté |
| --- | --- | --- | --- |
| 25 % → 40 % (petit) | 52 | 36 | 20 |
| 25 % → 50 % (moyen) | 21 | **14** | 10 |
| 25 % → 65 % (grand) | 10 | **7** | 5 |

- **Avec 10 personnes et 5 calculs**, un effet moyen est vu 63 fois sur 100, un petit 29 fois. Avec 20 : 94 et 57.
- **Une seule personne ne prouve rien** : app inutile, les travaillés mènent quand même de 2 calculs ou plus 13 fois sur 100. L'écran ne
  dira jamais « l'app marche pour toi ». Et pourquoi pas 10 gardés ? Ce serait bloquer plus d'un quart des 36.

**Coût** : moyen. Un tirage, deux tests, et surtout une liste à respecter partout où l'on tire un calcul (leçons, course, Clash, chaque jeu).
**Risque** : un oubli dans un seul jeu fausse tout ; il faut un test qui joue chaque jeu et n'y voit jamais un gardé.
**Points faibles, sérieux.** Apprendre 7 × 7 aide à trouver 7 × 8, même gardé : l'effet paraît plus petit. L'école ou un parent peut faire
travailler un gardé : pareil. Et une réussite dirait « s'entraîner ici vaut mieux que **ne rien faire** », pas « mieux que des fiches ».
**Le plus petit essai** : à la main, sans code. 7 personnes, 10 calculs ratés chacune, 5 rayés au sort sur une feuille ; elles
s'entraînent 2 semaines sur les autres. Si 3 refusent d'attendre pour les 5, l'idée est morte.
### 2. Le carnet de mesures
**Le joueur.** Dans Progrès, « Ce que l'app a noté » s'ouvre en texte simple. Il lit, copie un résumé s'il veut, ou efface. Rien ne part seul.
**Défaut corrigé** : l'app garde 300 erreurs et 12 semaines de résumés, mais ni les réussites datées, ni l'attente depuis la dernière fois. On
ne peut pas vérifier sa promesse : « ce calcul, tu as 90 % de chances de le retrouver ».
**Ce qu'on note**, à la **première réponse du jour** pour chaque calcul : jour, calcul, jours d'attente, chance annoncée, juste ou non, temps
jusqu'à la **première touche**, temps total, jeu. 1 000 lignes au plus, puis un résumé par mois.
**L'écran** : « Joué : 14 jours sur 28. » / « L'app pensait que tu en saurais 46 sur 50. Tu en as su 38. » / [Copier le résumé] [Effacer]
Le résumé ne contient que des totaux : ni pseudo, ni date exacte, ni liste d'erreurs.
- **Pourquoi** : c'est la seule mesure qui juge le **moteur**. S'il annonce 92 % et qu'on trouve 76 %, on le règle.
- **Première touche** : trois études mesurent ainsi ([824 élèves](https://pmc.ncbi.nlm.nih.gov/articles/PMC12022183), [122 enfants](https://pmc.ncbi.nlm.nih.gov/articles/PMC8945962),
  [540 enfants](https://fse.studenttheses.ub.rug.nl/34927/1/ArkDelievBScThesis20250309.pdf)). Reste le geste du 1er chiffre : 6 fois « Tape 56 », sans calcul, le mesure mieux que 1 × 7.
- **Coût** : petit à moyen. **Risque** : alourdir une sauvegarde fragile (R1 I4) ; donc une clé à part, qu'on peut perdre.
- **Point faible** : on peut taper le 5 avant de savoir le 6. Et le Prof a mesuré qu'en × seul, rien n'attend 7 jours : sans calculs endormis
  ou gardés, ce carnet ne dira rien sur la longue durée.
- **Le plus petit essai** : l'auteur, 14 jours. S'il ne change aucune décision après l'avoir lu, on le retire.
### 3. Cinq personnes, vingt minutes
**La personne** joue, tu te tais. **Défaut corrigé** : personne n'a été regardé (R10). Pas d'écran neuf : une feuille.
1. « C'est l'app que je teste, pas toi. Arrête quand tu veux. » Tu donnes le téléphone, sans rien expliquer.
2. **10 minutes.** Tu notes seulement des faits : où elle s'arrête plus de 5 secondes, touche à côté, relance, soupire, rit.
3. **À 5 minutes** : « À quoi sert cette app ? » **À 10** : « Joue à ce que tu veux », et tu regardes si elle continue.
4. **Papier**, 6 calculs annoncés « sus » : tu les dis, elle répond. **Trois questions** : ta dernière partie ? pourquoi continuer ? quoi enlever ?

Tu gardes des bâtons : ni nom, ni âge, ni photo. Pour un enfant, l'accord d'un parent.
**Ce que 5 personnes valent** (calculé) : un défaut qui gêne 1 personne sur 2 est vu 97 fois sur 100 ; 1 sur 5, 67 fois ; 1 sur 10, 41 fois.
**Bon pour trouver des défauts, mauvais pour choisir entre deux versions.** **Coût** : 2 heures. **Point faible** : tes proches sont polis ;
crois ce qu'elles font, pas « c'est bien ». **Ce qui la tue** : 5 séances qui n'apprennent rien que l'audit ne disait pas.
## Partie 2 · Le témoignage
« Pour » ou « contre » parle de la preuve, pas de l'idée. **Aucune de ces études ne porte sur cette app.**

| Idée | Ce que disent les preuves | Verdict du Témoin |
| --- | --- | --- |
| **« Par cœur » = 3 s** (R3, grille) | Le seuil existe, mais une [étude](https://www.ideals.illinois.edu/items/45535) sur + et − au début de l'école trouve qu'il laisse passer des réponses **raisonnées** : il surestime le souvenir. À l'inverse, des élèves de 6e année mettent [3,2 s en moyenne](https://pmc.ncbi.nlm.nih.gov/articles/PMC8945962) en ×, avant même le 2e chiffre | **affaibli des deux côtés** : 3 s n'est pas une frontière |
| **Ta vitesse de doigts** (Prof 2) | La frappe est citée comme cause d'erreur possible, sans être corrigée ([540 enfants](https://escholarship.org/content/qt3zv4t8sw/qt3zv4t8sw.pdf)). Rien trouvé qui valide « 1,75 fois » | logique, **pas prouvé** |
| **Montrer la bonne réponse** après une erreur | [258 personnes](https://www.yorku.ca/ncepeda/publications/PCWR2005.pdf), une semaine après : presque 6 fois plus de rappel que sans correction (vocabulaire) | **pour, fort** |
| **La retaper** (R3, grille niveau 7) | Dans cette étude, on la **regardait** 5 s. Une [revue](https://centralreach.com/wp-content/uploads/2019/04/2016-Stocker-and-Kubina.pdf) de 8 petites études (environ 18 élèves) ne peut pas isoler l'effet de la réécrire | **rien** : à faire car c'est petit, sans le vendre comme prouvé |
| **4 calculs neufs** (Prof 1), **3** (Nouveau C) | [55 élèves](https://experts.umn.edu/en/publications/effect-of-modifying-intervention-set-size-with-acquisition-rate-d/) tirés au sort, 2, 8 ou un nombre personnel : grand effet de la taille, le nombre personnel gagne. Il valait **4,05 en moyenne** | **pour, le plus renforcé** ; mieux : partir de 4 et s'adapter |
| **Mêler neuf et su** (Prof 1) | [29 élèves](https://pubmed.ncbi.nlm.nih.gov/31045406/) : plus de calculs retenus, mais autant **par minute** | pour, sans gain de temps |
| **Points et rectangles** (Prof 4, Artiste 4) | Le [guide WWC](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf) dit « fort », pour des élèves **en difficulté** (et « fort » aussi pour le chrono, 1 à 5 minutes). [282 élèves](https://core.ac.uk/download/61742712.pdf) : +6,1 contre +0,8, mais professeurs volontaires et aucun test plus tard. [90 élèves](https://pure.psu.edu/en/publications/comparison-of-a-math-fact-rehearsal-and-a-mnemonic-strategy-appro/) : au test de rétention, c'est l'**entraînement** qui bat le groupe témoin (l'autre méthode : des astuces de mémoire, pas des dessins) | **pour comprendre ; rien** pour retenir à long terme |
| **Fantôme** (Copain 2, R10) | La [page](https://intercom.help/times-tables-rock-stars/en/articles/7234361-rock-slams) de Times Tables Rock Stars décrit la forme, sans aucun résultat | **rien** |
| **Course équilibrée** (Copain 1) | [16 amis](https://doi.org/10.1145/3613904.3642441), course à deux : freiner le meilleur est jugé injuste ; pour montrer ou cacher l'aide, les avis se partagent. [Jeu de danse](https://dx.doi.org/10.1145/2556288.2556963) : l'aide affichée baisse l'estime de soi | **mitigé** : la règle « pareille pour tous » n'est testée nulle part |
| **Jour de repos** (Fidèle 2) | Série cassée : [57,9 % continuent, contre 66,2 %](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive). [Défi de pas](https://anderson-review.ucla.edu/emergency-reserves/) : le lendemain d'un échec, 55 % se rattrapent avec une réserve par semaine, 37 % avec un but dur | **pour, renforcé** |
| **La série elle-même** | [Pérou](https://www.ipr.northwestern.edu/documents/working-papers/2026/wp-26-05.pdf), 60 000 élèves, app de maths : parler de la série fait revenir (+2,8 points, sur 5,3 %), à peu près comme un rappel personnel, sans découragement. Apprentissage : pas concluant | pour revenir, **rien** pour apprendre |
| **But atteint, puis arrêt** (Fidèle 1) | Deux grosses apps de santé voient des gens partir une fois le but atteint ([MyFitnessPal](https://ar5iv.arxiv.org/html/1904.02813), sans chiffre ; [Argus](https://ar5iv.arxiv.org/html/1802.08972), où 58 % reviennent même après 90 jours) | **pour « on part »** ; rien sur « et on sait encore » |
| **L'œuf en calculant** (Nouveau A), **le port** (Artiste 1), **le carnet** (Fidèle 3), **la barque** (Copain 3) | Pas cherché, faute de recherches. Je n'ai pas rouvert leurs sources | **pas de témoignage** |

**Les petits essais des autres** peuvent **tuer** une idée, pas la prouver. « 3 sur 5 disent oui » passe une fois sur deux si une personne sur
deux seulement aime l'idée. 3 personnes contre 3 (Nouveau A) : même 50 % contre 80 %, la différence ne ressort jamais au test habituel.
« 5 dormeurs sur 6 » (Prof 3) : qui n'en sait que 60 % passe 23 fois sur 100. Il faut deux réveils, pas un.
### Combien de gens reviennent vraiment ?
| Source | À 1 mois | À 3 mois |
| --- | --- | --- |
| [App de lecture, 9 337 élèves](https://arxiv.org/html/2310.10850v2), poussée par l'école ; groupe témoin | 22,5 % | 19 % |
| [59 apps de santé mentale](https://pmc.ncbi.nlm.nih.gov/articles/PMC6785720), ouverture **ce jour-là**, médiane | 3,3 % | pas mesuré |
| [Business of Apps](https://www.businessofapps.com/?p=98187), éducation ; ni source ni définition données | 2 % | pas donné |
| [Alchemer, 1 000 apps](https://www.alchemer.com/resources/blog/2021-app-retention-benchmarks/), toutes catégories, vendeur d'outils | 66 % | 20 à 30 % ; l'éducation est dernière |

Ces chiffres **ne se comparent pas entre eux** : les définitions changent tout. Le plus proche de nous est le premier, et il est généreux :
une histoire ouverte cette semaine-là **ou plus tard** suffit. Et il part de la fin d'un concours de 100 jours, pas de l'installation.
### Les seuils de la grille à corriger
| Seuil | Le problème | Je propose |
| --- | --- | --- |
| Motivation 9 : 10 sur 20 en semaine 12 | **Irréaliste** pour des inconnus. Une app au niveau de la lecture (19 %) réussirait 2 fois sur 1 000 | **6 sur 20** (elle y arriverait 16 fois sur 100) |
| Motivation 8 : 6 sur 10 en semaine 4 | **Irréaliste** : à 22,5 %, 1 fois sur 100 | **3 sur 10**, proches et inconnus comptés à part |
| Vague B : « moins de 3 sur 10, revois le produit » | À 22,5 %, on condamne 60 fois sur 100 une app ordinaire | moins de 3 : **demander pourquoi** ; 0 ou 1 : revoir |
| Jeux 9 : 10 sur 20 jouent hors séance en semaine 4 | Plus dur encore que revenir | la moitié de **ceux qui jouent encore** |
| Apprentissage 7 et 8 : « 3 secondes » | Le seuil surestime le souvenir et punit les lents | « de tête, à ta vitesse » ; à l'oral, demander « su ou calculé ? » |
| Apprentissage 8 : 9 sur 10 à 4 semaines | Calcul, pas source : qui sait vraiment 90 % échoue 26 fois sur 100 | compter ensemble : **85 sur 100** |
| Apprentissage 9 : calculs gardés, 3 mois | Trop long à bloquer (avis) | 5 gardés, **4 semaines** ; puis la tenue à 3 mois |

Les 6 et 3 restent des avis, ancrés sur une seule app de lecture. « Encore 85 % à 3 mois » est ambitieux (du vocabulaire, vu 4 fois, tient à
[77 % après 3 semaines](https://link.springer.com/article/10.1007/s10648-023-09809-2)), mais rien ne le dit impossible : je le garde.
## Ce que je n'ai pas trouvé, et ma défense
- **Pas trouvé** : un essai qui compare **retaper** et **lire** la bonne réponse ; un seuil de temps validé pour × au clavier du téléphone ; un
  effet mesuré du fantôme ; le retour à 3 mois d'une app de maths utilisée **à la maison**.
- **Pas ouvert** : une étude de 2026 sur les dessins en × ([Springer](https://link.springer.com/article/10.1007/s10763-026-10647-1)). **Lu en résumé seulement** : Minnesota, Illinois, danse, les 29 et les 90 élèves.
- **« Tu baisses la barre. »** Pour le retour, oui. Pour le savoir, je la monte : « de tête ».
- **« Bloquer 5 calculs, c'est mal servir le joueur. »** Oui, 4 semaines, avec son accord. Sinon, on ne saura jamais.
- **Mon ordre** : idée 3 cette semaine, 2 ensuite, 1 avant la vague B. S'il n'en reste qu'une : la 1.
