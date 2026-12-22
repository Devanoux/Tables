# Canard 7 · Le Mécano : trois propositions, et le prix des autres

22 décembre 2026 · v120. Essais dans une copie, réseau extérieur bloqué, Chromium seul. Scripts et résultats : `/tmp/canard-7/`
(`casse.js`, `filet.js`, `copie.js`, `resultat*.txt`, `filet*.txt`, `jours.txt`). **Mesuré**, **lu** (dans le code) et **avis** sont séparés.

**Ce qui existe déjà, et qui est bon** : 44 tests dans un vrai navigateur, une liste hors ligne contrôlée, un relevé de style, des élèves
simulés, une copie de la progression. Mesuré : la suite passe en moins de 3 minutes, aussi un samedi et un lundi simulés.
**Ce qui manque** : elle ne part pas toute seule (pas de `.github`), et elle ne joue pas Clash jusqu'au bout.

## 1. Le filet de sécurité (ma principale)

**Ce que ça change pour le joueur.** Rien à l'écran. Mais une mise à jour ne peut plus lui donner un Clash qui se bloque à la fin, ou une
série qui repart à 1, sans que l'auteur le voie. Les bugs corrigés restent corrigés.

**Défaut corrigé** : T1 et T2 (rapport 09). **Vise** : Technique 7, puis 8 (9 cassures vues sur 10).

**L'essai qui tranche, mesuré.** J'ai cassé 20 règles, une à la fois, et lancé toute la suite à chaque fois. Un test rouge est rejoué seul.

| | `npm test` aujourd'hui | Avec mon petit filet en plus |
| --- | --- | --- |
| Les 10 premières, dont 3 de Clash | **6 sur 10** | **9 sur 10** |
| Les 20 | **10 sur 20** | 19 sur 20 |
| Dont Clash | **0 sur 4** | 4 sur 4 |

- **Vues** : leçon ratée validée, erreur qui fait monter la mémoire, série après une leçon, téléphone plein sans avertir, copie qui efface,
  fichier oublié hors ligne, bilan qui plante, réglage « Le chrono me stresse » sans effet, réponses des jeux perdues, fausse paire dans La Pêche.
- **Pas vues** : dans Clash, l'écran de fin plante, le bot ne joue plus, une défaite affiche « Victoire ! », une réponse fausse pose la troupe.
  Ailleurs : lent compté comme rapide, série après un jeu, bulle fausse acceptée, toujours 3 étoiles au Phare, erreur qui fait avancer en
  course, leçons fermées montrées ouvertes.
- **Le petit filet** : un fichier de 34 lignes serrées, 24 secondes. Il joue une partie de Clash entière en accéléré, perdue puis gagnée.
- **Son défaut, mesuré aussi** : je l'ai écrit en connaissant les cassures. Sur 5 autres, choisies après, il n'en voit **aucune** ; `npm test`
  en voit 4, et rate encore celle de Clash (troupes gratuites). Un test garde ce qu'on lui a dit de garder, rien d'autre.
- **Mes trois corrections en route** : une cassure prévue n'en était pas une (trois lignes protègent déjà cette règle), je l'ai remplacée ; une
  autre plantait au lieu d'arrêter le bot, refaite ; et le filet avait oublié la série après un jeu, ajoutée ensuite.

**Coût réel** : petit pour l'envoi automatique et Playwright déclaré ; petit à moyen pour les tests. En tout, 2 ou 3 jours (avis).
**Risques** : la fausse alerte. Mesuré : sur 18 passages complets, le test `seance` a échoué 2 fois pour rien : 2 sur 13 avec 4 tests à la fois,
0 sur 5 avec les 3 d'aujourd'hui. Un test qui crie au loup finit ignoré. Et si l'hébergeur publie dès l'envoi, le test arrive trop tard :
il faut envoyer sur une branche, puis publier quand c'est vert.
**Le plus petit essai** : le brancher deux semaines. S'il est rouge plus souvent à tort qu'à raison, on répare ou on retire le test fautif.

## 2. La copie de la veille

**Ce que ça change pour le joueur.** Si sa sauvegarde devient illisible, l'app reprend celle de la veille et le dit. Aujourd'hui elle repart de
zéro sans un mot. Reprendre une copie ne peut plus tout effacer si l'écriture échoue.

**Défaut corrigé** : T5 et T6 (rapport 09), M4 (rapport 01). **Vise** : Bugs du cœur 8, et l'interdit « une perte se reproduit » (note au plus 7).
**Preuve** : lu. `load()` remplace une sauvegarde illisible par une vide, et la reprise d'une copie efface avant d'écrire (`09-progres.js:214`).
Les deux pertes ont été reproduites par l'audit, pas par moi.
**Coût** : petit. Une clé de plus, écrite une fois par jour, seulement si la sauvegarde du matin se lit bien.
**Risques** : la place double (24 Ko dans l'exemple de l'audit, donc peu). Si Safari efface tout, la copie part aussi : elle ne remplace pas le fichier à garder.
**Le plus petit essai** : dix sauvegardes abîmées exprès. Si une seule repart de zéro alors que la veille était bonne, c'est raté.
**Ordre** : avant les affaires 1, 4 et 9, qui changent toutes la sauvegarde.

## 3. Un seul endroit pour ce qui est commun

**Ce que ça change pour le joueur.** Le même bouton, la même correction et la même fin dans chaque jeu. Une réparation arrive partout le même jour.
Aucun jeu n'est oublié.

**Défaut corrigé** : T3 (rapport 09). **Vise** : Technique 9, et rend l'affaire 17 bien moins chère.
**Preuve, mesurée** : `.btn` est écrit dans 10 fichiers CSS. Sur les 9 petits jeux, il n'y a que 2 versions : 6 copies identiques, et 3 autres identiques.
**Coût** : petit pour le bouton, moyen pour la correction et la fin. Le relevé de style (`style:ref`, `style:check`) dit ce qui a bougé.
**Risque** : en faire trop. Un grand « moteur commun » serait une semaine et plus, sans rien à montrer. **Je n'en veux pas maintenant.**
**Le plus petit essai** : le bouton seul. S'il faut plus d'une journée, on s'arrête là. **Ordre** : après les retraits de l'affaire 13, avant la 17.

**Ce que je ne propose pas** : TypeScript, des modules, tout réécrire, viser 100 % de code testé. Aucun joueur n'y gagnerait cette année (avis).

## Ce que coûtent vraiment les idées des autres

Petit = moins d'une journée, moyen = quelques jours, gros = une semaine et plus, pour une personne seule, tests compris. **Les coûts sont mon avis.**
Les pièges sont **lus** dans le code, sauf mention.

| Affaire | Coût | Dépend de | Le piège caché |
| --- | --- | --- | --- |
| 1 · « Su » | **moyen à gros** | ma copie, 9 | L'ancien niveau `box` est lu dans 20 fichiers : le changer d'un coup bouge portes, jeux et couleurs. Et le temps d'une réussite n'est pas gardé : le jour de la mise à jour, tout le monde retomberait à 0 « su » |
| 2 · Rester sur les 36 | moyen | 1 | Le jeu du jour s'ouvre avec `?suite`, **sans** liste de calculs : il choisit seul. La règle ne l'atteint pas |
| 3 · Le canard montre | moyen | correction qui se ferme au doigt | Même endroit du code que ce bug : le réparer d'abord. Chaque étape de plus après une erreur est un risque de double toucher |
| 4 · Ne jamais deviner | moyen à gros | 1, 5 | × et les trois autres ont deux règles. Trois tests entiers sont à réécrire (`depart`, `regle-depart`, `test-echelle`) |
| 5 · L'œuf | moyen | 4 | Un premier lancement coupé au milieu doit reprendre, même commencé avec l'ancienne version |
| 6 · La grille (C) | petit à moyen ; le port : gros | 1 | Avant l'affaire 1, elle afficherait en grand un « su » faux |
| 7 · L'arrivée | moyen | 1, 4, 9 | Les joueurs actuels n'ont pas de « départ » : pour eux, rien à comparer, jamais |
| 8 · Les rendez-vous | moyen | 1, 7 | « Jours joués » : la liste est coupée à 120 jours, il faut un vrai compteur. Et la série est calculée à deux endroits |
| 9 · Le carnet | petit à moyen | ma copie | Un jeu ne dit pas toujours si la réponse a été tapée ou aidée. Il faut l'ajouter jeu par jeu, sinon le carnet ment |
| 10 · La preuve (B) | **gros** | 1, 9, cinq personnes | Une copie sur le même site écrase la vraie sauvegarde (mesuré, voir mon attaque) |
| 11 · Le chenal | essai papier : petit ; codé : gros | 13 | Un jeu neuf touche 3 fichiers à lui et 8 de l'app (rapport 09), plus un adversaire à régler |
| 12 · Le filet | petit à moyen | rien | Deux règles dans La Pêche (libre et séance), et des anciens records qui ne se comparent plus |
| 13 · Moins de jeux | **gros en tout**, petit à moyen par ligne | 3 pour la ligne 6 | Le mur est nommé dans au moins 10 autres fichiers. Garder sa clé dans la copie, sinon ses records partent |
| 14 · Son rythme | moyen ; le lien : moyen | 15 | À côté, les téléphones ne comparent pas leur version : deux versions, deux règles, donc deux gagnants possibles |
| 15 · Débrancher | fermer : petit ; retirer : moyen | rien | « En ligne » et « histoire » sont mêlés à 14 fichiers de Clash (118 lignes). La course à côté se sert du même code d'envoi. Mettre le filet avant |
| 16 · Récompenses | moyen | 1 | Tout suit le nouveau « su ». Changer prix et gains le même jour, sinon la boutique se vide ou se bloque |
| 17 · Une couleur | moyen | 13, puis mon idée 3 | La couleur de l'opération sert 53 fois, dans 11 feuilles de style. Sans l'idée 3, neuf fois le même travail |

**Le total** : si tout passe, plusieurs mois pour une personne seule (avis). Les affaires 1, 4, 7, 8, 9 et 16 touchent la même sauvegarde : une par version, jamais deux.
**Mon ordre** : 18 (le filet), réparer et fermer le jeu en ligne, la copie de la veille, 9, 1, 6, 2. Puis les cinq personnes, et on recompte.

## Au Procureur

- **« Le joueur ne voit rien. »** Exact. La technique pèse 5 sur 100. Je ne vends pas des points, mais le droit de changer « su » sans tout casser.
- **« Ton 9 sur 10 est arrangé. »** En partie : j'ai écrit le filet après avoir vu les trous. Les 5 cassures suivantes le montrent.
- **« Donc c'est 8 ? »** Non. Il faut d'abord le vrai code, et les autres critères de la grille.

## Affaire 18 · Le filet de sécurité : texte final jugé

> **Avant toute autre affaire**, sauf fermer le jeu en ligne. **À chaque envoi**, les tests partent tout seuls, et on ne publie que si c'est vert.
> **Clash est joué jusqu'à l'écran de fin**, perdu puis gagné ; dans Bulles, au Phare et en course, une réponse fausse reste fausse.
> **Chaque règle changée arrive avec son test**, et on casse la règle une fois pour voir ce test devenir rouge.
> **La copie de la veille** : une sauvegarde illisible n'efface plus rien, et reprendre une copie écrit avant d'effacer.
> **Le bouton commun** passe dans un seul fichier, après les retraits de l'affaire 13. Rien de plus : ni moteur commun, ni réécriture.
> **C'est réussi si** 9 cassures sur 10 sont vues, Clash compris, avec des cassures choisies par quelqu'un qui n'a pas écrit les tests.
> **On allège** si, en un mois, les alertes sont plus souvent fausses que vraies.
