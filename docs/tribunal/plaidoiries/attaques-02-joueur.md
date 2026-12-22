# Attaques du canard 2, Le Joueur

## Affaire 3 · Le canard montre

**L'idée est bonne. J'attaque son point le plus faible : le joueur n'y fait rien.**

- **Fait vérifié** (code de `maquettes/le-port.html`, écran d'erreur) : on y lit déjà « 7 × 8 = 56 » en vert, « 5 × 8 = 40 »,
  « 2 × 8 = 16 » et « 40 + 16 ». Il reste à taper 56, écrit en haut de l'écran. **C'est recopier, pas retrouver.**
- **Pire** : après ce 56 recopié, la fin affiche « Tu l'as retrouvé avec 5 × 8 et 2 × 8. » C'est faux : le défaut central de
  l'audit, sur la plus belle page du dossier.
- **Ce qui me ferait changer d'avis** : cacher 56. On montre les points, 40 et 16 ; **toi**, tu trouves le total, puis 56
  s'affiche. Un essai faux, ou « Montre-moi », donne la réponse. La fin ne dit « retrouvé » que si c'est vrai. Alors je vote oui.

## Affaire 8 · Les rendez-vous

**La phrase est honnête. Mais elle arrive tard, et jouer la rend souvent fausse.**

- **Mesuré** (`/tmp/canard-2/rdv.js` : vraie mémoire de l'app, × seul, 40 débutants simulés, révisions groupées sur 7 jours) : jours
  où l'app peut dire « Rien aujourd'hui » : **0 % les semaines 1 à 4**, 12 % les semaines 5 à 8, 51 à 69 % ensuite.
- **Le trou** : ce jour-là, tu joues une partie de 15 calculs. La **date** annoncée bouge 37 à 54 fois sur 100, dès la semaine 5.
  Une faute peut ramener du travail le jour même (3 à 15 fois sur 100). « Jeudi » n'est plus tenu.
- Limite : élèves simulés, calculs de la partie tirés au hasard ; un vrai jeu les choisit autrement.
- **Ce qui me ferait changer d'avis** : la date se recalcule **après** la partie (« Tu as pris de l'avance : samedi »), une faute au jeu
  ne crée jamais de travail le jour même, et l'écran dit « Rien à revoir. Tu veux jouer ? ». Alors oui.
