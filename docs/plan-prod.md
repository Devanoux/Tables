# Tables du jour : plan pour passer en prod

On avance étape par étape. Chaque étape se termine par une version testée sur téléphone.
Ce qui est marqué **À décider** attend ton avis. Le reste, je peux le faire directement.

---

## 0. Déjà fait (sur la branche, pas encore sur `main`)

| Sujet              | Ce qui a changé                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sons               | Un seul moteur de sons pour les 4 pages. Le réglage « Son » est partagé par toute l'app (couper le son dans Clash le coupe partout). Le son revient après un passage en arrière-plan. Les petits « clics » au début des notes ont disparu. |
| Pseudos longs      | Accueil, Réglages, salon, podium, Clash et Radeau : un pseudo de 16 caractères ne déborde plus. Il est coupé par « … » ou passe à la ligne. Avant, « Devanoux » passait sous les pièces.                                                   |
| Salon de course    | Le bouton « Partager le code » était illisible (texte foncé sur fond foncé).                                                                                                                                                               |
| Carte de Clash     | Raccourcis 1-2-3-4 pour aller à un secteur. Le canard ne cache plus le numéro de sa case. Cadenas clair sur les secteurs fermés. Un seul nom par secteur : la fiche disait « Glacier du Givré » alors que la carte disait « Pics Glacés ». |
| Bandeau des pièces | Il est maintenant en bas, au-dessus des onglets, et ne cache plus les titres.                                                                                                                                                              |
| Mon canard         | Le conseil « Touche un habit » ne recouvre plus la grille.                                                                                                                                                                                 |
| Jeu en ligne       | Si le serveur ne répond pas ou plante, un message clair (« Le jeu en ligne fait une pause… ») remplace « Erreur 502 ».                                                                                                                     |
| Police             | Nunito est embarquée dans l'app : plus besoin de Google, elle s'affiche hors ligne.                                                                                                                                                        |
| Textes             | Plus de « streak » (on dit « série »). L'Entraînement cite tous les jeux. Le bouton Réglages en double dans Progrès est retiré, ainsi que l'encart « D'autres jeux arrivent bientôt ».                                                     |

Tous les tests passent : Clash (histoire, coop, en ligne, bot, arènes), Radeau solo et à deux, Bulles, Canard Race.

---

## 1. Incohérences qui restent

1. **Entraînement et Canard Race solo font doublon.** Les deux font réviser les tables, et la course ajoute juste le chrono. Voir la partie 6.
2. **Les niveaux de difficulté ont 3 vocabulaires.**
   - Clash : À ton rythme / Apprenti / Chevalier / Champion.
   - Radeau : Moussaillon / Matelot / Capitaine.
   - Course : Canetons / Colverts / Canards de course / Canard d'or.

   **À décider** : garder un vocabulaire par jeu (c'est l'ambiance de chaque jeu), ou une échelle commune affichée partout (par exemple 1 à 4 étoiles de difficulté, à côté du nom du jeu). Ma préférence : garder les noms, mais toujours avec la même petite jauge ●●○○.

3. **Trop de récompenses différentes** : pièces, étoiles Clash, trophées Radeau, records de course, série de jours. Chacune est logique seule, mais rien ne les relie. Voir la partie 3.
4. **Progrès est pauvre** : une grille, une semaine et deux chiffres. Voir la partie 5.
5. **Le retour depuis un jeu** se fait par un lien « Jeux » en haut à gauche, et chaque jeu a ses propres boutons « Retour » internes. C'est correct, mais il manque une règle commune : la flèche « ‹ » ramène toujours à l'écran précédent, et la croix « × » quitte une partie en cours.

---

## 2. Étapes vers la prod (dans l'ordre)

| #   | Étape                                                                                  | Pourquoi                                | Taille                        |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------- |
| 1   | Mettre la branche sur `main`                                                           | Les corrections ci-dessus               | Petit, j'attends ton feu vert |
| 2   | Script qui monte la version, code serveur commun aux 3 jeux en ligne                   | Fiabilité en ligne                      | Petit                         |
| 3   | Tests dans le dépôt (`npm test` lance tout)                                            | Ne plus rien casser                     | Moyen                         |
| 4   | Économie unique et boutique (partie 3)                                                 | Cœur de la motivation                   | Moyen                         |
| 5   | Objectifs du jour et coffre (partie 4)                                                 | Revenir chaque jour                     | Moyen                         |
| 6   | Progrès refait (partie 5)                                                              | Voir qu'on avance                       | Moyen                         |
| 7   | Entraînement / Course repensés (partie 6)                                              | Supprimer le doublon                    | Moyen                         |
| 8   | Espace parent (code à 4 chiffres)                                                      | Rassurer les parents, régler les tables | Moyen                         |
| 9   | Passe finale : toutes tailles d'écran, mode sombre, accessibilité, temps de chargement | Qualité prod                            | Petit                         |

---

## 3. Une seule monnaie pour toute l'app

Les pièces sont **déjà** communes : parcours, entraînement, Clash, Radeau, Bulles et Course remplissent le même porte-monnaie. Il manque surtout **des choses intéressantes à acheter** et **des règles claires pour gagner**.

**Gagner (à afficher pareil partout, avec le même bandeau « +N pièces »)**

- 1 pièce par bonne réponse du premier coup (déjà en place).
- Bonus fin de partie : victoire, sans-faute, record battu.
- Objectifs du jour et coffre (partie 4).
- Calcul maîtrisé : +2 (déjà en place).

**Dépenser : une boutique unique « Mon canard » avec 3 rayons**

1. **Look du canard** (existe déjà) : couleurs, chapeaux, visages, accessoires.
2. **Améliorations de jeu**. On les achète une fois, elles servent dans un jeu :
   - Radeau : coque, rame, bouée, longue-vue (existe déjà dans le Radeau, à montrer aussi dans la boutique) ;
   - Clash : dos de cartes et skins de châteaux (purement visuels, pour ne pas fausser les parties en ligne) ;
   - Course : sillage du canard (bulles, étoiles, arc-en-ciel) ;
   - Bulles : thème du fond.
3. **Le nid du canard** (idée à discuter) : une petite île à décorer avec les pièces (cabane, palmier, drapeau…). Ça donne une raison de garder ses pièces et de montrer son île aux amis.

**Règle importante** : rien qu'on achète ne doit rendre les calculs plus faciles. Les achats changent le look ou le confort, jamais la réponse.

**À décider** : rayon 2 seulement, ou rayons 2 et 3 (le nid demande plus de travail mais motive beaucoup).

---

## 4. Revenir chaque jour : la liste

Par ordre d'effet sur la motivation, du plus fort au plus faible :

1. **3 objectifs du jour**, sur l'accueil. Exemples : « Finis une leçon », « 20 bonnes réponses dans un jeu », « Révise 5 erreurs ». Chacun donne des pièces, et les 3 ensemble ouvrent le **coffre du jour**, qui contient des pièces et parfois un habit rare.
2. **La série de jours qui récompense.** À 3, 7, 14 et 30 jours : un cadeau, comme un habit exclusif « série ».
   - Un **glaçon de série** qui protège un jour raté. On l'achète avec des pièces ou on le gagne une fois par semaine.
3. **Le canard qui réagit.** Il est content quand on revient, il s'ennuie un peu après 2 jours sans jouer. On reste gentil, jamais culpabilisant.
4. **Défi de la semaine** dans un jeu tournant, par exemple « Cette semaine : bats 3 boss Clash ». Grosse récompense.
5. **Notifications douces** (PWA, si le parent accepte) : « Ton canard t'attend pour le coffre du jour ! ».
6. **Ligue d'amis** (plus tard, avec le serveur) : classement de la semaine entre amis, en pièces gagnées.

Je recommande de commencer par **1 et 2**, qui ont le plus d'effet pour peu de travail.

---

## 5. Rendre Progrès vraiment intéressant

Aujourd'hui, Progrès est un tableau de chiffres. L'idée est d'en faire **la page des fiertés** :

- **En haut, le niveau du joueur.** Une barre d'expérience nourrie par les calculs maîtrisés, du genre « Niveau 7 · Canard explorateur ». On monte de niveau, avec un titre et un petit cadeau.
- **Les tables sous forme de badges.** Chaque table de 1 à 15 devient une médaille bronze → argent → or selon la maîtrise. On voit tout d'un coup d'œil, c'est plus parlant que la grille 15×15. La grille reste accessible en touchant « Voir le détail ».
- **Avant / après** : « Il y a 2 semaines, tu mettais 6 s pour 7×8. Maintenant 2 s ! ». C'est le plus motivant pour un enfant.
- **Les records de tous les jeux** au même endroit : meilleur temps à la course, étoiles Clash, trophées Radeau, meilleur score Bulles.
- **La semaine** en petites flammes, qui reprend la série de jours.
- **Collection** : habits gagnés sur le total (« 23/60 »), boss battus, trophées.

---

## 6. Entraînement et Canard Race : arrêter le doublon

Le problème : « réviser une table » existe dans les deux.

**Proposition**

- **Entraînement = la salle de sport.** On y vient pour progresser, sans pression.
  - **Mes erreurs** (existe) : les calculs ratés partout reviennent ici.
  - **Révision espacée** : les calculs à revoir aujourd'hui, comme des cartes mémoire.
  - **Une table à fond** (remplace « Réviser une table ») : découverte, astuces et exercices de plus en plus durs, jusqu'à la médaille d'or de la table.
  - **Défis courts**, chacun avec une mécanique propre :
    - « Le calcul à trous » : 7 × ? = 56 ;
    - « Vrai ou faux express » ;
    - « Les divisions » : 56 ÷ 8 (aujourd'hui peu travaillé) ;
    - « Le mur » : 10 calculs, une seule erreur permise.
- **Canard Race = le jeu de vitesse.** On n'y choisit plus une table pour réviser. On y va pour battre son fantôme, les bots ou les amis, sur un mélange de ce qu'on sait déjà. La course **ne propose plus de choisir les tables en solo**. Elle prend les calculs maîtrisés ou en cours, pour mesurer la vitesse et non l'apprentissage. En ligne, l'hôte peut toujours choisir.

Résultat : Entraînement pour apprendre, Course pour aller vite. Plus de doublon.

**À décider** : garder ou non le choix des tables en solo dans la course.

---

## 7. Navigation et direction artistique

- **4 onglets, chacun avec un rôle clair** :
  - Parcours (apprendre) ;
  - Entraînement (progresser) ;
  - Jeux (s'amuser) ;
  - Progrès (être fier).

  « Mon canard » est accessible depuis les pièces et le canard en haut, partout.

- **Le haut de l'écran est le même partout** : canard, pièces, série et réglages. Aujourd'hui, seul l'accueil l'a.
- **Une règle de couleurs par rôle** : jaune = action principale, bleu = navigation, violet = histoire/boss, vert = réussite. C'est déjà presque le cas ; il reste à harmoniser les boutons des jeux.
- **Transitions** : un petit glissement entre les écrans, et le canard qui « saute » vers un jeu quand on l'ouvre. Ça donne une impression d'app unique et non de 4 pages séparées.
- **Une seule forme pour les petites fenêtres** (fiche niveau Clash, salon, résultats) : même arrondi, même bouton de fermeture.

---

## Questions pour toi (quand tu reviens)

1. On met la branche actuelle sur `main` ?
2. Économie : boutique avec améliorations de jeu seulement, ou aussi le « nid » à décorer ?
3. On commence la motivation par « 3 objectifs du jour + coffre » ?
4. Canard Race solo : on retire le choix des tables ?
5. Difficultés : on garde les noms de chaque jeu avec une jauge commune ●●○○ ?
