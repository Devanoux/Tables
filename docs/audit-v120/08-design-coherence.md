# 08 · Design, textes, accessibilité, cohérence (v120)

Méthode : 344 états capturés et mesurés dans Chromium tactile (20 écrans de l'app ; 10 jeux au menu, 9 aussi en jeu, après
une erreur, après une réussite et à la fin), en clair et en sombre, en 390 × 844 et 375 × 667, débutant et joueur avancé.
J'en ai regardé environ 120, au moins une de chaque écran et de chaque jeu ; le reste est mesuré par script. Clash en jeu : captures de l'agent 6.
Scripts et captures : `/tmp/audit-8/`.
Ce qui est marqué **avis** est une affaire de goût.
## 1. Note : 6,5 / 10
À l'œil, on dirait une vraie app, et les neuf petits jeux forment une famille. Mais le bouton « Étape suivante » sort de
l'écran sur un petit téléphone, la même chose a jusqu'à sept noms, et le lecteur d'écran ne dit pas si une réponse est juste.
Détail (avis) : aspect visuel 7,5 ; cohérence 6,5 ; navigation et accueil 6,5 ; textes 6,5 ; accessibilité 5,5.

## 2. Depuis v93
| Point de l'audit v93 | État en v120 |
| --- | --- |
| L'accueil s'ouvre sur la table de 1 | corrigé : le chemin part de la leçon en cours, « Revoir les leçons finies » au-dessus |
| Trop de mots pour « réviser » | en partie : la séance parle en verbes, mais il reste 7 mots pour « raté » (D2) |
| Bouton × du milieu | en partie : un toucher ouvre la liste, mais le signe × ressemble toujours à « Fermer » (D9) |
| « Commencer » sous la barre du bas | corrigé : visible en 375 × 667, pour les deux joueurs |
| Zones de moins de 44 px | en partie : accueil corrigé ; 40 px pour les boutons quitter, son et « ‹ Jeux » (A4) |
| Bonne réponse en rouge après une erreur | en partie : corrigé dans la case ; reste ailleurs, dans presque tous les jeux (D3) |

Régressé : les jeux « Nouveau » sont passés à sept badges à la fois, qui cachent les dessins (D10).

## 3. Ce qui est bien (à garder même si on repart de zéro)
- **Une identité nette** : fond blanc ou noir, cartes grises plates, une seule police (Nunito), un canard. Peu d'apps perso
  se tiennent aussi bien.
- **Le mode sombre est un vrai mode**, dessiné pour chaque jeu, pas une inversion.
- **Les menus des jeux** : même plan partout (dessin, trois chiffres, « Comment jouer », gros bouton).
- **Les fins de partie des petits jeux** : étoiles ou score, trois chiffres, « Ce qui a progressé », « À revoir », deux
  boutons au même endroit. Le bouton principal y reste visible en 375 × 667.
- **Le son d'erreur et le son de victoire** sont les mêmes dans l'app et les petits jeux (lu dans le code).
- **Mesuré : aucun débordement en largeur** à 375 et 390 px (ni à 320, sur 8 écrans de l'app), aucun bouton visible sans nom.
- **Mouvement réduit** : plus aucune animation sur l'accueil, la leçon, la fin et le bilan. Dans les jeux, il reste le curseur
  qui clignote et ce qui sert à jouer.

## 4. App publiée ou projet perso ? (avis)
**Entre les deux, plus près de l'app publiée.** Sur l'accueil, Jeux, Mon canard et les menus, rien ne trahit un projet perso.
Ce qui le trahit, à l'œil :

1. **Des vides mal répartis.** Le mur et Quelle opération ? laissent un tiers de l'écran vide ; Rectangles dessine
   2 × 10 en tout petit (moins de 100 px de large) au milieu d'une grande zone vide en 375 × 667.
2. **Tout a le même poids.** 900 est la graisse la plus utilisée (149 règles sur 306) : titres, boutons, chiffres et
   étiquettes crient ensemble.
3. **Des couleurs qui changent sans raison visible** : la carte d'une leçon est bleue, orange, rose ou brune (D6).
4. **Des dessins de niveaux différents** : le phare et l'éclosion sont soignés ; les deux personnages de Quelle opération ?
   n'ont pas de visage et l'un d'eux est coupé net.
5. **Des finitions** : « Combien de bon… » coupé dans le titre, « Accessoires » collé au bord, texte qui transparaît
   sous la barre du bas, deux-points seul en début de ligne.

**Une app ou une collection ?** Une app et ses neuf petits jeux forment un tout. **Canard Race et Clash** restent à part :
autre bouton pour sortir, autre fin, autre vocabulaire. L'arène de Clash reste claire en mode sombre.

## 5. Problèmes
### Importants
**D1. « Étape suivante » est hors de l'écran à la fin d'une leçon.** `index.html` (`#result`), `css/app.css` (`.res`).
- Mesuré, leçon réussie avec deux erreurs et des pièces : en 375 × 667, le bouton commence à 689 px. En 390, il commence à
  663 px : visible dans l'app installée (844 px), caché dans Safari, où la page ne fait que 664 px (profil iPhone 13 de
  Playwright). Rien n'indique qu'il faut défiler.
- Effet : c'est LE bouton de la séance enchaînée, et il manque à chaque leçon. On croit que c'est fini.
- Cause : canard, flamme, étoiles, titre, trois cartes, textes, l'un sous l'autre.
- Correction : bouton collé en bas, comme dans les menus des jeux (`.ac-dock`) ; la flamme seulement la première fois du
  jour. Petit.

**D2. Une même chose, plusieurs noms.** Relevé à l'écran :

| La chose | Les mots affichés | Garder (avis) |
| --- | --- | --- |
| Un calcul raté | à retravailler, à revoir, difficiles, ratés, mes erreurs, ce qui coince, fragiles | **à revoir** |
| L'écran de départ | Parcours (onglet), Accueil (boutons) | **Accueil** |
| Commencer un jeu | Jouer, Plonger, À l'eau !, Allumer le phare, Lancer le chrono, Jouer contre le bot | **Jouer** |
| Sortir | ‹, ×, Quitter, Menu, Accueil, Passer, pause | voir D4 |
| L'unité de Clash | soldat, troupe, canard | **canard** |
| Un tour de calculs | séance (du jour), séance (une révision seule), leçon, étape, partie | **séance** = celle du jour |
| Tout mélanger | ALL IN, All in, tout mélangé | **Tout** |
| L'adversaire | Canetons, Colverts… (course) ; Apprenti, Chevalier… (Clash) | les mêmes quatre |

- Les nombres se contredisent aussi : pour le même débutant, Réviser dit « 1 calcul à retravailler », Progrès dit
  « ratés 2 ». Progrès compte 1 × 9 et 9 × 1 à part (`09-progres.js:9-15`). Et Réviser enchaîne « 1 calcul à retravailler…
  15 calculs, environ 3 minutes » (`08-entrainement.js:55`).
- Correction : ce tableau dans `docs/`, puis un passage sur les textes. Petit.

**D3. La bonne réponse s'écrit encore en rouge.** À la fin de presque tous les petits jeux et de Clash, « À revoir » montre « 7 × 9 = 63 » en
rouge sur rose. En jeu : Le Phare (« 60 × 8 = 480 » en rouge sous un 480 vert), La Pêche (« 25 = 5 × 5 »), Clash (déjà vu par
l'agent 6). Rouge veut dire « faux » partout ailleurs. Correction : pastille grise, réponse en vert. Petit.

**A1. Le lecteur d'écran ne dit pas si c'est juste.** `11-quiz.js`, `check` ; `index.html`, `#aText`, `#fix`.
- Vu dans l'arbre lu par le lecteur d'écran après une erreur : « 2 × 8, 17, 2 × 8 = 16 ». Le mot « faux » n'y est pas. Après
  une réussite, rien n'est annoncé (lu dans le code), ni les chiffres tapés.
- Les étoiles de fin n'ont pas de texte ; dans la carte des calculs, une case dit « 2 × 3 = 6 », jamais « raté » : son état
  n'est que dans la couleur, tant qu'on ne la touche pas.
- Correction : une zone cachée qui dit « Juste » ou « Faux, c'est 16 », « 2 étoiles sur 3 », et l'état dans le nom de
  chaque case. Petit.

**A2. Les feuilles du bas ne sont pas des dialogues.** `06-navigation.js` (`confirmBox`, `openLesson`), `.sheet`.
- Reproduit au clavier : fiche d'une leçon ouverte, le focus reste derrière ; 12 appuis sur Tab parcourent le chemin caché
  sans atteindre « Refaire la leçon » ; Échap ne ferme pas. Pas de rôle de dialogue. Même construction pour « Quitter ? »,
  le pseudo et les réglages de séance.
- Correction : passer à l'élément `<dialog>`, qui fait tout cela seul. Petit à moyen.

**A3. La taille de texte du téléphone est ignorée.** Mesuré : aucune taille en `rem`, 13 fichiers CSS tout en pixels, aucun
réglage dans l'app. I6 du cahier n'est pas commencé.
- 17 % des textes relevés font moins de 13 px, et le plus petit 11 px.
- Essai à 200 % (réglage forcé dans Chromium) : les noms des onglets se chevauchent, « Rectangles » est coupé, la réponse sort
  de sa case. Le doubler d'un coup ne marchera donc pas.
- Correction : 13 px au minimum, puis une échelle en `rem`, un écran à la fois, jusqu'à 130 %. Moyen à gros.

### Moyens
**D4. Quatre façons de sortir, deux règles.** Leçon et Canard Race : une croix, et l'app demande « Quitter ? ». Petits jeux :
une flèche ‹, et la partie est perdue sans question (reproduit dans trois jeux, même code dans les neuf). Clash : pause.
Correction : × quand on perd quelque chose, ‹ quand on ne perd rien, et la même question partout dès la première réponse. Petit.

**D5. Le jaune veut dire trop de choses.** Il est à la fois « multiplication », « bouton principal », « étape en cours »,
« pièce », « étoile » et « Nouveau ».
- En mode +, le bouton est vert dans Le nombre caché, jaune dans Le mur, Rectangles et La chasse (ils jouent en ×, c'est
  voulu) et dans Quelle opération ? (mesuré). En ÷, le menu de La chasse est violet, puis la partie devient jaune.
- Sur l'accueil, « Commencer » est noir ; partout ailleurs, le bouton principal a la couleur de l'opération.
- Passer de × à + rend toute la carte de la séance verte alors que les sept étapes restent les mêmes, dont deux de −.
- Correction (avis) : bouton principal toujours noir (blanc la nuit), couleur réservée à la pastille d'opération ; carte
  de la séance neutre quand elle mélange. Moyen.

**D6. La carte de la leçon change de couleur presque à chaque calcul.** `11-quiz.js:55`. Mesuré : 11 et 12 couleurs pour
15 calculs de la table de 2. C'est voulu (la couleur du plus grand nombre), mais rien ne l'explique, et l'une est orange pâle,
une autre rose : après une erreur, on croit que la couleur dit « faux ». Correction : une seule couleur par leçon. Petit.

**D7. Trois fins différentes.** Leçon : page entière, confettis, flamme, étoiles dorées bordées, bouton pleine largeur. Petits
jeux : feuille du bas, étoiles jaunes plates (aucune dans Bulles et La Pêche). Course : podium. Clash : couronnes.
- Une erreur donne 3 étoiles au Phare (« presque parfait ») et 2 dans les six autres jeux à étoiles.
- Correction : le modèle des petits jeux partout, la même étoile, la même règle. Moyen.

**D8. Après une erreur, tantôt on attend, tantôt non.** La leçon attend « Continuer ». Les jeux passent seuls à la suite,
même quand ils affichent une phrase de 90 signes (Le mur, Vrai ou faux). Correction : un toucher pour continuer dès que la
phrase explique quelque chose, sauf dans les jeux contre la montre. Petit.

**D9. Navigation : des choses mal rangées.**

| Action | Touchers depuis l'accueil |
| --- | --- |
| Commencer la séance | 1 |
| Réviser ses erreurs | 2 |
| Changer d'opération | 2 |
| Jouer à un jeu | 3 (onglet, tuile, bouton) |
| Changer un habit | 2 à 4 (canard, rayon, habit, « Porter ») |
| Ouvrir une partie avec un ami | 5, puis le partage |

- **Réglages** n'est accessible que depuis Progrès : l'engrenage n'est ni sur l'accueil, ni dans Réviser, ni dans Jeux.
- **Jouer avec un ami** est caché dans Jeux, puis Canard Race, puis un texte replié. C'est pourtant ce qui fait revenir.
- **Le bouton du milieu** a la meilleure place de l'écran pour un choix rare. Inutile avec une seule opération, il affiche
  quand même un gros × jaune, qui ressemble à « Fermer » (avis).
- **Trois écrans parlent des erreurs** : l'étape « ce qui coince », Réviser, et Progrès.
- Correction (avis) : engrenage sur l'accueil, tuile « Avec un ami » dans Jeux, opération en petite pastille en haut de
  l'accueil, à la place du vide à gauche des pièces. Moyen.

**D10. L'onglet Jeux est trop chargé.** Pour un nouveau, onze tuiles et sept badges « Nouveau » en même temps ; le badge cache
la coche verte de Vrai ou faux et la moitié des œufs de Quelle opération ?. Correction : « Nouveau » deux semaines au plus et
sur une seule tuile, badge hors du dessin, jeux rangés en trois groupes (Vite, Réfléchir, Avec un ami). Petit.

**A4. Contrastes et zones à toucher.** Mesuré, hors textes estompés exprès ; le reste passe :

| Texte | Contraste | Il faut (WCAG AA) |
| --- | --- | --- |
| « Vrai » blanc sur vert, mode clair | 2,4 | 3 (grand texte) |
| Nombre posé dans Le mur | 2,6 | 3 |
| Numéros 1, 2, 3 de « Comment jouer » dans les jeux | 2,6 à 3,4 | 4,5 |
| Ton nom dans la course, mode sombre | 2,5 environ (fond en dégradé) | 4,5 |
| « Tout effacer », mode sombre | 3,3 | 4,5 |
| Petits textes blancs du bilan sur orange | 3,3 | 4,5 |
| Bonne réponse en rouge (Bulles, La Pêche) | 3,7 | 4,5 |
| « Séance du jour », 13 px | 4,4 | 4,5 |

- Zones : boutons quitter, son, « ‹ Jeux » et « Passer » : 40 px de haut, sans marge cachée (vérifié). Cases du mur : 33 px.
  « Comment ça marche ? » : 28 px. Sous la règle des 44 px, mais au-dessus du minimum WCAG (24 px).
- Correction : assombrir six couleurs, ajouter une marge invisible. Petit.

### Mineurs
- **T1.** « Plongez ! » dans Bulles et « Partez ! » dans une course : l'app tutoie partout ailleurs.
- **T2.** Titre coupé : « Combien de bon… » dans Le nombre caché, en 375 et en 390.
- **T3.** Deux-points seul en début de ligne : fin de Clash, Quelle opération ? après une erreur. Il manque l'espace insécable.
- **T4.** Deux apostrophes mélangées (' et ’) : sept états de l'app sur vingt montrent les deux en même temps.
- **T5.** Phrases trop longues : page « Et aussi » du tuto de Clash (294 signes, cinq idées) ; « Tes calculs » dans Mon canard
  (144 signes, quatre barèmes). Les autres textes tiennent en deux lignes.
- **T6.** Phrases floues : « Du nouveau chaque jour, et de quoi le retenir », « Trouve le bond », « Coupe et tourne »,
  « Voici ton mini toi », « 0 sur 1 trouvée ». « bot », « All in » et « Race » sont de l'anglais.
- **T7.** Carte des calculs : 100, 108 ou 132 sont rognés. « Clash » sur la tuile, « Clash des Tables » dans le jeu. Le pavé est presque le même partout, mais Clash a une ligne
  de cinq touches et pas de ✓ ; La chasse, dix nombres sans 0.
- **T8.** Le canard manque pendant la partie dans Bulles, La Pêche, Rectangles et La chasse ; dans Clash, tes canards sont
  jaunes, pas le tien (choix de jeu, mais le lien se perd).
- **Pas d'âge, pas de classe, pas de « vous »** hors T1 et un message caché de Clash à deux. La règle est bien tenue.

## 6. L'accueil : que comprend un nouveau en 5 secondes ? (avis)
**Compris** : c'est à moi (« Salut Lou ! »), 10 minutes, je touche « Commencer ». Un seul gros bouton : très bien.
**Pas compris** : « All in », « Découverte · jusqu'à 10 », « Niveau 1 · Les bases 0/18 », la flamme à 0 sans mot.

**Trop de choses pour l'avancé.** En 390 × 844, sept étapes remplissent tout l'écran : on ne voit plus le chemin. La
même leçon est écrite deux fois, dans la liste et dans le chemin. Le reste est long : 6 140 px de haut pour un débutant,
soit 7 écrans, presque tout en cadenas.

**Proposition** : n'afficher que l'étape en cours et la suivante, puis « et 5 autres » ; après l'unité en cours, montrer une
seule unité verrouillée, puis « Voir tout le chemin ». Petit.

## 7. Les 10 incohérences les plus visibles, dans l'ordre (l'ordre est un avis)
| | Incohérence | Correction |
| --- | --- | --- |
| 1 | Le bouton de suite est visible à la fin des jeux, hors écran à la fin des leçons | le coller en bas partout |
| 2 | Sept mots pour un calcul raté, et deux comptes différents | « à revoir », un seul compte |
| 3 | La bonne réponse est verte dans la case, rouge juste après | toujours verte |
| 4 | Quatre fins de partie, trois dessins de récompense | le modèle des petits jeux |
| 5 | × qui demande, ‹ qui efface tout sans demander | une règle : × et une question si on perd quelque chose |
| 6 | Bouton principal noir, jaune, vert ou violet selon l'écran | toujours noir (blanc la nuit) |
| 7 | La couleur de la leçon change à chaque calcul, celle de la séance ne dit pas son contenu | une couleur par leçon, séance neutre |
| 8 | Six noms pour « Jouer » | « Jouer » |
| 9 | « Parcours » dans la barre, « Accueil » sur les boutons | « Accueil » partout |
| 10 | Une erreur vaut 3 étoiles au Phare, 2 ailleurs, rien dans Bulles et La Pêche | une seule règle d'étoiles |

## 8. Un petit système de design commun
L'essentiel existe déjà, mais recopié dans chaque CSS de jeu (`--ink`, `--mute`, `--op`…). Mesuré sur 13 fichiers : 75
écritures de taille de texte, 36 arrondis, 109 ombres, 439 couleurs (dessins et Clash compris). À réunir dans `css/base.css` :

1. **Fonds** : `--bg` blanc ou noir, `--card` #f5f5f7 ou #1c1c1e, `--card2` pour ce qui est posé dessus. Pas d'ombre.
2. **Encre** : `--ink` pour lire, `--mute` pour le secondaire. Rien de plus clair que `--mute` pour un texte.
3. **Opérations** : × #ffc933, + #7fd6a0, − #9cc2ff, ÷ #c7a6f7. Toujours avec du texte noir, et toujours avec le signe.
4. **Juste et faux** : vert `--okink`, rouge `--red`, avec un mot ou un signe. Une bonne réponse n'est jamais rouge.
5. **Texte** : 13, 15, 17, 22, 34 px, et les grands chiffres. Deux graisses : 700 pour lire, 900 pour les titres et les
   chiffres.
6. **Arrondis** : 12 (pastille), 20 (carte), 28 (grande carte, feuille), 999 (bouton).
7. **Bouton principal** : une pilule de 54 px, une seule par écran, collée en bas. Le secondaire est gris.
8. **Touches** : 44 px au moins, marge invisible comprise. Un seul pavé (1 2 3 en haut, ⌫ 0 ✓ en bas).
9. **Haut d'écran** : à gauche ‹ ou × (règle D4), le titre, à droite un seul compteur.
10. **Fin** : étoiles, titre, trois chiffres, « Ce qui a progressé », « À revoir », pièces, deux boutons.
11. **Mouvement** : 0,15 s pour un appui, 0,3 s pour un écran, rien si « réduire les animations ».
12. **Le canard** : le tien, toujours, une seule fois par écran.

Ordre : couleurs et textes, puis bouton et fin de partie, puis le pavé. Même chantier que T3 du rapport 9.

## 9. Idées
- **Une page « galerie »**, hors de l'app, avec tous les boutons, cartes et fins : un écart se voit tout de suite. Petit.
- **Un test de contraste et de taille** dans `npm test` : le script de cet audit peut servir de base. Petit.

## 10. Repartir de zéro ?
**Non.** Le style de départ est bon, et il est déjà le même presque partout. Ce qui manque est un seul fichier de règles et une
liste de mots. Une réécriture perdrait le mode sombre et les dessins, qui sont le plus long à refaire. Clash et Canard Race
sont à habiller avec les mêmes pièces, pas à redessiner.

## 11. Pas vérifié
- **Un vrai iPhone** : VoiceOver, rendu de la police, zones sûres, hauteur réelle dans Safari (D1).
- **Le lecteur d'écran** : j'ai lu ce que le navigateur lui donne, je n'ai pas écouté une partie entière.
- **De vraies personnes** : les 5 secondes de l'accueil et l'impression « app publiée » sont mon avis.
- **Les sons** : comparés dans le code, pas écoutés. **Les daltoniens** : pas simulé.
- **Clash en jeu en mode sombre**, le salon en ligne et la course à côté : pas capturés ; les autres jeux en + et − : cinq
  seulement. Le contraste sur un dégradé ou un dessin est approché.
