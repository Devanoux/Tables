# Méthode commune aux agents

## Règles

- Objectif : dire la vérité, pas faire plaisir. Une note haute se justifie autant qu'une note basse.
- Partir de `docs/audit-v93.md` (6,5/10) : dire ce qui a été corrigé, ce qui reste, ce qui a régressé.
- Lire `README.md` et le lot concerné de `docs/cahier-des-charges.md` avant de conclure : un choix voulu n'est pas un bug
  (mais il peut être critiqué).
- **Prouver.** Chaque bug est reproduit dans l'app, ou marqué « lu dans le code, pas reproduit ». Donner le fichier et la
  ligne, les étapes, ce qui se passe, ce qui devrait se passer.
- Séparer trois choses : **mesuré** (avec la méthode), **lu dans le code**, **avis**. Les joueurs simulés ne sont pas des
  personnes : le « fun » reste un avis argumenté, à confirmer au doigt sur un iPhone.
- Ne citer une étude ou une autre app que si la source a été ouverte ; donner le lien.
- Ne rien modifier dans l'app. N'écrire que son propre rapport ; scripts et captures dans `/tmp/audit-<n°>/`.
- Ne pas faire de commit : le superviseur s'en charge.
- Écrire le rapport au fur et à mesure, dès le premier constat : une coupure ne doit rien faire perdre.
- Dépôt public : pas d'information personnelle, pas de détail exploitable sur une faille du serveur (le dire au
  superviseur à la place).
- Ne jamais toucher au vrai serveur en ligne : tests en local seulement.

## Outils

- `tests/serveur.js` sert l'app en local et trouve Playwright ; `tests/run.js` montre comment piloter chaque écran.
- `npm test`, `npm run simu` (élèves simulés). Écran de référence : iPhone 13, 390 × 844, tactile ; petit : 375 × 667.
- Deux processeurs partagés : un seul navigateur à la fois par agent, fermé à la fin.

## Forme du rapport (en français simple, 250 lignes au plus)

1. **Note sur 10** et la raison en 2 phrases. Repère : 5 = marche mais défauts gênants, 7 = bon, 9 = niveau des meilleures apps.
2. **Depuis v93** : corrigé, reste, régressé.
3. **Ce qui est bien** (à garder même si on repart de zéro).
4. **Problèmes**, du plus grave au moins grave : code (ex. `B1`), gravité (bloquant, important, moyen, mineur), preuve,
   effet pour le joueur, correction proposée, effort (petit, moyen, gros).
5. **Idées** de la partie, avec ce qu'elles apportent et leur coût.
6. **Repartir de zéro ?** Ce que cette partie en dit, avec ses arguments.
7. **Pas vérifié** : ce qui manque pour être sûr.
