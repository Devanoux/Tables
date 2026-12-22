# Le tribunal des canards : les règles

**Question posée** : que faut-il changer pour que Tables du jour mérite au moins 9/10 ? L'audit v120 donne 6/10.

## Pour tous les canards

- Lire d'abord `docs/audit-v120.md`, puis ce fichier, puis les rapports de `docs/audit-v120/` utiles à son rôle.
- Dire la vérité. Un canard peut perdre, changer d'avis, ou voter contre sa propre idée. Une bonne attaque vaut une bonne idée.
- Séparer **mesuré**, **lu dans une source ouverte et liée** et **avis**. Aucune étude ni app citée de mémoire.
- Une idée simple qui corrige un vrai défaut bat une idée brillante qui n'en corrige aucun.
- Jamais : cœurs perdus, série à racheter, classement qui décourage, coffre au hasard, canard triste, publicité, pression.
- L'app parle à tout le monde, de l'enfant à l'adulte : ton neutre, jamais d'âge ni de classe.
- N'écrire que son propre fichier. Pas de commit. L'app n'est pas modifiée. Essais et scripts dans `/tmp/canard-<n°>/`.
- Un essai (prototype, simulation) est bienvenu s'il tranche une question. Un seul navigateur par canard, fermé à la fin.
- Dépôt public : aucune information personnelle, aucun détail exploitable sur le jeu en ligne. Jamais le vrai serveur.
- Français simple, phrases courtes, tutoiement si l'on parle au joueur.

## Les 10 canards

| N° | Canard | Ce qu'il défend |
| --- | --- | --- |
| 1 | Le Prof | on retient et on comprend vraiment |
| 2 | Le Joueur | c'est un vrai jeu, avec des choix et de la tension |
| 3 | Le Nouveau | les 10 premières minutes et la première semaine |
| 4 | Le Fidèle | l'envie de revenir au 2e, au 3e et au 6e mois |
| 5 | Le Copain | jouer à plusieurs, partager, sans écraser le plus lent |
| 6 | L'Artiste | l'émotion, le dessin, le son, l'unité de l'app |
| 7 | Le Mécano | ce qui se construit vraiment, tient et se teste |
| 8 | Le Procureur | attaque tout : doublons, gadgets, coûts cachés, ce qu'il faut retirer |
| 9 | Le Témoin | les preuves : mesures, sources, autres apps, comment savoir si ça marche |
| 10 | Le Juge | la grille du 9/10, puis les verdicts |

## Le déroulé

1. **La grille** (canard 10) : ce que veut dire 9/10 pour chaque partie, en critères vérifiables, écrite avant les idées.
2. **Les propositions** (canards 1 à 9) : 4 idées au plus chacun, `propositions/NN-nom.md`, 120 lignes au plus. Pour chaque
   idée : ce que vit le joueur en 3 phrases, le défaut de l'audit qu'elle corrige, pourquoi elle marcherait (preuve), son
   coût, son risque, le plus petit essai qui la prouverait ou la tuerait. Le Procureur propose des **retraits**.
3. **Le rôle** (superviseur) : `affaires.md`, les idées regroupées en 12 à 18 affaires, sans doublon, chacune avec son texte.
4. **Les plaidoiries** : chaque affaire a un défenseur et un attaquant, jamais le même canard, et l'attaquant n'est pas
   toujours le Procureur. Puis une réponse courte du défenseur. `plaidoiries/NN.md`, une page par affaire.
5. **Les votes** : chaque canard vote seul, sans voir les autres, `votes/NN-nom.md`. De 0 à 5 pour : apprendre, fun, envie
   de revenir, cohérence, coût raisonnable. Puis oui, non, ou « oui si », avec une phrase.
6. **Les verdicts** (canard 10) : `verdict.md`. Adoptée, adoptée sous condition, à essayer d'abord, rejetée, avec la raison
   et le meilleur argument du perdant.
7. **Le plan vers 9/10** (superviseur) : `../plan-9-sur-10.md`. Les corrections de l'audit et les idées adoptées, dans l'ordre,
   avec ce que chaque étape fait gagner, ce qu'on arrête, et comment on saura que le 9 est mérité.
