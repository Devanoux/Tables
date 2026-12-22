# 10 · Le produit et la suite (v120)

Méthode : les 9 rapports, l'audit v93, le README et le cahier des charges lus ; captures des autres agents regardées ; 9
recherches web, 15 pages ouvertes ; une petite simulation de l'idée forte. Script : `/tmp/audit-10/tournee.js`.
**Presque tout ici est un avis**, appuyé sur les mesures des autres agents.

## 1. Note produit : 6 / 10

Un très bon premier mois : l'œuf, une séance claire, des révisions qui font tenir. Mais l'app a deux façons de dire « bravo »
trop tôt (« par cœur », « tu as fini »), des jeux posés à côté des tables, et plus rien à attendre après la semaine 5.
**Le vrai manque n'est pas un jeu de plus : c'est un but visible qui relie tout.**

## 2. Depuis v93

- **Corrigé** : ce qui bloquait la progression, le temps de séance, l'argent, le bot de Clash.
- **Reste** : l'app n'a toujours aucune preuve qu'on retient (test témoin), et personne n'a été regardé en train de jouer.
- **Régressé** : l'ensemble s'est dispersé. Deux jeux de plus, aucun de retiré, un mode histoire dessiné mais caché.

## 3. Comparaison

Lu en décembre 2026, par un outil qui résume les pages (parfois une copie de quelques jours). « Mieux ici » compare avec ce
que ces pages disent, pas avec un essai.

| App | Ce qu'elle fait mieux | Mieux ici | À ne pas copier |
| --- | --- | --- | --- |
| **Duolingo, cours de maths** ([App Store](https://apps.apple.com/us/app/570060128), [tables](https://blog.duolingo.com/3rd-grade-math/), [jeux](https://blog.duolingo.com/math-puzzles-games/)) | la multiplication est expliquée d'abord (bonds, droite des nombres, problèmes) ; de vrais casse-tête : équation secrète, carrés magiques | chaque calcul a sa mémoire et l'erreur est nommée ; ni pub ni achat | [l'énergie](https://blog.duolingo.com/duolingo-energy/) : chaque leçon en use, on en regagne avec une pub ou des gemmes, et l'illimité est payant |
| **Times Tables Rock Stars** ([modes](https://intercom.help/times-tables-rock-stars/en/articles/1616983-game-types-for-schools-ttrs), [choix des calculs](https://intercom.help/times-tables-rock-stars/en/articles/5628202-adaptive-questions-algorithm-explainer)) | très court (1 à 3 minutes) ; six calculs prioritaires à la fois, chacun avec sa division ; une carte qui passe du rouge au vert ; le duel contre un fantôme, chacun à son heure | des jeux où l'on comprend (Rectangles, Quelle opération ?) ; une séance sans chrono | presque tout au chrono ; des pièces à chaque bonne réponse, donc à la quantité |
| **Prodigy** ([Common Sense](https://www.commonsensemedia.org/app-reviews/prodigy-kids-math-game), [Fairplay](https://fairplayforkids.org/?p=26304)) | un monde, une aventure, un suivi pour les parents | le calcul est dans la règle (Clash, Le Phare) ; l'erreur est expliquée | un combat que les maths ne font que payer ; la pression pour s'abonner : 16 pubs pour 4 calculs en 19 minutes, compté par Fairplay (association militante, chiffre ancien) |
| **Kahoot! Numbers et Multiplication** ([Numbers](https://apps.apple.com/us/app/kahoot-numbers-by-dragonbox/id1529174508), [Multiplication](https://apps.apple.com/us/app/id1588092224)) | dans Numbers (DragonBox), les nombres sont des personnages qu'on coupe et empile, sans quiz : la règle du jeu **est** le calcul | les quatre opérations, les grands calculs, la révision espacée annoncée par calcul | plus de 20 mini-jeux dans Multiplication : la quantité ne fait pas un jeu |
| **Mathéros** ([Outils Tice](https://outilstice.com/2024/09/matheros-transformez-vos-eleves-en-super-heros-du-calcul-mental/)) | un chemin lisible en 4 temps (j'apprends, je m'entraîne, mission, je valide) et des ceintures ; tableau de bord pour la classe | sans compte ni enseignant, du débutant à l'adulte | un univers réservé aux élèves de CP à CM2 : cette app parle à tout le monde |
| **Anki** ([manuel](https://docs.ankiweb.net/deck-options.html)) | l'honnêteté : on règle sa chance de se souvenir (90 % au départ) et la charge du jour, et on arrête le nouveau quand le retard monte | tout est prêt, l'erreur est comprise, on a envie d'ouvrir | tant de réglages ; « c'était facile ? » demandé après chaque carte |

**Trois leçons.**

1. Les autres montrent mieux **ce qui est su** (la carte de Times Tables, les ceintures, les 90 % d'Anki). Ici, la donnée est
   aussi bonne, mais l'écran dit « Tu as fini » ou « 134 par cœur » (rapports 3 et 4).
2. DragonBox va plus loin que tous sur **le calcul dans la règle**. Ici, seuls Clash et Le Phare y arrivent.
3. Dans ces pages, je n'en vois aucune qui réunisse révision espacée, erreurs expliquées, gratuité et un ton pour tous les
   âges. **C'est la place à prendre**, mais elle ne donne pas à elle seule envie d'ouvrir l'app (partie 5).

## 4. Repartir de zéro ?

### Réponse : non pour l'app, oui pour cinq morceaux

Ne pas tout réécrire. Garder le moteur, et refaire franchement, un par un : **le test de départ, la Découverte, la règle de
trois jeux, le code commun des petits jeux, la sauvegarde.**

### Ce que disent les 9 rapports

Neuf « non », presque tous avec un « sauf ».

| Rapport | Note | Dit non parce que… | Mais veut refaire |
| --- | --- | --- | --- |
| 1 Cœur | 7 | 224 journées sans blocage | la sauvegarde |
| 2 Bugs des jeux | 6,5 | 460 000 questions, aucune fausse | un socle commun |
| 3 Apprentissage | 5,5 | mémoire et astuces de × et ÷ sont le plus dur, et marchent | la Découverte |
| 4 Courbe | 6 | bonne montée depuis zéro | le test de départ |
| 5 Petits jeux | 5,5 | questions et corrections faites | la règle de Rectangles, La chasse, Le nombre caché |
| 6 Clash, course | 5,5 | moteur sain, défauts de réglage | le jeu en ligne : qui gagne, qui est l'hôte |
| 7 Motivation | 5,5 | le premier mois fonctionne | rien : ajouter une deuxième saison |
| 8 Design | 6,5 | style bon, presque partout le même | un fichier de règles, une liste de mots |
| 9 Technique | 6,5 | rapide, léger, sûr hors ligne | morceau par morceau, en 7 étapes |

**Là où ils se contredisent, je tranche :**

- *Six jeux (rapport 5) ou neuf mieux rangés (rapport 8) ?* **Six.** Ranger ne règle pas les doublons.
- *Du contenu en plus (7) ou une séance plus courte (4) ?* **Les deux** : on raccourcit quand tout tient, puis on propose un but.
- *Le mode histoire : le sortir (6), le retirer (9) ?* **Garder sa carte, pas ses 40 niveaux** : elle devient la côte
  (partie 5). Après l'étape 4, ce qui n'a pas servi quitte `main`.
- *Un test au départ de 36 calculs (4) ou un départ plus court ?* Le premier lancement compte déjà 8 écrans. **Déplacer ce
  bilan sur les deux premières séances** : il ne retarde plus le premier jeu.

### Le meilleur argument contre ma réponse

**Mis bout à bout, ces « sauf » font beaucoup.** Petits jeux, séance, test de départ, Découverte, course et en ligne : environ
9 500 lignes de JavaScript sur 24 654, soit **près de 4 sur 10** (lignes des fichiers touchés, pas lignes à changer). Chaque
agent a jugé sa partie, personne n'avait à dire si le tout mérite mieux. Réparer sans types, avec des tests accrochés à
l'intérieur des pages, c'est lent. Et un auteur qui n'a plus envie de son code arrête : c'est le plus grand risque.

**Pourquoi il ne suffit pas.** Ce qui manque au joueur (dire vrai, un but, des jeux qui montent) resterait à inventer dans une
app neuve. Une réécriture donne le même produit, plus tard, sans les réglages de vingt versions.

### Garder, refondre, fusionner, jeter

| Garder tel quel | Refondre | Fusionner | Jeter |
| --- | --- | --- | --- |
| la mémoire et les intervalles (sauf le poids du hasard) | le test de départ de × | Vrai ou faux → Bulles | tout habit ou jeu ajouté avant l'étape 4 |
| les types d'erreur, les astuces de × et ÷ | la Découverte | La chasse + Rectangles | « Tu as fini tout le programme » |
| l'œuf, le canard et son dessin | Le nombre caché → Les bonds | Le mur → Découverte | les amis et invitations du serveur, plus appelés |
| Le Phare, La Pêche | la sauvegarde, une seule règle de série | les fins de partie, en une seule | le mode histoire tel quel (ses niveaux, ses pouvoirs) |
| le mode sombre, la police, le hors ligne | le moteur commun des petits jeux | « ce qui coince », Réviser et Progrès : un seul compte | le code mort de T13 |
| la course à côté, le moteur de Clash | l'arrivée et l'hôte en ligne | la carte de Clash → la côte | une récompense à 0 bonne réponse |

### Ce qui ferait changer d'avis

- **Des comptes, une classe, plusieurs appareils** (lot J, F11) : de nouveaux écrans, un vrai serveur. Voir plus bas.
- **Trois joueurs sur quatre arrêtent dès la première semaine**, bugs corrigés : le problème serait le produit.
- **Le test témoin montre qu'on ne retient pas mieux qu'avec des fiches** : ce serait le moteur, donc le cœur.

### Si une réécriture se justifie un jour

**Quand** : après l'étape 3, quand le cœur est en fonctions pures et testées, et seulement pour un de ces déclencheurs.

**Avec quoi** : TypeScript et Vite. Un paquet `coeur`, sans écran ni dépendance (mémoire, opérations, séance, sauvegarde).
React pour les écrans à formulaires, pas pour les jeux. C# ASP.NET pour les comptes, s'il y en a.

**Sans perdre la progression**, dans cet ordre :

1. **Rester à la même adresse.** `localStorage` est rangé par origine : changer de domaine, c'est repartir à vide, sauf copie
   gardée à la main. Sinon : un écran « Emporte ta progression » dans l'ancienne app, plusieurs semaines avant.
2. **Une reprise testée** : `reprendre(ancienne) → nouvelle`, sur des dizaines de sauvegardes (vides, v1, v120, abîmées).
3. **Lire l'ancienne clé, écrire dans une nouvelle, ne jamais effacer l'ancienne.** Revenir en arrière reste possible.
4. **Le piège du service worker** (lu dans `sw.js`) : l'actuel garde toute page de l'origine qu'il contrôle, et à
   chaque version il supprime **tous** les autres caches de l'origine. Avant de poser une app neuve à côté, publier une version
   qui ignore son dossier et n'efface que ses propres caches.
5. **Faire tourner les deux cœurs** sur les mêmes sauvegardes et la même date : mêmes calculs à revoir, même séance.
6. **Demander la protection des données** : `navigator.storage.persist()`. WebKit l'accorde selon des règles à lui, comme
   l'ouverture depuis l'écran d'accueil ([WebKit](https://webkit.org/?p=14403)).

### Si le but est d'apprendre, ou d'avoir un projet à montrer

La réponse pour **les joueurs** ne change pas. La réponse pour **l'auteur**, si : écrire du neuf devient une bonne raison en
soi. Alors, le faire là où c'est petit, fini et visible :

- **Le cœur en TypeScript**, avec ses tests et une page qui explique la révision espacée. C'est la partie la plus rare du
  projet, et une réécriture complète en aurait besoin de toute façon.
- **La tournée** (partie 5), écrite en TypeScript dès le premier jour : un jeu neuf, sans vieux code.
- **Le serveur en C#**, qui décide du classement : utile (rapports 6 et 9), et testable.

Faire évoluer une app en service sans perdre une sauvegarde se montre mieux qu'une nouvelle version jamais finie. Si l'envie
de tout refaire l'emporte : une branche à part, quatre semaines au plus, **un seul parcours** (séance, une leçon, un jeu). Si
ce morceau n'est pas meilleur que v120, on s'arrête là.

Dans la suite, une idée reprise porte sa source, comme (R7) ou (X15, cahier des charges). Les miennes portent (M).

## 5. L'idée forte : la côte aux lumières

**En une phrase** : la nuit, ton canard garde une côte ; chaque calcul est une lanterne, et ce que tu sais éclaire la mer.

Elle réunit la carte des 36 calculs (R4), la mare qui pousse avec le savoir (R7), le lieu unique (R5) et la carte de Clash
(R6). Le Phare, le jeu le mieux noté en v93 comme en v120, donne déjà le décor, la nuit et le canard. Ce que j'ajoute : un
jeu dont la règle est le calcul, **la tournée**.

### Ce qui la fait tenir

- **La côte remplace le total « par cœur »** : 36 lanternes, de 2 × 2 à 9 × 9. Éteinte : pas encore vue. Petite flamme : « je
  calcule ». Flamme vive : « ça vient ». Lumière blanche : « par cœur », selon la définition stricte du rapport 3. Une table
  entière allumée allume son phare. Les autres opérations auront leur bout de côte, plus tard.
- **Rien ne meurt.** Un calcul oublié devient une **veilleuse** : « 3 lanternes à raviver », jamais « tu as perdu ».
- **Le canard grandit avec la côte**, pas avec les jours : 6, 18, puis 36 lumières. Ce qui a déjà grandi ne rétrécit pas.
- **Les jeux deviennent des lieux** : Bulles sous la jetée, La Pêche au large, Le Phare au bout.

### La règle de la tournée

Un bateau doit rentrer. Sur sa route, trois **zones d'ombre** : 40, 70 et 55 mètres. Tu as cinq lanternes : 6 × 7, 8 × 9,
3 × 8, 7 × 8, 4 × 9. **Une lanterne éclaire autant de mètres que son résultat**, et ne sert qu'une fois.

1. Tu **choisis** : laquelle suffit pour 55 mètres, sans gâcher la plus forte ? On estime sans calculer juste.
2. Tu **tapes** le résultat : elle s'allume, et la lumière avance de 56 mètres. À moins de 5 mètres : « Pile ! »
3. Trop courte ? Tu ajoutes une autre lanterne. Faux ? La bonne réponse reste affichée, le bateau attend, et ce calcul
   revient deux lanternes plus loin. Main vide ? Le canard en apporte une. **Le bateau rentre toujours.**

**Essai en simulation** (50 000 nuits par façon de jouer, réponses toujours justes) : est-ce que choisir compte ?

| Façon de choisir | Traversée en 3 lanternes | Trois « Pile ! » |
| --- | --- | --- |
| Au hasard | 15 % | 2 % |
| Toujours la plus forte | 44 % | 3 % |
| En estimant à 12 % près | 81 % | 47 % |
| En sachant tous les résultats | 100 % | 98 % |

**Mieux tu sais tes tables, mieux tu joues**, et « toujours la plus grosse » marche mal, alors que c'est le défaut de Clash
(rapport 6, C5). Limite : cela montre que le choix compte, pas que c'est amusant.

### Trois minutes de jeu

- **0:00.** La côte au crépuscule : 21 lanternes brillent, trois sont en veilleuse. Un seul bouton : « Allumer la route ».
- **0:10, premier bateau.** Zones de 40, 20 et 30. Tu touches 6 × 7, tu tapes 42 : le faisceau s'étire, le bateau glisse
  dedans. « Pile ! » Puis 3 × 8, puis 4 × 8.
- **0:45, deuxième bateau.** Quatre zones, six lanternes, dont deux dorées : 7 × 8 et 6 × 9, tes pièges de la semaine. La zone
  de 55 : tu prends 7 × 8, tu tapes 54. Le faisceau vacille : « 54, c'est 6 × 9. 7 × 8 = 56 : 7 × 7, plus 7. » Tu continues.
- **1:20.** 7 × 8 revient pour la dernière zone. 56, cette fois : sa lanterne monte aussi sur ta côte.
- **1:40, troisième bateau, le grand.** Quatre zones dans le brouillard : tu ne vois que la suivante. Garder 8 × 9 ou
  l'utiliser ? Tu le gardes, et la dernière zone fait 70. « Pile ! »
- **2:30.** On recule : toute la côte. Trois veilleuses sont ravivées, la table de 6 est complète, son phare s'allume. Au
  loin, une baleine que personne n'avait annoncée.
- **2:50.** « 7 × 8 tient mieux. Il reste 14 lanternes. » Deux boutons : « Étape suivante », « Une autre nuit ».

Onze ou douze calculs en trois minutes : **quatre fois moins qu'une leçon** (15,7 par minute). La tournée est donc l'étape
« jeu » de la séance, jamais la révision. Les 36 lumières, elles, bougent avec tout ce qu'on fait.

**Coût** : côte affichée, moyen ; tournée, gros. **Risque** : un beau décor sans jeu, un temps de choix trop long, un thème
trop enfantin (réponse : la nuit, la mer, peu de mots). **Pour savoir** : d'abord **cinq cartes en papier** et trois
personnes. Si elles hésitent avant de choisir et demandent « encore une », on code. Sinon, on garde la côte et on jette la
tournée. Ensuite : le nombre de tournées lancées **hors** de la séance.

## 6. Treize autres idées

| Ce que fait le joueur | Pourquoi c'est fun | Ce que ça apprend | Coût et risque | Ça marche si… |
| --- | --- | --- | --- | --- |
| **1. Le défi du jour n° N** (D7, R7) : la même tournée pour tous, un essai, un résultat à partager en petits ronds | on en parle | estimer | moyen ; la comparaison, donc aucun rang | on partage, et on revient même sans séance |
| **2. Le pari** (M) : avant 5 calculs, tu dis combien tu en sauras en moins de 3 s | battre son pronostic | distinguer savoir et calculer | petit ; du stress, donc absent sans chrono | l'écart entre pari et résultat baisse |
| **3. Coup d'œil** (M) : une fenêtre de 6 carreaux sur 8 apparaît 2 secondes ; combien ? | un défi pour l'œil, à tout âge | voir une multiplication dans le réel | moyen ; compter un par un, d'où le temps court | l'erreur en % baisse |
| **4. Ton fantôme** (R5, R6) : tu cours contre les vrais temps de ton record, ou de ta partie d'hier | un rival à ton niveau | la vitesse | petit ; un record trop haut, d'où « hier » | on touche plus « Rejouer » |
| **5. Le canard se trompe** (X15, précisé) : il dit « 7 × 8 = 54 », ta propre erreur ; tu choisis la bonne explication, puis tu tapes 56 | c'est toi le prof | l'astuce utile, la confusion à éviter | moyen, le journal d'erreurs existe ; fixer l'erreur, d'où la réponse tapée à la fin | cette confusion revient moins que les autres |
| **6. Ton chemin** (R3) : pour 7 × 8, tu pars de 7 × 7 ou de 5 × 8, et l'app garde **ton** astuce | c'est la tienne | décomposer | moyen ; ralentir ceux qui savent, donc après deux ratés seulement | le calcul est plus rapide une semaine après |
| **7. L'histoire d'un calcul** (M) : tu touches une lanterne : « raté 4 fois en novembre, 2,1 s aujourd'hui » | un petit souvenir | l'effort paie | petit à moyen, le journal ne garde que 300 erreurs ; risque faible | on rouvre ces fiches |
| **8. Ton cap de la semaine** (R7) : le lundi, tu choisis un but sur trois | choisir | tenir un objectif | moyen ; un but raté, donc il continue sans « échec » | on revient en semaine 6 |
| **9. La grande traversée** (R3, R7) : les mêmes 20 calculs au départ, à 1 et à 3 mois, deux voyages côte à côte | se doubler soi-même | peu, mais **prouve** le reste | moyen ; un mauvais résultat, dit avec ce qu'il faut raviver | c'est elle, la mesure |
| **10. Les visites de nuit** (R7, précisé) : après un vrai progrès, une baleine ou une aurore, sans annonce | raconter ce qu'on a vu | rien directement | petit ; virer au tirage au sort, donc jamais « rare » ni à vendre | on en parle |
| **11. Chacun sa moitié** (R6, précisé) : écran coupé en deux ; tu vois « 7 », l'autre voit « 8 » ; vous parlez, chacun tape son tour | on crie, on rit | dire le calcul à voix haute | moyen ; le plus fort répond à tout, d'où le tour de rôle | deux personnes en redemandent |
| **12. La course équilibrée par un lien** (R6) : l'ami touche le lien, a ses calculs et son avance | l'issue est ouverte | chacun à son niveau | moyen ; se sentir aidé, donc annoncé et réglable | le plus lent demande la revanche |
| **13. Les oreilles** (X3, précisé) : une voix dit « 7 fois 8 », attend, puis donne la réponse | en marchant, sans écran | un rappel de plus | petit ; l'app n'entend rien, donc rien n'est noté | les écoutes vont au bout |

Pour l'idée 5, des élèves qui croyaient enseigner à un personnage ont travaillé plus longtemps et mieux appris
([Stanford](https://purl.stanford.edu/zm369yx3532) ; de la biologie, pas des tables, et je n'ai lu que le résumé).

**À éviter** : cœurs, énergie, série à racheter, classement général, coffre au hasard, canard malade, chat libre.
**Mon ordre** : 9, car sans mesure on décide à l'aveugle ; puis 4, 8 et 5 ; puis 12 et 11. La côte passe avant tout le reste.

## 7. Feuille de route

Une étape = quelques versions publiées, essayées sur un vrai téléphone avant la suivante.

| Étape | Ce qu'on livre | Effort | Finie quand |
| --- | --- | --- | --- |
| **1. Ne plus rien perdre** | d'abord les tests lancés à chaque envoi (T2). Puis : la correction qui se ferme (R3 B1), « Étape suivante » visible (R8 D1), minuit (R1 I1), test de départ quitté (I2), copie périmée (I4), sauvegarde écrasée (R9 T5), victoire fantôme du Phare (R2 I1), schéma faux (I4). En parallèle : les cinq cartes en papier | petit, une dizaine de fois | chaque bug a son test ; une séance entière est jouée sur un iPhone |
| **2. Dire vrai** | « par cœur » strict, le hasard compte moins, plus de bravo à 0 (R3 B2 à B5, R5 J1), « il te reste 14 calculs » (R4 C2), le bilan des 36, les tables jamais vues hors des jeux (R2 I2), un jour de repos par semaine (R7 M2), les 20 calculs témoins enregistrés dès maintenant | moyen | un adulte qui calcule sans savoir n'est plus déclaré arrivé |
| **3. Un seul socle** | une sauvegarde, une fiche par jeu, une fin, une règle d'étoiles, une liste de mots (R9, R8) ; Vrai ou faux dans Bulles, Le mur dans la Découverte refaite, La chasse avec Rectangles | gros | six petits jeux, et corriger un bouton se fait à un seul endroit |
| **4. La côte aux lumières** | les 36 lanternes à la place du total, le canard qui grandit avec elles ; la tournée **seulement si** le papier a plu | moyen, puis gros | on la montre et on comprend sans explication |
| **5. La deuxième saison** | cap de la semaine, séance courte quand tout tient, grande traversée, bots de la course et de Clash à ton rythme, Clash en 2 min 30 (R6 C1, C2, C6) | moyen | la semaine 6 a un but |
| **6. Ensemble** | serveur durci d'abord, puis arrivée fiable, lien, course équilibrée, deux sur un téléphone ; le rappel du jour en dernier | gros | deux personnes de niveaux différents veulent rejouer |

**Si on ne fait que deux étapes : 1 et 2.** Elles valent plus que toutes les idées de ce rapport.
**D'ici l'étape 6**, le jeu en ligne reste entre amis, sans annonce publique (R9 T4).

**Ce qu'on arrête :**
- **ajouter des jeux, des habits et des opérations** jusqu'à la fin de l'étape 4 ;
- **vouloir les quatre opérations dans chaque jeu** (D9) : un jeu peut n'être fait que pour une ;
- **régler l'app avec des élèves simulés seulement** : ils comparent des réglages, ils ne s'ennuient jamais ;
- **l'espace parent et la classe** (lot J), tant que l'app n'a pas prouvé qu'elle fait retenir.

## 8. Pas vérifié

- **Personne n'a joué.** Le fun, la côte et la tournée sont des avis ; aucun prototype. Ma simulation suppose des réponses
  toujours justes et compte des lanternes, pas du plaisir. La durée des trois minutes est imaginée.
- **Les apps comparées** : pages officielles, avis et aide lus par résumé, aucune installée. L'article de Duolingo sur l'énergie
  parle d'un essai, avant la fiche de 2026 qui vend l'illimité ; il ne dit pas si les maths sont concernées.
- **Les constats des 9 rapports** sont repris, pas refaits. Sur iPhone : B1, D1 et l'accord de `persist()` restent à essayer.
- **Des ordres de grandeur** : les « 4 lignes sur 10 » (fichiers entiers), les efforts, le seuil « trois joueurs sur quatre ».
