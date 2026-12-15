# Pour les agents

- **Que faire ensuite** : [docs/cahier-des-charges.md](docs/cahier-des-charges.md). Le travail y est rangé en lots (A à J)
  par ordre de priorité, chaque tâche a un code (B1, C3…). Quand une tâche est faite, coche-la dans ce fichier dans le
  même commit que le code.
- **Comment marche l'app et les règles du dépôt** : [README.md](README.md) (organisation des fichiers, ordre des
  scripts, sauvegardes, jeu en ligne).

## L'essentiel des règles

- Pas d'étape de build : HTML, CSS et JavaScript simples. L'ordre des `<script>` compte.
- Nouveau fichier : l'ajouter dans la page HTML **et** dans `FILES` de `sw.js`.
- Chaque mise à jour de l'app : `npm run version` (vérifie `FILES` et monte la version).
- Avant de pousser : `npm test`. Avant et après un changement de CSS : `npm run style:ref` puis `npm run style:check`.
- Mise en forme : `npm run format` (Prettier).
- Les textes de l'app sont en français, pour tout le monde (de l'enfant à l'adulte) : on tutoie, phrases courtes et
  simples, ton neutre, jamais infantilisant ; jamais de classe (CP…) ni d'âge à l'écran.
