# Canard 8 · Le Procureur : mon attaque de l'affaire 18

22 décembre 2026 · v120. Copie de l'app, réseau extérieur bloqué, Chromium. Scripts : `/tmp/canard-8/filet18/` (`mes10.js`, `effet.js`, `mur.js`, `reprise.js`).

## Affaire 18 · Le filet de sécurité

**L'idée est bonne. Son point le plus faible : le texte promet 9 cassures vues sur 10, et rien de ce qu'il demande n'y mène.**
- **Mesuré, son critère appliqué** : j'ai choisi 10 cassures avant de lancer, sans avoir écrit les tests (mais j'en avais lu les titres et des morceaux).
  `npm test` et son petit filet ensemble en voient **5 sur 10**. Le petit filet seul : **0 sur 10**. Son 9 sur 10 ne tient que sur sa liste.
- **Pas vues** : dans Clash, une victoire n'est pas comptée, et la partie continue quand le temps est fini ; dans une leçon, la correction est vide,
  et le calcul raté ne revient pas ; un habit ne coûte rien. **Vues** : une réponse fausse acceptée dans quatre petits jeux, et la troupe jamais posée.
- **Donc** (avis) le trou n'est pas que dans Clash. « Chaque règle changée arrive avec son test » ne protège pas les règles qu'on ne touche pas.
- **Mesuré, une fausse alerte de plus** : `mur` a échoué une fois sur mes 3 passages complets, avec les 3 tests à la fois d'aujourd'hui, pour une raison
  étrangère à mes cassures. Le test tire un mur au hasard : si on demande 6 et qu'il touche 2 × 4, l'erreur est classée « signe » (2 + 4), pas « voisine ».
  En ×, 4 premières erreurs sur 180. Il n'a compté que `seance`. Avec « on publie si c'est vert », le hasard peut bloquer une réparation urgente.
- **Lu** : les tests ne touchent jamais l'écran au doigt (ni `tap`, ni `hasTouch`) et n'ouvrent jamais le moteur de Safari. La correction qui se ferme
  au doigt, priorité 2 de l'audit, est de ce genre. Le rapport 9 voulait aussi une horloge fixe : le texte jugé l'a oubliée.
- **Mesuré, la reprise d'une copie** : « écrire avant d'effacer », pris au mot, fait un mélange. Mémoire pleine en route : 3 clés sur 12 viennent
  de la copie, 9 du téléphone. C'est mieux que tout perdre, mais ce n'est ni l'une ni l'autre des deux progressions.

**Ce que je n'arrive pas à attaquer** : lancer les tests à chaque envoi, jouer Clash jusqu'au bout, garder la copie de la veille. Et il avait écrit
lui-même qu'un test ne garde que ce qu'on lui dit de garder. **Mes limites** : 10 cassures, c'est peu, et lancées à plusieurs.

**Ce qui me ferait changer d'avis** : je vote oui si le texte dit ces quatre choses. **1.** Hasard et horloge fixés dans les tests, puis 20 passages sans
fausse alerte avant de bloquer la publication. **2.** Une leçon ratée puis corrigée, jouée au doigt, aussi dans le moteur de Safari. **3.** Une reprise qui
échoue remet tout comme avant. **4.** Le 9 sur 10 se mesure sur 10 cassures neuves à chaque fois, jamais sur une liste déjà vue ; le point de départ est 5.
