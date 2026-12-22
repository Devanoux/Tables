# 06 · Clash des Tables, Canard Race, jeu en ligne (v120)

Méthode : code lu ; au doigt dans Chromium (390 × 844 et 375 × 667), 3 parties de Clash, 4 courses en solo et 1 à deux,
jouées par un script ; environ 20 000 parties de Clash simulées avec le vrai moteur, 200 par cas ; 5 000 courses par cas ;
jeu en ligne testé avec le serveur de la branche `server`, en local. Scripts et captures : `/tmp/audit-6/`.

## 1. Note : 5,5 / 10

Clash est beau, original, et son bot est enfin juste pour la plupart des joueurs. Mais les plus lents perdent presque
toujours, dans Clash comme dans Canard Race, et entre amis le plus rapide gagne à chaque fois.

| Jeu | Fun (avis) | Apprentissage | En une phrase |
| --- | --- | --- | --- |
| Clash contre le bot | 6 | 5 | la meilleure idée de l'app, mais la vitesse décide plus que la stratégie |
| Canard Race en solo | 5 | 6,5 | beaucoup de calculs tapés, peu de suspense |
| Canard Race en ligne | 5 | 5 | fait rire à niveau égal, décourage sinon |
| Canard Race à côté | 6 | 5 | jusqu'à 25 sans internet : rare et précieux, un peu long à lancer |

## 2. Depuis v93

- **Corrigé** : le bot de Clash. À 3 s par calcul, 51 % de victoires (21 à 35 % en v93) ; son niveau ne bouge plus pendant
  la partie. Les cartes fragiles (+10) existent. Les habits de Clash ne dépendent plus du mode histoire caché.
- **Reste** : Canard Race n'a toujours pas d'adversaire réglé sur ta vitesse (C2) ; en ligne, tout le monde reçoit les
  mêmes calculs (C3) ; la bonne réponse s'affiche encore en rouge dans Clash (C9).
- **Régressé** : rien trouvé.

## 3. Ce qui est bien (à garder)

- **L'idée de Clash** : la réponse devient la force du soldat, et 56 contre 42 laisse 14. Le calcul est le jeu, pas un
  péage avant le jeu.
- **Gros mais lent, petit mais rapide** : une règle simple, visible tout de suite.
- **L'erreur dans Clash** : tes cartes restent, donc tu peux refaire le même calcul aussitôt, juste après avoir vu la
  bonne réponse. Rater exprès ne sert à rien.
- **Le bot à ton rythme** : de 1,5 à 4,5 s par calcul avec 85 % de justes ou plus, 49 à 58 % de victoires.
- **Taper la réponse** dans les deux jeux, pas choisir au hasard.
- **La course à côté** : trois téléphones reliés sans serveur, aucune erreur ; un départ est vu en 16 s.
- **Clash en ligne marche** (caché) : hôte et invité affichent la même partie, une coupure de 6 s est rattrapée.

## 4. Problèmes

### C1 · Clash : les joueurs lents perdent presque toujours — important

- **Mesuré** (« À ton rythme », 1,5 s pour choisir ses cartes) :

  | Rythme et justesse | Victoires | Très première partie |
  | --- | --- | --- |
  | 2 s, 95 % | 53 % | 100 % |
  | 3 s, 85 % (88 % pour la première partie) | 51 % | 76 % |
  | 4,5 s, 85 % (80 % pour la première partie) | 49 % | 9 % |
  | 6 s, 85 % | 33 % | pas mesuré |
  | 6 s, 70 % | 10 % | 1 % |
  | 9 s, 85 % | 5 % | pas mesuré |

  La première partie d'un nouveau est mesurée avec 2 s pour choisir ses cartes.
- **Cause** : le temps de réponse du bot est plafonné à 3,2 s (`02-sauvegarde.js:33`) et son niveau ne descend pas sous
  « apprenti ». Au départ, il croit que tout le monde répond en 2,6 s (`ST.rh`), alors que l'app connaît déjà ton rythme.
- **L'écran de fin se trompe** : « Le bot a joué à ton rythme : environ 5,0 s par calcul » (vu au doigt), alors qu'il ne
  peut pas viser plus de 3,2 s en moyenne.
- **Correction** : enlever le plafond, ralentir aussi l'élixir du bot au-dessus de 3 s, partir du rythme de l'app.
  Essayé en simulation : **50 à 53 % de victoires de 3 à 9 s par calcul**. Effort : petit.

### C2 · Canard Race : aucun adversaire à ton niveau — important

- Le code parle d'un niveau « à ton rythme » (`12-course-reglages.js:9`), mais il n'existe pas : quatre vitesses fixes, ou
  seul contre la montre.
- **Mesuré** : à 4,5 s et 85 %, tu finis dernier 69 fois sur 100 contre les plus lents (Canetons) ; à 6 s et 80 %,
  toujours. À 2 s, tu les bats toujours, avec 39 s d'avance.
- **Pas de suspense** : dans la plupart des cas, on sait dès 11 bonnes réponses sur 20 si tu vas gagner (86 à 100 % des courses). Le seul duel
  serré : 1,5 s contre les Canards de course (3 s d'écart).
- **Ton record court à vitesse constante** : il ne montre pas où tu avais accéléré ou calé.
- **Correction** : un niveau par défaut « À ton rythme » (`S.rh`), trois canards à 0,9, 1 et 1,1 fois ton temps, qui se
  tiennent. Rejouer les vrais temps du record. Effort : petit.

### C3 · Entre amis, le plus rapide gagne toujours — important

- **Mesuré** (course à 20, 20 000 tirages) :

  | Duel | Le plus lent gagne | Avec une arrivée adaptée |
  | --- | --- | --- |
  | 2 s contre 2,5 s | 6 % | 59 % (arrivée à 16) |
  | 2 s contre 3 s | 0,1 % | 50 % (à 13) |
  | 2 s contre 4,5 s | 0 % | 62 % (à 8) |
  | 3 s contre 6 s | 0 % | 58 % (à 9) |

- **Des calculs jamais appris** : un ami qui n'a vu que les tables 1 à 3 a reçu 15 calculs sur 20 hors de ses tables. Seul
  l'hôte choisit.
- **Effet** : à la maison ou en classe, les niveaux sont mélangés. Le plus faible perd, puis ne revient pas.
- **Correction** : chacun ses calculs, et une arrivée réglée sur le rythme de chacun, annoncée au départ (« Mia part avec
  7 cases d'avance »), à couper dans le salon. Effort : moyen.

### C4 · En ligne, une coupure à l'arrivée bloque tout — important

- **Reproduit** : Mia finit sans réseau, le réseau revient, Léo finit. **Les deux écrans disent « Victoire ! »**, et 12 s
  après, Léo lit encore « Encore 1 canard en course… » ; sa revanche reste grisée tant que Mia est là.
- **Cause** : le message d'arrivée part une seule fois et l'échec est ignoré (`14-pseudo-serveur.js`, `sendRoom`) ; la
  victoire est décidée par chaque téléphone (`16-course.js`, `finishRace`).
- Si l'hôte s'en va, personne ne prend sa place. L'ami lit « Personne n'a encore créé ce salon. Vérifie le code. » (faux),
  ou « L'hôte peut lancer une revanche » pour toujours. Pareil à côté.
- **Correction** : renvoyer l'arrivée au retour du réseau, un nouvel hôte automatique, une fin de course 30 s après le
  premier. Effort : moyen.

### C5 · Clash : la stratégie pèse peu à côté de la vitesse — important

- **Mesuré** contre un bot de niveau fixe (0,35), même joueur, cinq façons de jouer :

  | Façon de jouer | 3 s, 88 % | 4,5 s, 80 % |
  | --- | --- | --- |
  | Défendre puis attaquer le château abîmé | 82 % | 14 % |
  | Contrer au plus juste | 80 % | 18 % |
  | Toujours les plus grosses cartes, toujours à gauche | **84 %** | **17 %** |
  | Au hasard | 61 % | 6 % |

  Passer de 4,5 à 2 s par calcul fait gagner bien plus que bien choisir. Limite : une meilleure stratégie existe
  peut-être, je n'en ai essayé que deux.
- **Effet** : au bout de quelques parties, le joueur trouve « 9 × 9 à gauche » et n'a plus rien à découvrir. Il révise
  alors surtout les grandes cartes.
- **Correction** : donner une raison de jouer petit et de changer de côté. Par exemple, un château touché par trois soldats
  différents tombe plus vite ; un même calcul rejoué perd 20 % de force. À mesurer avec le même script. Effort : moyen.

### C6 · Toutes les parties durent 3 minutes — moyen

- **Mesuré** : 180 s pile dans presque tous les cas équilibrés ; le château du roi tombe dans 0 à 1 % des parties. Le but
  annoncé par le tuto (« fait gagner tout de suite ») n'arrive donc presque jamais, et la fin se joue aux points.
- **Correction essayée** : châteaux à 40 % de leurs points, 2 min 30 au plus. Le roi tombe dans **42 à 55 %** des parties,
  qui durent 2 min 18 en moyenne, et le taux de victoire ne bouge pas
  (avec la correction de C1). Effort : petit.

### C7 · Moins de calculs qu'une leçon — moyen

- **Mesuré à 3 s par calcul** : leçon 15,7 par minute ; Clash 11 en simulation, 8 au doigt (23 calculs en
  3 minutes, contre 47 en leçon).
- Clash ne remplace donc pas une étape d'apprentissage : c'est une récompense. La séance l'utilise ainsi le week-end :
  bon choix. Les cartes hors programme sont décrites par l'agent 2 (rapport 02).
- **En +, − et ÷, le lien se perd** : tu choisis 6 et 8 (force 48), puis on te demande 3 + 5. Le calcul redevient un péage.
  Correction : en +, la force est la somme de deux cartes à deux chiffres. Effort : moyen.

### C8 · Un nouveau comprend quoi en 60 secondes ? — moyen

- Le tuto fait 4 pages d'images et de texte à lire ; on ne touche rien avant la vraie partie, et le bot attaque aussitôt.
- Il n'explique ni **le prix d'un soldat** (la somme des deux cartes), ni **les trois ronds « + »** (la caserne), ni ce
  qui arrive quand l'élixir manque. À l'écran, « manque 3 : caserne » ne se comprend pas seul.
- Le Joker et le Miroir peuvent sortir dès la première partie (8 % par carte tirée).
- **Correction** : une première partie guidée, sans bot : « Touche 7. Touche 8. Touche le chemin. Tape 56. » Puis un seul
  ennemi, puis la vraie partie. Joker à la 2e partie, Miroir à la 4e, caserne à la 6e. Effort : moyen.

### C9 · Petits défauts

- **Mode « le chrono me stresse »** : le week-end, la séance propose quand même Clash, avec son horloge (`pickGame`,
  `17-programme.js:139`, reproduit un samedi). Canard Race garde aussi son horloge à l'écran. Moyen, effort petit.
- **« 6 × 4 = 24 » en rouge** après une erreur dans Clash : on croit que 24 est faux. Mettre 24 en vert, ta réponse barrée.
- **Course** : la bonne réponse reste 2 s, sans explication, et le calcul raté ne revient pas exprès pendant la course.
- **Écran de fin de Clash en + et −** : « Ils reviendront dans tes cartes » est faux, les cartes ne portent pas ces calculs.
- **Fermer l'app pendant une partie en ligne** : l'autre attend 20 s dans la course, 30 s dans Clash, sans explication.
- **Commentaires périmés** dans `12-course-reglages.js` (« à ton rythme », « Solo : trois canards bots »).

### Inviter un ami : le compte

| | Hôte | Ami | Remarque |
| --- | --- | --- | --- |
| En ligne | 5 touchers + le partage | 9 (4 lettres comprises) | le message partagé n'a pas de lien |
| À côté, 3 joueurs | 8 touchers | 5 | plus deux scans de QR code par ami |
| Revanche | 2 | 0 | seulement quand tout le monde a fini : 70 s d'attente entre 1,5 s et 4,5 s par calcul |

Clash en ligne sait ouvrir un salon par un lien (`?join=`), pas Canard Race. Correction : le même lien pour la course. L'ami
passerait de 9 touchers à 1 ou 2. Effort : petit.

## 5. Mode histoire : le fusionner

**Ma décision : ne pas le jeter, ne pas le ressortir tel quel. En faire la progression de Clash.** Aujourd'hui, entre deux
parties, rien n'avance : ni carte, ni étoile, ni monde nouveau, juste un compteur de victoires.

- **Pour** : ses parties sont meilleures. Elles finissent en 74 à 117 s, sur un vrai but (le boss), avec des étoiles et un
  coup de pouce après deux défaites. 40 niveaux, 4 décors et 8 pouvoirs sont déjà écrits et dessinés, et déjà
  téléchargés par chaque joueur.
- **Contre** : la difficulté monte avec le numéro du niveau, pas avec toi. Au premier essai (25 parties par cas), un
  débutant gagne 64 % au niveau 10, 28 % au 20 et 0 % au 40 ; un joueur moyen, 4 % au 40.
- **Comment** : le bouton « Jouer » ouvre la carte ; « Partie rapide » garde le bot actuel. Sortir d'abord les 20 premiers
  niveaux (plage et glacier). Le bot prend ton rythme (C1) ; le niveau change le décor, le pouvoir et la règle, pas la
  vitesse. Une victoire fait avancer d'une case, trois défaites aussi. Aucun habit à gagner, pour garder les règles de v97.
- **Coût** : moyen. Sans cette fusion, mieux vaut retirer ces fichiers : du code caché s'abîme sans que les tests le voient
  (rapport 09, T1).

## 6. Idées pour s'amuser entre copains

Classées par fun attendu pour le travail demandé. C'est mon avis ; aucune n'a été essayée avec de vraies personnes.

| Idée | Pourquoi ce serait drôle | Coût |
| --- | --- | --- |
| **Deux sur un téléphone** : l'écran coupé en deux, chacun son pavé, tête-bêche | zéro code, zéro réseau, on se voit rire ; la récré ou le bus | moyen |
| **Course équilibrée** (C3) : chacun ses calculs et son arrivée | le petit frère peut battre le grand ; tout le monde retente | moyen |
| **Le lien qui ouvre la course** | l'ami arrive en 2 touchers au lieu de 9 | petit |
| **Quatre réactions** de canard (rire, bravo, oups, encore !), sans texte libre | on se chambre gentiment, sans risque | petit |
| **La vague** : 3 bonnes réponses d'affilée éclaboussent le premier, une demi-seconde | des retournements ; jamais contre le dernier | petit à moyen |
| **Tous contre le requin** (à côté, jusqu'à 25) : un seul bateau avance avec les réponses de tous | personne ne perd seul ; idéal en classe | moyen |
| **Défie mon fantôme** : un lien contient les 20 calculs et tes temps | on joue quand on veut, sans serveur | moyen |
| **Manche en 3** : trois courses de 8 calculs au lieu d'une de 20 | trois arrivées, trois suspenses | petit |
| **Clash à deux contre un boss** (déjà écrit, caché) | on gagne ensemble ; à ressortir après la fusion | moyen |

À éviter : un classement mondial, le chat libre, et les objets qui punissent le dernier.

**Ordre conseillé** : C1, C2, C6 et le lien de course d'abord (quatre petits travaux qui changent beaucoup), puis C4 et la
course équilibrée, puis « deux sur un téléphone », puis la fusion du mode histoire.

## 7. Repartir de zéro ?

**Non.** Le moteur de Clash est sain : 20 000 parties sans une erreur, et presque tous ses défauts sont des réglages. Pour
Canard Race, la course elle-même est à garder ; c'est la partie en ligne qu'il faut reprendre (qui gagne, qui est l'hôte, que
faire après une coupure). Le mieux serait que le serveur, ou l'hôte à côté, décide du classement.

## 8. Pas vérifié

- **Le fun avec de vraies personnes**, et ce qu'un nouveau comprend en 60 secondes : il faut regarder deux ou trois
  personnes jouer sans les aider.
- **Un vrai iPhone** : la caméra et les QR codes, la course à côté sur un vrai Wi-Fi, le retour après mise en veille.
- **Mes joueurs simulés** se trompent au hasard et ne fatiguent pas ; Joker, Miroir, caserne et cartes fragiles n'étaient pas
  dans la simulation.
- **Plus de 3 joueurs** à côté, plus de 2 en ligne ; Clash en ligne joué 30 s seulement ; Clash à deux contre un boss.
- **Si Clash fait mieux retenir** qu'une leçon : aucune mesure possible ici.
- Le vrai serveur n'a jamais été appelé.
