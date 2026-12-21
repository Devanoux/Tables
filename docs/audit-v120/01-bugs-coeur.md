# Audit v120, agent 1 : les bugs du cœur

## 1. Note : 7 / 10

La séance du jour est solide : 224 journées simulées, 1 522 étapes, aucun blocage, aucune erreur JavaScript. Mais
l'app perd encore quelque chose dans des cas réels : la série à minuit, le résultat du test de départ, une leçon faite
avec deux onglets ouverts.

Aucun bug bloquant. 4 importants, 6 moyens, 6 mineurs.

## 2. Depuis v93

| Bug de l'audit v93 | État en v120 | Vérifié comment |
| --- | --- | --- |
| Séance bloquée si on retire une opération | corrigé | + retiré dans Réglages après une étape, « Continuer » ouvre la table de 2 |
| Progression perdue, téléphone plein | en partie | un bandeau prévient, mais la copie qu'il conseille est périmée (I4) |
| Minuit casse la série | en partie | corrigé pour les leçons, pas pour la course ni les jeux (I1) |
| « Tout effacer » depuis + | corrigé | test `audit-bugs` relancé seul |
| Résultat fantôme (Bulles, Le Phare) | corrigé | test `audit-bugs` relancé seul |
| Retour du navigateur | corrigé dans Chromium | leçon, feuille ouverte, retour d'un jeu ; pas vérifié sur iPhone |
| Premier lancement coupé | en partie | les questions reprennent, pas le test de départ (I2) |
| Petits textes | corrigés | « chevaux » a disparu, « jour de suite » s'accorde ; un nouveau : « +1 pièces » (m1) |

Régressé : rien de ce qui marchait en v93 n'est cassé. Mais la v120 a retiré de l'accueil la carte qui reproposait le
test de départ, ce qui rend I2 plus grave.

## 3. Ce qui est bien

- **La séance ne se bloque pas** (mesuré) : 14 joueurs, 16 jours chacun, 1 à 4 opérations, 5 à 20 minutes, 30 à 95 % de
  bonnes réponses, avec et sans chrono, leçons ratées puis passées, trous de 4 jours. Le coffre s'ouvre chaque jour, et
  aucun calcul ne sort des opérations choisies.
- **Les dates sont justes** aux changements d'heure (Paris, Santiago, Le Caire).
- **Longue absence** (16 mois) : l'app s'ouvre, la série affiche 0, la séance commence par des révisions.
- **Migration** d'une sauvegarde v1 : 7 × 8 et 8 × 7 fusionnés, leçons gardées.
- **Appuis très rapides** sur le pavé : ni double validation, ni calcul sauté.
- **Sans stockage du tout** : l'app s'ouvre et prévient.

## 4. Problèmes

Tous sont reproduits dans Chromium, sauf mention. Scripts : `/tmp/audit-1/` (a.js, b.js, c.js, d.js).

### Importants

**I1. Une course ou un jeu fini après minuit remet la série à 1.** `16-course.js:391` (`dayDone()` sans date) et
`lien-app.js` (`appDay`).
- Étapes : série de 12 jours, dernier jour joué la veille. Course ou Vrai ou faux commencés à 23 h 58, finis après
  minuit.
- Résultat : série à 1. Attendu : 13, comme pour une leçon.
- Correction : noter le jour de départ de la partie et le passer à `dayDone` et `appDay`. Effort : petit.

**I2. Quitter le test de départ fait tout recommencer au début.** `17c-bienvenue.js:241` (`S.onb` effacé avant le test).
- Étapes : premier lancement, « 12 × 7 » et « 356 + 478 » touchés, 2 calculs justes, puis fermer l'app ou toucher la croix.
- Résultat : l'œuf éclot, 0 leçon validée, la séance propose « Découverte · jusqu'à 10 ». Rien ne repropose le test, et
  le relancer depuis Réglages efface le niveau déclaré (`17c-bienvenue.js:360`).
- Correction : garder « test à finir » dans la sauvegarde, le reproposer à l'ouverture, et à la croix demander
  « Reprendre plus tard » ou « Commencer au début ». Effort : petit à moyen.

**I3. Avec deux onglets ouverts, une leçon finie peut disparaître.** `19-demarrage.js:4-15` et `save()` dans
`renderProgram` (`17-programme.js:842`).
- Étapes : l'app sur l'accueil dans un onglet, une Pratique finie dans l'autre.
- Résultat : 5 fois sur 6, l'écran dit « Leçon terminée » mais elle n'est enregistrée nulle part. L'onglet de l'accueil
  relit la sauvegarde à mi-chemin, puis réécrit l'ancienne. Avec un jeu dans l'autre onglet : 4 calculs perdus sur 25.
- Même cause : changer d'opération dans un onglet pendant une leçon dans l'autre valide une autre leçon. `L[Q.lesson]`
  désignait le défi de + ; il désigne ensuite la pratique de la table de 2.
- Correction : ne pas enregistrer quand on ne fait qu'afficher, garder l'identifiant de la leçon plutôt que son rang.
  Effort : moyen.

**I4. Téléphone plein : la copie de secours est périmée, sans le dire.** `09-progres.js`, `copyData` (lit le stockage,
pas la mémoire).
- Étapes : l'enregistrement échoue, le bandeau s'affiche, on garde une copie dans Réglages.
- Résultat : 99 pièces et 3 leçons à l'écran, 10 pièces et 2 leçons dans le fichier.
- Correction : mettre `JSON.stringify(S)` dans la copie. Effort : petit.

### Moyens

**M1. Séance à cheval sur minuit : la dernière étape ne se coche pas, le coffre est perdu.** `17-programme.js:1152` et
`:1125`. Leçon finie à 0 h 03 : 4 étapes sur 5, et « Finir la séance » lance une course de la séance du lendemain
(0 sur 6). Correction : laisser finir la séance commencée la veille. Effort : moyen.

**M2. « Le chrono me stresse » ne vaut pas pour la séance en cours.** `17c-bienvenue.js:318`. Réglé après une première
étape, l'étape suivante est quand même Canard Race, puis La Pêche ; aucun message ne dit « dès demain ». Correction :
remplacer ces étapes tout de suite. Effort : petit.

**M3. Horloge reculée ou voyage vers l'ouest.** `11-quiz.js:348`, `lien-app.js` (`appDay`), `04-sons.js:136`. Si le
dernier jour noté est dans le futur, l'accueil affiche une série de 0. Une leçon n'y change rien, un jeu remet la série
à 1. Vu avec un départ de Tokyo vers New York, et avec une date en avance d'un an (la série reste alors à 0 tant qu'on
ne fait que des leçons). Correction : une seule règle partagée, et un jour futur ramené à aujourd'hui. Effort : petit.

**M4. Une sauvegarde illisible est remplacée aussitôt par une vide.** `03-sauvegarde.js:9-13`. JSON coupé : premier
lancement, et l'ancien texte est déjà écrasé. Un champ abîmé (un calcul à `null`, une séance sans étapes) laisse
l'accueil sans bouton « Commencer ». Rare, mais sans retour. Correction : ranger le texte illisible sous une autre clé,
et vérifier la forme des champs. Effort : petit.

**M5. Relancer une course pendant le compte à rebours la fait partir deux fois.** `16-course.js:261`. Quitter à 1 s,
relancer 0,3 s après : départ au bout de 1,9 s, puis un second départ 1,3 s plus tard qui remet le chrono à zéro.
Correction : arrêter le minuteur dans `leaveRace`. Effort : petit.

**M6. Abandonner la course de la séance laisse la séance « en cours ».** `15-course-menu.js:207`. On arrive au menu de
la course, pas à l'accueil ; une course libre lancée de là finit sur « Partie suivante » et relance la séance.
Correction : retour à l'accueil, comme « Quitter » sur le podium. Effort : petit.

### Mineurs

- **m1.** « +1 pièces pour ton canard » au podium (`16-course.js:466`).
- **m2.** Quitter juste après une réponse n'annule pas la suite (`11-quiz.js:236` et `:247`) : l'écran de fin s'ouvre
  par-dessus l'accueil et la séance compte. Vu après un indice (1,1 s) et au test de départ (1,4 s).
- **m3.** Clavier : la touche Entrée gardée appuyée saute la correction ; la feuille « Quitter ? » n'arrête pas la saisie ;
  après « Annuler », Entrée valide et rouvre la feuille (`11-quiz.js:155`).
- **m4.** Une copie presque vide est acceptée et remplace tout (le texte dit bien « 0 leçon, 0 pièce »). La reprise efface
  avant d'écrire : si l'écriture échoue, le stockage reste vide. Le pseudo d'une copie n'est pas nettoyé, et le bilan
  l'affiche sans protection (`18-bilan.js:118`) : à passer par `esc`.
- **m5.** Le bilan du lundi peut s'ouvrir sur une course si on touche « Commencer » dans les 0,35 s
  (`18-bilan.js:108`). Forcé par script, difficile au doigt.
- **m6.** « Tout effacer » garde les étoiles du Phare et la progression de Clash, sans le dire.

## 5. Idées

- **Reprendre une leçon coupée** : un rechargement ramène à l'accueil et la leçon est à refaire. Garder la question en
  cours éviterait de perdre 2 à 3 minutes quand le téléphone ferme l'app. Effort : moyen.
- **Une copie automatique** de la veille sous une autre clé : elle répare M4 et une partie de I3. Effort : petit.
- **Une seule règle de série** pour l'app et les jeux (aujourd'hui `dayDone` et `appDay`) : I1 et M3 viennent de là.
- **Quatre tests à ajouter** : minuit en course et en jeu, test de départ fermé, deux onglets, date future.

## 6. Repartir de zéro ?

Non, pour cette partie. Le moteur de la séance a tenu dans tous les cas simulés, et presque chaque bug se corrige en
quelques lignes. Le vrai défaut de structure est la sauvegarde : un seul objet, modifié partout et réécrit en entier,
même pour un simple affichage. Un petit module qui lit, vérifie, fusionne et enregistre suffit.

## 7. Pas vérifié

- Un vrai iPhone : geste retour, app fermée par iOS, partage de la copie, stockage effacé par Safari.
- La mise à jour du service worker pendant que l'app est ouverte (lu dans le code seulement).
- La course en ligne et « à côté ».
- Une journée de séance entière jouée au doigt : les réponses étaient envoyées par script, et les parties de jeux
  simulées, pas jouées.
- Un vrai téléphone plein : l'erreur d'écriture était provoquée par script.
