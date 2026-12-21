# 04 · La courbe d'apprentissage (v120)

Méthode : la vraie séance de l'app (`prog`, `runStep`, `startLesson`, vraies listes de calculs) est jouée par un élève
simulé, 90 jours, 10 tirages par cas, dans Chromium. Sa mémoire est **indépendante de celle de l'app** : un modèle
d'oubli publié ([Pavlik et Anderson](https://www.gwern.net/docs/www/act-r.psy.cmu.edu/f4b85d71f1bd93309c094119607097a071bb09e3.pdf)).
Quand le souvenir ne vient pas, l'élève calcule, plus lentement et moins sûrement. Scripts et captures : `/tmp/audit-4/`.

**« Su à 90 % »** : en moyenne, 9 chances sur 10 de retrouver de tête, le lendemain, les 36 calculs de 2 × 2 à 9 × 9.
**« Durs »** : les 10 calculs de 6 × 6 à 9 × 9.

## 1. Note : 6 / 10

Pour qui part de zéro, le rythme est bon : pas de blocage, peu de murs, et on retient. Mais le test de départ valide des
tables qu'on ne sait pas, et l'app dit alors « Tu as fini tout le programme » dès le premier jour.

**Quelqu'un qui veut seulement réapprendre ses tables y arrive-t-il vite ?** Oui en × seul (6 jours simulés, 14 avec une
mémoire lente). Les 4 opérations le ralentissent par 3. Sauter le test de départ, par 2.

## 2. Depuis v93

- **Corrigé** : les leçons ne se bloquent plus (débutant en × : porte fermée 2 jours sur 90).
- **Corrigé** : le premier jour ne se limite plus à la table de 1.
- **Mieux** : la durée réelle. Réglée sur 10 min, la séance d'un adulte dure 7,8 min (4,7 en v93, autre méthode).
- **Corrigé, mais remplacé par un autre défaut** : le test ne valide plus une table ratée. Il valide maintenant des tables
  jamais demandées, ou calculées sans être sues (C1).
- **Reste** : avec les 4 opérations, les grandes tables arrivent tard (× 7 : 20e étape sur 45).

## 3. Ce qui est bien, à garder

- **La montée en × depuis zéro** : une table tous les 2 à 4 jours, × 7 au jour 14, × 9 au jour 21.
- **Peu de murs** : moins de 78 % de bonnes réponses 0 jour sur 90 (débutant), 1 à 2 (fragile), 4 (fragile, 4 opérations).
- **La révision espacée tient** : 90 jours après avoir arrêté l'app, il reste 73 % (débutant) à 95 % (adulte).
- **« Apprendre mes tables » coche × seul** : c'est le bon réglage pour ce but.
- **5 minutes suffisent presque à l'adulte** : su à 90 % au jour 8, contre 6 à 10 minutes.

## 4. Mesures

### Combien de jours (10 min par jour, médiane de 10 tirages)

| Profil | Leçons de 2 à 10 finies | Su à 90 % | Durs à 90 % | Reste 90 jours après l'arrêt |
| --- | --- | --- | --- | --- |
| Débutant complet, × seul | jour 24 | jour 50 | jour 38 | 73 % |
| Débutant complet, 4 opérations | jour 46 | pas en 90 jours | pas en 90 jours | 53 % |
| Adulte, moitié oubliée, × seul | jour 1 (validées par le test) | **jour 6** | jour 14 | 95 % |
| Adulte, moitié oubliée, 4 opérations | jour 1 (idem) | **jour 18** | jour 51 | 92 % |
| Même adulte, mémoire deux fois plus lente, × seul | jour 1 (idem) | jour 14 | jour 34 | 93 % |
| Même adulte sans test de départ, × seul | jour 19 | jour 13 | jour 18 | 95 % |
| Même adulte sans test, 4 opérations | jour 42 | jour 33 | jour 53 | 91 % |
| Très bon, × seul | jour 1 | jour 1 | jour 1 | 100 % |
| Fragile, × seul | jour 27 | jour 57 | jour 55 | 74 % |
| Fragile, 4 opérations | jour 42 | pas en 90 jours | pas en 90 jours | 53 % |
| Adulte, 3 jours sur 7, × seul | jour 1 (idem) | jour 17 | jour 45 | 92 % |
| Adulte, 3 jours sur 7, 4 opérations | jour 1 (idem) | jour 59 | pas en 90 jours | 87 % |

Le programme entier des 4 opérations (145 leçons et révisions) se finit vers le jour 89 pour le débutant.

### Le temps réel (minutes par séance)

| Demandé | Adulte, × | Débutant, × |
| --- | --- | --- |
| 5 | 3,5 | 4,5 |
| 10 | 7,8 | 8,9 |
| 15 | 11,2 | 12,2 |
| 20 | 14,5 | 15,6 |

Le fragile dépasse : 11 min pour 10 demandées, 13,6 la première semaine. Contrôle en temps réel dans l'app (2,5 s par
calcul environ) : révision annoncée 2,6 min, jouée en 1 min 52 ; Découverte annoncée 3 min, jouée en 1 min 09.

### La première semaine du débutant, × seul

| Jour | Leçons | Calculs nouveaux | Justes | Durée |
| --- | --- | --- | --- | --- |
| 1 | tables de 1 et 2 | 23 | 96 % | 7,9 min |
| 2 | table de 2, pratique et défi | 0 | 97 % | 7,4 min |
| 3 | table de 3 | 10 | 96 % | 7,0 min |
| 4 | table de 3, pratique et défi | 0 | 91 % | 10,0 min |
| 5 | révision 1 à 3 | 0 | 95 % | 9,7 min |
| 6 | table de 4 | 8 | 95 % | 10,1 min |
| 7 | table de 4, pratique et défi | 1 | 91 % | 9,5 min |

Bon rythme. Le nouveau arrive par à-coups : 23 calculs, puis 0, puis 10.

### Le premier lancement (parcouru dans l'app)

- 8 écrans, une dizaine de touchers et environ 300 mots avant le premier calcul ; puis l'œuf (5 touchers).
- Test : 5 à 7 calculs en × (moins d'une minute), 25 à 27 avec les 4 opérations (3 minutes).
- Durée estimée : 2 à 3 minutes en ×, 5 avec les 4 opérations.

### Par rapport à de simples fiches

Même élève, même temps, 36 cartes, sans l'app.

| | Adulte : su à 90 % | Adulte : 90 jours après | Débutant : jour 7 | Débutant : 90 jours après |
| --- | --- | --- | --- | --- |
| L'app | jour 6 | 95 % | 37 % | 73 % |
| Fiches | jour 3 | 88 % | 61 % | 45 % |

L'app démarre plus lentement, mais fait mieux tenir. Ma version des fiches est simple : l'ordre de grandeur compte, pas
la décimale.

## 5. Problèmes

### C1 · Le test de départ valide des tables qu'on ne sait pas — important

- **Reproduit dans l'app** : toucher « 12 × 7 », répondre juste à **un seul** calcul (8 × 11). Résultat : « Tu connais déjà
  tout ! », les 12 tables validées, plus aucune leçon (captures `fin-test-un.png`, `accueil-un.png`).
- **Mesuré**, 300 tests par cas, adulte qui ne sait plus 18 calculs sur 36 mais les calcule juste 4 fois sur 5 :

| Échelon touché | Les 12 tables validées | Calculs non sus notés « déjà sus » | Calculs posés |
| --- | --- | --- | --- |
| 3 × 8 | 83 % des tests | 94 % | 7,1 |
| 6 × 7 | 90 % | 97 % | 5,3 |
| 8 × 9 | 95 % | 98 % | 3,3 |
| 12 × 7 | 100 % | 100 % | 1,1 |

- Quand l'élève ne peut pas calculer ce qu'il ne sait pas, le test est précis : bon niveau dans 90 à 100 % des cas, sauf
  que savoir la table de 4 valide aussi celle de 5. L'erreur vient donc du **calcul pris pour un souvenir**.
- **Causes** (`17b-mon-programme.js`) : un calcul par échelon ; les échelons d'avant comptés sans question ; « lent »
  seulement après 15 s (`placeSlow`), alors que l'app dit 6 s partout ailleurs.
- C'est un choix écrit dans le README (« un calcul juste mais lent compte »). Il sert à ne décourager personne, mais il
  efface l'objet même de l'app : distinguer calculer et savoir.
- **Effet** : l'élève n'est pas perdu, car les révisions finissent par trouver ses trous. Mais il ne voit aucune leçon ni
  aucun objectif.
- **Correction** : voir E1. Moyen.

### C2 · « Tu as fini tout le programme », dès le premier jour — important

- **Reproduit** : c'est la phrase sous le bouton après le test de C1, puis chaque jour (890 séances sur 900 pour l'adulte
  en ×).
- Le débutant la voit à partir du jour 30, alors qu'il lui manque encore des calculs durs.
- **Cause** : « fini » compte les leçons (`P.why = 'fin'`), pas les calculs sus.
- **Correction** : tant que des calculs ne tiennent pas, dire « Il te reste 14 calculs à savoir par cœur » et les montrer.
  Petit.

### C3 · Après les leçons, l'app ne sait plus s'arrêter — important

- Part des calculs de × déjà bien sus au début de la séance (adulte, × seul), par quinzaine : 46, 55, 67, 85, 94, 98 %.
- La séance garde 10 minutes, avec les mêmes trois ou quatre étapes. C'est le grand moment d'ennui.
- **Correction** : quand presque tout tient, passer seul à une séance courte (3 à 5 min), et proposer une suite : aller
  plus vite, la division, les tables de 11 et 12. Moyen.

### C4 · Rectangles presque tous les jours — important

- En × seul, « Jouer · la table du moment » ouvre Rectangles dans 94 % des cas pour l'adulte (28 jours sur 30) et 77 % pour
  le débutant. Avec les 4 opérations, c'est Bulles (62 % pour l'adulte).
- **Cause** : `memDiag` prend toujours le premier jeu du type d'erreur le plus fréquent, et Rectangles est premier pour
  « table voisine » et « calcul miroir ». Deux fautes en 14 jours suffisent.
- Vérifié en changeant le type des fautes simulées : le résultat reste entre 75 et 94 %.
- L'agent 3 trouve moins (10 à 12 jours sur 30) avec un autre élève simulé : à départager avec de vraies sauvegardes.
- **Correction** : tourner entre les 2 ou 3 jeux qui aident, jamais le même deux jours de suite. Petit.

### C5 · « Le nombre caché » demande des tables pas encore apprises — moyen

- Étape 14 sur 45, juste après la table de 5. Mais le tirage va de 2 à 10 dans les deux sens (`operations.js:582`) : un
  calcul sur cinq vaut 8 × ? = 56 ou 7 × ? = 63.
- Son Défi est la leçon la plus ratée du débutant en 4 opérations (16 échecs en 10 parcours). C'est le vrai mur du début.
- **Correction** : ne tirer que dans les tables vues. Petit.

### C6 · Avec les 4 opérations, les tables avancent trois fois moins vite — moyen

- Adulte : 18 jours au lieu de 6. Seulement 17 % des calculs posés sont des multiplications.
- Débutant : × 7 au jour 33 au lieu de 14, × 9 au jour 40 au lieu de 21.
- C'est normal, il y a quatre fois plus à apprendre. Mais rien ne le dit au premier lancement.
- **Correction** : le dire (« Les tables seules iront plus vite ») et proposer une opération prioritaire. Petit.

### C7 · Même rythme pour une table facile ou difficile — moyen

- Chaque table prend les mêmes 3 leçons sur 2 jours, sue ou pas. L'adulte sans test passe sa première semaine sur les
  tables de 1 à 4, avec 62 à 90 % de calculs déjà sus. Il n'arrive à × 6 qu'au jour 10.
- Avec les 4 opérations, sans test : 97 à 100 % de calculs faciles toute la première semaine.
- Ce cas est réel : quitter le test avant la fin y mène (I2 du rapport 1).
- **Correction** : voir E2. Moyen.

### C8 · Les durées annoncées sont fausses — moyen

- Une Découverte est comptée 3 min, elle dure 70 à 90 s ; un Défi, compté 2 min, dure 40 à 80 s. D'où 22 à 30 % de temps en
  moins pour l'adulte, et une séance trop longue pour le fragile.
- **Correction** : régler `lesMin` et `pace` sur le temps mesuré chez chacun. Petit.

### C9 · Une vague de révisions au 4e jour — mineur

- Le test donne à tous les calculs validés la même échéance : 3 jours. Adulte en 4 opérations : 165 calculs à revoir le jour
  4, encore 83 le jour 7.
- L'élève ne voit pas ce nombre, mais ses calculs vraiment fragiles attendent leur tour derrière les autres.
- **Correction** : étaler entre 2 et 10 jours, les plus durs d'abord. Petit.

### L'ordre des 45 étapes

Lu et simulé : l'ordre se tient, chaque opération monte sans saut. Deux réserves (avis) : « Le nombre caché » vient trop
tôt ou trop large (C5) ; ÷ 2, 5 et 10 attend l'étape 26, soit 13 étapes après la table de 5, à cause de × 10.
Les portes jouent peu : fermées 2 jours sur 90 en ×, 13 à 23 avec les 4 opérations sans test, et une leçon vient quand même.

## 6. Idées, essayées en simulation (× seul)

| Idée | Résultat simulé | Coût |
| --- | --- | --- |
| **E1 · Bilan des 36 calculs** au départ (2 min) : su = juste en moins de 5 s ; les autres deviennent la liste à apprendre | adulte : su à 90 % au jour 2 au lieu de 6 ; mémoire lente : jour 8 au lieu de 14 | moyen |
| **E2 · 8 calculs avant chaque table** : 7 justes et rapides, la table est validée | adulte sans test : tables finies au jour 10 au lieu de 19 | moyen |
| **E3 · Une carte des 36 calculs** comme objectif : « encore 14 » | pas simulable ; donne un but et une fin (C2, C3) | petit |

E1 et E2 ne changent presque rien à ce qui reste après 90 jours : ils font gagner du temps au début.

## 7. Repartir de zéro ?

**Non.** Le moteur (révision espacée, séance, portes) donne une bonne courbe à qui part de zéro. Ce qui manque est autour :
savoir ce que la personne sait vraiment, et lui dire ce qu'il reste. Seul le test de départ est à refaire, pour ×.

## 8. Pas vérifié, et limites

- **Ce sont des élèves simulés.** Les jours donnent un ordre de grandeur et servent surtout à comparer des réglages. Les
  profils (forces de départ, vitesse, chances de calculer juste) sont mes choix.
- Le modèle d'oubli vient d'une expérience de vocabulaire japonais avec 40 personnes, pas de tables. Il ignore les
  confusions entre calculs (7 × 8 et 6 × 9) : les vrais délais sont sans doute plus longs.
- La correction est supposée lue. Si B1 du rapport 3 existe sur iPhone, tout est plus lent.
- **Les jeux ne sont pas joués** : leurs calculs sont repris et leur durée estimée. La durée réelle des étapes de jeu, donc
  des séances entières, reste à mesurer.
- En + et −, l'élève progresse mais n'oublie pas : les résultats des 4 opérations sont un peu optimistes pour + et −.
- Contrôle en temps réel : une seule séance, deux étapes.
- Le retour du soir et les parties libres ne sont pas comptés.
- L'ennui et le mur sont déduits des taux de réussite. Seule une vraie personne peut les confirmer.
