# 11 · Contre-vérification (v120)

Méthode : je n'ai participé à aucun rapport. J'ai lu les rapports 1 à 10, SUIVI.md et l'audit v93, puis refait 20 constats
avec mes propres scripts (`/tmp/audit-11/`) : vrais touchers dans Chromium, 390 × 844 sauf mention, vrai moteur de l'app,
serveur local, réseau extérieur coupé. Mon élève simulé et mon joueur de Clash ne reprennent pas ceux des autres agents.
**Aucun iPhone, aucune vraie personne.**

## 1. Les 20 verdicts

Bilan : **aucun constat faux, 11 confirmés, 9 à nuancer** (souvent la gravité ou la portée, pas le fait).

| N° | Constat | Verdict | Ce que j'ai trouvé |
| --- | --- | --- | --- |
| 1 | R3 B1 · la correction se ferme toute seule | **à nuancer** | 12 sur 12 au centre de ✓, mais 0 sur 6 dans le tiers haut de la touche. « Bloquant » seulement si l'iPhone le fait |
| 2 | R3 B2 · « par cœur » trop tôt | confirmé | jours 0, 1 et 4 ; pareil à 5,9 s ; au jour 28 à 15 s ; reste affiché après 6 mois (chance estimée : 26 %) |
| 3 | R3 B4 · le hasard compte comme su | **à nuancer** | vrai dans Vrai ou faux (6,3 calculs notés justes et rapides sur 12), mais 5,7 sont notés ratés. Important → moyen |
| 4 | R3 B5 · Pratique réussie avec 0 sur 15 | confirmé | « Bel effort ! », leçon suivante ouverte, +5 pièces |
| 5 | R4 C1 · le test valide des tables pas sues | **à nuancer** | 1 calcul juste après « 12 × 7 » : 12 tables validées. Mais la personne a déclaré le faire « sans hésiter » |
| 6 | R4 C2 · « fini tout le programme » au jour 1 | confirmé | phrase vue dès l'accueil, puis chaque jour (270 séances sur 270) |
| 7 | R4 C3 · la séance ne sait plus s'arrêter | confirmé | calculs déjà bien sus, par quinzaine : 46, 88, 92, 92, 91, 92 % |
| 8 | R4 C4 · Rectangles presque tous les jours | confirmé, **en × seul** | 84 à 99 % des jeux « du moment » ; 6 à 29 % avec 4 opérations. Ne contredit pas R3 (partie 3) |
| 9 | R4 C6 · tables 3 fois plus lentes à 4 opérations | confirmé | adulte : jour 6 contre 19 à 28 ; débutant : 15 contre 44 à 50 |
| 10 | R2 I1 · victoire fantôme au Phare | confirmé | 3 étoiles, phare 2 ouvert, +2 pièces, 0 étape juste |
| 11 | R2 I2 · tables jamais apprises dans Clash | confirmé | 56 % des paires avec les tables 1 à 3, 14 % avec 1 à 6. La Pêche et Le mur : non refaits |
| 12 | R2 I3 · les boutons de fin arrivent sous le doigt | **à nuancer** | les boutons couvrent 7 à 8 % de la zone de jeu (14 à 16 % en séance). Important → moyen |
| 13 | R2 I5 · touche 0 hors de l'écran | **à nuancer** | vrai, un doigt ne fait pas défiler. Couché, c'est rare. Plus gênant : Rectangles est coupé **debout** en 375 × 553 |
| 14 | R9 T1 · les tests ne voient pas Clash cassé | confirmé | bot muet et fin de partie qui plante : « Tout est bon ». La fin de Bulles cassée, elle, est vue |
| 15 | R6 C1 · les lents perdent à Clash | **à nuancer** | à 6 s et 85 %, 46 % de victoires chez moi, pas 33 %. Vrai à 9 s (13 %) ou avec beaucoup d'erreurs (27 %) |
| 16 | R5 J3 · on attend trop | confirmé | après une bonne réponse : 3,0 s (Nombre caché), 2,7 s (fin d'un rectangle), 2,2 s (Quelle opération ?) |
| 17 | R7 M3 · les pièces paient la présence | **à nuancer** | vrai au plateau (64 %), pas le premier mois : 40 % présence, 40 % apprentissage pour un débutant |
| 18 | R8 D1 · « Étape suivante » hors de l'écran | **à nuancer** | caché en 375 × 667 et dans Safari, visible dans l'app installée à 844 px et plus |
| 19 | R8 D2 et D3 · sept mots pour « raté », bonne réponse en rouge | confirmé | Réviser dit 1 et Progrès dit 2 pour le même raté ; rouge dans 8 petits jeux sur 9 (fin de partie) et Clash |
| 20 | R8 A3 · taille de texte ignorée | **à nuancer** | aucun `rem`, vrai. Mais les petits textes sont surtout la carte des calculs, et le zoom à deux doigts n'est pas interdit |

Refaits en plus, tous confirmés : R1 I1 (série de 12 jours → 1 après minuit), R3 B3 (« 4 + ? = 9 = 5 », « Pense à la
retenue » pour 78 + 1), R5 J4 (six problèmes au niveau 3, six posés).

## 2. Le détail de ce qui change

### B1 : le plus important, et le moins sûr
- ✓ occupe 744 à 834 px de haut, « Continuer » 780 à 834. Seul un toucher sur la **partie basse** de ✓ ferme la
  correction : c'est un bug « souvent », pas « toujours ».
- iPhone : j'ai cherché comment Safari choisit la cible d'un toucher et je n'ai pas trouvé de réponse. **Ni les uns ni les
  autres ne savent.** À écrire : « grave si l'iPhone le fait, à essayer avant tout le reste ».
- Correction essayée dans une copie : 2 lignes, 0 fermeture sur 6. Elle ne risque rien : la faire sans attendre l'essai.

### B4 : un vrai défaut, mais plus petit
- Au hasard, le même joueur reçoit aussi presque autant d'erreurs, qui font redescendre ses calculs.
- Le rapport cite « 34 % passent par cœur à un moment ». Vrai (34 % chez moi aussi), mais **au 30e jour il en reste 16 %**. Le
  script de l'agent calculait les deux chiffres, le rapport n'en donne qu'un.
- Les deux chiffres supposent que chaque révision se fait dans Vrai ou faux, joué à pile ou face : ça n'arrive pas.
- Pour un choix parmi dix (Bulles), le hasard ne donne rien : 0 %. Donc 0,5 pour « choisir » n'est justifié par aucune mesure.
- À écrire : « Vrai ou faux doit peser moins dans la mémoire ; ailleurs, rien ne le montre ». Moyen, petit effort.

### C1 : le fait est vrai, l'excuse aussi
- L'écran demande « le plus dur que tu fais de tête, sans hésiter, sans compter sur tes doigts ». Toucher « 12 × 7 » est
  une déclaration, et l'écran de fin dit « Les révisions vont vérifier que ça tient ».
- Le vrai défaut : l'app ne pose que 1 à 7 calculs, ne regarde pas la vitesse avant 15 s, puis dit « fini ». Il reste important.
- Les pourcentages (83 à 100 %) dépendent de l'élève imaginé (juste 4 fois sur 5 en calculant). Les citer comme un ordre de
  grandeur.

### I3 : la preuve repose sur un doigt qui ne s'arrête jamais
- « Temps écoulé ! » s'affiche 0,9 s avant les boutons, et ils arrivent en bas de l'écran.
- Un toucher de trop, au hasard, tombe sur un bouton 1 fois sur 12 en partie libre, 1 fois sur 6 en séance. Réel, mais pas
  « le score n'est pas lu ». La correction (0,8 s de pause) reste bonne et petite.

### I5 : ajouter un cas, baisser le premier
- Dans les jeux, la page ne défile pas au doigt : 0 et ✓ sont vraiment hors d'atteinte en 844 × 390.
- L'app se joue debout ; ce cas est rare. **Nouveau** : en 375 × 553 (petit iPhone debout, dans Safari), la dernière rangée de
  Rectangles est coupée à moitié. Elle reste touchable. Moyen.

### T1 : juste, avec une limite
- Mes trois cassures : bot de Clash muet, `showOver` qui plante, fin de Bulles qui plante. La troisième fait échouer 2 tests.
  Avec les deux premières seulement, la suite dit « Tout est bon ».
- Donc : les tests protègent la séance et la fin de Bulles, **pas Clash**. Ne pas écrire « les tests ne voient rien ».

### Clash : la cause est la bonne, le titre est trop fort
150 parties par cas, après 30 parties de réglage du bot ; marge ± 5 à 8 points.

| Rythme et justesse | Rapport 6 | Chez moi | Chez moi, sans le plafond de 3,2 s |
| --- | --- | --- | --- |
| 2 s, 95 % | 53 % | 53 % | – |
| 3 s, 85 % | 51 % | 50 % | 50 % |
| 4,5 s, 85 % | 49 % | 49 % | 50 % |
| 6 s, 85 % | 33 % | 46 % | 50 % |
| 6 s, 70 % | 10 % | 27 % | – |
| 9 s, 85 % | 5 % | 13 % | 49 % |

- À écrire : « très lent (9 s) ou beaucoup d'erreurs : on perd presque toujours ; à 6 s, un peu trop souvent ».
- **Enlever le plafond suffit** ; ralentir l'élixir du bot n'ajoute rien de mesurable chez moi. La correction est plus simple.
- Le début reste dur : à 6 s et 9 s, une seule victoire sur les 15 premières parties. Partir du rythme de l'app compte autant.
- Confirmé aussi : le château du roi n'est jamais tombé (0 %, R6 C6).

### M3 : vrai après, pas avant

| | Leçons, par cœur, révisions | Calculs différents | Coffre, jeux, bilan |
| --- | --- | --- | --- |
| Débutant ×, jours 1 à 28 | 40 % | 21 % | 40 % |
| Débutant 4 opérations, jours 1 à 28 | 55 % | 16 % | 29 % |
| ×, jours 61 à 90 | 0 à 1 % | 36 % | 64 % |

Quand il n'y a plus rien à apprendre, la présence l'emporte forcément. M3 est surtout **la conséquence de M1** (plus rien de
neuf). Moyen, à traiter avec la suite du programme, pas avant.

## 3. Contradictions

- **Rectangles : tous les jours (R4) ou 10 à 12 jours sur 30 (R3) ? Les deux sont justes.** J'ai relu les conditions de R3 :
  4 opérations, un élève qui ne fait **jamais d'erreur**, et le compte réunit Rectangles et Quelle opération ?. Sans erreur,
  le choix par type d'erreur ne joue pas. R4 est en × seul, avec des erreurs. Chez moi, même avec 10 % seulement d'erreurs
  « table voisine », Rectangles sort 84 à 95 % du temps en × seul : deux fautes en 14 jours suffisent. **R4 C4 passe devant.**
  Et le chiffre de R3 B9 (« le sens vient 0 à 12 jours sur 30 ») ne vaut pas pour × seul.
- **« Un très bon premier mois » (R7, R10) ou « fini dès le premier jour » (R4) ?** Ça dépend de qui joue. Le premier mois est bon
  pour un débutant. Un adulte dont le test valide tout n'a aucune leçon, une phrase de fin et Rectangles chaque jour. La
  synthèse ne doit pas dire « le premier mois est bon » sans dire pour qui.
- **Payer la présence (R7 M3) ou une app saine (R7, partie 3) ?** Pas de contradiction : environ 32 pièces par jour au plateau,
  sans pression. C'est une raison de plus de baisser M3.
- **Zéro étoile sous 50 % (R5 J1) et « une partie compte quel que soit le score » (README).** Compatibles si l'étape reste
  cochée : ne pas gronder, ne pas bloquer, mais ne pas dire « Bien joué ! » ni ouvrir le niveau suivant.
- **Six jeux ou neuf ?** R10 tranche pour six. C'est un **avis**, sans aucun joueur observé, et l'effort est gros. À ne pas
  mettre avant les corrections, et à vérifier avec trois personnes.
- **Régressions.** Les rapports 1, 2, 3, 6 et 7 disent « rien ». Trois défauts viennent pourtant de choix faits après v93 : la
  règle du test de départ, la phrase « fini », le bouton « Étape suivante » trop bas. Ce sont des effets de nouveautés, pas des
  retours en arrière ; il faut le dire.

## 4. Constats comptés plusieurs fois

À fusionner dans la synthèse, sinon la liste paraît deux fois plus longue qu'elle n'est :

| Un seul problème | Cité dans |
| --- | --- |
| « Par cœur » trop tôt | R3 B2, R7 M5, R10 |
| « Tu as fini », puis plus rien | R4 C2 et C3, R7 M1, R10 (et R7 M3 en partie) |
| Des bravos à 0 bonne réponse | R3 B5, R5 J1, R2 M4, R7 M3 |
| Minuit et la règle de série | R1 I1, M1 et M3, R9 T6 et T7 |
| Sauvegarde écrasée | R1 M4 et m4, R9 T5 |
| Test de départ | R4 C1, R1 I2 |
| Bonne réponse en rouge | R8 D3, R6 C9, R5 J12 |
| Attentes et corrections qui partent seules | R5 J3, R8 D8 |
| Toucher repris par le bouton suivant | R3 B1, R2 I3 et M2 : même famille, une même protection |
| Attente d'une partie qui agit sur la suivante | R2 I1, M1 et m1 |
| Code recopié | R9 T3, R2 partie 6, R8 partie 8 |

## 5. Les notes, au regard du repère

5 = marche avec des défauts gênants, 7 = bon, 9 = niveau des meilleures apps.

| Rapport | Sa note | La mienne | Pourquoi |
| --- | --- | --- | --- |
| 1 Cœur | 7 | 6,5 | séance solide, mais quatre cas où l'on perd quelque chose ; « bon » est généreux |
| 2 Bugs des jeux | 6,5 | 6,5 | I3 et I5 baissent, le reste tient |
| 3 Apprentissage | 5,5 | 6 | B4 baisse ; 6,5 si B1 n'existe pas sur iPhone, 5,5 sinon |
| 4 Courbe | 6 | 6 | juste ; presque tout se refait avec un autre élève |
| 5 Petits jeux | 5,5 | 6 | la note suit surtout le fun, qui est un avis ; ses propres notes d'apprentissage font 6,3 en moyenne |
| 6 Clash et course | 5,5 | 6 | C1 est moins grave qu'écrit ; course et en ligne non refaits |
| 7 Motivation | 5,5 | 5,5 | juste, mais M3 dépend de M1 |
| 8 Design | 6,5 | 6,5 | juste |
| 9 Technique | 6,5 | 6,5 | juste ; pour le joueur, c'est mieux que ça |
| 10 Produit | 6 | 6 | le constat est solide ; « la côte » est une idée sans preuve, le rapport le dit |

## 6. Depuis la v93 (6,5) : l'app a progressé

**La note baisse parce que l'audit est plus sévère, pas parce que l'app est moins bonne.** Trois preuves :

1. **Les défauts de v93 sont presque tous réglés**, plusieurs revus par moi : en v93, trois ratés pouvaient fermer la leçon
   suivante pendant 60 jours ; chez moi, le débutant finit ses tables au jour 24. Bot de Clash : 21 à 35 % de victoires à 3 s,
   50 % maintenant. Boutique : 19 jours en v93, environ 180 maintenant (R7). Parties notées 3 et 5 : les plus réparées.
2. **Les mêmes jeux, améliorés, sont moins bien notés.** Rectangles a eu tout ce que v93 demandait et passe de 7 à 3,5 en fun
   et 7,5 en apprentissage. Le mur a gagné deux niveaux et passe de 5,5 à 4 et 5. La grille a changé, pas la qualité.
3. **v93 regardait si ça marche ; v120 regarde si c'est vrai et si on revient.** v93 ne jugeait ni le seuil « par cœur », ni les
   touchers réels, ni l'accessibilité, ni la semaine 5.

Avec la grille de v93, je mettrais **environ 7 à 7,5** (avis : programme du jour 5 → 7, argent 3 → 6,5, parcours 5,5 → 6,5, design
7 → 7,5, solidité 7 → 7, jeux un peu mieux). Limite : l'historique du dépôt ne contient pas la v93, je n'ai pas pu la relancer.

**À écrire dans la synthèse** : « 6 en v120 et 6,5 en v93 ne se comparent pas ; à grille égale, l'app a gagné un demi-point à un
point. »

## 7. Ma note globale : 6 / 10

- **Ce qui la porte** : des calculs justes, une séance qui ne se bloque pas, une vraie mémoire, une app rapide et hors ligne, sans
  publicité ni pression. C'est au-dessus d'un « 5, marche mais gênant ».
- **Ce qui l'empêche d'être « bon » (7)** : le but de l'app est d'apprendre, et c'est là qu'elle se trompe. Elle dit « par cœur » au
  jour 4, « fini » au jour 1, « leçon terminée » avec 0 sur 15. Une app d'apprentissage qui surestime ce que tu sais a un
  défaut central, même si le reste est soigné.
- **Ce qui la ferait bouger** : B1 absent sur iPhone, 6,5 ; B1 présent, 5,5 jusqu'à la correction. Les étapes 1 et 2 de R10
  suffiraient, je pense, pour atteindre 7.
- Elle tombe près de la moyenne des dix notes. C'est un hasard : je pèse l'apprentissage et la vérité plus que le reste.

## 8. « Ne pas repartir de zéro » : la conclusion tient

**J'ai cherché à la faire tomber.** Les meilleurs arguments contre elle :

- Les dix agents ont jugé une app à réparer ; aucun n'avait à défendre une réécriture. Dix « non » ne sont pas dix preuves.
- « Reconstruire par morceaux » touche près de 4 lignes sur 10 (R10) : c'est presque une réécriture qui ne dit pas son nom.
- Les tests appellent l'intérieur des pages : ils casseront aussi pendant la reprise par morceaux, pas seulement si on réécrit.
  L'argument de R9 vaut donc **contre les deux chemins**.

**Pourquoi elle tient quand même :**

1. **Les défauts qui pèsent sont des règles, pas des fondations.** Sur mes 20 constats, 3 viennent de la structure (10, 14 et
   19), et 12 en partie. Les autres se referaient à l'identique en TypeScript.
2. **Les corrections sont petites, je l'ai essayé.** Dans une copie : B1 en 2 lignes, la victoire fantôme en 3 mots changés.
   Les deux bugs disparaissent. Clash : enlever un plafond. Rien de cela ne demande une base neuve.
3. **Ce qui marche est le plus dur à refaire** : la mémoire, les 5 niveaux, les questions justes. Mon élève, bâti autrement que
   celui de R4, finit les tables au même moment (jour 24) ; l'adulte les sait au même jour (6). Seul écart : mon débutant les
   sait au jour 15, pas 50, car il oublie moins.

**À corriger dans la façon de le dire :**

- Écrire « ne pas réécrire **maintenant** », pas « jamais ». Le vrai test est après les étapes 1 et 2, avec de vraies personnes.
- L'étape 3 (« un seul socle », gros) ne doit pas partir d'office : elle ne change rien pour le joueur. La lancer si l'on touche
  encore aux jeux. Sinon, réparer jeu par jeu.
- Avant de reprendre un morceau, ses tests doivent passer par l'écran, pas par l'intérieur.
- Si le but de Devan est d'apprendre ou d'avoir un projet à montrer, c'est une autre question, et R10 a raison de la séparer.

## 9. Ordre conseillé après contre-vérification

1. Essayer B1 sur un iPhone (une minute), et corriger dans tous les cas.
2. Ce qui perd quelque chose : minuit, test de départ quitté, copie périmée, sauvegarde écrasée, phare fantôme.
3. Dire vrai : « par cœur », « fini », 0 sur 15. Puis Rectangles un jour sur deux au plus.
4. « Étape suivante » collé en bas ; un test qui joue Clash jusqu'au bout ; le plafond du bot.
5. Ensuite seulement : la suite du programme, puis les jeux.

## 10. Pas vérifié

- **Un vrai iPhone** : B1, la hauteur dans Safari, l'écran couché, la fin de Bulles au doigt.
- **De vraies personnes** : le fun, l'ennui, l'envie de revenir. Mes élèves sont simulés ; ils oublient moins que des vrais et
  leurs délais ne se comparent qu'entre eux.
- **Pris dans les rapports, non refaits** : R1 I2, I3 et I4 ; R2 I4 et I2 pour La Pêche et Le mur ; R3 B6 à B10 ; R4 C5 et C7 à
  C9 ; toute la course, l'en ligne et le mode histoire (R6 C2 à C5) ; R7 M2 et M4 à M9 ; R8 A1, A2 et A4 ; les mesures de
  vitesse, de copie et de couverture de R9 ; le serveur.
- **La Pêche et La chasse** : leurs attentes sont lues dans le code, pas mesurées.
- **Les sources web** des rapports 3, 5, 7 et 10 : aucune rouverte.
- **La v93 elle-même** : comparée par son rapport, jamais relancée.
