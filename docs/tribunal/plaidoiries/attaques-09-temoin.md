# Attaques du Témoin (canard 9) : affaires 1, 11 et 14

22 décembre 2026 · v120. Scripts : `/tmp/canard-9/affaire1.js`, `affaire11.js`, `affaire14.js`. Joueurs **simulés** : ils disent si une
règle tient, pas ce que feront de vraies personnes.

## Affaire 1 · Que veut dire « su » ?

**Bonne idée. Son point le plus faible : la formule du Prof, « 1,75 fois ton temps ».** Elle multiplie aussi le temps des doigts. Plus tu
tapes lentement, plus tu as le temps de calculer : tu reçois des « su » faux.
- **Mesuré**, adulte du Prof, calculs acceptés à tort : 4 % avec ses doigts normaux, 15 % avec 1 s de plus, **32 %** avec 2 s de plus. Avec
  « ton temps **plus** 1,3 s » (réglé par moi) : 5 % dans les trois cas. Les réponses de tête passent toutes, des deux façons.
- **Reste un trou** : chez qui calcule vite, les deux règles se trompent déjà 30 et 40 fois sur 100.

**Je change d'avis si** le texte dit « plus un temps fixe », réglé en demandant à cinq personnes « de tête ou calculé ? ». Alors, oui.

### Faut-il une vraie attente de 21 jours ? Non, pas pour chaque calcul
- **Elle coûte cher** (essais du Prof) : si tout ce qui semble solide attend, le débutant tombe de 73 à 56 %, 90 jours après l'arrêt.
- **Elle n'apprend beaucoup que chez le fragile.** Calculs « vraiment attendus » contre « estimés », au jour 60 avec 6 dormeurs, retrouvés de
  tête un mois après : débutant 70 et 69 %, adulte 98 et 96 %, fragile **100 et 82 %**. Très peu de calculs, surtout pour le débutant.
- **Mais une estimation doit se dire.** Au jour 30, 53 % seulement des calculs « estimés à 21 jours » du débutant tiennent un mois. L'app
  écrit donc « su **aujourd'hui** », jamais « prouvé ». La vraie attente est un sondage sur quelques calculs : c'est l'affaire 10.

## Affaire 11 · Le chenal

**Bon jeu. Son point le plus faible : il ne peut pas voir ce que tu sais.** La réponse est toujours écrite sur la grille : tu la
**reconnais**. Si l'affaire 1 passe (« un choix ne suffit jamais »), une partie gagnée ne fait avancer **aucun** des 36 calculs.
- **Mesuré** : sans multiplier, en estimant à 10 % près et en touchant la case libre la plus proche, on tombe juste **45 %** du temps (40 %
  sur les durs).
- Faire taper le résultat ne répare pas tout : il reste affiché, et on le vise **avant** de bouger le pion. Le temps mélange stratégie et calcul.

**Je change d'avis si** le texte dit : « pour le plaisir, hors de la séance ; une erreur peut envoyer un calcul à revoir, une réussite ne
compte jamais comme su », et si, sur papier, deux duos sur trois en redemandent.

## Affaire 14 · Chacun contre son rythme

**Bonne règle. Son point le plus faible : elle ne dit pas d'où viennent tes « 20 dernières réponses ».** Le Copain les simule au même niveau
que la course. Or la course écarte × 1 et × 10 (sauf si tu choisis ces tables), que les leçons posent (`makeQs`, `js/app/16-course.js`).
- **Mesuré**, 2 s contre 5 s, même effort, sans triche. Le plus lent gagne 51 % si son rythme vient du même mélange que la course, **79 %**
  s'il vient d'une leçon dure, **15 %** d'une leçon facile (mes mélanges, avec les difficultés du Copain).
- La leçon d'avant pèse donc plus que l'effort : aller 20 % plus vite donne 68 %. Et l'app féliciterait un progrès qui n'existe pas.

**Je change d'avis si** le rythme vient **seulement de courses**, avec les mêmes sortes de calculs, et si la première course dit « on
mesure ton rythme », sans gagnant. Alors, oui.

**La barque, à part : non pour l'instant.** Rien de plus que le Procureur : il faut d'abord une règle où partager gagne.
