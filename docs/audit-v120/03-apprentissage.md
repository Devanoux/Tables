# 03 · Qualité de l'apprentissage (v120)

Méthode : code lu, 6 leçons jouées en entier (Découverte en ×, +, −, ÷ ; Pratique et Défi en ×) dans Chromium tactile (390 × 844), réponses justes, fausses et lentes ;
7 429 astuces de +, −, ÷ générées et relues par un script, plus toutes les astuces de × jusqu'à 15 × 12.
Scripts et captures : `/tmp/audit-3/`.

## 1. Note : 5,5 / 10

Le moteur est bon : on tape la réponse, les calculs reviennent de plus en plus tard, les erreurs sont comprises. Mais au
doigt, la correction disparaît avant d'être lue (B1, à confirmer sur iPhone), et l'app annonce « par cœur » trop tôt.
**6,5 si B1 n'existe pas sur iPhone.**

## 2. Depuis v93

- **Corrigé** : une faute sur un calcul bien su ne remet plus tout à zéro (mesuré : 180 jours → 3 jours, revu le
  lendemain) ; « Quelle opération ? » travaille le sens ; un même calcul ne revient plus deux fois de suite.
- **Reste** : aucun test témoin pour savoir si l'on retient vraiment. Vrai ou faux ne paie plus le hasard, mais le hasard
  remplit encore la mémoire (B4).
- **Régressé** : rien trouvé. L'historique du dépôt est trop court pour dater B1.

## 3. Ce qui est bien, à garder

- **Taper la réponse** dans les leçons et la course. Avec une correction, la réponse écrite fait au moins aussi bien que le
  choix multiple, parfois mieux ([Kang 2007](https://www.gwern.net/docs/spaced-repetition/2007-kang.pdf),
  [Smith et Karpicke 2014](https://learninglab.psych.purdue.edu/downloads/2014/2014_Smith_Karpicke_Memory.pdf)).
- **Les intervalles** : juste et rapide, un calcul revient aux jours 1, 4, 11, 26, 57, 120 (mesuré). Se tester encore après
  avoir su aide beaucoup, relire n'aide pas
  ([Karpicke et Roediger 2008](https://profiles.wustl.edu/en/publications/the-critical-importance-of-retrieval-for-learning/)).
- **La correction qui nomme l'erreur** : « 63, c'est 7 × 9. », puis l'astuce. Le calcul raté revient à la fin de la leçon.
- **Les astuces de × et ÷** : aucune fausse. Elles donnent des chemins (double du double, × 10 moins une fois).
- **Un indice** ne compte ni comme réussite ni comme erreur ; une seule réussite compte par jour.

## 4. Problèmes

### B1 · Au doigt, la correction se ferme toute seule — bloquant

- **Reproduit** 15 fois sur 15 (3 tailles d'écran, appuis de 0 à 300 ms), Chromium tactile. À la souris et au clavier :
  tout va bien, c'est pourquoi `npm test` ne le voit pas.
- **Étapes** : Pratique de la table de 2, réponse fausse, toucher ✓. **Résultat** : le calcul suivant s'affiche tout de
  suite. **Attendu** : la correction reste jusqu'à « Continuer ».
- **Cause** : `11-quiz.js:145` valide dès que le doigt touche ; `check()` cache le pavé et met « Continuer » à la place de
  ✓ ; le `click` du même toucher tombe sur « Continuer » (journal d'événements : `click → nextBtn`).
- **Effet** : l'élève ne voit ni la bonne réponse, ni l'explication, ni l'astuce.
- **Correction** : ignorer « Continuer » pendant 400 ms, ou valider ✓ au relâcher ; un test avec un vrai toucher. Petit.
- **iPhone : pas vérifié.** Safari ne choisit pas la cible d'un toucher comme Chromium. À essayer en premier.

### B2 · « Par cœur » arrive trop tôt et ne redescend jamais — important

- **Trois bonnes réponses en 4 jours suffisent** (jours 0, 1 et 4) : `box >= 4`, soit 6,5 jours de tenue
  (`09-progres.js:21`, `duck.js:638`). Mesuré.
- **5,9 s compte comme 2 s** : `opSlow` met la limite à 6 s (`operations.js:796`). On a le temps de compter de 7 en 7.
- **Même en 15 s à chaque fois**, le calcul devient « par cœur » au jour 28.
- **Après 6 mois sans jouer**, Progrès affiche « 100 / 100 calculs connus par cœur », alors que l'app estime elle-même
  la chance de les retrouver à 26 % et en a 55 sur 55 à revoir.
- **En + et −**, une étape entière (« 3 chiffres + 3 chiffres ») compte pour 1 « calcul » su par cœur.
- **Correction** : par cœur = 21 jours de tenue, dernière réponse en moins de 3 s (moins le temps de taper) et mémoire du
  jour à 80 % au moins ; sinon « à rafraîchir ». Dire « méthode maîtrisée » pour les étapes. Garder les pièces déjà
  gagnées. Moyen. Le seuil de 3 s est un avis : aucune source ouverte ne donne un chiffre reconnu par tous.

### B3 · Des astuces fausses ou vides en + et − — important

Affichées dans la Découverte et après une erreur (captures `m1b`, `m2`, `p2`) :

| Ce qui s'affiche | Quand | Où |
| --- | --- | --- |
| « complète : 4 + ? = 9 = 5 » : une égalité fausse | 21 calculs sur 45 de « − Jusqu'à 10 » | `operations.js:901` |
| « Pense à la retenue. » pour 78 + 1 ou 64 − 20 | toute erreur de 10, même sans retenue | `11-quiz.js:299`, `memoire.js:169` |
| « 78 + 1 = 79 » en guise d'astuce | presque toute l'étape « 2 chiffres ± 1 chiffre », la moitié des « dizaines » | `operations.js:898`, `917` |
| « 8 + 8 = 16, puis + 0 = 16 », « 3 + 7 = 10 = 10 » | doubles, compléments à 10 | `operations.js:882-883` |

La fausse « retenue » est aussi notée comme type d'erreur, et envoie vers le mauvais jeu. **Correction** : « 4 + 5 = 9,
donc 5 » ; « 8 + 1 = 9, les dizaines ne bougent pas » ; retenue seulement s'il y en a une ; un test qui relit toutes
les égalités. Petit.

### B4 · Un choix au hasard compte comme un calcul su — important

- **Reproduit** : 12 cartes de Vrai ou faux en disant toujours « Faux » : 6 calculs notés justes et rapides, comme une
  réponse tapée (`vraifaux.js:340`).
- **Simulé** (4 000 calculs, 30 jours, pile ou face à chaque révision) : 34 % passent « par cœur » à un moment.
- Bulles, La Pêche et Le mur notent aussi un choix comme une réponse tapée (lu dans le code).
- **Correction** : donner un poids au jeu dans `memReview` : taper 1 ; choisir 0,5 ; vrai ou faux 0,25. Un calcul ne
  devient « par cœur » qu'avec une réponse tapée. Petit.

### B5 · Pratique réussie avec 0 sur 15 — important

- **Reproduit** : tout faux au premier essai → « Bel effort ! Leçon terminée, la suivante est débloquée », une étoile,
  +5 pièces « leçon réussie ». La Pratique n'a pas de minimum (`need: 0`).
- Le Défi rattrape (11 sur 12), mais l'élève y arrive sans savoir. **Correction** : sous 60 %, garder la leçon comme faite,
  mais proposer « encore un tour sur les ratés » avant le Défi, sans pièces de réussite. Petit.

### B6 · La lenteur n'est jamais dite — moyen

- **Reproduit** : Défi de la table de 7 à 20 s par calcul → « Parfait ! », 3 étoiles, « Aucune erreur. Chapeau. » Rien ne
  montre à l'élève qu'il calcule encore. L'app le note, puis se tait.
- Une bonne réponse lente mérite l'astuce : c'est le moment de passer du détour au rappel direct.
- **Correction** : après une réponse lente, l'astuce pendant 1,5 s ; à la fin, « justes, encore lents : 7 × 8, 7 × 6 ».
  Rien de tel en mode sans chrono. Petit.

### B7 · Des leçons peu mélangées, dans l'ordre — moyen

- **La Découverte** montre la table avec ses réponses, puis la demande de 7 × 1 à 7 × 12 dans l'ordre
  (`10-apprendre.js:64`) : ajouter 7 suffit, on ne cherche rien en mémoire.
- **La Pratique** pose 12 calculs de la table, puis 3 révisions toujours à la fin (`07-parcours.js:288`, 5 essais sur 5).
- Mélanger aide : 61 % contre 38 % un mois après, dans
  [54 classes](https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf). Limite : c'était des problèmes
  d'élèves de 7th grade, pas des tables ; les auteurs disent aussi qu'un nouveau savoir peut demander d'abord un peu de
  pratique groupée.
- **Correction** : Découverte en petits paquets de 3 ou 4 calculs, chacun montré puis demandé dans le désordre ;
  Pratique à 9 + 6 mélangés. La taille du paquet a un grand effet sur la rétention des multiplications
  ([Université du Minnesota](https://experts.umn.edu/en/publications/effect-of-modifying-intervention-set-size-with-acquisition-rate-d/)).
  Moyen.

### B8 · Le Défi de − pose des calculs jamais vus — moyen

- **Mesuré** (40 tirages, tout juste) : « − Jusqu'à 10 » et « − Passer la dizaine », 12 calculs du Défi sur 12 sont
  nouveaux ; « Diviser par 2, 5 et 10 », 6 sur 12. Après 3 leçons, il reste 11 calculs sur 45 jamais vus en −.
- **Cause** : `prio()` donne 4 à un calcul jamais vu et presque 0 à un calcul réussi aujourd'hui (`05-calculs.js`).
- **Correction** : au Défi, 9 calculs vus en Pratique et 3 nouveaux au plus. Petit.

### B9 · Le sens des opérations est absent des leçons — moyen

- Aucun dessin ni situation dans une Découverte : on n'y dit jamais que 7 × 8, c'est 7 paquets de 8, ni que diviser, c'est
  partager. La Découverte de × 1 commence par une règle.
- Rectangles ou « Quelle opération ? » viennent 10 à 12 jours sur 30 à 10 et 15 min, 5 avec « plus vite », **0 à 5 min**
  (séances construites par l'app, élève simulé).
- Le guide américain [WWC](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf)
  donne un niveau de preuve fort aux représentations, et place l'entraînement chronométré après la stratégie.
- **Correction** : un écran avant la table, avec un rectangle de cases qui grandit d'une rangée ; pour −, une droite des
  nombres ; pour ÷, un partage. Moyen.

### B10 · Petits défauts — mineur

- **Au Défi, un calcul raté n'est pas refait**, même à la fin (`retry: false`, mesuré : la liste reste à 12). Le proposer
  après le score.
- **L'astuce change de méthode** : la leçon de 7 dit « × 5 + × 2 », la correction de 7 × 8 dit « double 3 fois ».
- **7 × 8 = 54** (faute plausible) : rien n'est expliqué, seulement l'astuce.
- **L'indice du reste** donne presque la réponse (« 7 × 6 = 42, c'est trop »).

## 5. Idées

| Idée | Ce qu'elle apporte | Coût |
| --- | --- | --- |
| Refaire tout de suite : après une erreur, retaper la bonne réponse, puis la revoir 3 calculs plus loin | la correction devient un acte, plus une lecture | petit |
| Test témoin : 20 calculs au départ, puis à 1, 2 et 6 mois | la seule preuve que l'app fait retenir | moyen |
| Trois états par calcul : « je calcule », « ça vient », « par cœur » | montre le passage du calcul à l'automatisme | moyen |
| « Pourquoi ? » : choisir la stratégie avant la réponse (7 × 8 = 7 × 7 + ?) | fait servir les astuces | moyen |

## 6. Repartir de zéro ?

**Non, pas pour cette partie.** La mémoire, le classement des erreurs et les astuces de × et ÷ sont le plus dur à faire,
et ils marchent. B1 à B6 et B8 sont des réglages. Seule la Découverte mérite d'être refaite (B7, B9).

## 7. Pas vérifié

- **B1 sur un vrai iPhone** : WebKit n'est pas installé ici, et ne remplacerait pas un téléphone.
- Si de vraies personnes retiennent mieux : les élèves sont simulés.
- Le poids exact des choix (B4) et le seuil de 3 s : des avis, à régler avec de vraies données.
- La mémoire écrite par Clash, Le Phare, Le nombre caché et La chasse : lue en partie, pas jouée.
- Canard Race : code lu seulement (bonne réponse affichée 2 s, sans explication).
- Études : 9 recherches faites. L'étude du Minnesota et celle de 2008 sont lues par leur résumé, les autres sources en
  partie, avec un outil qui résume les pages.
