# Suivi de l'audit v120

Ce fichier dit où en est l'audit. Toute session qui reprend le travail le lit en premier et le met à jour.

- **Version auditée** : v120, commit `ee78488`. Ne pas suivre `main` si elle bouge : on audite cette version.
- **Branche** : `claude/audit-v120`. Ne jamais écrire sur `main`, ne pas ouvrir de pull request.
- **On n'écrit que dans** `docs/audit-v120/`. Le code de l'app n'est pas modifié pendant l'audit.
- **Le dépôt est public** : aucune information personnelle, aucun secret. Une faille exploitable du serveur est
  signalée ici en termes généraux seulement ; le détail est donné à Devan dans la conversation.

## Verrou

Une seule session travaille à la fois. Dernier signe de vie = date du dernier commit de la branche.
S'il a moins de 90 minutes et que l'état ci-dessous n'est pas « terminé », une autre session travaille : s'arrêter.

- **État** : terminé

## Les agents

À faire → en cours → rapport écrit → vérifié (le superviseur a refait les constats graves lui-même).
« En cours » sans rapport après une coupure = à relancer, en gardant ce que le brouillon contient déjà.

| N° | Thème | Rapport | État |
| --- | --- | --- | --- |
| 1 | Bugs du cœur : séance, sauvegarde, dates, navigation, réglages | `01-bugs-coeur.md` | vérifié |
| 2 | Bugs des jeux et des calculs | `02-bugs-jeux.md` | vérifié |
| 3 | Apprentissage : leçons, mémoire, retours après erreur | `03-apprentissage.md` | vérifié |
| 4 | Courbe d'apprentissage : premier jour, test de départ, 90 jours simulés | `04-courbe.md` | vérifié |
| 5 | Les petits jeux : fun, utilité, cohérence entre eux | `05-petits-jeux.md` | vérifié |
| 6 | Clash, Canard Race et jeu en ligne | `06-clash-course.md` | vérifié |
| 7 | Motivation : série, pièces, boutique, canard, envie de revenir | `07-motivation.md` | vérifié |
| 8 | Design, textes, accessibilité, cohérence de toute l'app | `08-design-coherence.md` | vérifié |
| 9 | Code, performance, hors ligne, serveur : réécrire ou non ? | `09-technique.md` | vérifié |
| 10 | Produit : comparaison, idées, repartir de zéro ? (après les 9 autres) | `10-produit-idees.md` | vérifié |
| – | Contre-vérification par un agent neuf | `11-contre-verification.md` | fait |
| – | Synthèse, note sur 10, plan | `../audit-v120.md` | fait |

## Ordre

Groupes de 3 au plus (2 processeurs) : 1-3-9, puis 2-4-5, puis 6-7-8, puis 10, la contre-vérification, la synthèse.
Un commit et un push après chaque rapport.

## Journal

- 21 déc. 2026 : branche créée, `npm test` : tout passe sur v120.
- 21 déc. 2026 : agents 1, 3 et 9 lancés. Reprise automatique créée (toutes les 5 h, première à 1 h 59).
- 22 déc. 2026 : rapports 1 et 3 écrits, vérification en cours. Agents 2 et 4 lancés, 9 toujours en cours.

## Vérifications du superviseur

- **Rapport 1** : I1 refait (12 jours → 1 sans la date de départ, 13 avec), I3 refait (leçon perdue 5 fois sur 5), I2 et
  I4 confirmés dans le code (`placeable()` n'est plus appelée nulle part ; `copyData` lit le stockage).
- **Rapport 3** : B1 refait au doigt dans Chromium (à la souris, la correction reste) ; à confirmer sur iPhone, car
  Safari choisit autrement la cible d'un toucher. B2, B3 et B5 refaits. B4 non refait : pris dans le rapport.
- **Rapport 9** : T4 (serveur) et T11 (touche 5 de Clash) confirmés dans le code, absence de vérification automatique
  confirmée. T1, T3 et les mesures de vitesse non refaits : pris dans le rapport. Le détail de T4 est donné à Devan dans
  la conversation, pas ici.
- 22 déc. 2026 : agent 5 lancé (2 et 4 toujours en cours). Ensuite : 6, 7, 8.
- **Rapport 4** : C1 et C2 refaits (« 12 × 7 » touché, un seul calcul juste en 9 s : tables validées, puis « Tu as fini
  tout le programme »). Les durées en jours viennent d'une simulation, non refaites. C4 est à départager avec le rapport 3.
- 22 déc. 2026 : agent 6 lancé (2 et 5 toujours en cours). Ensuite : 7, 8.
- **Rapport 2** : I1 refait (0 étape juste, 3 étoiles, phare 2 ouvert), I4 vu sur capture et dans le code, I2 confirmé dans
  le code pour Clash, La Pêche et Le mur. I3 et I5 non refaits : pris dans le rapport.
- 22 déc. 2026 : agent 7 lancé (5 et 6 toujours en cours). Ensuite : 8, puis 10.
- **Rapport 6** : plafond du bot (3,2 s) et Clash proposé le week-end même sans chrono confirmés dans le code ; course en
  ligne bloquée vue sur capture, avec la cause dans le code. Les taux de victoire viennent d'une simulation, non refaite.
- 22 déc. 2026 : agent 8 lancé (5 et 7 toujours en cours). Ensuite : 10.
- **Rapport 7** : M2 (série à 0 après un jour manqué), M4 (croissance arrêtée à 15 jours) et le coffre de M3 (10 pièces
  plus la série, sans regarder les réponses) confirmés dans le code. Les gains par jour viennent d'une simulation, non refaite.
- Restent en cours : 5 et 8. Ensuite : 10, contre-vérification, synthèse.
- **Rapport 5** : J1 refait au Phare (0 étape juste, 15 erreurs : « Le phare brille ! », 1 étoile, +2 pièces, « Phare
  suivant ») et règle des étoiles confirmée dans le code des jeux ; J4 confirmé dans le code (liste `TWO`). Le fun est un avis.
- Reste en cours : 8. Ensuite : 10, contre-vérification, synthèse.
- **Rapport 8** : D1 rejoué avec le script de l'agent (dans l'app installée sur un écran de 844 px, le bouton reste
  visible) ; A2 confirmé dans le code (une seule feuille a le rôle « dialog »). Le reste est pris dans le rapport.
- Agent 10 lancé. Ensuite : contre-vérification, puis synthèse.
- **Rapport 10** : relu en entier ; le piège du service worker est confirmé dans `sw.js`. Point à changer dans la synthèse :
  le durcissement du jeu en ligne passe au tout début, pas à l'étape 6. Les idées restent des avis, sans prototype.
- Contre-vérification lancée. Ensuite : synthèse `docs/audit-v120.md`, document Claude, état « terminé », fin de la reprise.
- **Contre-vérification** : 20 constats refaits, 0 faux, 9 nuancés ; les nuances sont reprises dans la synthèse.
- Synthèse écrite : `docs/audit-v120.md`, note globale 6/10.
- 22 déc. 2026 : audit terminé, synthèse publiée dans un document Claude privé, reprise automatique arrêtée.
