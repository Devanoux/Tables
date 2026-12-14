# Tables du jour

Une application web pour s'entraîner au calcul mental (multiplications, additions, soustractions), avec un canard à
habiller et des jeux. Elle s'installe sur le téléphone (PWA) et marche aussi sans réseau.

Le bouton du milieu de la barre du bas choisit l'opération : **×** → **+** → **−**. Le parcours, l'entraînement, le
programme du jour, les progrès, le bilan et la plupart des jeux suivent ce choix (La Pêche reste en multiplication).

- **L'app** (`index.html`) : le parcours de leçons, l'entraînement personnalisé, les progrès, « Mon canard » et la course **Canard Race**.
- **Clash des Tables** (`clash.html`) : deux cartes multipliées donnent un soldat ; mode histoire avec une grande carte et 4 arènes.
- **Bulles** (`bulles.html`) : éclate la bulle qui porte la bonne réponse.
- **La Pêche** (`peche.html`) : un nombre s'affiche (? × ? = 36) et des poissons numérotés nagent ; touche les deux
  qui le forment (4 et 9, ou 6 et 6) ; pour réviser les divisions.
- **Le Phare** (`phare.html`) : un gros calcul (4370 × 43, 2486 + 739…) découpé en étapes ; chaque étape juste fait
  monter le canard, et 5 calculs allument le phare. 6 niveaux par opération.

Le Radeau (`radeau.html`) et La Mosaïque (`mosaique.html`) sont mis de côté pour l'instant : leurs fichiers restent
dans le dépôt, mais l'app n'y mène plus et ils ne sont plus gardés hors ligne.

Aucune installation ni compilation : ce sont des pages HTML, du CSS et du JavaScript simples.

## Lancer l'app

Ouvre `index.html` dans un navigateur, ou sers le dossier avec n'importe quel serveur de fichiers.
Le mode hors ligne (service worker) ne s'active qu'en `https`.

## Organisation des fichiers

```
index.html  clash.html  radeau.html  bulles.html  peche.html  mosaique.html  phare.html   ← les pages : seulement le HTML
css/
  app.css  clash.css  radeau.css  bulles.css  peche.css  mosaique.css  phare.css   ← les styles, un fichier par page
  police.css         ← la police Nunito, embarquée (marche hors ligne)
fonts/               ← fichiers de la police Nunito + sa licence (OFL)
js/
  duck.js            ← le canard perso (couleurs, chapeaux, pièces, garde-robe), partagé par toutes les pages
  commun/
    outils.js        ← petits outils partagés ($, rand, ck…)
    operations.js    ← les trois opérations : unités du parcours en + et −, tirage, astuces, niveaux (boîtes)
    son.js           ← moteur de sons commun (notes, bruits, vibrations, réglage « Son » partagé)
    semaine.js       ← ce qu'on note pour le bilan de la semaine (calculs, vitesse, parties), app et jeux
    lien-app.js      ← lien des jeux avec l'app : même sauvegarde, même série de jours
  app/               ← l'app (index.html), de 01-donnees.js à 19-demarrage.js (17-programme.js : le programme du jour, 18-bilan.js : le bilan de la semaine, ouvert tout seul le lundi)
  clash/             ← Clash des Tables, de 01-reglages.js à 21-boucle.js
  radeau/            ← Le Radeau, de 01-sauvegarde.js à 15-depart.js
  bulles.js          ← Bulles (un seul fichier)
  peche.js           ← La Pêche (un seul fichier)
  mosaique.js        ← La Mosaïque (un seul fichier)
  phare.js           ← Le Phare (un seul fichier)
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
| `14b-plage-plate`                      | la plage à plat des parties contre le bot : sol, canal, pontons, châteaux vus de face     |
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
| `phare-v1`          | Le Phare : pour chaque opération, les étoiles de chaque niveau et le niveau débloqué       |

Les jeux lisent et écrivent aussi `tables-du-jour-v1` (via `js/commun/lien-app.js`) : les calculs joués comptent dans
l'entraînement de l'app, et les pièces gagnées servent pour le canard. Ils notent aussi chaque calcul et chaque partie
pour le bilan de la semaine (`S.sem`, la semaine en cours, et `S.semH`, les 12 dernières semaines résumées).

Dans `S.facts`, la clé dit l'opération : `7x8` (multiplication), `3+8` (petite addition), `14-6` (petite soustraction),
`+@32` ou `-@22r` (une compétence : « 3 chiffres + 2 chiffres », « 2 chiffres − 2 chiffres avec retenue »…). `S.op` est
l'opération choisie ; le parcours garde les leçons des trois opérations dans `S.path` (`t7-d` en ×, `a3-p` en +, `s3-c`
en −), et chaque opération a son programme du jour (`S.prog`, `S.proga`, `S.progs`).

## Jeu en ligne

Canard Race, Clash et Radeau utilisent le même serveur (`https://table.devanoux.fr`) : un compte créé avec le pseudo,
des salons à 4 lettres, des messages et un flux d'événements (SSE). Celui qui crée le salon fait tourner la partie
et envoie l'état à l'autre joueur.
