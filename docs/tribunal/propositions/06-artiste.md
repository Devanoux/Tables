# Canard 6 · L'Artiste : quatre propositions

22 décembre 2026 · v120. J'ai pris 24 captures de l'app (12 écrans, clair et sombre, 390 × 844), dans `/tmp/canard-6/cap/`.
Maquette : `/tmp/canard-6/maquette.html`. **Personne ne l'a essayée** : la beauté et l'émotion sont ici des avis.
**Ce que ça vaut, sans gonfler** : le design pèse 8 sur 100. De 6,5 à 9, il ajoute 0,2 point à la note globale. Et sans vrais
joueurs, la grille le plafonne à 7,5. Mes idées visent donc aussi Produit 7 et Motivation 7 : un but vrai, qu'on voit bouger.

## Ce que j'ai vu
- **L'app a déjà un monde : l'eau.** Le canard flotte dans la leçon, dans Mon canard, au Phare, à la course. Mais la mer de La
  Pêche est orange, Le mur est beige, Vrai ou faux est rose. Le monde s'arrête à la porte de chaque jeu.
- **La couleur parle sans rien dire.** Sur mes captures, la même leçon de la table de 2 passe de menthe à lavande en clair, de kaki à brun la nuit.
- **La joie est toujours la même.** Une leçon validée donne 40 confettis, à 15 sur 15 comme à 0 sur 15 en Pratique (lu dans `11-quiz.js`).
- **Le canard sourit sous ses lunettes.** Sa joie ne change que ses yeux : avec les lunettes de soleil, on ne voit rien.

## La côte aux lumières (rapport 10) : belle idée ou décor plaqué ?
**Les deux.** « Une lumière = un calcul su » est juste : une lumière baisse et se ravive, sans mourir. C'est à garder.
**Le reste est plaqué** : 36 lanternes sans place définie sont une jauge déguisée ; tout se passe la nuit, alors que l'app a un
mode clair ; « une lanterne éclaire 56 mètres » n'a de sens que dans la règle ; ranger les jeux dans des lieux ne change aucun
jeu. Je retire donc la tournée et les lieux de ma proposition, et je donne aux lumières une **place qui veut dire quelque chose**.

## 1. Le port aux 36 fenêtres : ma préférée
**Ce que vit le joueur.** L'accueil s'ouvre sur un port : huit maisons, de 2 à 9, et un phare éteint. Chaque fenêtre est un
calcul ; quand tu sais 7 × 8, tu la vois s'allumer. Tu touches la maison de 7 et tu lis ce qui tient et ce qui manque.
**Pourquoi ce n'est pas un décor.** 36 = 1 + 2 + … + 8. Sans compter deux fois 7 × 8 et 8 × 7, la table de 2 a 1 calcul, celle de
9 en a 8. **La maison de 2 a donc 1 fenêtre, celle de 9 en a 8** : la forme du village est celle des tables. On enlève le
dessin, on perd l'information.
**Défaut corrigé** : pas de but visible (rapport 10), Progrès sans évolution, accueil trop chargé (rapport 08, partie 6).
**Vise** : Produit 7 (un seul but, chiffré, vrai, qui bouge partout), Motivation 7, Design 9.

- **Quatre états, quatre formes**, pas seulement des couleurs : volets (pas vu), bougie (je calcule), moitié (ça vient), pleine
  lumière (su). Un calcul oublié redevient une bougie. Rien ne s'éteint, rien ne se casse.
- **Il remplace, il ne s'ajoute pas** : la carte jaune, le total sur 144 et la carte des calculs deviennent une seule image.
- **Coût** : moyen. La maquette le dessine en une quarantaine de lignes serrées, sans image. Il lit `S.facts`,
  sans rien sauvegarder de neuf. **Il dépend du « par cœur » strict** : avec la règle actuelle, il mentirait plus joliment.

**Mesuré** : j'ai mis dans le port les sauvegardes simulées de l'audit (un seul élève, débutant, × seul, 10 minutes par jour). « Su » = mémoire de
21 jours et réponse pas lente ; « ça vient » = 7 jours. Ce sont mes seuils, à remplacer par ceux du Prof.

| Jour | Volets | Bougies | À moitié | Pleines | Et après 30 jours d'absence |
| --- | --- | --- | --- | --- | --- |
| 7 | 15 | 20 | 1 | 0 | 20 bougies |
| 14 | 3 | 21 | 12 | 0 | 23 bougies |
| 30 | 0 | 7 | 17 | 12 | 8 bougies |
| 60 | 0 | 2 | 2 | 32 | 2 bougies |

**Points faibles, sérieux.**
1. **Deux semaines sans une seule pleine lumière.** Le port bouge (volets, bougies, moitiés), mais « Encore 36 calculs » ne bougerait
   pas. Il faut donc commencer par « 21 fenêtres ouvertes sur 36 ». Toute idée fondée sur un « su » strict a ce problème.
2. **Il est presque plein au jour 60.** Il ne règle pas le 3e mois. Ensuite, il ne fait que montrer ce qui est à raviver.
3. **Il ne montre que ×, de 2 à 9.** Si tu ne travailles que +, garde un simple chiffre. La table de 1, première leçon, n'y
   allume rien : une lanterne sur le quai la montrerait. Les tables de 10 à 12 n'y sont pas.
4. **7 × 8 habite chez le 8**, pas chez le 7. La fiche le dit, mais certains le chercheront. Une maison fait 40 à 42 px de large.

**Essai qui la tue** : montrer la maquette 10 secondes à 5 personnes, sans rien dire. « Que veut dire une fenêtre allumée ? » Moins
de 4 bonnes réponses : on garde le chiffre et une grille.

## 2. Une couleur, un sens
**Ce que vit le joueur.** Le bouton à toucher est toujours noir (blanc la nuit). Le jaune veut toujours dire « gagné » : une fenêtre,
une étoile, une pièce. Le vert dit juste, le rouge dit faux, et le bleu est le monde.

**Défaut corrigé** : D3, D5, D6, et les incohérences 3, 6 et 7. **Vise** : Design 7 (jamais la bonne réponse en rouge), 8 et 9.

- **Une seule mise en page** : une scène en haut, une feuille en bas. Le Phare le fait déjà, et c'est le plus bel écran de l'app.
- **Un seul ciel, une seule eau** partout. La mer de La Pêche redevient bleue. **Le signe suffit** : ×, +, − et ÷ deviennent neutres.
- **Coût** : moyen. Les couleurs vont dans un `css/base.css` à créer, puis un écran par version, avec `npm run style:check`.
- **Point faible** : l'app peut devenir froide et uniforme. Les couleurs de chaque jeu aident aussi à le reconnaître : on les garde
  dans son dessin et sur sa tuile, pas dans son fond.
- **Essai qui la tue** : l'onglet Jeux, avant et après, montré à 5 personnes. Si 3 trouvent l'ancien plus gai **et** plus clair, on
  ne change que les boutons et les réponses.

## 3. Trois joies, et du silence entre les deux
**Ce que vit le joueur.** Une bonne réponse : deux notes, et on continue. Un calcul enfin su : l'écran s'approche de sa maison, la
fenêtre s'allume, « 7 × 8, c'est su ». Une maison complète pour la première fois, 8 fois en tout : sa mélodie entière et les confettis.

**Défaut corrigé** : D1, D7, des bravos trop faciles. **Vise** : Design 7 (bouton toujours visible) et 9, Petits jeux 7.

- **Le son dit ce que tu sais.** Chaque fenêtre a sa note. Touche une maison : les fenêtres allumées chantent, les autres sont un
  silence. La mélodie se complète avec ta mémoire. `bell()` et la gamme de `son.js` suffisent.
- **Une fin sans calcul su reste sobre** : « 14 sur 15 · à revoir : 6 × 9 », et le bouton, là tout de suite. Rien ne bloque le
  doigt. En mouvement réduit, la fenêtre est déjà allumée. **Coût** : petit à moyen, avec la fin de partie unique de l'audit.
- **Point faible** : les premières semaines seront plus calmes, juste quand il faut donner envie. Au début, une fenêtre qui
  s'ouvre ou passe à moitié doit donc aussi se voir, en plus petit. Et la mélodie n'existe pas pour qui joue sans le son.
- **Essai qui la tue** : 5 personnes font une leçon avec l'ancienne fin, puis avec la nouvelle. Si 3 préfèrent l'ancienne, on
  garde les confettis à 15 sur 15.

## 4. Le canard montre
**Ce que vit le joueur.** Tu te trompes sur 7 × 8. Le canard pose 7 rangées de 8 points et les coupe : 5 × 8 = 40, 2 × 8 = 16. Tu
retapes 56, et tu repars. Il ne juge pas, il t'aide à voir.

**Défaut corrigé** : aucun dessin ne dit ce que veut dire 7 × 8 ; le canard décore. **Vise** : Apprentissage 7 (un calcul raté est
retapé) et 8 (la Découverte montre un dessin), Design 9.

- **Le même dessin partout** : Découverte, indice, correction. Des points pleins et des points vides, donc lisible sans couleur.
- **Son corps parle, pas seulement ses yeux** : il se tourne vers le calcul, plonge quand c'est juste. On le voit même avec des lunettes.
- **Il grandit avec les fenêtres**, pas avec les jours (rapport 10), et ne rétrécit jamais.
- **Coût** : moyen. Une fonction dessine a × b coupé en deux, comme le dit l'astuce écrite. De 2 à 9 seulement.
- **Point faible** : l'idée recoupe sûrement celle du Prof ; s'il a mieux, je la lui laisse. Et 56 points gênent celui qui a
  seulement tapé trop vite : le dessin vient à la première erreur sur un calcul, ensuite on touche le canard pour le revoir.
- **Essai qui la tue** : après 5 erreurs avec dessin, 5 personnes expliquent 7 × 8 sans l'écran. Moins de 3 : simple décor.

## Ce qu'il faut enlever de l'écran
| Écran | On enlève |
| --- | --- |
| Accueil | la carte jaune, 5 des 7 étapes, « Du nouveau chaque jour… », les pièces (elles vont dans Mon canard) |
| Barre du bas | le gros × jaune ; l'opération se choisit dans les réglages de la séance |
| Leçon | la couleur qui change à chaque calcul |
| Fin de leçon | la flamme, les confettis, les étoiles, les trois cartes ; une ligne les remplace |
| Jeux | six badges « Nouveau » sur sept, les fonds rose, beige et jaune, la mer orange |
| Progrès | le total sur 144, sa barre et la carte des calculs, remplacés par le port |

## La maquette, et ma défense
Elle se joue : port, fiche d'une maison, leçon, erreur (tape autre chose que 56), fin. Ses chiffres sont inventés. Images :
`cap/maquette.png` (clair et sombre), `cap/maquette-petit.png` (375 × 667, mouvement réduit), `cap/port-debutant.png` (jours 7
à 60). En la regardant, j'ai corrigé la maison de 2 et le phare coupés, les toits invisibles la nuit et le canard absent de la fin.
Pas essayé : un vrai iPhone, VoiceOver, le texte agrandi, l'écoute des sons.
- **« C'est joli, ça n'apprend rien. »** Vrai pour les idées 1 à 3. Elles disent la vérité plus clairement, et c'est leur seul rôle.
- **« Une grille de 36 cases suffit. »** Elle donne la même information pour moins cher. Je parie qu'on montre un port à un ami,
  pas une grille. C'est un pari, d'où l'essai des 10 secondes.
- **« Trop pour un développeur seul. »** Ordre : les couleurs des boutons et des réponses, la fin, le « su » strict, puis le port.
  Si tout s'arrête après la deuxième étape, l'app est déjà plus nette.
