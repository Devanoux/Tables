# Audit v120, agent 2 : les bugs des jeux

## 1. Note : 6,5 / 10

Les calculs sont justes : environ 460 000 questions et étapes relues, aucune réponse fausse. Mais les jeux posent
encore des tables jamais apprises, Le Phare peut offrir ou perdre une victoire, et un schéma montre un résultat faux.

Aucun bug bloquant. 5 importants, 6 moyens, 5 mineurs.

Méthode : Chromium tactile (vrais touchers Playwright), 390 × 844 sauf mention. Tout ce qui dépend du navigateur est
**à confirmer sur iPhone**. Scripts et captures : `/tmp/audit-2/`.

## 2. Depuis v93

| Point de l'audit v93 | État en v120 | Vérifié comment |
| --- | --- | --- |
| Calculs justes | toujours vrai | questions relues par un script indépendant |
| Tables jamais apprises en jeu libre | en partie | corrigé dans 5 jeux et la course ; reste Clash, Le mur, La Pêche (I2) |
| Fin de partie qui s'affiche sur la suivante | en partie | corrigé dans Bulles ; reste Le Phare (I1) et Clash (M1) |
| Bons poissons hors de l'écran | non remesuré | une partie jouée sans blocage |
| Deviner sans pénalité | corrigé | la réponse se valide au nombre de chiffres attendu |
| Étape cochée avec une seule bonne réponse | changé exprès | une partie finie compte ; mais 0 bonne réponse bloque le jeu du jour (M4) |

Régressé : rien trouvé.

## 3. Ce qui est bien

- **Questions** (mesuré) : 4 avancements (0 leçon, 3 unités, la moitié, tout), chaque opération, chaque niveau. Aucune
  réponse fausse, aucune question sans réponse, jamais deux bulles justes, jamais une brique sans place.
- **Vrai ou faux** : 38 400 cartes, aucun « piège » qui soit juste, 5 à 7 pièges par partie, explications justes.
- **La séance** : les 9 jeux joués en entier au doigt. Score, pièces, série et mémoire enregistrés une seule fois, étape
  cochée quand il faut, « Étape suivante » visible et ouvre la suite.
- **Quitter et relancer** pendant une attente : rien ne passe d'une partie à l'autre dans Vrai ou faux, Le nombre caché,
  Le mur, Quelle opération ? et La chasse.
- **Le défaut « le bouton arrive sous le doigt » des leçons** (toucher validé, puis `click` sur le nouveau bouton) :
  absent des pavés des jeux, de la course et de Clash. Une forme plus lente existe en fin de partie (I3).
- **Bulles et La Pêche** : leur temps s'arrête quand l'app est suspendue (8 s dehors, 0,3 s perdue).

## 4. Problèmes

### Importants

**I1. Le Phare : une attente de la partie d'avant agit sur la suivante.** `phare.js:434`, `:467`, `:470` (`setTimeout`
au lieu de `gLater`).
- 5e calcul fini, retour au menu tout de suite, « Allumer le phare » : « Le phare brille fort ! », 3 étoiles, phare 2
  ouvert, 2 pièces, avec **0 étape juste** (capture `phare-c.png`).
- Même chose en restant au menu : la partie gagnée n'est **pas enregistrée** (ni étoiles, ni série) et une erreur
  JavaScript se produit.
- Quitter après une erreur puis relancer : la 1re étape se remplit seule, marquée juste.
- Correction : `gLater` aux trois endroits, et enregistrer la victoire dès le 5e calcul. Petit.

**I2. Des tables jamais apprises sont encore posées, et leurs erreurs vont dans Réviser.**

| Jeu | Mesuré, joueur au début (tables 2 et 3) | Où |
| --- | --- | --- |
| Clash | 57 % des paires de cartes (53 % sans leçon, 13 % à mi-parcours) | `02-sauvegarde.js:55` |
| La Pêche, ALL IN, une table vue | 42 calculs sur 63 | `peche.js:275`, moins de 4 calculs jouables : toutes les tables |
| Le mur | une ligne sur trois : la table de 4 | `mur.js:89` |
| Quelle opération ?, niveau 1 | 15 à 18 % des étapes (tables de 4, 5 et 10) ; annoncé dans le menu | `operation.js`, `tabPair` |
| Rectangles, niveau 2 choisi à la main | 10 à 13 % des étapes | `bigRound` |

- Dans La Pêche, 31 erreurs forcées sur 480 sont notées sur une paire jamais apprise (16 : cible 2 × 8, noté 4 × 4).
  Dans La chasse, essayer 7 × 9 pour 27 note une erreur sur 7 × 9. Vérifié : 7 × 9 apparaît ensuite dans Réviser.
- Correction : cartes de Clash tirées dans les tables vues ; compléter La Pêche avec `seenTabs` ; ne pas noter une erreur
  sur un calcul jamais vu. Petit à moyen.

**I3. Fin de Bulles et de La Pêche : les boutons arrivent sous le doigt.** `bulles.js` et `peche.js`, `finish`.
- L'écran de fin glisse 0,9 s après le temps écoulé, avec ses boutons dans la zone où l'on tape.
- Mesuré : un doigt simulé qui continue (un toucher toutes les 0,2 s, au hasard) quitte l'écran de fin dans 4 essais sur
  4, 1,0 et 1,6 s après son arrivée dans les deux essais chronométrés. Le score n'est pas lu ; dans la séance, on part
  à l'étape suivante. Une vraie personne s'arrête peut-être avant : à essayer.
- Correction : boutons inactifs pendant 0,8 s après l'affichage. Petit.

**I4. Quelle opération ? : un schéma faux.** `operation.js:170`.
- 16 œufs en boîtes de 8 : le schéma montre 8, 8, « … », 8, et écrit dessous « 2 paquets de 8 » (`op-16-8.png`).
- Mesuré : 19 % des divisions « en paquets » au niveau 1, 11 % au niveau 2. Avec 3 paquets (21 % et 10 %), le « … » est
  aussi de trop. Le jeu sert justement à comprendre ce schéma.
- Correction : jusqu'à 3 paquets, dessiner le bon nombre. Petit.

**I5. Téléphone couché ou très petit écran : la touche 0 est hors de l'écran, sans défilement.**
- En 667 × 375 et 844 × 390 : 0, ✓ et ⌫ invisibles ou coupés dans Le Phare, Rectangles, Le nombre caché et Quelle
  opération ? ; un résultat comme 80 ne peut pas se taper. En 320 × 568 : Rectangles seulement, coupé.
- Le manifeste demande le portrait ; je n'ai pas vérifié si l'iPhone le respecte.
- Correction : en paysage, pavé à droite du dessin, ou message « Tourne ton téléphone » ; laisser défiler. Moyen.

### Moyens

**M1. Clash : l'écran de fin peut s'afficher sur la partie suivante.** `06-simulation.js:323`. Partie finie, Pause puis
« Abandonner » dans les 1,3 s : « Égalité » s'ouvre par-dessus le menu et compte la partie de démonstration. Si l'on a
relancé, la nouvelle partie s'arrête au bout d'une seconde. Refait au doigt. Correction : vérifier que `G` n'a pas
changé. Petit.

**M2. Double toucher sur « Jouer » : le jeu répond à ta place.** Deuxième toucher 120 à 400 ms après, dans les deux
tailles d'écran. Vrai ou faux répond à la 1re carte, Quelle opération ? choisit une opération, La chasse prend un
nombre, trois autres jeux tapent un 0. Aussi sur « Rejouer » dans les trois premiers. Une erreur peut être notée.
Correction : ignorer les touchers pendant 0,5 s au départ. Petit.

**M3. Passer dans une autre app fausse la mesure.** Suspension simulée.
- Canard Race : 15 s dehors comptent dans le chrono et dans le record ; les autres canards, eux, attendent : on gagne
  avec un temps faux (`16-course.js:385`).
- Bulles, Vrai ou faux, Le nombre caché : la réponse suivante est notée « juste mais lente ».
- Correction : retirer le temps passé hors de l'écran. Petit.

**M4. Jeu du jour fini avec 0 bonne réponse : la séance tourne en rond.** `bulles.js:705`, `peche.js:787`. « Étape
suivante » rouvre le même jeu, 2 fois sur 2 (Bulles). Le README dit que la partie compte quel que soit le score. Et une
partie sans aucune bonne réponse rapporte 2 pièces. Correction : toujours appeler `appDay`, payer à partir d'une
réponse juste. Petit.

**M5. « Ces calculs reviendront dans tes révisions » : souvent faux.** Rectangles niveau 3, tout faux : 18 calculs
listés, 1 seul noté. La chasse, tout à l'indice : 9 listés, 1 noté. Même cause dans Le nombre caché aux niveaux 2 et 3
(lu dans le code). Correction : ne le dire que pour les calculs notés, et noter un calcul donné par l'indice. Petit.

**M6. Le mur ne joue pas tous les calculs de la séance.** 12 calculs confiés : 7 posés en moyenne ; avec 4 calculs des
tables de 11 et 12 : aucun, et l'étape sera quand même cochée (lu dans le code). Correction : choisir ce jeu seulement
si ses 3 lignes suffisent. Petit.

### Mineurs

- **m1.** Rectangles (÷) : quitter pendant que le rectangle tourne puis relancer montre l'ancien dessin (10 × 6 pour
  8 ÷ 2) ; rester au menu provoque une erreur JavaScript (`rectangles.js:633`).
- **m2.** Le nombre caché, + et − : « De 3 à 8, en passant par 8 : 5. » Toutes les questions du niveau 1 au tout début,
  la moitié ensuite.
- **m3.** Rectangles : 10 à 13 % des rectangles posent deux fois de suite le même calcul (6 × 10 coupé en deux fois
  6 × 5) ; la réponse vient d'être donnée.
- **m4.** Le mur : cases de 33 px de large à 375 px (27 px à 320), sous les 44 px que le README se fixe.
- **m5.** La Pêche ne garde jamais la réponse donnée : toute erreur est classée « Pas encore su ».

## 5. Idées

- **Une seule « attente de partie »** pour tous les jeux et Clash (`gLater`) : règle I1, M1 et m1, et les évite ensuite.
- **Un bouclier de 0,5 s** après tout changement d'écran, dans `lien-app.js` : règle I3 et M2.
- **Une horloge commune** qui s'arrête quand l'app est cachée : règle M3. Petit.
- **Quatre tests à ajouter** : vrais touchers, quitter dans chaque attente, tables jamais vues, écran couché.

## 6. Repartir de zéro ?

Non. Les générateurs de questions sont la partie la plus sûre. Les défauts viennent du code autour (minuteurs, écran de
fin, menu), recopié dans chaque jeu et corrigé dans certains seulement. Un petit socle commun suffit.

## 7. Pas vérifié

- **Un vrai iPhone** : surtout I3, I5, M2 et M3.
- La suspension par iOS : simulée en arrêtant le JavaScript.
- La grande police : essayée à 130 % sur 375 × 667 seulement (des titres coupés, tout reste jouable).
- Clash : parties courtes, sans le mode histoire, le Miroir, le Joker ni le jeu en ligne.
- La vitesse et la place des poissons de La Pêche ; la course en ligne et « à côté ».
- Minuit pendant un jeu : voir le rapport 1 (I1), pas refait ici.
