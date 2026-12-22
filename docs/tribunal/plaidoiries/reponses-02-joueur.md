# Canard 2 · Le Joueur : mes trois réponses

22 décembre 2026 · v120. Joueurs **simulés**, scripts dans `/tmp/canard-2/` : ils jugent une règle, pas le plaisir.

## Affaire 11 · Le chenal

- **Je concède au Témoin** : la réponse est sur la grille, on la reconnaît. En estimant, on tombe juste 45 % du temps (sa mesure). Le
  chenal ne prouve donc rien et ne fait rien monter. Je le sors de la séance.
- **Je corrige la faille du Procureur** avec des étoiles. Joueur qui rate 40 % des durs, 1 000 parties : fuir les durs, sauf pour gagner ou
  bloquer, gagnait 65 % contre 60 ; avec les étoiles, **45 % contre 60**. L'équilibre tient : le premier gagne 52 %, 3 % de nuls.
- **Je concède aussi** : environ 9 calculs par partie, dont 3 durs. Tenter une étoile est gratuit, donc on ne parie pas sur ce qu'on
  sait. Et tout savoir sans stratégie ne gagne que 12 % contre un bon stratège qui se trompe 1 fois sur 5.
- **Je défends** : c'est le seul duel du dossier où l'on réfléchit au lieu d'aller vite. Sa valeur est le plaisir, à prouver.

**Texte final proposé au vote**
> **Essai papier d'abord, aucun code avant.** Le chenal se joue à deux : grille de 6 × 6, 31 résultats, 5 rochers au bord, un feu offert au
> second. On déplace un seul des deux pions, puis on touche le résultat. Quatre feux alignés gagnent.
> **Les étoiles** : 42, 48, 49, 54, 56, 63, 64, 72 et 81. Réussie, tu rejoues une fois. Ratée, la réponse s'affiche, la case reste libre et tu
> joues un autre coup. Un seul bonus par tour. Une erreur sur une autre case fait passer ton tour.
> **L'essai** : trois duos, dix minutes, papier et deux pions. On code si deux duos sur trois redemandent une partie d'eux-mêmes, et si
> l'on voit les joueurs bloquer l'autre. Sinon, on abandonne.
> **Si on code** : dans l'onglet Jeux seulement, jamais dans la séance, après l'étape 1 de l'audit et la sortie du Mur. Contre le canard ou à deux sur un
> téléphone, sans réseau. Une réussite ne fait jamais monter un calcul ; une erreur le fait seulement revenir, dès le lendemain.
> La petite grille (2 à 6) reste sans étoile, car je ne l'ai pas simulée avec.

## Affaire 12 · Le filet

- **Je concède au Fidèle** : tout perdre sur 7 × 8, ou sur un doigt qui glisse, est trop dur. J'ai simulé ses deux remèdes (points en 60 s,
  40 000 parties). « Regarder » = décider selon le nombre suivant ; le pourcentage est son gain sur le meilleur nombre fixe.

| Une erreur coûte | Hésitant | Moyen | Rapide | Expert | Filets vidés, joueur moyen |
| --- | --- | --- | --- | --- | --- |
| tout | 12,6 (+ 10 %) | 24,5 (+ 7 %) | 44,9 (+ 2 %) | 81,8 (0 %) | 25 % |
| **la moitié** | 13,5 (+ 7 %) | 25,8 (+ 3 %) | 48,7 (+ 1 %) | 92,7 (0 %) | 14 % |
| le dernier poisson | 14,1 (+ 1 %) | 28,6 (0 %) | 60,4 (0 %) | 108,1 (0 %) | 13 % |

- **Le dernier poisson tue le jeu** : du joueur moyen à l'expert, remplir toujours suffit. **La moitié** est le seul compromis : toujours remplir
  coûte encore un quart des points au joueur moyen (19,6 contre 25,8).
- **Mais je le dis** : plus l'erreur est douce, moins le choix compte. Le critère de la grille (20 points d'écart) n'est pas atteint. C'est un
  petit plus pour La Pêche, pas une priorité.

**Texte final proposé au vote**
> **À essayer d'abord, en jeu libre seulement.** Dans La Pêche, un filet de 1, 2, 3, 4 poissons vaut 1, 3, 6, 10 points, jusqu'à 8 (36). Tu vois
> le nombre suivant, puis tu remontes (1,5 seconde) ou tu continues. Ce qui est remonté est à toi.
> **Une erreur fait partir la moitié du filet** : de 6 poissons il en reste 3, de 5 il en reste 2, d'un seul il ne reste rien. L'app dit
> « Il t'en reste 3 », jamais « perdu ». Le calcul raté revient plus tard.
> **Dans la séance, et avec « Le chrono me stresse »** : pas de filet, La Pêche d'aujourd'hui.
> Une réussite ne fait jamais monter un calcul.
> **L'essai** : cinq personnes, trois parties chacune. On garde si trois sur cinq remontent à des moments différents selon le nombre, et si personne
> ne se dit puni. Sinon, on retire.

## Affaire 13 · Quels petits jeux restent ?

- **Je concède au Nouveau** : mon texte vidait + et −. Bulles deux fois le même jour, 25 jours sur 35 en +, 28 sur 35 en − (sa mesure).
- **Je change d'avis sur Le nombre caché** : il reste en + et −, car lui seul y montre la droite des nombres. Il quitte × et ÷.
- **Je défends** la sortie du Mur tout de suite, et celle de Vrai ou faux, mais en dernier pour + et −.
- **Un piège lu dans le code** (`js/app/17-programme.js`) : dans la séance du jour déjà fixée, un jeu retiré est remplacé par Bulles seulement
  pour le jeu du jour (ligne 609). Dans l'étape « mélange », rien ne le remplace, et l'app lit son nom (ligne 637) : risque d'erreur, non essayé.
- **Pas simulé** : la séance après chaque version. Le test ci-dessous décide.

**Texte final proposé au vote**
> **La règle avant tout retrait** : un test refuse deux étapes du même jeu le même jour, dès la semaine 1, pour ×, +, − et ÷ seuls, avec et
> sans « Le chrono me stresse ». Un jeu ne quitte une opération que si ce test passe,
> et si une séance du jour qui contenait ce jeu s'ouvre encore. **Une version par ligne**, dans cet ordre :
> 1. **Le mur** sort des jeux et de la séance.
> 2. **Le nombre caché** ne reste qu'en + et −, avec 0,6 seconde d'attente au plus après une bonne réponse.
> 3. **Bulles** reprend les pièges, de plus en plus proches (54, 56, 63 pour 7 × 8). **Vrai ou faux** quitte alors × et ÷.
> 4. **Quelle opération ?** reçoit bien plus d'énoncés, dont des + et − simples dès la semaine 1. **Vrai ou faux** sort alors partout.
> 5. **La chasse** ne dit plus combien de chemins il reste : tu dis « J'ai tout trouvé ».
> 6. **Rectangles** rejoint La chasse, quand le dessin de l'affaire 3 est dans les leçons. Pas avant.
> 7. **Le Phare** laisse choisir sa découpe : 98 × 6, c'est 90 + 8 ou 100 − 2.
>
> **À la fin, six petits jeux** : Bulles, Le Phare et Quelle opération ? partout ; La Pêche et La chasse en × et ÷ ; Le nombre caché en + et −.
> On peut s'arrêter après n'importe quelle ligne. Les records et les pièces déjà gagnés restent.
