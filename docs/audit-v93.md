# Audit de Tables du jour (v93)

17 décembre 2026 · Devan

## En bref

**6,5/10 : l’app est belle, solide et juste dans ses calculs, mais elle freine ceux qui jouent beaucoup et paie trop facilement.** Le plus urgent n’est pas d’ajouter un jeu, c’est de débloquer la progression.

À faire d’abord, dans cet ordre :

1. **Débloquer les leçons.** Les jeux libres posent des tables jamais apprises, tu les rates, et ces ratés ferment la leçon suivante.
2. **Corriger les bugs qui font perdre quelque chose** : séance bloquée, série cassée à minuit, progression sans copie.
3. **Remplir le temps demandé.** Réglée sur 15 minutes, la séance en annonce 8 ou 9 et en dure environ 5.
4. **Refaire l’argent.** Toute la boutique s’achète en 3 semaines environ, avec la seule séance du jour.
5. **Revoir La Pêche.** Une fois sur quatre, un des deux bons poissons est hors de l’écran.

| Partie | Note |
| --- | --- |
| Design | 7 |
| Solidité, bugs | 7 |
| Organisation du projet | 7 |
| Les jeux | 5 à 7,5 |
| Parcours mixte | 5,5 |
| Programme du jour | 5 |
| Argent | 3 |

Les notes sont des avis. Les mesures viennent de joueurs simulés sur la version 93, pas de tes données, et rien n’a été essayé sur un vrai iPhone.

## Ce qui est bien

- **Les calculs sont justes** : environ 245 000 questions générées dans les cinq jeux de réflexion, aucune erreur.
- **La mémoire par calcul fonctionne** : un calcul su revient après 1, 2, 4, 9, 18 puis 36 jours.
- **Tu tapes la réponse** dans 65 % des cas au lieu de la choisir, ce qui aide à retenir.
- **L’éclosion de l’œuf et le canard** donnent son caractère à l’app.
- **Le Phare** est le meilleur jeu (7,5/10) : un vrai but et aucun temps mort.
- **La technique tient** : 19 tests sur 19 passent, l’app entière pèse 555 Ko compressés, et rien ne déborde en largeur sur 6 tailles d’écran.

## Programme du jour

Le fond est bon pour apprendre, mais la séance ne respecte pas le temps demandé et se bloque trop vite.

### Le temps

| Tu demandes | L’app annonce | Durée réelle estimée |
| --- | --- | --- |
| 5 min | 4,6 min | 2,5 min |
| 10 min | 8,3 min | 4,7 min |
| 15 min | 9 min | 5,2 min |
| 20 min | 10,9 min | 6,3 min |

Ces moyennes sont celles d’un joueur simulé qui répond en 3 secondes, en multiplication. Le code enlève des étapes quand c’est trop long, mais n’en ajoute jamais à 15 minutes (`17-programme.js:276`).

![Réglage sur 15 minutes, séance annoncée à 8 minutes, et course qui demande 4 × 9 après la seule table de 1](audit-v93/1-temps.webp)

### L’apprentissage

- **Des tables jamais apprises.** Après la seule table de 1, Canard Race en libre demande 4 × 9 ou 8 × 7.
- **Trois ratés ferment la leçon suivante** : la séance du jour ne propose plus la nouvelle table. À dix ratés, elle propose un rattrapage à la place. Un joueur simulé qui suit seulement la séance et ajoute 45 minutes de course par jour n’atteint jamais la table de 2 en 60 jours. La leçon reste ouverte dans le parcours, mais rien ne le dit.
- **Un premier jour ennuyeux.** Avec « Je débute », × seul et 10 minutes : 36 calculs, tous dans la table de 1.
- **À 5 minutes, aucune révision** les jours de nouvelle table.
- **Une seule faute efface presque tout** : un calcul su pour 180 jours retombe à moins d’un jour.
- **Une étape se coche avec une seule bonne réponse** dans Bulles et La Pêche, alors qu’elle annonce 14 calculs.

### Ce que je propose

Des étapes plus longues, pas plus nombreuses, en minutes réelles :

| Étape | 5 | 10 | 15 | 20 |
| --- | --- | --- | --- | --- |
| Révisions | 1,5 | 2 | 2,5 | 3 |
| Leçon, ou ce qui bloque | 1,5 | 2,5 | 2,5 | 2,5 |
| Jeu sur la table du moment | 1,5 | 1,5 | 1,5 | 1,5 |
| Atelier | – | 1 | 1,5 | 2 |
| Mélange des anciennes | – | – | 2,5 | 4,5 |
| Erreurs du jour | 0,5 | 1 | 1 | 1,5 |
| Jeu du jour | – | 2 | 3,5 | 5 |

Avec ça : jeux libres limités aux tables vues, une seule leçon pour la table de 1, et une leçon qui ne reste jamais fermée plus de 3 jours. Ce déroulé est un avis à tester : un premier prototype remplissait mieux le temps, mais faisait 10 étapes et ne faisait pas mieux retenir.

## Parcours mixte

**Oui, mélanger a un sens : garde le principe, change l’ordre et le blocage.** La division fait retravailler les multiplications, et les astuces des tables ont besoin de l’addition.

- **Une opération en bloque une autre.** Trois additions ratées ferment la table de 3, et l’atelier « ce qui bloque » propose alors seulement des multiplications.
- **La division arrive tard.** Elle commence à la 27e étape sur 45, longtemps après les premières tables.
- **Les niveaux sont déséquilibrés** : 2, 11, 15, 8 et 9 étapes.
- **× 10 arrive après × 9**, alors que les astuces de × 5 et × 9 s’en servent. Tu l’avais déplacée exprès en version 78 : à toi de trancher.
- **Le test de départ se trompe dans les deux sens.** Avec les 4 opérations, une table ratée est validée dans 20 % des tests simulés ; à l’inverse, une seule faute de frappe peut renvoyer au niveau 1.
- **Avec × seul, la progression est fausse** : « 0 étape sur 15 » alors que 5 te concernent.

Le nouvel ordre donne 9 étapes par niveau et place chaque division peu après ses tables. Son prix : × 7 passe de la 17e à la 29e étape. Pour apprendre seulement les tables, × seul reste le meilleur choix.

![Les 45 étapes du parcours mixte, ordre actuel et ordre proposé](audit-v93/12-ordre.webp)

Pour débloquer, il faut corriger ensemble la porte et le rattrapage, sinon le second bloque à la place de la première. Et pour une division, il faut aussi compter les ratés de ses tables.

## Argent

**Tu as raison, c’est trop facile : l’app paie la quantité, pas ce que tu retiens.** Un calcul su par cœur ne compte que pour 1 % des gains, le coffre du jour pour presque la moitié.

- **Faille principale** : refaire la table de 1 en boucle donne 15 pièces en une vingtaine de secondes, sans limite.
- **Coffre repris le même jour** : rater exprès le test de départ recrée une séance, donc un deuxième coffre.
- **Le hasard paie** : Vrai ou faux joué à pile ou face a donné 8 pièces en 24 secondes.
- **8 habits sont impossibles à gagner** : la boutique renvoie vers le mode histoire de Clash, dont le bouton est caché.

### Le nouveau barème

| Ce qui rapporte | Pièces | Limite |
| --- | --- | --- |
| Calcul su par cœur | 5 | une fois par calcul |
| Calcul revu au bon moment | 1 | 10 par jour |
| Calculs différents réussis | 1 pour 4 | 12 par jour |
| Leçon réussie | 5 | une fois par leçon |
| Jeu différent | 2 | 2 jeux par jour |
| Séance finie | 10, plus 5 au maximum pour la série | une fois par jour |
| Bilan de la semaine | 10 | dès 3 jours joués |

Les tables de 1 et de 10 rapportent 1 au lieu de 5. Rien pour les records, la vitesse ou les victoires.

### Ce que ça change

| Joueur simulé, tous les jours | Tout acheter aujourd’hui | Avec le nouveau |
| --- | --- | --- |
| Séance seule | 19 jours | 184 jours |
| Séance et 2 parties | 16 jours | 156 jours |
| 45 minutes de jeu | 6 jours | 132 jours |

Au-delà de 60 jours, les durées sont prolongées par calcul. Refait à la main, le 19 devient 22 ou 23 : l’ordre de grandeur tient.

- **Prix** : 40, 100, 180 et 320 pièces, 700 pour l’arc-en-ciel, 1 000 pour l’or. La boutique passe de 1 775 à 6 000 pièces, et le premier habit s’achète dès le 2e jour.
- **Tes pièces actuelles** : habits gardés, pièces multipliées par 3 jusqu’à 600.
- **Un rayon « À mériter »**, sans prix, pour les habits qui prouvent que tu sais. Les 8 habits impossibles peuvent y aller.

![Maquettes : les pièces expliquées en fin de leçon, et le rayon À mériter](audit-v93/4-argent.webp)

## Les jeux

Garde tous les jeux, n’en ajoute pas tout de suite : plusieurs ont un défaut simple à corriger.

| Jeu | Note | À changer en premier |
| --- | --- | --- |
| Le Phare | 7,5 | Reconnaître une retenue oubliée : aujourd’hui, jamais |
| Rectangles | 7 | Afficher le calcul visé, laisser choisir la coupe |
| Bulles | 7 | Plus de pièges proches de la réponse |
| Clash | 6,5 | Un bot stable pendant la partie |
| La Pêche | 6 | Les deux bons poissons toujours visibles |
| Canard Race | 6 | Un adversaire réglé sur ta vitesse |
| Vrai ou faux | 6 | Ne plus récompenser le hasard |
| Le mur | 5,5 | Moins de nombres déjà posés |
| Nombre caché | 5 | Environ 5 secondes d’attente par question |

### La vitesse des poissons

**Les poissons vont trop lentement, pas trop vite.** Le maximum demande 24 bonnes réponses ; un joueur moyen simulé en fait 10 ou 11 et ne le voit jamais. Et il perd 10 à 13 secondes sur une partie à attendre qu’un poisson revienne.

| Réglage | Aujourd’hui | Proposé |
| --- | --- | --- |
| Départ | 26 px/s | 43 px/s |
| Maximum | 62 px/s | 94 px/s |
| Tailles | une seule | gros lents, petits rapides |
| Bonne réponse rapide | monte avec le score | accélère plus |
| Erreur | aucun effet | ralentit |
| Partie suivante | repart de zéro | repart à 60 % |

En simulation, la paire cachée passe de 26 % à 2 % des questions, et l’attente de 10 à 3 secondes. La vitesse doit suivre la largeur de l’écran. À essayer au doigt avant de valider.

![La Pêche aujourd'hui, avec le 12 de 7 × 12 hors de l'écran, et la maquette avec gros et petits poissons](audit-v93/3-peche.webp)

### Les autres points importants

- **On peut deviner sans pénalité** dans Rectangles, Le nombre caché et Le Phare : une mauvaise réponse ne compte pas tant qu’on ne valide pas. L’app croit alors que tu sais.
- **Clash « À ton rythme »**, le choix par défaut, est trop dur : à 3 secondes par calcul, un joueur simulé gagne 21 à 35 % des parties. Son niveau varie pendant la partie ; figé, on arrive autour de 50 %.
- **Après une erreur, la bonne réponse s’affiche en rouge** dans trois jeux. Mieux : la tienne barrée, la bonne en vert.

## Design

L’app est propre et cohérente, en clair comme en sombre, mais l’accueil ne montre pas où tu en es.

- **L’accueil s’ouvre sur la table de 1**, même pour un joueur avancé : la leçon en cours est 3 à 7 écrans plus bas. Replier les tables finies sur une ligne règle le problème.
- **Trop de mots pour « réviser »** : échauffement, révisions, rattrapage, renfort, consolidation, mélange, atelier. Quatre verbes suffisent : Apprendre, Réviser, T’entraîner, Jouer.
- **Le bouton × du milieu** ressemble à « Fermer » et change l’opération sans demander. Un toucher devrait ouvrir la liste des opérations.
- **Sur un petit iPhone**, déplier les étapes fait passer « Commencer » sous la barre du bas.
- **Certaines zones à toucher sont trop petites** : 27 à 40 px, contre 44 dans ta propre règle.

![L'accueil d'un joueur avancé aujourd'hui, et la maquette avec les tables finies repliées](audit-v93/2-accueil.webp)

## Bugs

Tous ont été reproduits dans l’app, sauf mention.

| Bug | Ce qui se passe | Où |
| --- | --- | --- |
| Séance bloquée | Tu enlèves une opération en pleine séance : « Continuer » ne fait plus rien jusqu’au lendemain | `17-programme.js:555` |
| Progression perdue | Si le téléphone est plein, rien n’est enregistré et rien ne te prévient | `03-sauvegarde.js:42` |
| Minuit | Une séance commencée à 23 h 57 et finie après minuit casse la série | `11-quiz.js:266` |
| Tout effacer depuis + | Le bouton dit « Plus », le parcours montre les tables | `09-progres.js:103` |
| Résultat fantôme | Dans Bulles et Le Phare, relancer trop vite affiche la fin de la partie d’avant | `bulles.js:703`, `phare.js:476` |
| Retour du navigateur | On sort d’une leçon sans question ; à vérifier sur iPhone | aucun historique |
| Premier lancement coupé | Fermer l’app après le pseudo saute toutes les autres questions | `19-demarrage.js:34` |
| Petits textes | « 1 jours de suite », « chevaux prêts » dans le salon | `index.html:377`, `15-course-menu.js:157` |

![Séance bloquée après un changement d'opérations, et résultat de la partie d'avant dans Le Phare](audit-v93/10-bugs.webp)

## Idées d’ajout

Toutes les images marquées « Maquette » sont des essais : chiffres et prénoms inventés, rien n’est dans ton app.

### Le retour du soir et Quelle opération ?

- **Le retour du soir** (petit travail) : dès 17 h, une minute pour reprendre les calculs ratés le matin. Sans pièces, et rien si tout était juste.
- **Quelle opération ?** (travail moyen) : une petite situation, tu choisis l’opération, puis tu calcules. C’est le plus gros manque : on peut savoir 42 ÷ 6 sans savoir quand diviser.

![Maquettes : Le retour du soir et Quelle opération](audit-v93/5-idees.webp)

### Le test témoin et Chacun ses calculs

- **Le test témoin** (travail moyen) : les mêmes 20 calculs au départ, puis 1, 2 et 6 mois après. Commence à enregistrer les réponses de départ maintenant, sinon elles seront perdues.
- **Chacun ses calculs** (travail moyen) : en ligne, chaque joueur reçoit des calculs à son niveau, pour que le plus avancé ne gagne pas toujours.

![Maquettes : Le test témoin et Chacun ses calculs](audit-v93/6-idees.webp)

### Clash et Canard Race

- **Cartes fragiles** : réussir un calcul qui t’a déjà piégé donne plus de force à ton soldat.
- **Course à ton rythme** : des adversaires réglés sur ta vitesse du moment.

![Maquettes : cartes fragiles dans Clash et Course à ton rythme](audit-v93/7-idees.webp)

### Rectangles et Le mur

- **Coupe au choix** : le calcul visé est affiché et tu décides où couper.
- **Le mur nu** : un niveau 2 avec très peu de nombres déjà posés.

![Rectangles après une erreur aujourd'hui, et maquette avec la coupe au choix](audit-v93/8-jeux.webp)

![Le mur aujourd'hui, et maquette du mur nu](audit-v93/9-mur.webp)

### À éviter

- Un classement de la semaine : il récompense la quantité et décourage les derniers.
- Des cœurs perdus à chaque erreur : ils arrêtent ceux qui ont le plus besoin de s’entraîner.
- Un canard qui discute avec une IA : coût, réseau, réponses parfois fausses.

## Organisation du projet

Le projet est mieux tenu que la plupart des projets perso : documentation à jour, tests, code rangé par page. Ne le réécris pas en React ou TypeScript, tu n’y gagnerais presque rien.

- **Des vérifications automatiques à chaque envoi** (GitHub Actions) : tests et ESLint. ESLint trouve en quelques secondes une erreur que tes tests ratent, la touche 5 du clavier dans Clash.
- **Moins de copier-coller** : 70 % du CSS des 7 petits jeux est recopié. Un fichier commun, un jeu à la fois.
- **Le code du serveur est à part, sur la branche `server`.** Ajoute-lui des tests, et corrige le cahier des charges, qui le dit encore « hors du dépôt ».
- **Une copie de la progression** à garder et à reprendre, dans Réglages.
- **Le compte en ligne créé à la première partie en ligne.** Aujourd’hui, le pseudo part au serveur dès le premier écran.

![Maquettes : garder et reprendre une copie de sa progression](audit-v93/11-copie.webp)

## Plan de travail

Une ligne par version publiée, dans l’ordre :

- [x] Débloquer les leçons (v94) : jeux libres limités aux tables vues, porte et rattrapage par opération, atelier sur les bons calculs
- [x] Corriger la séance bloquée (v94), minuit, « Tout effacer » et les résultats fantômes, avec un test pour chacun
- [x] Ajouter la copie de la progression (v95) et l’alerte si rien ne s’enregistre
- [x] Refaire la première semaine (v96) : table de 1 en une leçon, test de départ, premier lancement coupé
- [x] Passer au nouvel argent (v97) : barème, prix et reprise des pièces
- [x] Remplir vraiment le temps demandé (v98)
- [x] La Pêche : paire visible et nouvelle vitesse (v99)
- [x] Accueil : tables finies repliées, quatre verbes, bouton du milieu (v100)
- [x] Les jeux : réponse devinée, hasard, bot de Clash, rythme du Nombre caché (v101)
- [x] Nouvel ordre du parcours mixte (v102 ; × 10 essayée avant × 5 en v104, retirée en v105 : les tables restent dans l'ordre)
- [x] Première idée : le retour du soir (v103)

## À décider

- ~~Faut-il mettre × 10 avant × 5 et × 9, au prix de × 7 plus tard ?~~ Non : les tables restent dans l'ordre, de 1 à 10 (v105).
- Le mode histoire de Clash revient-il, ou reste-t-il caché ?
- Le barème d’argent te convient-il, ou le veux-tu plus dur ? Une version stricte demande 350 jours avec la séance seule.
