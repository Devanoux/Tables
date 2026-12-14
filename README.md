# Tables du jour

Une application web pour apprendre les tables de multiplication, avec un canard à habiller et quatre jeux.
Elle s'installe sur le téléphone (PWA) et marche aussi sans réseau.

- **L'app** (`index.html`) : le parcours de leçons, l'entraînement personnalisé, les progrès, « Mon canard » et la course **Canard Race**.
- **Clash des Tables** (`clash.html`) : deux cartes multipliées donnent un soldat ; mode histoire avec une grande carte et 4 arènes.
- **Le Radeau** (`radeau.html`) : descente de rivière à deux (ou avec Plume, le canard équipier).
- **Bulles** (`bulles.html`) : éclate la bulle qui porte la bonne réponse.
- **La Pêche** (`peche.html`) : un nombre s'affiche (24), tape vite deux nombres qui le forment (8 × 3) sur le pavé ; pour réviser les divisions.
- **La Mosaïque** (`mosaique.html`) : une grille de la table de multiplication (choisie là où tes calculs sont fragiles) cache une image ; chaque calcul juste dévoile une case, les voisins aident (7 × 8 = 7 × 7 + 7). 12 images à collectionner dans l'album.

Aucune installation ni compilation : ce sont des pages HTML, du CSS et du JavaScript simples.

## Lancer l'app

Ouvre `index.html` dans un navigateur, ou sers le dossier avec n'importe quel serveur de fichiers.
Le mode hors ligne (service worker) ne s'active qu'en `https`.

## Organisation des fichiers

```
index.html  clash.html  radeau.html  bulles.html  peche.html  mosaique.html   ← les pages : seulement le HTML
css/
  app.css  clash.css  radeau.css  bulles.css  peche.css  mosaique.css   ← les styles, un fichier par page
  police.css         ← la police Nunito, embarquée (marche hors ligne)
fonts/               ← fichiers de la police Nunito + sa licence (OFL)
js/
  duck.js            ← le canard perso (couleurs, chapeaux, pièces, garde-robe), partagé par toutes les pages
  commun/
    outils.js        ← petits outils partagés ($, rand, ck…)
    son.js           ← moteur de sons commun (notes, bruits, vibrations, réglage « Son » partagé)
    semaine.js       ← ce qu'on note pour le bilan de la semaine (calculs, vitesse, parties), app et jeux
    lien-app.js      ← lien des jeux avec l'app : même sauvegarde, même série de jours
  app/               ← l'app (index.html), de 01-donnees.js à 19-demarrage.js (17-programme.js : le programme du jour, 18-bilan.js : le bilan de la semaine)
  clash/             ← Clash des Tables, de 01-reglages.js à 21-boucle.js
  radeau/            ← Le Radeau, de 01-sauvegarde.js à 15-depart.js
  bulles.js          ← Bulles (un seul fichier)
  peche.js           ← La Pêche (un seul fichier)
  mosaique.js        ← La Mosaïque (un seul fichier)
img/                 ← les images de la présentation de Clash
sw.js                ← le service worker (cache hors ligne)
docs/plan-prod.md    ← le plan pour passer en prod
manifest.webmanifest, icônes
```

Chaque fichier JavaScript commence par une ligne qui dit ce qu'il contient.

### Clash des Tables en détail

| Fichiers                               | Rôle                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `01-reglages` → `03-etat`              | réglages, sauvegarde, tirage des cartes, état d'une partie                                |
| `04-troupes` → `07-bot`                | troupes, mode histoire (îles, boss, pouvoirs), simulation, bot                            |
| `08-effets-son`, `09-dessin-outils`    | effets, sons, outils de dessin et palettes des thèmes                                     |
| `10-decor`                             | le décor de l'arène (sol, rivière, ponts) et le point d'entrée des arènes à thème (`ART`) |
| `11-arene-pirates` → `14-arene-nuages` | une arène par fichier : ses objets dessinés et ses animations                             |
| `15-rendu`                             | le dessin de chaque image (`render()`)                                                    |
| `16-interface` → `19-tuto`             | cartes en main, pavé de calcul, écrans, grande carte, présentation                        |
| `20-en-ligne`, `21-boucle`             | jeu en ligne à deux, boucle d'animation et démarrage                                      |

Pour ajouter une arène : un nouveau fichier `arene-*.js` qui remplit `ART.<thème>`, une palette dans `THEMES`
(`09-dessin-outils.js`) et le thème du secteur dans `SECT` (`05-histoire.js`).

## Règles à suivre

- **L'ordre des `<script>` compte.** Les fichiers d'une page se partagent leurs variables : ils sont chargés dans l'ordre de leur numéro.
  Un fichier peut utiliser au chargement ce que déclarent les fichiers d'avant ; dans une fonction, il peut tout utiliser.
- **Ajouter un fichier** : l'ajouter dans la page HTML (au bon rang) **et** dans la liste `FILES` de `sw.js`.
- **À chaque mise à jour** : changer `VERSION` dans `sw.js` (et le numéro de version affiché dans les réglages de `index.html`),
  sinon les téléphones gardent l'ancienne version en cache.
- **Mise en forme** : le code est formaté avec [Prettier](https://prettier.io) (réglages dans `.prettierrc.json`) :
  `npx prettier --write "**/*.{html,css,js}"`.

## Sauvegardes (dans le téléphone, `localStorage`)

| Clé                 | Contenu                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `tables-du-jour-v1` | l'app : calculs et leurs niveaux, parcours, série de jours, pseudo, canard, pièces, habits |
| `clash-tables-v1`   | Clash : difficulté, records, progression du mode histoire                                  |
| `radeau-v1`         | Radeau : niveau, or, améliorations du radeau, trophées                                     |
| `mosaique-v1`       | La Mosaïque : l'album (étoiles et meilleur temps de chaque image)                          |

Les jeux lisent et écrivent aussi `tables-du-jour-v1` (via `js/commun/lien-app.js`) : les calculs joués comptent dans
l'entraînement de l'app, et les pièces gagnées servent pour le canard. Ils notent aussi chaque calcul et chaque partie
pour le bilan de la semaine (`S.sem`, la semaine en cours, et `S.semH`, les 12 dernières semaines résumées).

## Jeu en ligne

Canard Race, Clash et Radeau utilisent le même serveur (`https://table.devanoux.fr`) : un compte créé avec le pseudo,
des salons à 4 lettres, des messages et un flux d'événements (SSE). Celui qui crée le salon fait tourner la partie
et envoie l'état à l'autre joueur.
