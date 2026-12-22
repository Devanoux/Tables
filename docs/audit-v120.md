# Audit de Tables du jour (v120)

22 décembre 2026 · Devan

**6/10 : une app solide, rapide et juste dans ses calculs, mais qui te dit trop tôt que tu sais.** Elle annonce « par cœur » après 4 jours, « Tu as fini tout le programme » parfois dès le premier jour, et « Leçon terminée » avec 0 bonne réponse sur 15. Pour une app d'apprentissage, c'est le défaut central.

**Ne repars pas de zéro maintenant.** Les défauts les plus graves sont presque tous des règles à changer, pas des fondations à refaire.

## Les 5 priorités

1. **Fermer les failles du jeu en ligne.** Leur détail n'est pas ici, car le dépôt est public. En attendant, joue en ligne seulement avec des gens de confiance.
2. **Garder la correction à l'écran.** Dans les leçons, elle peut se fermer toute seule au doigt. À essayer sur ton iPhone, et à corriger dans tous les cas : 2 lignes suffisent.
3. **Ne plus rien perdre** : la série après minuit, le test de départ quitté, une leçon faite avec deux onglets ouverts, la copie de secours.
4. **Dire vrai** : « par cœur », « fini » et « réussi » seulement quand c'est le cas.
5. **Donner une suite** : après la dernière leçon, il n'y a plus de but.

## Les notes

Repère : 5 = marche avec des défauts gênants, 7 = bon, 9 = niveau des meilleures apps. Les notes sont des avis, appuyés sur des mesures.

| Partie | Note | En une phrase |
| --- | --- | --- |
| Bugs du cœur | 6,5 | La séance ne se bloque jamais, mais on perd encore des choses dans quatre cas. |
| Bugs des jeux | 6,5 | Aucun calcul faux, mais des minuteurs et des écrans de fin fragiles. |
| Technique | 6,5 | Légère et rapide, mais Clash n'est presque pas testé et les jeux sont recopiés. |
| Design et cohérence | 6,5 | Une vraie identité, mais trop de mots et de règles différentes. |
| Apprentissage | 6 | Une bonne mémoire par calcul, des bravos trop faciles. |
| Courbe d'apprentissage | 6 | Bon rythme depuis zéro, test de départ trop généreux. |
| Petits jeux | 6 | Utiles et beaux, mais six sur neuf sont surtout des quiz. |
| Produit | 6 | Le vrai manque est un but visible qui relie tout. |
| Clash, course, en ligne | 5,5 | Amusant par moments, injuste entre niveaux différents, en ligne fragile. |
| Motivation | 5,5 | De bonnes raisons de revenir pour un débutant, jusqu'à la semaine 5. |

La note globale n'est pas une moyenne : l'apprentissage compte plus que le reste. Elle monterait à 6,5 si la correction reste bien affichée sur iPhone, et descendrait à 5,5 si elle se ferme.

**Pourquoi 6, alors que la v93 avait 6,5 ?** Cet audit est plus sévère, l'app n'a pas reculé. Presque tous les gros défauts de la v93 sont réglés : leçons bloquées, argent trop facile, temps de séance, poissons cachés. Avec la grille de la v93, elle aurait environ 7. Trois défauts viennent quand même de nouveautés récentes : la règle du test de départ, la phrase « Tu as fini » et le bouton « Étape suivante » trop bas.

## Ce qui est bien, à garder

- **Les calculs sont justes** : environ 460 000 questions de jeux relues par un script, aucune réponse fausse.
- **La séance tient** : 224 journées simulées, aucun blocage.
- **La mémoire par calcul** espace bien les révisions, et une faute n'efface plus tout.
- **Tu tapes la réponse**, et la correction explique ton erreur : « 63, c'est 7 × 9. »
- **L'app est légère** (684 Ko compressés), rapide, sans fuite de mémoire, et marche sans réseau.
- **L'œuf, le canard et le mode sombre** lui donnent une vraie personnalité, sans publicité ni culpabilité.

## Les bugs

| Gravité | Ce qui se passe | Correction |
| --- | --- | --- |
| Grave | Jeu en ligne : deux failles de sécurité | petite |
| Grave si l'iPhone le fait | Leçons : la correction se ferme avec le même toucher que ✓ (12 fois sur 12 au centre de la touche, dans Chromium) | petite |
| Important | Une course ou un jeu fini après minuit remet la série à 1 | petite |
| Important | Test de départ quitté : tout repart du début, et rien ne le repropose | petite à moyenne |
| Important | Deux onglets ouverts : une leçon finie peut ne pas être enregistrée (5 fois sur 5) | moyenne |
| Important | Téléphone plein : la copie de secours est périmée, sans le dire | petite |
| Important | Le Phare : relancer trop vite donne 3 étoiles et le phare suivant, avec 0 bonne réponse | petite |
| Important | Quelle opération ? : pour 16 ÷ 8, le schéma montre au moins 3 paquets de 8 et écrit « 2 paquets » | petite |
| Important | Clash, La Pêche et Le mur posent des tables jamais apprises, et les erreurs vont dans Réviser | petite à moyenne |
| Important | Course en ligne : une coupure à l'arrivée bloque la revanche, et chacun lit « Victoire ! » | moyenne |
| Important | Des astuces de + et − sont fausses : « 4 + ? = 9 = 5 », ou « Pense à la retenue » pour 78 + 1 | petite |
| Moyen | « Étape suivante » est caché à la fin des leçons sur petit écran et dans Safari | petite |
| Moyen | Une sauvegarde illisible est remplacée aussitôt par une vide | petite |
| Moyen | Clash est proposé le week-end même avec « Le chrono me stresse » | petite |
| Moyen | Rectangles est coupé en bas dans Safari sur un petit iPhone ; quatre jeux le sont téléphone couché | moyenne |

Une dizaine de bugs plus petits sont dans les rapports 1, 2, 6 et 8.

## L'apprentissage

**La base est bonne, mais l'app confond « je le calcule » et « je le sais ».**

- **« Par cœur » arrive trop tôt** : 3 bonnes réponses en 4 jours, même à 5,9 secondes par calcul. Et cela reste affiché après 6 mois sans jouer, alors que l'app estime elle-même la chance de s'en souvenir à 26 %.
- **Une Pratique à 0 sur 15 est validée**, avec 5 pièces.
- **La Découverte ne fait pas chercher** : elle demande la table dans l'ordre, juste après l'avoir montrée. Aucun dessin ne dit ce que veut dire 7 × 8.
- **Vrai ou faux pèse trop** : répondre au hasard fait passer la moitié des cartes pour des calculs sus.

**Comment l'améliorer**

1. Après une erreur, faire retaper la bonne réponse, puis reposer le calcul 3 questions plus loin.
2. « Par cœur » veut dire : tapé, en moins de 3 secondes environ, et tenu 21 jours. Sinon, « à rafraîchir ».
3. Refaire la Découverte : un dessin, puis 3 ou 4 calculs à la fois, dans le désordre.

## La courbe d'apprentissage

**Pour réapprendre seulement tes tables, choisis × seul : les 4 opérations vont environ 3 fois moins vite.** Les jours ci-dessous viennent d'élèves simulés qui jouent 10 minutes par jour. Ils servent à comparer, pas à prédire.

| Élève simulé | × seul | 4 opérations |
| --- | --- | --- |
| Adulte qui a oublié la moitié | jour 6 | jour 18 |
| Débutant complet | jour 50 | pas en 90 jours |

« Su » veut dire ici 9 chances sur 10 de retrouver les 36 calculs, de 2 × 2 à 9 × 9. Un second élève simulé, qui oublie moins, trouve le jour 15 pour le débutant : l'ordre tient, pas le chiffre exact.

- **Le test de départ valide trop.** Si tu dis savoir faire 12 × 7, un seul calcul juste valide les 12 tables.
- **« Tu as fini tout le programme »** s'affiche alors dès le premier jour, car l'app compte les leçons, pas ce que tu sais.
- **L'ennui vient ensuite** : au bout de deux mois, au moins 85 % des calculs posés à l'adulte simulé sont déjà bien sus, mais la séance dure toujours 10 minutes.
- **Rectangles revient presque tous les jours en × seul** : 77 à 99 % des jeux sur la table du moment, dès que tu fais des erreurs.

**Comment l'améliorer**

1. Remplacer le test de × par un bilan des 36 calculs, étalé sur les deux premières séances. En simulation, l'adulte passe du jour 6 au jour 2.
2. Afficher un vrai but : « encore 14 calculs à savoir ».
3. Raccourcir la séance quand presque tout tient, et ne jamais donner le même jeu deux jours de suite.

## Les jeux : est-ce que c'est fun ?

**Un peu, par moments. Il manque du risque, des choix et une difficulté qui monte.** Le fun est un avis : aucune vraie personne n'a joué pendant l'audit.

| Jeu | Fun | Apprend | Que faire |
| --- | --- | --- | --- |
| Le Phare | 6,5 | 7,5 | garder, laisser choisir sa découpe |
| La Pêche | 6,5 | 6,5 | garder |
| Bulles | 6,5 | 5,5 | garder, y intégrer Vrai ou faux |
| Canard Race à côté | 6 | 5 | garder, équilibrer |
| Clash contre le bot | 6 | 5 | garder, parties plus courtes |
| La chasse au nombre | 5,5 | 6 | fusionner avec Rectangles |
| Canard Race en solo | 5 | 6,5 | des adversaires à ton rythme |
| Canard Race en ligne | 5 | 5 | réparer d'abord |
| Vrai ou faux | 5 | 4,5 | intégrer dans Bulles |
| Quelle opération ? | 4,5 | 8 | garder, écrire bien plus de problèmes |
| Le mur | 4 | 5 | déplacer dans les leçons |
| Rectangles | 3,5 | 7,5 | fusionner avec La chasse |
| Le nombre caché | 3,5 | 6 | refaire la règle |

- **On ne peut pas perdre.** Le Phare raté à 15 étapes sur 15 dit « Le phare brille ! », donne 1 étoile et propose le suivant.
- **Rien ne monte** dans 7 petits jeux sur 9, même après une partie parfaite.
- **On regarde trop** : 3 secondes d'attente après chaque bonne réponse dans Le nombre caché.
- **Clash est dur pour les plus lents** : à 9 secondes par calcul, on gagne environ 1 partie sur 10. Enlever une limite dans le réglage du bot suffit à revenir vers 50 %.
- **Entre amis, le plus lent perd presque toujours.** Avec une arrivée adaptée à chacun, il gagnerait environ une fois sur deux en simulation.

Le passage de 9 à 6 petits jeux est un avis, et un gros travail. Fais-le essayer à trois personnes avant de t'y lancer.

## La motivation

**L'app s'essouffle vers la semaine 5 pour un débutant, et bien plus tôt pour un adulte dont le test a tout validé.** Les leçons, les jeux à découvrir et la croissance du canard s'arrêtent presque en même temps.

- **Un seul jour manqué remet la série à 0**, même après 30 jours. Un jour de repos gratuit par semaine suffirait.
- **Le bilan de la semaine exagère** : passer de 60 à 65 % devient « maintenant tu la maîtrises ».
- **Progrès ne montre pas ton évolution**, alors que l'app garde 12 semaines de résumés.
- **Le canard grandit avec les jours**, pas avec ce que tu sais.

L'argent, lui, est réparé : toute la boutique demande environ 180 jours à un joueur régulier, et aucune faille sans limite n'a été trouvée.

## La cohérence de l'app

**L'accueil et les 9 petits jeux forment une famille ; Canard Race et Clash restent à part.** Les corrections les plus visibles :

1. Le bouton de suite toujours visible, collé en bas.
2. Un seul mot pour un calcul raté (« à revoir », contre sept aujourd'hui) et un seul compte entre Réviser et Progrès.
3. La bonne réponse toujours en vert, jamais en rouge.
4. Une seule fin de partie et une seule règle d'étoiles : 3 dès 90 %, 2 dès 75 %, 1 dès 50 %, sinon 0.
5. Demander avant de quitter dès qu'on perd quelque chose, dans les jeux comme dans les leçons.
6. Le bouton principal toujours de la même couleur, et toujours appelé « Jouer » dans les jeux.

**Accessibilité** : le lecteur d'écran ne dit pas « faux », et la taille de texte réglée sur le téléphone est ignorée.

## Faut-il repartir de zéro ?

**Non, pas maintenant.** Sur les 20 constats les plus lourds, 3 ou 4 seulement viennent de la structure du code. Les autres sont surtout des règles, que tu referais à l'identique en TypeScript.

**L'argument contre est sérieux** : les morceaux à refaire touchent des fichiers qui font près de 4 lignes de JavaScript sur 10. Mais ce qui manque au joueur (dire vrai, un but, des jeux qui montent) resterait à inventer dans une app neuve.

| Garder | Refaire | Fusionner | Jeter |
| --- | --- | --- | --- |
| la mémoire et les questions | le test de départ de × | Vrai ou faux dans Bulles | « Tu as fini tout le programme » |
| l'œuf et le canard | la Découverte | La chasse et Rectangles | les récompenses à 0 bonne réponse |
| Le Phare, La Pêche | la sauvegarde | Le mur dans les leçons | le code des amis et invitations, plus utilisé |
| le mode sombre, le hors ligne | la règle du Nombre caché | les fins de partie | |

**Ce qui changerait la réponse** : des comptes et des classes, ou de vrais joueurs qui abandonnent dès la première semaine malgré les corrections. Repose-toi la question après les étapes 1 et 2.

**Si tu veux surtout apprendre ou avoir un projet à montrer**, c'est une autre question. Écris alors du neuf là où c'est petit et fini : le moteur de mémoire en TypeScript, ou le serveur en C#. Si tu réécris un jour toute l'app, garde la même adresse, sinon les joueurs perdent leur progression.

## L'ordre de travail

| Étape | Ce qu'on fait | Effort |
| --- | --- | --- |
| 1. Réparer | les failles, la correction qui se ferme, minuit, les sauvegardes, Le Phare, le schéma faux ; un test pour chaque bug, lancé à chaque envoi | petit, une dizaine de fois |
| 2. Dire vrai | « par cœur » strict, bilan des 36 calculs, plus de bravo à 0, un jour de repos, 20 calculs témoins enregistrés | moyen |
| 3. Essayer pour de vrai | 3 à 5 personnes pendant deux semaines, puis décider de la suite | petit |
| 4. Donner une suite | un but par semaine, une séance courte quand tout tient, des adversaires à ton rythme | moyen |
| 5. Simplifier | 6 petits jeux, une seule fin de partie, un socle commun | gros |
| 6. L'idée forte, puis jouer ensemble | la côte aux lumières ; un lien pour inviter, une course équilibrée | gros |

**Si tu n'en fais que deux : les étapes 1 et 2.** D'ici là, n'ajoute ni jeu, ni habit, ni opération.

## Carte blanche : les idées

**L'idée forte : la côte aux lumières.** La nuit, ton canard garde une côte. Les 36 calculs des tables sont 36 lanternes : plus tu sais un calcul, plus elle brille. Si tu l'oublies, elle baisse, mais ne s'éteint jamais. Le canard grandit avec les lumières, pas avec les jours.

**Son jeu : la tournée.** Un bateau doit traverser des zones d'ombre. Chaque lanterne éclaire autant de mètres que son résultat : 7 × 8 éclaire 56 mètres. Tu estimes pour choisir la bonne, puis tu tapes le résultat pour l'allumer. En simulation, prendre toujours la plus forte réussit 44 % des traversées, bien estimer 81 % : le choix compte vraiment.

Avant de coder, essaie-la avec cinq cartes en papier et trois personnes. Si elles demandent « encore une », ça vaut le coup.

| Idée | Ce que ça apporte | Coût |
| --- | --- | --- |
| **La grande traversée** : les mêmes 20 calculs au départ, à 1 et à 3 mois | la seule preuve que l'app fait retenir | moyen |
| **Ton fantôme** : courir contre ta partie d'hier | un rival toujours à ton niveau | petit |
| **Le pari** : dire combien de calculs tu sauras en moins de 3 secondes | sentir la différence entre savoir et calculer | petit |
| **Le canard se trompe** : il dit « 7 × 8 = 54 », tu lui expliques | travailler tes propres erreurs | moyen |
| **Ton cap de la semaine** : un but choisi parmi trois | une raison de revenir | moyen |
| **Chacun sa moitié** : à deux sur un téléphone, l'un voit 7, l'autre voit 8 | rire et parler des calculs | moyen |
| **La course par un lien**, avec une arrivée adaptée | jouer avec un ami plus fort | moyen |

**À éviter** : des cœurs perdus, un classement général, une série à racheter, un canard triste.

## Ce qui n'a pas été vérifié

- **Aucun vrai iPhone** : la correction qui se ferme, la hauteur dans Safari et la fin de Bulles au doigt sont à essayer.
- **Aucune vraie personne** : le fun, l'ennui et l'envie de revenir sont des avis. Les élèves étaient simulés.
- **Le serveur en ligne** n'a jamais été appelé : tout a été essayé en local.

## Comment l'audit a été fait

Dix agents ont chacun audité une partie, puis un onzième, neuf, a essayé de démonter leurs conclusions. Sur les 20 constats les plus lourds qu'il a refaits, aucun n'était faux et 9 ont été nuancés : ce texte en tient compte. Les 11 rapports, avec les preuves et les lignes de code, sont dans le dossier `docs/audit-v120/` de la branche `claude/audit-v120`.
