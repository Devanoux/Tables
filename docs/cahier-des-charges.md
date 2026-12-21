# Cahier des charges · Tables du jour

> Copie du cahier des charges de travail, mise à jour le 16 décembre 2026 (version 91 : le premier lancement — pseudo, une ou plusieurs opérations à travailler (l'app ne montre plus que celles-là), minutes par jour, test de départ — se termine par l'éclosion d'un œuf : ton canard, unique (son ADN), sort en caneton et grandit avec tes jours de séance. Version 90 : les tuiles de Jeux tiennent sur une ligne — nom et description raccourcis (« Nombre caché », « Repère le piège »…) — ; Réviser : une explication plus simple, « raté N fois » seul sous chaque calcul. Version 89 : compromis — la carte de la séance garde son style (gros chiffre, canard, une phrase sur ce qui t'attend) avec « Voir les étapes » pour le détail ; le bonjour sous les pastilles ; Réviser garde ses explications et le nombre d'erreurs par calcul ; Réglages garde les sous-titres utiles. Version 88 : moins de texte partout, la séance du jour repliée pour laisser voir le parcours, plus de date en haut, le bilan s'ouvre seul le lundi au premier plan et se passe d'un geste, avec l'écart par rapport à la semaine d'avant. Version 87 : Progrès épuré, sans « Ce qui coince », sans les étapes de +, − et ÷ ni le bilan, pour l'instant. Version 86 : un accueil plus simple — le bonjour, la séance du jour, puis le chemin des leçons — ; un premier lancement qui demande le pseudo, ce que tu veux travailler et combien de minutes par jour ; le mode ALL IN sur le bouton du milieu ; le bilan de la semaine rangé dans Progrès ; un peu plus de vibrations. Version 85 : ton canard te félicite, le programme reste dans l'opération choisie ; les jeux s'ouvrent sans attendre le réseau ; lot D commencé, D1 à D6 faits, Rectangles et Le nombre caché ont des niveaux ; lot C fait, sauf la vérification du programme avec Éduscol ; lot B fait sauf B6). Quand un lot avance, mets à jour ce fichier dans le même commit que le code.

## Vision

Tables du jour fait apprendre par cœur les tables (+, −, × et ÷) en quelques minutes par jour, avec un canard qui accompagne la personne qui apprend. Une fois finie, l'app doit tenir quatre promesses :

- **Un geste par jour** : on ouvre l'app, le programme du jour dit quoi faire, on le finit en 10 minutes environ.
- **Retenir pour de bon** : les erreurs reviennent au bon moment (révision espacée) jusqu'à être sues sans réfléchir.
- **Comprendre ce qui coince** : l'app repère le genre d'erreur (table voisine, chiffres inversés, calcul miroir…) et propose l'exercice ou le jeu qui aide à comprendre, pas seulement à répéter.
- **Donner envie de revenir** : la série de jours, les pièces, le canard à habiller et les jeux récompensent l'effort, jamais la chance.

Public visé : **tout le monde, de l'enfant à l'adulte**, sur un téléphone ou une tablette. Un enfant de 8 ans qui apprend ses tables, un adulte de 20 ans qui veut réapprendre les maths : les deux doivent s'y sentir à leur place. Personne ne doit se sentir « en CP » : l'app ne parle jamais de classe ni d'âge, on y avance par niveaux nommés par ce qu'on apprend, et le test de départ place chacun là où il en est (décidé le 15 décembre 2026). L'app reste gratuite et marche hors ligne ; seul le jeu à plusieurs (Canard Race, Clash) passe par le serveur table.devanoux.fr, avec un compte créé tout seul à partir du pseudo.

## État des lieux

L'app compte 14 écrans dans `index.html` (dont le premier lancement, v86) et 8 jeux à part (Bulles, Pêche, Phare, Rectangles, Le nombre caché, Vrai ou faux express, Le mur, Clash) ; Radeau et Mosaïque ont été retirés. La version 85 (lot D jusqu'à Le mur, niveaux de Rectangles et du Nombre caché, jeux ouverts sans attendre le réseau, ton canard en fin de séance, programme dans l'opération choisie) est sur main ; elle attend d'être essayée sur téléphone.

| Partie              | Ce qui marche                                                                                                                                                                                                                                  | Ce qui coince encore                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Accueil et parcours | Le canard de l'accueil (il parle selon la journée et ouvre Mon canard), programme du jour avec l'anneau, route en pointillés, leçons par table ou par étape                                                                                    | Pas de repère « où je suis » quand le parcours est long ; le coffre et le bilan de la semaine sont peu visibles |
| Quiz (leçons)       | Grand calcul au centre, grand pavé, indice caché si trop simple                                                                                                                                                                                | Le genre de l'erreur est compris et expliqué (B1, B11)                                                          |
| Réviser             | Même haut d'écran que les autres onglets, liste des calculs difficiles, étoiles, révision espacée                                                                                                                                              | Haut de page très vide quand il n'y a rien à réviser                                                            |
| Jeux                | Grille de tuiles dessinées, Phare mis en avant, Rectangles, Le nombre caché, Vrai ou faux, Le mur, Quelle opération ? et La chasse au nombre (nouveaux), pastille « Pour toi » sur le jeu qui aide pour ce qui coince, phrase de fin de partie | Pas encore de défi du jour (D7)                                                                                 |
| Progrès             | Par cœur, série, semaine, carte des calculs en × ; bilan le lundi (v88), ce qui coince retiré (v87)                                                                                                                                            | Grille grisée peu lisible au début                                                                              |
| Mon canard          | Bandeau au style des pages de jeux, onglets, prix en pilules, essayage, achat en bas d'écran, couleurs Arc-en-ciel et Or réparées ; canard unique qui grandit (v91)                                                                            | Ne sert pas encore dans les jeux (I10) ; unicité pas encore garantie par le serveur (I14)                       |
| Réglages            | Pseudo, thème clair / sombre / auto (suivi par les jeux), sons, vibrations, tables pas encore vues                                                                                                                                             | —                                                                                                               |
| Canard Race         | Solo contre la montre, salons à plusieurs                                                                                                                                                                                                      | Écrans salon et podium à revérifier sur téléphone                                                               |
| En ligne            | Comptes par pseudo, SSE, 2 jeux                                                                                                                                                                                                                | Code du serveur hors du dépôt, pas d'installation décrite (lot F)                                               |
| Sons                | Moteur commun, gamme de do, touches muettes, son pour effacer                                                                                                                                                                                  | À valider à l'oreille sur iPhone et au casque                                                                   |
| Code                | Fichiers rangés par page, README à jour, CSS nettoyé et fusionné (−730 lignes, rendu identique vérifié), npm test, relevé de style, npm run version                                                                                            | Rien de connu (lot A terminé)                                                                                   |

## Ligne directrice

Chaque ajout suit ces règles ; un ajout qui en casse une se discute avant d'être fait.

**Design**

- Fond blanc (noir en mode sombre), cartes gris clair sans ombre ni bordure, grands titres de 34 px.
- Une seule couleur d'action, celle de l'opération : jaune ×, vert +, bleu −. Le texte posé dessus reste sombre.
- Un seul bouton principal par écran, en pilule pleine largeur.
- Les jeux ont droit à leur décor plein écran ; leurs menus, eux, suivent le style de l'app.
- Le canard est la mascotte : il vit sur l'accueil et revient aux moments forts (programme du jour, victoire), pas partout.

**Textes**

- **Un ton neutre, valable à tout âge** : on tutoie, phrases courtes et simples, sans jargon (« révision espacée » reste dans le code), mais sans bébé-langage ni ton infantilisant. Une phrase doit pouvoir être lue par un enfant de 8 ans comme par un adulte de 20 ans sans gêner ni l'un ni l'autre.
- Jamais de classe (CP, CE1…) ni d'âge à l'écran ; on parle de niveaux, de tables, d'étapes.
- Le canard encourage sans materner : « Bravo pour aujourd'hui ! » plutôt que « Je suis fier de toi ».
- Un écran dit ce qu'il faut faire en une phrase au plus.

**Sons et vibrations**

- Tout dans la gamme de do, sons doux type marimba, aucun son aigu ou grinçant.
- Les chiffres du pavé sont muets ; effacer, juste et faux ont chacun leur son.
- Une récompense chante plus qu'un geste ; rien ne sature, même au casque.

**Accessibilité**

- Touches d'au moins 44 px, contraste suffisant (texte gris #636366 au minimum sur blanc).
- Tout se fait aussi au clavier et au lecteur d'écran ; le zoom reste permis.
- Les animations s'arrêtent si le téléphone demande moins de mouvement.

**Performance**

- Rien ne s'anime en continu derrière un écran immobile.
- Pas de flou d'arrière-plan sur une zone qui bouge.
- Une touche répond dès que le doigt la touche.

**Qualité**

- Chaque changement passe les tests avant d'être poussé ; on pousse sur main seulement après accord.
- Le numéro de version et le cache hors ligne montent à chaque version publiée.

**Données et normes**

- Tout reste sur l'appareil par défaut ; rien ne part sur le serveur sans raison écrite et, pour un enfant, sans l'accord du parent.
- Aucune pub, aucun outil de mesure tiers, aucune ressource chargée depuis un autre site.
- Viser WCAG 2.2 niveau AA ; chaque nouvel écran vérifié au clavier, au lecteur d'écran et en mode sombre.
- Chaque lot terminé met sa page de documentation à jour.

## Les grandes parties

L'app tient en 5 onglets ; chaque partie a un seul rôle, et toutes suivent le bouton × + − sauf La Pêche.

| Partie         | Son rôle                                                                                                                         | Où                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Parcours       | Apprendre : leçons dans l'ordre, une table ou une étape à la fois, programme du jour                                             | Onglet 1 (accueil)                                                   |
| Réviser        | Retenir : les calculs ratés reviennent jusqu'à être sus                                                                          | Onglet 2                                                             |
| Bouton × + − ÷ | Choisir l'opération : toucher pour changer, appui long pour glisser (÷ en violet, lot C) ; ALL IN mélange les quatre (v86)       | Milieu de la barre                                                   |
| Jeux           | S'amuser en révisant : Le Phare, Rectangles, Le nombre caché, Vrai ou faux express, Le mur, Clash, Canard Race, Bulles, La Pêche | Onglet 4 et pages à part                                             |
| Progrès        | Voir ses progrès : par cœur, série, semaine, carte des calculs en × ; le bilan s'ouvre seul le lundi (v88)                       | Onglet 5                                                             |
| Mon canard     | La récompense : pièces gagnées, habits à acheter                                                                                 | Le canard de l'accueil, pastille des pièces en haut de chaque onglet |
| Réglages       | Pseudo, ma séance (à travailler, minutes par jour, test de départ), sons, vibrations, options des jeux                           | Roue dans Progrès                                                    |
| En ligne       | Jouer avec des amis (Canard Race, Clash)                                                                                         | Serveur table.devanoux.fr                                            |

## Feuille de route

Le travail est rangé en 11 lots. On les fait dans l'ordre de priorité ; chaque tâche a un code (A1, B3…) pour pouvoir dire « fais le lot B » ou « fais B2 et B3 ». Une tâche = une version publiée, cochée quand elle est vérifiée sur téléphone.

| Lot                           | Ce qu'il apporte                                                  | Priorité       | Taille              | Il faut d'abord           | Statut                               |
| ----------------------------- | ----------------------------------------------------------------- | -------------- | ------------------- | ------------------------- | ------------------------------------ |
| K · L'audit v93               | Débloquer la progression, corriger les bugs, refaire l'argent     | 0 · d'abord    | Gros                | —                         | En cours                             |
| A · Finir et fiabiliser       | Une base propre et testée avant d'ajouter quoi que ce soit        | 1 · maintenant | Moyen               | —                         | Fait                                 |
| B · Comprendre l'élève        | L'app sait pourquoi l'élève se trompe et le relance au bon moment | 1 · maintenant | Gros                | A2 (tests)                | Fait, sauf B6                        |
| C · Programme complet, avec ÷ | Un parcours par niveaux sur les 4 opérations, à tout âge          | 2 · ensuite    | Gros                | B1, B2                    | Fait, sauf vérification Éduscol (C2) |
| D · Jeux qui font comprendre  | Chaque jeu vise un type d'erreur ; de nouveaux concepts           | 2 · ensuite    | Gros                | B1                        | En cours (D1 à D3 faits)             |
| E · Sur l'iPhone              | Nouvelle icône, installation guidée, notifications                | 2 · ensuite    | Moyen               | F2 pour les notifications | À faire                              |
| H · Légal et normes           | CGU, confidentialité, accessibilité : prêt à être partagé         | 2 · ensuite    | Moyen               | —                         | À faire                              |
| F · En ligne sur le homelab   | Un serveur à toi, fiable, sauvegardé, surveillé                   | 3 · plus tard  | Gros                | H2                        | À faire                              |
| J · Espace parent et classe   | Le parent et l'enseignant voient ce qui coince                    | 3 · plus tard  | Gros                | B, F                      | À faire                              |
| G · Documentation             | Chaque partie expliquée, pour toi et pour moi                     | En continu     | Petit, à chaque lot | —                         | À faire                              |
| I · Fluide, rapide, beau      | Finitions, vitesse, animations, thème                             | En continu     | Petit, à chaque lot | —                         | À faire                              |

Le lot D est commencé (version 79) : chaque jeu est relié aux types d'erreur qu'il travaille, l'onglet Jeux et le programme du jour proposent le jeu qui aide pour ce qui coince, une phrase de fin de partie dit ce qui a progressé, et les jeux Rectangles, Le nombre caché (version 80), Vrai ou faux express (version 81) et Le mur (version 82) sont arrivés.

Le lot C est fait (version 78) : la division comme 4e opération (violet, 9 étapes, tous les jeux), Mon programme (un fil de 5 niveaux qui passe d'une opération à l'autre, suivi par le programme du jour), le test de départ toutes opérations, la révision mélangée, le nombre caché et la division avec un reste, les tables de 11 et 12 en bonus, les astuces de division. Reste à vérifier le programme avec les attendus publiés par Éduscol (le site n'était pas joignable depuis l'environnement de travail).

Le lot B est fait (versions 75 et 76), sauf B6 qui attend le serveur de notifications (E4, F2) : mémoire de chaque calcul, type de chaque erreur, programme du jour joué en jeux, porte des nouvelles tables, test de départ, « Ce qui coince » dans Progrès, atelier lancé par le canard, quiz en couleur.

Le lot A est terminé : la revue de l'app, le nouveau shop, le canard sur l'accueil, la cohérence du style et le nettoyage du CSS sont faits, ainsi que les tests, le thème, le script de version, les tuiles dessinées par le code et le retrait de Radeau et Mosaïque (versions 65 à 74, toutes sur main ; la 67 corrige aussi un blocage de Canard Race en + et −).

### Lot K · L'audit v93

But : appliquer [l'audit de la version 93](audit-v93.md), dans l'ordre de son plan de travail, une version par ligne.

- [x] K1 · Débloquer les leçons : jeux libres limités aux tables vues (`seenTabs`), porte et rattrapage comptés dans l'opération de la leçon, sur ce qui a été appris (et les tables de × pour une division), atelier « ce qui bloque » sur ces calculs-là, une leçon jamais fermée plus de 3 jours (`S.wait`) (v94, test `audit-lecons`)
- [x] K2 · Corriger la séance bloquée (programme refait si une opération est retirée, étapes faites gardées), minuit (la séance compte pour le jour où elle a commencé), « Tout effacer » (garde l'opération, les réglages et ton canard), les résultats fantômes (`gLater`, `overT`), le retour du navigateur (il demande avant de quitter une leçon ou une course) et les petits textes, avec un test pour chacun (`audit-bugs`) (v94)
- [x] K3 · Ajouter la copie de la progression (Réglages › Ma progression : garder une copie, la reprendre) et l'alerte si rien ne s'enregistre (`storeFail`) (v95, test `audit-copie`)
- [x] K4 · Refaire la première semaine : la table de 1 en une seule leçon (la table de 2 suit le même jour), le test de départ (une 2e chance après une première faute, une unité ratée jamais validée), le premier lancement qui reprend où il s'est arrêté (`S.onb`), le compte en ligne créé à la première partie en ligne seulement (v96, test `audit-debut`)
- [x] K5 · Passer au nouvel argent : le barème de l'audit (`payCalc`, `payGame` dans `operations.js`, `Duck.mastery`, coffre 10 + série une fois par jour, bilan 10 dès 3 jours), rien pour les records, la vitesse ou les victoires ; les prix (40, 100, 180, 320, 700, 1 000 : la boutique passe à 6 440 pièces) ; les pièces d'avant × 3 jusqu'à 600 (`S.migP`) ; le détail des pièces en fin de leçon ; les 8 habits de Clash « À mériter » (`Duck.merit`, donnés dès que la condition est remplie) (v97, test `audit-argent`)
- [x] K6 · Remplir vraiment le temps demandé : des étapes plus longues, pas plus nombreuses, en minutes réelles (`BUDGET` dans `17-programme.js`, le nombre de calculs suit ton rythme `S.rh`) ; la course des révisions a la longueur prévue (`rGoal`), une étape peut demander plusieurs parties (`r`, `pl`), deux nouvelles étapes (les anciennes, les erreurs du jour) ; Bulles et La Pêche cochent l'étape avec 8 bonnes réponses ; une faute sur un calcul bien su le fait revenir le lendemain au lieu de tout effacer ; les titres commencent par Réviser, T'entraîner ou Jouer (v98, test `audit-temps`)
- [x] K7 · La Pêche : les deux bons poissons toujours à l'écran (`ensurePair`, des poissons visibles changent de numéro s'il le faut), gros poissons lents et petits rapides (une taille par ligne), vitesse de 43 à 94 px/s selon la largeur de l'écran, plus rapide après une bonne réponse rapide, plus lente après une erreur, la partie suivante repart à 60 % (`ST.lv`) (v99, test `audit-peche`)
- [x] K8 · Accueil : les unités finies à la suite repliées sur une ligne (« Tables de 1 à 4 », touche pour les revoir), les quatre verbes dans la séance (Apprendre, Réviser, T'entraîner, Jouer), le bouton du milieu ouvre la liste des opérations d'un toucher (appui long et glisser gardés), « Commencer » reste au-dessus de la barre du bas quand on déplie les étapes, zones à toucher de 44 px (retour, réglages, thème, rayons du canard, « Voir les étapes », pièces) ; la grille des tables de Progrès garde ses cases de 26 px (v100, test `audit-accueil`)
- [x] K9 · Les jeux : dans Rectangles, Le nombre caché et Le Phare, une réponse se valide dès qu'elle a le nombre de chiffres attendu (on ne peut plus essayer jusqu'à tomber juste) ; après une erreur, ta réponse barrée et la bonne en vert ; Vrai ou faux ne paie qu'à partir de 9 bonnes réponses sur 12, à la fin de la partie (au hasard : 7 parties sur 100) ; le bot de Clash « À ton rythme » garde son niveau toute la partie (il change d'une partie à l'autre) ; Le nombre caché attend moins entre deux questions (bonds en 1,3 s au plus) (v101, test `audit-jeux`)
- [x] K10 · Nouvel ordre du parcours mixte : 9 étapes par niveau, la première division en 14e (avant : 27e), chaque division juste après ses tables, × 7 en 20e (avant : 17e) ; « Les tables et la retenue » devient « Les grandes tables » ; la ligne du niveau ne compte que tes opérations (avec × seul : « sur 3 », plus « 0 étape sur 15 ») ; × 10 reste après × 9, les tables restent dans l'ordre (essayé avant × 5 en v104, retiré en v105) (v102, test `audit-ordre`)
- [x] K11 · Première idée : le retour du soir : dès 17 h, sous la séance du jour, une carte de nuit avec les calculs ratés aujourd'hui (8 au plus) et « Les rattraper » ; une petite séance avec les astuces, sans pièces (`nopay`), rien si tout était juste, plus rien une fois faite (`S.eve`) (v103, test `audit-soir`)
- [x] K12 · L'accueil repensé (« je suis perdu ») : la séance du jour dit son temps (« 10 min, 4 étapes, dans l'ordre »), un seul bouton juste dessous (toujours visible sur un petit écran), puis ses étapes en clair, sans rien à déplier (la prochaine encadrée, l'opération dans une pastille de couleur au lieu de « (soustraction) ») ; plus de gros chiffre, de barre, de phrase résumé ni de ligne du niveau ; la leçon en cours dit « Tu es ici » (un seul « Commencer » à l'écran) ; le premier lancement ne dit plus « L'app ne te montre que ça » (v106, test `accueil` ; le choix « Ton parcours » au-dessus du chemin, ajouté en v106, est retiré en v107 : il doublait le bouton du milieu)
- [x] K13 · Le chemin part de la leçon en cours : les unités finies d'avant (et les chapitres finis, titre compris) ne sont plus montrées, une petite flèche ronde en haut les fait revoir (à la place des barres « Tables de 1 à 4 · Finies ») (v108, test `audit-accueil`)
- [x] K14 · La séance enchaînée : à la fin de chaque étape lancée depuis la séance, « Étape suivante » (ou « Partie suivante ») lance la suivante sans repasser par l'accueil : écran de fin des leçons et quiz, podium de la course, fin de partie des jeux (qui rouvrent l'app sur `#suite`) ; un jeu de la séance commence sans son menu (sauf Clash) ; le jeu du jour s'ouvre avec `?suite` et la course part tout de suite ; la liste dit « 2 parties » quand une étape en demande plusieurs (v108, test `seance`)
- [x] K15 · Une partie jouée jusqu'au bout compte toujours : Bulles et La Pêche ne demandent plus 8 bonnes réponses (une de moins et tout était à refaire) (v108, tests `seance` et `programme`)
- [x] K16 · La séance fait avancer : selon ta forme des 3 derniers jours (`S.jr`) et tes calculs fragiles, elle choisit « vite », « normal » ou « doux » et règle la part des leçons (la moitié, un bon tiers, un quart) ; une porte fermée ne bloque plus tout, la séance prend la leçon suivante du fil dans une autre opération ; la porte accepte 6 % de calculs qui coincent (2 au moins) ; une phrase sous le bouton dit pourquoi. Mesuré par un simulateur de 30 jours (`npm run simu`) : à 10 min par jour, l'élève à l'aise passe de 30 à 56 leçons et arrive à la division au 21e jour (jamais avant), l'élève moyen de 20 à 44 leçons (v109, test `progression`)
- [x] K17 · Audit du programme du jour (5 agents, v110) : une leçon qui fait avancer chaque jour (porte fermée : l'entraînement de la porte, puis la leçon) ; plus de séance bloquée par une leçon ratée (« Passer à la suite », « Demain », leçons dépendantes passées) ; une leçon ratée 2 jours ne bloque plus le fil (entraînement ciblé avant, défi plus doux après 3 et 6 jours) ; pause = 7 jours (avant : 3, et jouer tous les 3 jours n'apprenait plus rien) ; test de départ : mémoire des unités validées, pas de × 11 ni × 12, barre qui ne recule plus, rythme réglé ; mode doux plus stable ; phrase vraie sous le bouton. Simulé : à 10 min par jour, un jeu tous les 3 jours passe de 3 à 27 leçons, l'élève à 70 % de 12 à 25, la retenue difficile (−) de 5 à 26 (test `progression`)
- [x] K18 · Affichage : Progrès en ALL IN (toutes tes opérations, une ligne par opération, plus « Division ») ; le calcul d'un test garde la même taille du début à la fin, sur une ligne, et l'étiquette du haut n'est plus coupée (ni avec une astuce) ; une phrase sous la flèche du chemin (« Revoir les leçons finies ») ; une étape pas encore ouverte le dit (cadenas, « D'abord : … ») ; noms des niveaux selon tes opérations ; textes alignés (Séance du jour, Test de départ, Accueil, pièces de Mon canard, Clash toujours là) (v110)
- [x] K19 · Premier lancement repensé (v111, variante complète de l'audit) : 8 écrans avec l'œuf qui se fend à chaque réponse ; ce que tu veux faire (coche les opérations, jeux de vitesse ou anciennes) ; les opérations en tuiles ; une échelle « le plus dur que tu fais de tête » par opération, point de départ du test (plus de « Je débute ») ; le temps en cartes ; « le chrono me stresse » (sans horloge, révision en calculs, ni course ni Pêche ; « Chrono » dans Réglages) ; le pseudo à la fin ; un lien pour reprendre une copie. Test de départ : chaque opération part de son échelon et s'arrête à son propre niveau raté ; juste mais lent = su mais fragile ; fin « Ton point de départ » par opération (test `test-echelle`)
- [x] K20 · Les idées de jeux de l'audit v93 (v113, test `idees`) : nouveau jeu « Quelle opération ? » (`operation.html` : une situation dessinée, choisis l'opération puis calcule sous un schéma en barres ; 3 niveaux, le 3e en deux étapes) ; Rectangles « coupe au choix » (la ligne se glisse, les étapes suivent, le calcul visé reste affiché) ; Le mur à 3 niveaux (« Le mur nu » : seules les cases 5 et 10 posées ; « Sans repère ») ; Clash « cartes fragiles » (un calcul qui t'a déjà piégé : badge +10, troupe plus forte s'il est réussi) ; La chasse au nombre (D10). « Course à ton rythme » existait déjà (Canard Race) ; « Chacun ses calculs » (en ligne) reste à faire
- [x] K21 · Défis (v114, test `defi`) : une compétence (une étape d'addition, par exemple) redonnait son dernier calcul raté une fois sur deux, le même calcul revenait jusqu'à 11 fois sur 12 et souvent à la suite ; maintenant chaque calcul une fois, et jamais deux fois de suite dans un test. Le calcul en grand (« 46 ÷ 9 = 5 reste ? ») ne sort plus de la carte : il est remesuré à chaque calcul (et quand la police arrive ou que l'écran tourne) et rapetisse s'il dépasse ; c'était surtout le test de départ, qui ajoute en route des calculs plus longs (« 8900 − 1200 », « 69 ÷ 9 = ? reste ? ») : ils sortaient de la carte, vérifié dans le test
- [x] K20 · Canard Race à côté, sans internet (v112) : jusqu'à 25 joueurs sur le même Wi-Fi, connectés par QR codes (WebRTC, l'hôte fait suivre les messages) ; codes compacts (~130 caractères), lecture caméra (BarcodeDetector ou jsQR) ou copier-coller ; piste à 8 couloirs au plus (+N canards) (test `a-cote`)
- [x] K22 · Test de départ cohérent (v115, 3 audits) : une opération à la fois, des calculs de plus en plus durs (échelons `PLACE_STEPS` qui suivent le fil), une seule chance par opération puis on passe à la suivante ; échelle trop haute : on redescend en coupant en deux ; un calcul juste mais lent compte ; plus de calculs trop faciles pour un échelon (3 × 2, 68 − 1) ; échelle du premier lancement remise dans l'ordre (3 × 8, 47 + 8, 43 − 8…) (tests `regle-depart`, `test-echelle`)
- [x] K23 · Course des révisions en boucle (v116, test `course-variee`) : avec un seul calcul vu dans l'opération en cours (un 60 ÷ 6 raté dans un jeu), la course de la séance ne posait que lui, 80 fois. La séance ne passe dans une opération qu'avec au moins 6 calculs vus (sinon les quatre), complète avec tes autres opérations s'il en manque, et la course ne pose jamais deux fois le même calcul de suite
- [x] K24 · Plus d'étape « erreurs du jour » à la fin de la séance (v117) : un contrôle en fin de séance n'avait pas de sens. Son temps va aux révisions ; les erreurs reviennent dans les révisions des jours suivants et dans le retour du soir. Retirée aussi d'un programme déjà fixé aujourd'hui (test `audit-temps`)
- [x] K25 · Audit à 5 agents (v118 : tests, séance, jeux, leçons, écrans). Corrigé : le même calcul en boucle ou deux fois de suite (`noRepeat` refait, `sansSuite` dans Rectangles, Le nombre caché et Vrai ou faux ; un calcul de mission 2 fois au plus, le jeu complète avec les siens ; La Pêche et Bulles ne redonnent pas le nombre d'avant ; la course All in seulement à partir de 12 calculs vus ; un calcul fragile pas deux fois de suite dans la course) ; la séance (une leçon prête plus loin dans le fil n'est plus cachée par les opérations non choisies ; « Les anciennes » et « Jouer » reçoivent les calculs de leur opération ; les parties d'une autre étape ne cochent plus le jeu du jour ; une séance trop longue garde une seule leçon) ; sans chrono : ni Pêche ni course, même conseillées ; « Étape faite. » au lieu de « Séance terminée. » en pleine séance ; après le test de départ, la porte de l'unité suivante s'ouvre ; 15 + 30 rangé dans « Les dizaines » ; une sauvegarde sans calculs ne bloque plus l'app ; textes (« encore une chance » jamais sur le même calcul retourné, intro du test, « Tout effacer » dit pièces et habits, tu au lieu de vous, bilan d'une compétence par son nom, bouton Accueil des jeux, retour du soir). Tests `allin-jeux`, `course-allin`, `course-fragiles`, `seance-limites`
- [x] K26 · Les petits points de l'audit (v119, test `petits-points`) : un seul nom par jeu (Le nombre caché, Vrai ou faux, Quelle opération ?, La chasse au nombre ; le nom des tuiles passe sur deux lignes au lieu d'être coupé) ; les minutes des étapes font le total affiché ; seul sur la piste, « Arrivé ! » au lieu de « Victoire ! », et « Accueil » sur le podium depuis la séance ; sans chrono, ni temps à l'écran de fin, ni « Chrono » sur le défi, ni meilleur temps ; La Pêche note aussi les divisions de la séance ; la séance revient à l'opération du début pour le jeu du jour et à la fin (Clash ne jouait plus que l'opération de la dernière leçon) ; après une pause, la phrase ne dit plus « on avance plus vite » ; tout au début, les jeux reçoivent les calculs des premières unités ; un test de passage donne une mémoire aux calculs sautés ; « calculs » dans la fin de Rectangles. `npm test` lance 3 tests à la fois (PAR=1 : un par un) : 2 min 40 au lieu de 8
- [x] K27 · Plus de carte « Tu sais déjà calculer ? Un test de 5 minutes… » en bas de la séance du jour (v120) : le test de départ se fait au premier lancement et se relance depuis Réglages (test `depart`)

### Lot A · Finir et fiabiliser

But : une base propre, testée et publiée sur main, avant d'ajouter des fonctions.

- [x] A0 · Revue complète, nouveau shop « Mon canard », canard sur l'accueil, cohérence du style, nettoyage du CSS
- [x] A1 · Tester les versions 65 à 73 sur un vrai iPhone et un petit Android, puis les mettre sur main

  Mis sur main le 15 décembre 2026 (versions 73, puis 74).

- [x] A2 · Mettre les tests dans le dépôt (`npm test`) : le relevé de style écran par écran, un parcours de leçon complet, Clash, Canard Race solo, les 4 jeux qui s'ouvrent sans erreur
- [x] A3 · Un script `npm run version` qui monte la version partout (sw.js, Réglages) et vérifie la liste FILES du cache
- [x] A4 · Dessiner les tuiles Clash, Bulles et La Pêche par le code (comme Canard Race) au lieu des 900 lignes de SVG collées dans index.html
- [x] A5 · Finir de fondre l'ancien style dans le nouveau, composant par composant (boutons, onglets, cartes), avec le relevé de style comme filet

  Fait (v72 et v74) : 60 règles fusionnées, puis 36 composants fondus ; plus aucun composant n'est décrit dans les deux couches, rendu identique. Les règles groupées restantes portent l'aspect commun (`.card, .slist…`).

- [x] A6 · Réglages : choix clair / sombre / automatique
- [x] A7 · Ranger les textes qui ont vieilli (manifeste « avec un streak », README, descriptions)
- [x] A8 · Décider du sort du Radeau et de la Mosaïque : les finir ou les retirer du dépôt

  Tranché : retirés du dépôt (v73). L'app lit encore leurs anciennes sauvegardes.

### Lot B · Comprendre l'élève : erreurs, relances, révision

Aujourd'hui, chaque calcul a un niveau de 0 à 5 (boîtes de Leitner, revu après 1, 2, 4, 7, 14 jours) ; une erreur le remet à 0. L'app sait \*\*qu'\*\*on se trompe, pas **pourquoi**. Le lot B lui apprend le pourquoi, puis s'en sert partout.

| Type d'erreur          | Exemple                  | Ce que l'app propose                                         |
| ---------------------- | ------------------------ | ------------------------------------------------------------ |
| Table voisine          | 7 × 8 = 63 (c'est 7 × 9) | Comparer 7 × 8 et 7 × 9 côte à côte, compter de 7 en 7       |
| Opération confondue    | 7 × 8 = 15               | Rappeler le signe, un exercice « + ou × ? »                  |
| Chiffres inversés      | 7 × 8 = 65               | Dire le nombre à voix haute, l'écrire en dizaines et unités  |
| Calcul miroir pas fait | 7 × 8 su, 8 × 7 raté     | Montrer que c'est le même rectangle tourné                   |
| Juste mais lent        | 7 × 8 = 56 en 9 s        | Pas d'erreur, mais on le revoit plus tôt, en défi chrono     |
| Retenue oubliée        | 47 + 38 = 75             | Revoir l'étape de la retenue en Phare                        |
| Paire qui se gêne      | 6 × 8 et 7 × 8 confondus | Les deux ensemble, en alternance, jusqu'à ne plus se tromper |

**Ce que tu as demandé (15 décembre 2026)** :

- **Le programme du jour se joue surtout en jeux.** Ce matin, le programme n'a proposé qu'un jeu (Bulles), à la fin, après une longue suite de calculs sur fond blanc : c'est ennuyeux. Les jeux sont la meilleure façon d'apprendre parce qu'ils sont plus amusants. Règle : **le programme choisit _quels_ calculs travailler, le jeu choisit _comment_**. Les révisions et le mélange des tables passent par Canard Race, Bulles et La Pêche, chargés avec les calculs choisis pour l'élève. Le quiz simple ne sert plus qu'aux leçons du parcours et à l'atelier « ce qui coince », là où l'on explique.
- **Le meilleur suivi possible.** L'app comprend vraiment les difficultés de l'élève et le conseille pour passer à la suite : une nouvelle table n'arrive que quand les précédentes sont bien comprises et tiennent en mémoire, et les nouveautés arrivent petit à petit.

**La règle pour avancer (la porte d'une nouvelle table)**. Une nouvelle table s'ouvre seulement si tout est vrai :

1. aucune paire de calculs ne se gêne encore (par exemple 6 × 8 et 7 × 8) ;
2. au plus 2 calculs ratés récemment et pas encore rattrapés ;
3. la table d'avant tient en mémoire : au moins 80 % de ses calculs ont été réussis vite un autre jour que celui où on les a appris ;
4. ce qu'on sait déjà tient : au moins 85 % des calculs vus ont 80 % de chances ou plus d'être retrouvés aujourd'hui ;
5. pas de retour de pause (3 jours ou plus sans jouer) : ce jour-là, on se remet en route.

Sinon, la carte du programme dit ce qui manque en mots simples, et la séance travaille exactement cela.

**Une journée type** (environ 15 minutes, 4 à 6 étapes) :

| Étape                                    | Où                                                        | Ce qu'on y fait                                                                   |
| ---------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Échauffement (après une pause seulement) | Bulles                                                    | Des calculs bien sus, pour reprendre confiance                                    |
| Révisions                                | Canard Race (on tape la réponse : c'est le plus efficace) | Les calculs les plus près d'être oubliés                                          |
| Leçon (si la porte est ouverte)          | Quiz du parcours                                          | Découvrir la nouvelle table, avec ses astuces                                     |
| Atelier « ce qui coince »                | Quiz avec astuces                                         | Les erreurs du moment, présentées selon leur type (les deux calculs d'une paire…) |
| Mélange                                  | Bulles ou La Pêche (une fois sur deux)                    | La table du moment mélangée avec les anciennes                                    |
| Le jeu du jour                           | Clash le week-end, Le Phare, ou un jeu pour s'amuser      | Pour le plaisir, ça compte aussi                                                  |

- [x] B1 · Classer chaque erreur (tableau ci-dessus) et la garder avec le calcul : type, réponse donnée, temps, jeu
- [x] B2 · Remplacer les boîtes par une mémoire par calcul : probabilité de s'en souvenir aujourd'hui, qui baisse avec le temps et remonte avec chaque réussite rapide (modèle de type FSRS, simple et local)
- [x] B3 · Relier les calculs : 7 × 8 et 8 × 7 partagent leur mémoire ; 56 ÷ 8 s'appuie sur 7 × 8
- [x] B4 · Le programme du jour se construit avec B1 et B2 : les calculs les plus près d'être oubliés, puis les paires qui se gênent, puis du neuf
- [x] B4b · Le programme du jour se joue surtout en jeux : Canard Race, Bulles et La Pêche reçoivent les calculs choisis par le programme (règle ci-dessus)
- [x] B4c · La porte d'une nouvelle table suit la règle pour avancer ci-dessus, et la carte du programme dit ce qui manque
- [x] B5 · Relances dans l'app : le canard de l'accueil dit ce qui coince (« 7 × 8 et 7 × 9 se mélangent, on les revoit ? ») ; un bouton, un exercice ciblé

  Fait (v76) : le canard nomme la paire qui se mélange, ou l'erreur qui revient le plus cette semaine, avec un bouton qui lance l'atelier (10 calculs ciblés, avec les astuces).

- [ ] B6 · Relances hors de l'app : une notification douce au plus par jour, à l'heure choisie par le parent (voir E4)

  Bloqué : quand l'app est fermée, une notification doit être envoyée par un serveur (Web Push), surtout sur iPhone où une page ne peut pas en programmer seule. À faire avec E4 (notifications) et F2 (le serveur) ; l'heure choisie par le parent viendra avec l'espace parent (lot J).

- [x] B7 · Après une absence : pas de punition ; un petit échauffement avant de reprendre le programme
- [x] B8 · Un test de placement au premier lancement (5 minutes) pour ne pas refaire ce qui est déjà su

  Fait (v76) : « Test de départ » proposé sur la carte du programme tant qu'aucune leçon de l'opération n'est faite. Il s'adapte : 4 calculs par table à partir de la table de 2 (3 par étape en + et −), on avance tant que tout est juste en moins de 10 secondes, on s'arrête au premier raté. Les tables réussies sont validées ; leurs calculs ont déjà leur mémoire et les révisions confirment les jours suivants.

- [x] B9 · Écran « Ce qui coince » dans Progrès : les 5 erreurs les plus fréquentes, en mots simples, et leur évolution

  Fait (v76) : les calculs qui se mélangent, puis les 5 types d'erreur des 2 dernières semaines, chacun avec ce qui se passe, ce qui aide, le dernier exemple (« 7 × 8 : tu as dit 63, c'est 56 ») et l'évolution (moins qu'avant, plus qu'avant, nouveau) ; un bouton lance l'atelier.

  Retiré (v87) : Réviser montre déjà les calculs à revoir, l'écran faisait doublon. Les types d'erreur restent notés et servent toujours au programme du jour, à l'atelier et au jeu qui aide.

- [x] B10 · Tout reste sur l'appareil : aucun envoi de ces données sans l'accord du parent (voir H)
- [x] B11 · Rendre le quiz moins austère (décor, canard, animations) pour les leçons et l'atelier, qui restent des quiz

  Fait (v76) : le calcul est posé sur une mare de la couleur de sa table, avec deux vagues et ton canard, qui saute sur une bonne réponse et vacille sur une erreur (rien ne bouge pendant qu'on réfléchit) ; « Série de 5 ! » au-dessus du canard. Après une erreur, une phrase dit ce qu'elle veut dire (« 63, c'est 9 × 7. »), puis l'astuce ; la correction suit le sens affiché.

### Lot C · Le programme complet, avec la division

L'app couvre ×, + et −, chacun avec son parcours. Le lot C en fait un programme complet : quatre opérations, par niveaux, dans un ordre qui a du sens. **Les niveaux sont nommés par ce qu'on apprend, jamais par une classe ou un âge** : un adulte qui réapprend les maths ne doit pas se sentir « en CP ». Chacun commence où il en est grâce au test de départ (B8).

| Niveau | Nom affiché              | Contenu                                                                                            | Repère scolaire (interne, jamais affiché) |
| ------ | ------------------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1      | Les bases                | + et − jusqu'à 10, compléments à 10, doubles                                                       | CP                                        |
| 2      | Jusqu'à 100              | + et − jusqu'à 20, puis jusqu'à 100 sans retenue ; tables de × de 2, 5, 10                         | CE1                                       |
| 3      | Les tables et la retenue | Toutes les tables de × ; + et − avec retenue ; premières divisions « combien de fois 5 dans 35 ? » | CE2                                       |
| 4      | La division              | ÷ liée aux tables (56 ÷ 8) ; facteur manquant (7 × ? = 56) ; reste                                 | CM1                                       |
| 5      | Calcul mental expert     | Tables de 11 et 12, calcul mental mélangé, défis de vitesse                                        | CM2                                       |

Les repères scolaires servent seulement à construire le programme ; ils sont à vérifier avec les attendus de fin d'année publiés par le ministère (Éduscol) avant de le figer.

**Ce qui est en place (version 102, l'ordre de l'audit v93)** : le programme ci-dessous est écrit dans `js/app/17b-mon-programme.js` (NIV). Chaque niveau enchaîne des unités de plusieurs opérations, et chaque opération garde l'ordre de son parcours. Le programme du jour prend sa leçon dans ce fil.

| Niveau | Nom affiché          | Unités, dans l'ordre du fil                                                                                                          |
| ------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1      | Les bases            | + et − jusqu'à 10, × 1, + et − passer la dizaine, × 2, + et − les dizaines, × 3                                                      |
| 2      | Jusqu'à 100          | + et − 2 chiffres et 1 chiffre sans retenue, × 4 et 5, ÷ le nombre caché (5 × ? = 35), + et − avec retenue, × 6, + compléments à 100 |
| 3      | Les grandes tables   | − compléments à 100, × 7, + et − 2 chiffres sans retenue, × 8, 9 et 10, ÷ 2, 5, 10, ÷ 3 et 4                                         |
| 4      | La division          | + et − 2 chiffres avec retenue, ÷ 6 et 7, + et − les centaines, ÷ 8 et 9, + et − 3 chiffres et 2 chiffres, ÷ avec un reste           |
| 5      | Calcul mental expert | ÷ les dizaines (240 ÷ 6), + et − 3 chiffres, ÷ les grands nombres (84 ÷ 4), × 11 et 12, ÷ 11 et 12, + et − les milliers              |

Écarts avec le premier tableau :

- Les tables de × arrivent dans l'ordre du parcours : 1 à 5 au niveau 2 (les repères de CE1 citent les tables de 2, 3, 4 et 5), 6 à 10 au niveau 3.
- Les nombres à 2 chiffres sans retenue (47 + 32) passent au niveau 3, car le parcours de l'addition les place après la retenue simple (47 + 8).
- Les tables de 13 à 15 restent dans le parcours de la multiplication, hors du fil.

- [x] C1 · Ajouter ÷ comme quatrième opération : bouton du milieu, couleur propre (violet ?), parcours, révision et jeux

  Fait (v78) :
  - ÷ est en violet sur le bouton du milieu (× → + → − → ÷).
  - Son parcours a 9 étapes en 2 chapitres : le nombre caché, ÷ 2-5-10, ÷ 3-4, ÷ 6-7, ÷ 8-9, puis avec un reste, les dizaines, les grands nombres, ÷ 11-12.
  - Chaque division des tables a sa propre mémoire (« 56:8 »). Elle démarre plus solide quand la multiplication est déjà sue (B3).
  - Les erreurs sont classées : table voisine, opération confondue, reste trop grand.
  - Jeux :
    - Canard Race, Bulles et Clash.
    - La Pêche (« ? × ? = 36 », la division à l'envers).
    - Le Phare : 6 niveaux, de 84 ÷ 4 à 9856 ÷ 7, découpés en morceaux de la table.

- [ ] C2 · Écrire le programme niveau par niveau (tableau ci-dessus) et le vérifier avec les attendus Éduscol

  Écrit (v78, tableau ci-dessus). Il reste à le vérifier avec les attendus de fin d'année d'Éduscol : le site n'était pas joignable depuis l'environnement de travail (domaine non autorisé). Pour le faire, ouvrir les « Repères annuels de progression » du cycle 2 et du cycle 3.

- [x] C3 · Un seul fil « Mon programme » qui passe d'une opération à l'autre au lieu de quatre parcours séparés (les parcours par opération restent accessibles)

  Fait (v78) :
  - Une carte « Mon programme » sur l'accueil montre le niveau, la prochaine étape et l'avancée. Elle ouvre l'écran des 5 niveaux. (v86 : remplacée par une ligne sous la séance du jour ; les 5 niveaux se voient dans le parcours en mode ALL IN.)
  - Toucher une étape ouvre son parcours.
  - Le programme du jour est le même pour les quatre opérations. Sa leçon est la prochaine du fil, et l'app passe toute seule dans la bonne opération.
  - La porte d'une nouvelle unité (B4c) compare avec l'unité d'avant de la même opération.

- [x] C4 · Au premier lancement, le test de départ (B8) propose directement le bon niveau, toutes opérations confondues ; jamais de « choisis ta classe »

  Fait (v78) :
  - Le test avance niveau par niveau : 2 calculs par unité au niveau 1, 1 ensuite.
  - Une erreur est permise par niveau long. Le test s'arrête à la fin du premier niveau raté.
  - Sont validés les niveaux réussis et, dans le niveau raté, les unités réussies, sans sauter d'étape dans une opération.
  - Au tout premier lancement, l'app s'ouvre sur l'addition, première étape du fil.

- [x] C5 · Révisions mélangées : une séance peut contenir +, −, × et ÷

  Fait (v78) : les révisions, l'échauffement et l'atelier du programme du jour mélangent les quatre opérations. Dans Réviser, « Tout mélanger » lance 15 calculs, en prenant chaque opération à tour de rôle.

  Changé (v85) : en − on voulait des soustractions, et la course des révisions montrait surtout des ×. Les révisions, l'échauffement et l'atelier du programme du jour se jouent désormais dans l'opération choisie ; ils ne mélangent les quatre que s'il n'y a encore rien à revoir dans celle-ci. Le mélange reste au choix dans Réviser (« Tout mélanger »). En v86, ce bouton est remplacé par le mode ALL IN du bouton du milieu.

- [x] C6 · Facteur manquant et division avec reste, en exercices et dans un jeu (voir D)

  Fait (v78) :
  - Deux étapes : « Le nombre caché » (8 × ? = 56) et « Avec un reste ».
  - Dans le quiz, la division avec un reste se fait en deux questions : d'abord le nombre de fois, puis le reste.
  - Les deux formes passent aussi dans Canard Race, Bulles et Clash.
  - Le jeu dédié est arrivé en version 80 (D4, Le nombre caché).

- [x] C7 · Tables de 11 et 12 en bonus, débloquées à la fin des tables de 2 à 10

  Fait (v78) : dans le parcours de ×, le chapitre « Bonus · les tables de 11 et 12 » s'ouvre après la révision des tables 1 à 10 (« Bonus débloqué ! ») et a sa propre révision. Les tables de 13 à 15 deviennent « Pour aller plus loin ».

- [x] C8 · Revoir tous les textes d'astuce pour la division (« 56 ÷ 8, c'est chercher 8 × ? = 56 »)

  Fait (v78) :
  - Une astuce pour chaque étape.
  - Une astuce pour chaque calcul : passer par la table, la moitié, cacher les zéros, découper en morceaux, chercher le plus grand multiple pour le reste.
  - Une phrase après une erreur, par exemple « 8 × 6 = 48, pas 56. » ou « Le reste doit être plus petit que 7. ».

### Lot D · Des jeux qui font comprendre ses difficultés

Les jeux actuels (Bulles, Pêche, Phare, Clash) entraînent la vitesse. Le lot D leur donne un rôle de plus : chaque jeu vise un type d'erreur du lot B, et l'app propose le bon jeu au bon moment.

| Jeu                  | Existe ?            | Ce qu'il fait comprendre                                                                                                        |
| -------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Bulles               | Oui                 | Reconnaître vite le bon résultat parmi des voisins (table voisine)                                                              |
| Pêche                | Oui                 | Viser juste sous la pression du temps (juste mais lent)                                                                         |
| Phare                | Oui                 | Poser + et − en colonnes, la retenue                                                                                            |
| Clash                | Oui                 | Vitesse en duel, motivation                                                                                                     |
| Rectangles           | Oui (v79)           | 7 × 8 = un rectangle de 7 sur 8 ; on le tourne pour voir 8 × 7 ; on le coupe pour voir 7 × 8 = 7 × 5 + 7 × 3                    |
| Le nombre caché      | Oui (v80)           | Facteur manquant : 7 × ? = 56, donc la division                                                                                 |
| Vrai ou faux express | Oui (v81)           | Repérer une fausse réponse plausible (63 pour 7 × 8)                                                                            |
| Le mur               | Oui (v82)           | Ranger des briques-résultats sur la bonne ligne de table ; voir les tables comme des suites                                     |
| Tables du jour n° N  | Nouveau             | Un défi par jour, le même pour tout le monde, partageable sans données (façon Wordle)                                           |
| La chasse au nombre  | Nouveau (plus tard) | Un nombre, toutes ses multiplications : 24 = 4 × 6 = 3 × 8 = 2 × 12. Un même résultat a plusieurs chemins ; prépare la division |

- [x] D1 · Relier chaque jeu à un ou plusieurs types d'erreur, et choisir le jeu proposé selon le diagnostic (B1)

  Fait (v79) :
  - Chaque jeu a ses types d'erreur (`JEUX` et `JEU_POUR`, `js/commun/memoire.js`) : Rectangles pour le calcul miroir, la table voisine et les paires qui se mélangent ; Bulles pour la table voisine, les chiffres inversés et l'opération confondue (ses pièges sont ces réponses-là) ; La Pêche et Canard Race pour le « juste mais lent » ; Le Phare pour la retenue et le reste.
  - Le diagnostic (`memDiag`) : d'abord les paires qui se mélangent, puis le type d'erreur le plus fréquent des 2 dernières semaines (2 fois au moins), puis les calculs justes mais lents.
  - L'onglet Jeux met « Pour toi » sur le jeu qui aide, avec une carte qui dit ce qui coince (« Calcul miroir : 3 fois ces 2 dernières semaines »).
  - Le programme du jour joue son mélange dans ce jeu (s'il sait recevoir les calculs choisis) et le bandeau du jeu dit pourquoi ; sans diagnostic, Bulles, La Pêche et Rectangles tournent d'un jour à l'autre (Le nombre caché, Vrai ou faux express et Le mur s'y ajoutent en v80, v81 et v82).

- [x] D2 · Après un jeu, une phrase qui explique ce qu'on a mieux compris (« Tu ne confonds plus 7 × 8 et 7 × 9 »)

  Fait (v79) : à la fin de Bulles, La Pêche, Rectangles et Canard Race, un encadré « Ce qui a progressé » : une paire démêlée (« Tu ne confonds plus 6 × 8 et 7 × 8 »), un calcul miroir su dans les deux sens, un calcul qui coinçait réussi vite (« 7 × 8 : la table voisine ne t'a pas piégé »), un calcul lent devenu rapide. Sinon « À retenir », tiré de l'erreur la plus fréquente de la partie (« 7 × 8 = 56. 63, c'est 7 × 9 : la table voisine. »). Rien à dire : pas d'encadré. Le Phare et Clash n'en ont pas encore.

- [x] D3 · Jeu Rectangles (le plus utile pour comprendre ; priorité dans ce lot)

  Fait (v79), `rectangles.html` :
  - 8 rectangles par partie, une case par unité : 7 × 8, ce sont 7 rangées de 8.
  - Trois façons de regarder un calcul, choisies selon sa dernière erreur : le tourner (7 × 8 puis 8 × 7, pour le calcul miroir), lui ajouter une rangée (6 × 8 = 48, + 8, pour la table voisine et les paires), le couper (7 × 5 + 7 × 3, pour un calcul pas encore su).
  - En division : 56 cases en rangées de 8, combien de rangées ? Puis le rectangle tourne : 56 ÷ 7.
  - Chaque étape compte dans la mémoire des calculs ; le calcul entier, construit sans erreur, compte comme « juste mais lent » (il reviendra dans les révisions).
  - Après une erreur, la bonne réponse et une explication tirée du dessin (« Compte de 7 en 7 : 7, 14, 21… »).
  - Le programme du jour peut lui confier ses calculs (`?prog`).
  - Niveaux (v83), choisis dans le menu (le premier est proposé d'après ce que la personne sait déjà) : 1 les tables ; 2 deux chiffres × un (7 × 24 = 7 × 20 + 7 × 4, ou 7 × 19 = 7 × 20 − 7 en enlevant une bande) ; 3 deux chiffres × deux (18 × 15 = 10 × 15 + 8 × 15). En division : jusqu'à 300 (96 ÷ 8 = 80 ÷ 8 + 16 ÷ 8), puis plus grand (156 ÷ 13, 237 ÷ 3). Aux niveaux 2 et 3, les morceaux sont des blocs à l'échelle, le nombre de cases écrit dedans. Une mission du programme se joue toujours au niveau 1.
  - Reste à essayer sur un vrai téléphone, avec un enfant et un adulte.

- [x] D4 · Jeu Le nombre caché (prépare la division, lot C)

  Fait (v80), `cache.html` :
  - 8 nombres cachés par partie, sur une ligne de nénuphars : le canard saute de 7 en 7 de 0 jusqu'à 56, combien de bonds ? (7 × ? = 56). Puis la division pose la même question : 56 ÷ 7.
  - En division, le même jeu part de la division (8 × ? = 56, puis 56 ÷ 8) ; la première étape compte pour « Le nombre caché » du programme (`:@mf`).
  - En + et en − : de 6 à 13, de combien est le bond ? (6 + ? = 13, puis 13 − 6), en passant par 10 quand le bond le franchit. Le jeu relie ainsi l'addition et la soustraction.
  - La ligne reste cachée jusqu'à la réponse, puis le canard fait ses bonds ; après une erreur, une explication tirée du dessin (« Compte les bonds : 8, 16, 24… 56. Ça fait 7 bonds. »).
  - Chaque étape compte dans la mémoire des calculs (avec la bonne opération : 56 ÷ 8, 13 − 6), et la fin de partie a son encadré « Ce qui a progressé » (D2).
  - Revu en v83 : une seule question par manche (la même question deux fois, c'était lassant), 10 manches au niveau 1. Trois niveaux choisis dans le menu : 1 les tables (en + et −, jusqu'à 20) ; 2 de grands bonds (13 × ? = 91, 25 × ? = 175 ; en + et −, 2 chiffres : 47 + ? = 83) ; 3 un départ décalé (36 + 5 × ? = 61, 50 − 7 × ? = 29, ? + 5 × 3 = 46 ; en + et −, 3 chiffres : 357 + ? = 700). Une mission du programme se joue au niveau 1.
  - Le diagnostic (D1) le propose pour la table voisine et l'opération confondue en division, et pour l'erreur à 1 près et l'opération confondue en + et −. Le programme du jour peut lui confier ses calculs (`?prog`).
  - Reste à essayer sur un vrai téléphone, avec un enfant et un adulte.

- [x] D5 · Jeu Vrai ou faux express

  Fait (v81), `vraifaux.html` :
  - 12 cartes par partie, dans les quatre opérations : un calcul et un résultat (7 × 8 = 63). Deux gros boutons, Faux et Vrai (ou les flèches ← →, les touches F et V).
  - 5 à 7 cartes sont des pièges plausibles, classés comme les erreurs de l'app : table voisine (63, c'est 7 × 9), chiffres inversés (65), autre opération (15 = 7 + 8) ; en + et −, à 1 près, une dizaine oubliée ou en trop (retenue). Le type d'erreur que tu fais le plus en ce moment sort plus souvent, et une réponse fausse que tu as déjà donnée à ce calcul passe avant tout (« Ce piège t'a déjà eu une fois »).
  - Après chaque carte, un tampon Vrai ou Faux, le bon résultat à côté du piège barré, et pourquoi c'est un piège (« 18 : il manque une dizaine »).
  - Dans la mémoire des calculs : dire « vrai » à un piège compte comme avoir répondu ce résultat (l'erreur est classée comme lui) ; dire « faux » à un calcul juste compte comme une erreur.
  - Une barre de temps par carte : répondre juste avant qu'elle soit vide, c'est un éclair (des pièces en plus). Elle ne coupe jamais la carte : rien ne presse pour de vrai.
  - Le diagnostic (D1) le propose d'abord pour les chiffres inversés et l'opération confondue, après Le Phare pour la retenue, après Bulles pour l'erreur à 1 près. Le programme du jour peut lui confier ses calculs (`?prog`), sauf la division avec un reste.
  - Reste à essayer sur un vrai téléphone, avec un enfant et un adulte.

- [x] D6 · Jeu Le mur

  Fait (v82), `mur.html` :
  - Un mur de 3 lignes : chaque ligne est une table (× 6 : 12, 18, 24…), de la case 2 à la case 10. Des briques sont déjà posées, 12 manquent. Une brique arrive (42) : on touche sa case. Les numéros des cases sont écrits au-dessus du mur.
  - Les lignes : la table la plus fragile et ses voisines (6, 7 et 8 : celles qui se mélangent). Les cases vides : les calculs les plus fragiles de ces tables. Le programme du jour peut lui confier ses calculs (`?prog`) : leurs tables deviennent les lignes, leurs cases sont à remplir.
  - Une brique qui va dans deux lignes (24 : 6 × 4 et 8 × 3) est juste aux deux endroits.
  - Une erreur : la case touchée dit le calcul qui s'est trompé (42 posé sur 6 × 8 : « 6 × 8 = 42 »), noté comme cette réponse, donc classé « table voisine » pour la case d'à côté ou la ligne d'à côté. Les bonnes cases s'allument, la phrase compte de 6 en 6 jusqu'à 42, et on pose la brique soi-même.
  - Une ligne finie brille et se lit comme une suite (« 6, 12, 18… de 6 en 6 »).
  - En division : la même question à l'envers (42 ÷ 6 = 7, c'est la case 7 de la ligne de 6), notée en division. En + et −, le menu dit que la partie sera en multiplication (D9).
  - Le diagnostic (D1) le propose d'abord pour les paires qui se mélangent, et après Rectangles pour la table voisine (après Le nombre caché en division).
  - Fin de partie : l'encadré « Ce qui a progressé » (D2), les calculs à revoir, des pièces.
  - Reste à essayer sur un vrai téléphone, avec un enfant et un adulte.

- [ ] D7 · Défi du jour « Tables du jour n° N »
- [ ] D8 · (sans objet : Radeau et Mosaïque retirés en A8)
- [ ] D9 · Chaque jeu accepte les quatre opérations quand c'est possible, et le dit quand ce ne l'est pas

  Commencé (v79) : Rectangles se joue en × et en ÷ ; en + et −, son menu dit que la partie sera en multiplication. Le nombre caché (v80) et Vrai ou faux express (v81) se jouent dans les quatre opérations. Le mur (v82) fait comme Rectangles. Reste La Pêche : elle ne sert qu'en × et ÷, et son menu ne le dit pas quand on vient de + ou de −.

- [x] D10 · Jeu La chasse au nombre (fait en v113, `chasse.html`) : un nombre s'affiche (24) et il faut trouver toutes les multiplications des tables qui le donnent (4 × 6, 3 × 8, 2 × 12). Un compteur dit combien il en reste (« 2 sur 3 trouvées ») ; chaque trouvaille dessine son rectangle de 24 cases ; 6 × 4 après 4 × 6 compte comme le miroir, avec un petit bonus. On commence par des nombres à 1 ou 2 chemins (21, 35), puis les nombres riches (12, 24, 36, 48). Indice si l'enfant bloque : « essaie la table de 3 ».

### Lot E · Sur l'iPhone : installation, icône, notifications

L'app est déjà une PWA : elle s'installe depuis Safari avec « Partager › Sur l'écran d'accueil » et marche hors ligne. Mais personne ne le sait, l'icône est provisoire et il n'y a pas de notifications.

**Deux chemins pour l'iPhone**

|               | PWA (recommandé d'abord)                          | App Store (plus tard, si besoin)                                                                      |
| ------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Comment       | Safari › Partager › Sur l'écran d'accueil         | Emballer l'app web (Capacitor), publier via TestFlight puis l'App Store                               |
| Coût          | Gratuit                                           | Compte développeur Apple, 99 $ par an                                                                 |
| Notifications | Oui depuis iOS 16.4, seulement une fois installée | Oui                                                                                                   |
| Mises à jour  | Immédiates                                        | Passent par la validation Apple                                                                       |
| Risque        | Faible                                            | Refus possible (règles Apple pour les apps « enfants » : pas de pub, pas de suivi, contrôle parental) |

- [ ] E1 · Nouvelle icône : le canard sur fond de l'app, lisible en petit ; versions 180 px (iPhone), 192 et 512 px, « maskable » (Android), favicon
- [ ] E2 · Écrans de démarrage iPhone (apple-touch-startup-image) et couleur de barre d'état
- [ ] E3 · Compléter le manifeste : id, description juste, catégories « education », raccourcis (Réviser, Jeux), captures d'écran
- [ ] E4 · Notifications : demander l'accord au bon moment (jamais au premier lancement), une par jour au plus, heure choisie par le parent, texte doux (« Le canard t'attend pour 3 minutes ? »)
- [ ] E5 · Les notifications sur iPhone ont besoin d'un serveur qui les envoie (clés VAPID) : à faire avec le lot F
- [ ] E6 · Une fiche « Installer l'app » dans Réglages, avec les gestes illustrés pour iPhone et Android ; proposée une fois après 3 jours d'usage
- [ ] E7 · Badge sur l'icône (nombre de calculs à revoir), là où c'est permis
- [ ] E8 · Étudier l'App Store seulement si la PWA ne suffit pas (décision à prendre : voir Questions)

### Lot F · Le jeu en ligne, solide et hébergé sur le homelab

Canard Race et Clash jouent déjà en ligne via table.devanoux.fr (comptes par pseudo, messages en direct par SSE), mais le code de ce serveur n'est pas dans le dépôt, et rien n'écrit comment l'installer, le relancer ou le sauvegarder. Le lot F met le serveur dans le dépôt et l'installe sur ton homelab.

**Architecture proposée**

| Brique         | Choix                                                                | Pourquoi                                              |
| -------------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| Serveur de jeu | Node.js, petit, dans le dépôt (dossier server/)                      | Même langage que l'app                                |
| Temps réel     | SSE + requêtes, comme aujourd'hui (WebSocket si un jeu le demande)   | Déjà en place dans les 2 jeux ; passe bien les proxys |
| Données        | SQLite au début, Postgres si besoin                                  | Simple à sauvegarder                                  |
| Exposition     | Caddy (HTTPS automatique) ou Cloudflare Tunnel (sans ouvrir de port) | Sécurité du homelab                                   |
| Lancement      | Docker Compose                                                       | Une commande pour tout démarrer                       |
| Surveillance   | Uptime Kuma + journaux                                               | Savoir quand ça tombe                                 |

- [ ] F1 · Mettre le code du serveur dans le dépôt, avec son README
- [ ] F2 · Docker Compose : serveur + base + proxy ; variables d'environnement, pas de secret dans le dépôt
- [ ] F3 · Nom de domaine et HTTPS (Caddy ou Cloudflare Tunnel) ; choix à faire (voir Questions)
- [ ] F4 · Reconnexion automatique : si le réseau coupe, la partie reprend ou se termine proprement, sans perdre les pièces
- [ ] F5 · Le serveur vérifie les réponses et les temps (pas de triche par la console)
- [ ] F6 · Pseudos : liste de mots autorisés ou générés (« Canard bleu 42 »), jamais de texte libre entre enfants
- [ ] F7 · Limiter les requêtes, journaliser les erreurs, alerte si le serveur tombe
- [ ] F8 · Sauvegarde quotidienne de la base, et test de restauration
- [ ] F9 · Mode hors ligne clair : quand le serveur n'est pas joignable, l'app le dit et propose le Clash contre l'ordinateur
- [ ] F10 · Envoi des notifications (E5) depuis ce même serveur
- [ ] F11 · Plus tard : sauvegarde de la progression en ligne (changer d'appareil), avec l'accord du parent (voir H)

### Lot G · La documentation

Aujourd'hui : un README complet mais long, docs/equilibrage.md et docs/plan-prod.md. Le lot G range tout dans docs/, une page par partie, écrite pour être lue vite.

| Page                 | Pour qui                     | Contenu                                                                                                       |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| docs/architecture.md | Toi, Claude, un contributeur | Les fichiers, l'ordre des scripts, la sauvegarde (clés localStorage), le service worker, le schéma d'ensemble |
| docs/parcours.md     | Toi                          | Comment le parcours, les révisions et la mémoire des calculs marchent (lot B)                                 |
| docs/jeux/\*.md      | Toi                          | Une page par jeu : règles, réglages, équilibrage, ce qu'il entraîne                                           |
| docs/en-ligne.md     | Toi                          | Le serveur, l'API, l'installation sur le homelab, la sauvegarde (lot F)                                       |
| docs/style.md        | Toi, Claude                  | Couleurs, variables CSS, composants, règles d'écriture des textes                                             |
| docs/parents.md      | Les parents                  | Ce que fait l'app, ce qu'elle garde, comment l'installer, comment lire les progrès                            |
| docs/decisions/      | Toi                          | Une fiche par décision importante (pourquoi PWA plutôt qu'App Store, pourquoi pas de compte obligatoire…)     |

- [ ] G1 · docs/architecture.md avec un schéma (fichiers, données, réseau)
- [ ] G2 · docs/style.md : les variables (--op, --card, --pg-tile…), les composants (bandeau, pilule, fiche), le ton des textes
- [ ] G3 · Une page par jeu, en reprenant docs/equilibrage.md
- [ ] G4 · docs/en-ligne.md en même temps que le lot F
- [ ] G5 · Guide parents, aussi visible dans l'app (Réglages › À propos)
- [ ] G6 · Raccourcir le README : à quoi sert l'app, comment la lancer, liens vers docs/
- [ ] G7 · Règle : chaque lot terminé met sa page à jour (fait partie de « fini »)

### Lot H · Légal et normes (conditions, données, accessibilité)

L'app s'adresse à des enfants : c'est le public le plus protégé. Tant qu'elle reste entre amis, le risque est faible ; dès qu'elle est publique, et surtout avec le jeu en ligne, il faut des textes clairs. Ce qui suit est une liste de travail, **pas un avis juridique** : les textes finaux sont à faire relire par un professionnel.

| Sujet                  | Ce qu'il faut                                                                              | Référence                                   |
| ---------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------- |
| Données personnelles   | Ne garder que le nécessaire ; dire quoi, pourquoi, combien de temps ; pouvoir tout effacer | RGPD                                        |
| Âge                    | En France, accord des parents pour les services en ligne avant 15 ans                      | RGPD art. 8 et loi française                |
| Enfants                | Pas de pub, pas de suivi, pas de profil, réglages protecteurs par défaut                   | Recommandations de la CNIL pour les mineurs |
| Qui édite l'app        | Nom ou pseudo de l'éditeur, hébergeur, contact                                             | Mentions légales (LCEN)                     |
| Règles du jeu en ligne | Pseudos, comportement, suspension, responsabilité                                          | Conditions d'utilisation (CGU)              |
| Accessibilité          | Lisible, utilisable au clavier et au lecteur d'écran, contrastes                           | WCAG 2.2 niveau AA, RGAA                    |
| App Store (si E8)      | Règles « Kids Category » d'Apple                                                           | Règles de validation Apple                  |

- [ ] H1 · Faire la liste exacte des données : sur l'appareil (progression, canard) et sur le serveur (pseudo, jeton, parties)
- [ ] H2 · Politique de confidentialité courte, en mots simples, avec une version enfant de 3 lignes
- [ ] H3 · Conditions d'utilisation du jeu en ligne (pseudos, comportement, fin de compte)
- [ ] H4 · Mentions légales
- [ ] H5 · Accord du parent avant le premier jeu en ligne (une case et un calcul « pour les grands », sans e-mail)
- [ ] H6 · Boutons « Effacer ma progression » et « Supprimer mon compte en ligne », qui effacent vraiment (aussi sur le serveur)
- [ ] H7 · Aucun outil de mesure d'audience tiers, aucune police ou ressource chargée depuis un autre site
- [ ] H8 · Audit d'accessibilité : contrastes, tailles, focus clavier, libellés pour lecteur d'écran, « réduire les animations » respecté partout
- [ ] H9 · Déclaration d'accessibilité (même courte) avec ce qui reste à faire
- [ ] H10 · Faire relire H2 à H5 par un professionnel avant toute diffusion publique

### Lot I · Plus fluide, plus rapide, plus beau (en continu)

Pas un gros chantier : une petite tâche de ce lot à côté de chaque autre lot. Le but : l'app s'ouvre vite, chaque geste répond tout de suite, et tout se ressemble.

- [ ] I1 · Transitions entre écrans (View Transitions) : l'écran suivant glisse au lieu d'apparaître d'un coup ; coupé si « réduire les animations »
- [x] I2 · Vibration légère à la bonne réponse et à l'achat (là où le téléphone le permet), coupable dans Réglages

  Fait (v86) : une vibration courte à chaque bonne réponse, un motif à une série, à une partie gagnée ou parfaite, à la flamme du jour, aux pièces, au départ d'une course et au changement d'opération. Rien au simple toucher d'un bouton. Le réglage « Vibrations » coupe tout.

- [ ] I3 · Mesurer le démarrage (première image, premier tap possible) et fixer un objectif : moins d'une seconde sur un téléphone moyen

  Commencé (v84) : l'ouverture des jeux. Elle attendait le réseau : le service worker redemandait au serveur chaque fichier (une douzaine par jeu, près de 40 pour Clash), même déjà gardé dans le téléphone. Il sert maintenant le cache d'abord ; l'onglet Jeux fait préparer le jeu dès qu'on pose le doigt sur sa tuile (Chrome, Edge) ; un toucher qui quitte la page n'allume plus le son. Mesuré avec un téléphone simulé (processeur ×4, 150 ms par fichier) : de 0,45–0,75 s à 0,25–0,45 s, et plus aucune attente du réseau. Le test `horsligne` vérifie qu'aucun fichier n'est redemandé. Reste : le démarrage de l'accueil (son script de départ prend ~110 ms sur ce téléphone simulé), à essayer sur un vrai téléphone.

- [ ] I4 · Précharger la police, alléger les SVG des tuiles, ne dessiner les écrans cachés qu'à l'ouverture
- [ ] I5 · Choix du thème clair / sombre / automatique (voir A6)
- [ ] I6 · Respecter la taille de texte du téléphone sans casser la mise en page
- [ ] I7 · Sons : un seul jeu de sons cohérent, volume réglable, coupé par défaut en classe (voir J)
- [ ] I8 · Écran de chargement des jeux : le canard qui nage, au lieu d'un écran vide
- [ ] I9 · Revue de style à chaque lot : mêmes bandeaux, mêmes pilules, mêmes boutons retour (la règle de docs/style.md, G2)
- [ ] I10 · Le canard réagit davantage : il saute à une série, il dort si on ne vient pas, il porte son habit dans les jeux

  Commencé (v85) : à la fin d'une séance (Réviser, l'atelier de Progrès, une leçon), sur le podium de Canard Race et dans la fiche du pseudo, c'est ton canard, avec sa couleur et ses accessoires, qui te félicite (les yeux plissés de bonheur quand c'est réussi), et plus un canard jaune générique.

- [x] I11 · Un accueil simple (v86) : le bonjour, la séance du jour (un gros chiffre, la prochaine étape, un seul bouton), le niveau de Mon programme en une ligne, puis le chemin des leçons (pastilles rondes, route en pointillés, le canard à côté de la leçon en cours). Le premier lancement demande le pseudo, ce qu'on veut travailler (×, +, −, ÷ ou tout), le temps par jour (5 à 20 minutes), puis propose le test de départ ; la séance du jour suit ces choix, modifiables dans Réglages. « Tout mélanger » quitte Réviser : le mode ALL IN du bouton du milieu le remplace (révisions, jeux et course mélangent les quatre opérations, le parcours montre Mon programme). À essayer sur téléphone.
- [x] I12 · Une interface simple, peu de texte en surface (v88, v89) : la séance du jour garde son style (gros chiffre des étapes, ton canard, une phrase sur ce qui t'attend, un bouton) et cache le détail derrière « Voir les étapes », pour que le parcours se voie dès l'ouverture ; plus de date en haut de l'accueil, le bonjour sous les pastilles ; texte court mais utile : Réviser explique la séance et dit combien de fois chaque calcul a été raté, Réglages garde les sous-titres qui apprennent quelque chose, Jeux sans note et tuiles d'une ligne (nom et description, v90), fiches de leçon en une ligne. Le bilan de la semaine revient : il s'ouvre seul le lundi, au premier plan, un bouton « Passer » le ferme, et son résumé montre l'écart avec la semaine d'avant. À essayer sur téléphone.
- [x] I13 · Un premier lancement centré sur toi (v91). Les questions : ton pseudo (pour jouer avec tes amis), ce que tu veux travailler — une ou plusieurs opérations, cochées —, combien de minutes par jour, le test de départ. L'app ne montre ensuite que tes opérations (S.pref.ops) : le bouton du milieu ne passe que par elles (ALL IN seulement s'il y en a plusieurs ; une seule : un toucher rappelle Réglages), les jeux d'une autre opération disparaissent (Clash sans ×, Rectangles, Le mur et La Pêche sans × ni ÷), Mon programme, le programme du jour, les révisions mélangées et le test de départ restent dans tes opérations. Réglages, « À travailler », les change. Puis l'éclosion (`17d-oeuf.js`) : un œuf sur un nid ; chaque toucher le fait bouger et le fend un peu plus ; au cinquième, il tombe sur le côté, le caneton pousse le chapeau de la coquille, sort en se dandinant, s'ébroue et vient au milieu : « Voici ton mini toi ». Avec le test de départ, l'œuf attend la fin du test. Revoir la scène : `index.html#oeuf` (ton canard) ou `#oeuf-hasard`. Son rythme tient dans `EGG_RYTHME` (v92 : nombre de touchers, de coups et de pas, durée de chaque moment), réglé avec un aperçu à curseurs ; reste à régler ensemble sur téléphone (rythme, sons, textes).
- [x] I14 · Un canard unique, qui grandit (v91, idée X1). À l'éclosion, ton canard reçoit un ADN (S.dna, un nombre au hasard) qui fixe de petits détails : couleur d'origine (7 teintes douces, 3 rares : menthe, lilas, rosée), houppette (6), joues (4 couleurs, 2 tailles), une marque ou rien (taches de rousseur, calotte, plastron clair, petit cœur, bout d'aile), les yeux (4), leur couleur (3), le bec (4) : plus de 160 000 mélanges, tous doux, et un numéro (n° 10 000 à 99 999). Les habits se portent par-dessus ; « Ta couleur » rejoint les couleurs. Il sort en caneton, devient jeune canard après 5 jours de séance et canard après 15 (Mon canard dit combien il en reste). Les amis voient ton canard tel qu'il est (son ADN voyage avec ses habits). Les joueurs d'avant la v91 voient aussi l'œuf à leur prochaine ouverture (v93) : le caneton qui en sort remplace leur ancien canard ; leurs pièces et leurs habits restent dans Mon canard.
  - [ ] Garantir qu'aucun autre joueur n'a le même : le serveur (lot F) garde la liste des ADN donnés et en tire un autre en cas de doublon
  - [ ] Fêter le passage de caneton à jeune canard, puis à canard (une petite scène, comme l'éclosion)

### Lot J · Espace parent et classe

L'enfant joue ; le parent (ou l'enseignant) veut savoir où il en est sans fouiller l'app. Le lot J leur donne leur coin à eux.

- [ ] J1 · Espace parent protégé par un petit calcul ou un code : progrès de la semaine, ce qui coince (B9), temps passé
- [ ] J2 · Réglages réservés au parent : heure de la notification, durée des séances, jeu en ligne autorisé ou non, sons
- [ ] J3 · Un bilan de la semaine à partager (image ou PDF), sans compte ni serveur
- [ ] J4 · Plusieurs enfants sur le même appareil (un canard chacun)
- [ ] J5 · Mode classe : l'enseignant affiche un QR code, les élèves rejoignent un défi commun sans compte
- [ ] J6 · Fiches à imprimer générées à partir de ce qui coince (une page d'exercices ciblés)
- [ ] J7 · Tout reste sur l'appareil par défaut ; le partage se fait seulement à la demande du parent (voir H)

## Idées en plus, carte blanche

Des idées à piocher, pas encore rangées dans un lot. Coche celles qui te plaisent : je les placerai dans le bon lot. La colonne « Effort » est une estimation grossière.

| Code | Idée                                                                                                           | Ce que ça apporte                           | Effort              |
| ---- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------- |
| X1   | Le canard grandit : caneton, puis canard, puis grand canard, au fil des tables sues                            | Un progrès qu'on voit sans lire de chiffre  | Moyen               |
| X2   | La mare du canard : un petit décor à aménager avec les pièces (nénuphars, cabane, amis)                        | Un but à long terme pour les pièces         | Gros                |
| X3   | Le canard parle (synthèse vocale) : il lit la question et félicite                                             | Aide les petits lecteurs et les enfants dys | Petit               |
| X4   | Répondre à voix haute (reconnaissance vocale)                                                                  | Plus rapide que le pavé, très ludique       | Moyen               |
| X5   | Écrire le chiffre au doigt sur l'écran                                                                         | Relie le geste d'écriture au calcul         | Gros                |
| X6   | Mode visuel pour la dyscalculie : points, réglettes, rectangles à la place des chiffres seuls                  | Comprendre au lieu de mémoriser             | Moyen               |
| X7   | Course contre son fantôme : rejouer contre son propre meilleur temps                                           | Se battre contre soi, pas contre les autres | Petit               |
| X8   | Défi parent-enfant : même série, on compare                                                                    | Le parent joue avec l'enfant                | Petit               |
| X9   | Boss de la semaine en coopération : toute la classe ou les amis tapent le même boss                            | Jouer ensemble, sans perdant                | Gros (lot F)        |
| X10  | Cartes à collectionner : une carte par calcul maîtrisé, avec un petit dessin                                   | Voir tout ce qu'on sait                     | Moyen               |
| X11  | Mode histoire : le canard voyage, chaque table est une île                                                     | Donne un sens au parcours                   | Gros                |
| X12  | Événements de saison : chapeau de Noël, calendrier de l'Avent des tables, chasse aux œufs                      | Raisons de revenir                          | Petit par événement |
| X13  | Mode zen : pas de chrono, pas de score, juste des calculs et de la musique douce                               | Pour les enfants que le temps stresse       | Petit               |
| X14  | Fiches à imprimer et diplôme de fin de table                                                                   | Le papier compte aussi                      | Petit               |
| X15  | L'enfant devient prof : il explique une astuce au canard (choisir la bonne explication)                        | On comprend mieux en expliquant             | Moyen               |
| X16  | Le « pourquoi » de chaque table : une mini-animation (la table de 9 et les doigts, la table de 5 et l'horloge) | Des astuces qu'on retient                   | Moyen               |
| X17  | Montre connectée ou widget : « 3 calculs du jour » sans ouvrir l'app                                           | Révision éclair                             | Gros                |
| X18  | Pièces gagnées en vrai temps de réflexion, pas en nombre de parties                                            | Récompense l'effort, pas le jeu sans fin    | Petit               |
| X19  | Album souvenirs : les grandes victoires de l'année, à montrer aux parents                                      | Fierté                                      | Petit               |
| X20  | Langues : l'app en anglais ou en espagnol (les tables ne changent pas)                                         | Plus d'enfants, et réviser une langue       | Moyen               |

- [ ] Choisir les idées à garder et me dire dans quel ordre

## Mes conseils

- **Finir avant d'ajouter.** Un nouveau jeu ne doit arriver que quand tous les écrans existants ont le nouveau style. Une app à moitié restylée paraît moins finie qu'une app avec moins de jeux.
- **Tester sur un vrai téléphone à chaque version.** Les sons, le toucher et la fluidité ne se jugent pas sur ordinateur. Garde un petit Android d'entrée de gamme : si c'est fluide dessus, c'est fluide partout.
- **Faire tester par un enfant et par un adulte.** Dix minutes à regarder un enfant de 8 ans, puis un adulte, sans les aider valent plus que toutes mes vérifications : où ils hésitent, ce qu'ils ne lisent pas, ce qui les ennuie, ce qui fait « bébé ».
- **Garder le programme du jour au centre.** C'est ce qui fait revenir. Tout ajout doit répondre à : « est-ce que ça aide à faire sa séance du jour ? »
- **Mesurer sans espionner.** Si on veut savoir ce qui marche, on compte en local (sur l'appareil) et on le montre au parent, sans rien envoyer ailleurs.
- **Petites versions.** Une idée par version, testée, puis publiée. C'est plus facile de revenir en arrière si un changement déplaît.

## Questions à trancher ensemble

1. **Pour quel âge exactement ?** Tranché : pour tout le monde, enfants et adultes. Ton neutre, niveaux nommés par ce qu'on apprend, jamais de classe ni d'âge à l'écran.
2. **Ajoute-t-on la division ?** Tranché : oui, comme 4e opération sur le bouton du milieu (lot C, fait en v78).
3. **Tables au-delà de 10 ?** Tranché : les tables de 11 et 12 en bonus (C7, v78) ; 13 à 15 restent « pour aller plus loin » ; les additions et soustractions vont jusqu'aux milliers.
4. **Jusqu'où va le jeu en ligne ?** Seulement des parties entre amis, ou aussi des classements et une classe pour l'enseignant (J5) ?
5. **Thème clair, sombre ou les deux au choix ?** Aujourd'hui il suit le téléphone (A6, I5).
6. **Qui est le « client » : l'enfant, le parent ou l'enseignant ?** L'espace parent et la classe (lot J) n'ont pas la même priorité selon la réponse.
7. **L'app reste-t-elle gratuite et sans pub pour toujours ?** Je le recommande ; cela écarte toute monnaie réelle dans la boutique du canard.
8. **PWA seulement, ou aussi l'App Store ?** Je recommande la PWA d'abord (gratuite, mises à jour immédiates) ; l'App Store coûte 99 $ par an et passe par la validation Apple (E8).
9. **Le homelab : quelle machine, quel nom de domaine, quelle exposition ?** Garder table.devanoux.fr ? Caddy avec un port ouvert, ou Cloudflare Tunnel sans port ouvert (F3) ?
10. **Notifications : oui ou non, et qui les règle ?** Je propose : coupées par défaut, activées par le parent, une par jour au plus (E4).
11. **Quel lot après le lot A ?** Ma recommandation : B (comprendre l'élève), parce que C et D s'appuient dessus.

## Mis de côté pour l'instant

Ces idées ne sont pas abandonnées : elles attendent que la priorité 1 soit finie.

- **Radeau et Mosaïque** : retirés du dépôt (A8, v73) ; on les retrouve dans l'historique git si l'envie revient.
- **Nouveaux jeux** : prévus dans le lot D, mais seulement après le lot A (tous les écrans au nouveau style) et le lot B (savoir quelle erreur viser).
- **Comptes avec mot de passe** : le pseudo suffit tant que le jeu en ligne reste entre amis ; à revoir avec la sauvegarde en ligne (F11).
- **Achats, pubs, abonnements** : hors périmètre.
- **Version tablette dédiée** : l'app doit rester correcte sur tablette, sans mise en page spéciale.
