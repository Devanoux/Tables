# Canard 3 · Le Nouveau : les 10 premières minutes et la première semaine
**Ma thèse** : l'app pose 7 écrans de questions à quelqu'un qui n'a encore rien fait. Elle devrait lui poser un calcul.

## 1. Ce que j'ai vécu (v120, 390 × 844, vrais touchers)
**Comment j'ai mesuré** : l'app tourne en temps réel, les vrais boutons sont touchés. Le lecteur est un modèle : 200 mots par
minute, 0,7 s par choix, 1,5 s pour un calcul su, 5 s sinon. Les secondes servent à comparer, pas à prédire. Je me suis arrêté
à l'entrée du premier jeu. Les jours 2 à 7 viennent de l'élève simulé du rapport 4. Aucune vraie personne.

| Depuis l'ouverture | Débutant, v120 | Adulte, v120 | Débutant, prototype | Adulte, prototype |
| --- | --- | --- | --- | --- |
| Premier calcul prêt | 147 s, 18 touchers | 100 s, 11 touchers | **5 s**, 0 toucher | **5 s**, 0 toucher |
| Première réussite | 150 s | 109 s | **8 s** | **8 s** |
| Le canard est né (premier plaisir) | 97 s | 148 s | **36 s** | **49 s** |
| Mots affichés avant le premier calcul | 388 | 279 | 17 | 17 |
| Premier jeu | 257 s, 80 touchers | 182 s, 34 touchers | proposé vers 90 s | proposé vers 100 s |

Le prototype est une page jetable : même lecteur, éclosion comptée 8 s, 8 calculs pour l'adulte. Il prouve la vitesse, pas le plaisir.

| Écran | Ce qu'un nouveau comprend ou pas |
| --- | --- |
| 1. L'œuf | Très belle promesse. Puis six écrans sans canard. |
| 2 et 3. Le but, les opérations | Deux fois la même question : × est déjà coché. |
| 4. « Le plus dur que tu fais de tête » | Le débutant doit toucher « Pas encore » : son premier geste est un aveu. |
| 5 à 7. Le temps, le chrono, le pseudo | « Les anciennes » : quelles anciennes ? Et on juge un chrono jamais vu. |
| 8. Avant le test (adulte) | 55 mots de règles. « Un calcul juste compte, même lent. » |
| Le test (adulte) | **Un canard jaune nage déjà dans la carte, puis fait la fête à la fin. L'œuf n'éclot qu'après : la surprise est gâchée.** |
| Fin du test | Faux à 7 × 6, puis juste à 6 × 6 : tables de 1 à 8 validées, **7 × 6 compris**. « Tu commences : la table de 9. » |
| L'accueil | Quatre étapes, un chemin, cinq onglets. « Fois », « Découverte », « 0/31 » : 31 quoi ? |
| Table de 1 (débutant) | 12 fois « 1 × … », dans l'ordre : 33 s sans rien apprendre, puis confettis et « Parfait ! ». |
| Rectangles (débutant) | Troisième étape : « Glisse la ligne : où veux-tu couper ? » Un puzzle pour 2 × 8, qu'on vient de lire. |

**Les jours 2 à 7** (un tirage par profil)

| Profil | Ce que la semaine propose | Le défaut |
| --- | --- | --- |
| Débutant | 23 calculs nouveaux, puis 0, 10, 0, 0, 9, 0 | Quatre jours sur sept sans rien de neuf. |
| Adulte | tables de 8, 9, 10 et 11 ; Rectangles 6 jours sur 7 | « Par cœur » dit 27 calculs au jour 7 ; l'élève simulé en sait 22. Les tables de 10 et 11 arrivent alors qu'il lui en manque 14. |

Les deux voient 11 jeux et 7 badges dès le premier jour. **Rien ne dit ce qui a changé depuis hier.**

## 2. Mes quatre idées
### A · L'œuf s'ouvre en calculant (ma préférée)
- **Le joueur** : il ouvre l'app et voit l'œuf avec « 2 × 5 ». Chaque réponse fend la coquille, même « Je ne sais pas ».
  Après 3 à 10 calculs, son canard sort.
- **Défaut corrigé** : 8 écrans et environ 300 mots avant le premier calcul (rapport 4). **On enlève** : le but, l'échelle, les règles du test et l'écran de fin du test. **On repousse** : le nom après l'éclosion, le
  temps au jour 2, le chrono avant la première course, + − ÷ derrière un lien.
- **Preuve** : mesuré ci-dessus. Chez Duolingo, laisser essayer avant l'inscription aurait donné environ 20 % d'utilisateurs
  actifs par jour en plus ([First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)). Limite : un récit, et sur un compte.
- **Coût** : moyen. L'œuf, ses fentes et le pavé existent. **Point faible** : commencer par un calcul peut faire peur. Une [revue](https://link.springer.com/doi/10.1007/s10648-023-09814-5)
  trouve qu'essayer avant d'apprendre aide souvent, mais que des tests d'entrée ont fait fuir des inscrits de cours en ligne.
- **Ma défense** : aucun écran « test », aucune note, arrêt après deux « Je ne sais pas », et toujours une réussite à la fin.
- **Le plus petit essai** : 6 personnes, 3 par version, sans aide. Si 2 sur 3 se crispent au premier calcul, l'idée est morte.

### B · Il n'y en a que 36
- **Le joueur** : une grille de 100 cases apparaît. Les tables de 1 et de 10 s'effacent (64), puis les doublons comme 7 × 3
  (36). Ses réponses rapides s'allument à moitié : elles seront vérifiées.
- **Défaut corrigé** : le test qui valide trop (C1), « Tu as fini tout le programme » (C2), aucun but. **On enlève** : la leçon de la table de 1, les tables « validées » d'un coup, « 0/31 ».
- **Preuve** : le compte est exact (100 − 36 = 64, puis 28 doublons). 200 adultes simulés, 18 calculs vraiment sus sur 36 :

| Départ | Calculs posés | Dits sus | Dits sus à tort |
| --- | --- | --- | --- |
| Test de la v120 | 5 | 36 | **18** |
| 10 calculs, le reste deviné | 10 | 20 | 6 |
| **10 calculs, rien deviné, 3 s au plus** | 10 | 5 | **0,5** |
| Les 36, 3 s au plus | 36 (149 s) | 19 | 2 |

- **Donc** : 10 calculs dans l'œuf, 26 dans les séances 1 et 2, jamais deviner. À 5 s, les 36 donnent 10 erreurs au lieu de 2.
- **Coût** : moyen. La règle du test de × est à refaire, l'audit le demande. **Point faible** : 3 s est injuste pour qui tape lentement, et mon élève simulé sépare trop bien savoir et calculer. Il faut
  régler le seuil sur ses réponses faciles (2 × 5). L'adulte peut aussi être vexé : « seulement 5 ? »
- **Ma défense** : on écrit « trouvés vite », pas « tu ne sais que ». Le reste est « à voir », jamais « raté ».
- **Le plus petit essai** : montrer la grille à 3 personnes et demander « il t'en reste combien ? ». Il faut 3 bonnes réponses.

### C · Trois calculs, pas une table
- **Le joueur** : au jour 1, il apprend 3 calculs. Chacun a un dessin ou un appui (« 5 × 7 = 35, encore 7 »), puis revient
  deux fois sans aide, dans le désordre. En moins de 2 minutes, il a appris quelque chose de vrai.
- **Défaut corrigé** : la Découverte récite la table dans l'ordre ; le nouveau arrive par à-coups (23, 0, 10, 0). **On enlève** : la liste de 12 lignes et les 12 questions dans l'ordre ; Rectangles le premier jour.
- **Preuve** : l'audit le demande déjà ; le nombre 3 est un avis. **Coût** : moyen à gros, un appui juste par calcul.
- **Point faible** : à 3 par jour, 36 calculs prennent 12 jours au mieux, et on perd la régularité d'une table entière.
- **Ma défense** : 3 est un départ, pas un plafond ; qui réussit tout en reçoit 3 de plus. **Si Le Prof propose mieux, je retire C.**
- **Le plus petit essai** : même élève simulé, 3 par jour contre la v120, calculs sus aux jours 7 et 30.

### D · Demain est déjà écrit
- **Le joueur** : la séance finit par « Demain, on vérifie s'ils tiennent : 6 × 7, 7 × 8, 6 × 8 ». Le lendemain commence par
  ces trois-là. S'ils tiennent, trois cases s'allument.
- **Défaut corrigé** : rien ne montre qu'on progresse (M5) ; l'onglet Jeux et ses sept badges (D10). **On enlève** : les badges « Nouveau », la phrase du matin toujours pareille, la boutique avant le jour 2. Un jeu s'ouvre par jour
  **joué** ; un lien « Tout ouvrir » reste pour les pressés.
- **Preuve** : un retour qui informe renforce l'envie, un retour qui met la pression la baisse ([étude](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf) lue par le rapport 7).
- **Coût** : petit pour la phrase et la vérification, moyen pour l'ouverture des jeux. **Point faible** : cacher des jeux frustre qui vient pour jouer ; et si les trois calculs sont oubliés, le jour 2 commence mal.
- **Ma défense** : oublié, on dit « Il revient demain », sans rien éteindre. Le verrou est la partie que j'abandonne en premier.
- **Le plus petit essai** : 5 personnes, une semaine. Au jour 2, avant d'ouvrir : « qu'est-ce qui t'attend ? » Il faut 3 bonnes réponses.

## 3. Ma première ouverture idéale, écran par écran

| Écran | Textes exacts |
| --- | --- |
| 1. L'œuf et le pavé | « Ton canard est dans l'œuf » / « Chaque réponse l'aide à sortir, même une erreur. » / « 2 × 5 = ? » / [Je ne sais pas] / en petit : [J'ai déjà une progression] [Plutôt + − ÷] |
| 2. Les calculs suivants | Le calcul seul. Faux ou pas su : « 3 × 4 = 12 », puis on continue. Jamais de rouge. |
| 2 bis. Après deux « Je ne sais pas » | « 2 × 3, c'est 2 rangées de 3 » / « Compte les canards. » / six canards dessinés |
| 3. L'éclosion | « Il sort ! », puis « Le voilà ! » / « Et toi, comment tu t'appelles ? Un surnom suffit. » / [Continuer] [Plus tard] |
| 4. La grille | « Les tables, c'est 100 calculs » / « Plus que 64 : × 1 et × 10, ça se voit tout de suite. » / « Plus que 36 : 3 × 7 ou 7 × 3, un seul à retenir. » |
| 4, fin | Adulte : « Tu en as trouvé 5 vite. » Débutant : « On part de là. » / « On en apprend 3 ? » / [On y va] |
| 5. Trois calculs | « 5 × 7 = 35. Encore 7. » ou « 2 rangées de 4 : 4 et 4. », puis « Sans aide », six questions mélangées |
| 6. La fin | « 3 calculs vus aujourd'hui » / « Demain, on vérifie s'ils tiennent : 6 × 7, 7 × 8, 6 × 8. » / [À demain] [Jouer une partie] |

Avec une partie de Bulles, je vise 4 à 5 minutes. **La semaine**, en jours joués (un jour manqué ne fait rien perdre) :

| Jour | Ce qui est nouveau |
| --- | --- |
| 2 et 3 | Les 3 calculs d'hier tiennent-ils ? Puis : « Combien de temps par jour ? » Le jour 3, fin des 36 calculs : la grille dit la vérité. Premier choix entre deux jeux. |
| 4 | Première course : « Avec ou sans chrono ? » |
| 5 et 6 | Le canard grandit (il le fait déjà), puis un calcul raté au jour 1 revient. |
| 7 | « Il y a une semaine : 5. Aujourd'hui : 14. » (exemple) Le vrai chiffre, même petit. |

## 4. Ce que je concède au Procureur
- A, B et D recoupent sans doute d'autres canards (carte, bilan, but). Mon apport propre : **l'ordre**, et ce qu'on enlève.
- S'il ne faut garder qu'une chose : A avec la règle « on ne devine jamais » de B. A seule mènerait plus vite à un faux résultat.
- Qui vient pour l'addition a un lien au lieu d'un écran. Pas vérifié : un vrai iPhone, le clavier du surnom.
- À corriger même si tout est rejeté : le canard visible avant son éclosion, et 7 × 6 raté puis validé.
