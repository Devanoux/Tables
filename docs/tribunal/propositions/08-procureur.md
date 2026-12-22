# 08 · Le Procureur : ce qu'il faut enlever, et ce qui ne tient pas

22 décembre 2026 · v120. Propositions 1 à 6 et 9 lues, soit 26 idées. **La 07 du Mécano manque** : pas encore écrite quand j'ai fini.
Les trois prototypes ont été joués au doigt simulé. Scripts : `/tmp/canard-8/`. Élèves simulés : ils comparent, ils ne prédisent pas.

## 1. Ce que j'ai vérifié moi-même

| Le chiffre vendu | Ce que je trouve | Verdict |
| --- | --- | --- |
| **Prof 1** : débutant su au jour 20 au lieu de 49 | J'ai fait l'essai qu'il demande : la vraie séance, avec ses jeux, où seules les leçons changent (6 tirages). À temps égal : **jour 38 au lieu de 50**. Avec environ une minute de leçon en plus par jour : jour 28. Élève fragile : **jour 54 au lieu de 57**. 90 jours après l'arrêt, débutant : 75 % au lieu de 73 | plus de la moitié du gain disparaît ; il passe quand même son seuil (jour 40) |
| **Prof 1** : « la limite de 4 compte » | Dans la vraie séance, 4 ou 8 nouveaux par jour : **jour 38 dans les deux cas** | faux hors de son moteur |
| **Fidèle 1** : « Tu sais tes tables. Tu peux t'arrêter là. » | Dans sa simulation, le débutant sait **de tête** 29 calculs sur 36 le lendemain de l'arrivée, et **21 trois mois après** s'il s'arrête. Dans la vraie séance : 34, puis 28. Adulte : 35, puis 34 | la phrase est fausse pour le débutant |
| **Fidèle 1** : les 36 tenus au jour 104 | Vraie séance : jour 112 environ. Mais fragile, à 3 s : **1 sur 5** finit en 180 jours ; à 4 s, 4 sur 5 | juste, sauf pour les lents |
| **Copain 1** : le plus lent gagne 50 %, même s'il triche peu | Autre programme, même résultat : 50 à 54 %. Rythme gonflé de 10 % : 60 % ; de 30 % : 75 % ; de 50 % : 85 % | juste, et fragile |
| **Joueur 1** : savoir ses tables fait gagner | Ses chiffres se refont à l'identique. Mais qui rate 4 calculs durs sur 10 gagne 60 % en jouant tout, et **65 % en les évitant**, sauf pour gagner ou bloquer : il en joue 0,9 par partie au lieu de 2,6 | le jeu récompense la fuite |

« Durs » : de 6 à 9 fois 6 à 9. Limite de mon essai du Prof : c'est moi qui l'ai écrit ; à relire par lui.

## 2. Mes quatre retraits

### R1 · Le bilan du lundi
- **On enlève** les 9 pages qui s'ouvrent seules avant la première séance de la semaine. Il reste une ligne dans Progrès : « Il y a une semaine : 12. Aujourd'hui : 15. »
- **Preuve** (rapport 7, M6) : il dit « tu la maîtrises » pour 60 → 65 %. « Passer » fait perdre 10 pièces sans le dire. Son objectif n'est gardé nulle part. Il prend environ une minute. Seuls 13 % de son code sont testés (rapport 9).
- **On y perd** un moment de fierté, et le rendez-vous du lundi. **Ça libère** 19,6 Ko de JavaScript, dont une fonction de 227 lignes, et une source de « bravo » faux.
- **Je change d'avis si** 3 personnes sur 5 le lisent jusqu'au bout sans qu'on le demande.

### R2 · Le coffre du jour et le bonus de série
- **On enlève** les 10 pièces de présence, et les 5 de plus pour la série. Les habits restent, avec des prix baissés.
- **Preuve** : le coffre fait 46 % des pièces au plateau ; la présence, 38 à 58 % (rapport 7, M3). Il s'ouvre même avec 0 bonne réponse. Une série qui paie est aussi une petite pression.
- **On y perd** le petit plaisir de fin de séance, et 15 pièces par jour : sans baisse des prix, la boutique deviendrait trop longue.
- **Ça libère** la fin de séance pour la seule bonne nouvelle : ce que tu sais de plus. **Je change d'avis si** des joueurs arrêtent en citant le coffre.

### R3 · Tous les compteurs sauf un
- **On enlève** de l'accueil « 0/31 », « 0/7 », « 0/10 », les pièces, la phrase « Du nouveau chaque jour » ; de Progrès, le total sur 144. Sortent aussi du chemin la table de 1 et les tables de 13 à 15. **On garde** un seul nombre, sur 36, et la flamme.
- **Preuve** : j'ai ouvert l'accueil d'un nouveau : 7 nombres d'état (flamme, pièces, 9 min, 4 étapes, et trois scores à zéro), aucun ne dit ce qu'on sait. La séance commence par 3 minutes de table de 1. Celles de 13 à 15 ne sont jamais proposées par la séance (rapport 7, M1).
- **On y perd** la première réussite très facile, et un défi pour experts : un lien dans Réglages suffit. En +, − et ÷, il faut garder un compteur simple.
- **Je change d'avis si** quelqu'un se perd sans le chemin des tables.

### R4 · Le mur, Vrai ou faux, Le nombre caché, **sans rien mettre à la place**
- **On enlève** trois jeux sur neuf. Bulles prend les pièges ; le reste s'en va. L'audit et le Joueur le disent déjà ; j'ajoute : **aucun remplaçant avant d'avoir regardé cinq personnes**.
- **Preuve** : 4, 5 et 3,5 en fun. Au Mur, 86 % des briques ont une voisine posée. Au Nombre caché, 55 % du temps à attendre. 63 % des pièges de Vrai ou faux ont un défaut qui se voit sans faire le calcul (rapport 5).
- **On y perd** la droite des nombres en + et −, que rien d'autre ne montre : c'est ma vraie perte.
- **Ça libère** 3 900 lignes (9 % du code), et trois copies de moins à chaque correction. **Je change d'avis si** l'un des trois est relancé de lui-même par 2 personnes sur 5.

**Pas compté comme mien, mais soutenu** : fermer le jeu en ligne et le mode histoire (Copain 4). J'ajoute : **geler Clash**. Il pèse un tiers du JavaScript (8 100 lignes sur 24 650) pour une partie notée 5 sur 100, qu'il partage avec la course.

## 3. Mes attaques, idée par idée

**F** = défaut fatal, telle qu'elle est écrite. **G** = grave, réparable. **T** = je n'arrive pas à la faire tomber.

| Idée | | L'attaque | Ce qui me ferait changer d'avis |
| --- | --- | --- | --- |
| Prof 1 · Calculs du moment | G | Son moteur jouait sans jeux ni tables de 10 à 12 : à armes égales, 12 jours gagnés et non 29, et 3 pour le fragile, celui qui en a le plus besoin. Le vrai moteur du gain est le temps passé sur les 36, pas la limite de 4 | le fragile gagne 7 jours dans la vraie séance |
| Prof 2 · De tête, à ta vitesse | **T** | Son élève simulé a une seule vitesse : l'essai devait réussir. Mais toute autre règle est pire, elle est petite, et tout le monde en dépend | la personne dit « calculé » quand l'app dit « de tête », 1 fois sur 4 |
| Prof 3 · Calculs qui dorment | **F** | Mesuré par lui : le débutant recule de 73 à 69 % à 90 jours, et n'a que 1,6 calcul prouvé au jour 90 (dans son fichier de résultats, pas dans son texte). Une app qui fait oublier pour prouver qu'on retient. La règle qui la sauve n'est pas simulée | cette règle simulée, avec moins de 2 points perdus |
| Prof 4 · Ton point d'appui | G | Même idée qu'Artiste 4. Chercher un voisin « que tu sais » suppose un « su » fiable, qui n'existe pas encore | elle bat le dessin simple une semaine après |
| Joueur 1 · Le chenal | G | Un vrai jeu, le seul du dossier : je l'ai joué, il tient. Mais il récompense qui évite 7 × 8, donne 8 ou 9 calculs par partie, et tout savoir sans stratégie perd 92 fois sur 100 contre un stratège qui se trompe 1 fois sur 5. Il « remplace » deux jeux que l'audit retirait déjà : c'est donc un jeu de plus | une règle qui rend les calculs fragiles tentants, simulée, puis 2 duos sur 3 qui en redemandent |
| Joueur 2 · Le filet | G | Choisir ne rapporte que 6 à 12 % de plus qu'un nombre fixe, et rien pour l'expert. Le critère de la grille demande 20 points : il échoue. Et un filet vidé ressemble à un cœur perdu | 5 personnes remontent à des moments différents |
| Joueur 3 · Un changement par jeu | G | Six chantiers sans aucune mesure, sous un seul titre. À juger ligne par ligne ; « ne plus dire combien de chemins » est la seule qui ne coûte presque rien | chaque ligne livrée seule |
| Nouveau A · L'œuf en calculant | **T** | Le prototype prouve la vitesse, pas la vérité : j'ai touché trois fois « Je ne sais pas », il m'a dit « Tu en as déjà un » (texte écrit d'avance). Et un premier écran qui interroge peut faire peur | 2 personnes sur 3 se crispent : elle tombe |
| Nouveau B · Que 36 | **T** | « Ne jamais deviner » : 0,5 erreur au lieu de 18, avec un élève qui sépare trop bien savoir et calculer. Reste le seuil de 3 s, à remplacer par Prof 2 | plus de 3 « su » faux sur 36 chez de vrais adultes |
| Nouveau C · Trois calculs | G | Doublon de Prof 1. Et 3 ou 4 ou 8, ma simulation ne voit pas de différence | rien : à fondre dans Prof 1, comme il le propose |
| Nouveau D · Demain est écrit | G | La phrase est bonne. Le verrou d'un jeu par jour est une récompense de présence, et un mur pour qui vient jouer | garder la phrase, jeter le verrou : je n'attaque plus |
| Fidèle 1 · L'arrivée | **F** pour la phrase | Voir partie 1. « Tenu » veut dire juste à deux dates séparées de 21 jours, alors que le calcul est revu **entre les deux**. Dire « tu peux t'arrêter » à qui n'en saura que 28 sur 36 trois mois après, c'est le défaut central de l'audit, en plus beau | « Tu les sais aujourd'hui. Reviens une minute dans 3 semaines » : j'accepte |
| Fidèle 2 · Les rendez-vous | **T** | Moins d'ouvertures, plus d'oubli possible : le débutant est à 77 % au 6e mois malgré l'entretien. Le fichier d'agenda est un gadget tant qu'il n'est pas essayé | un rendez-vous sur deux manqué |
| Fidèle 3 · Le carnet | G | Vide pour l'adulte qui sait (0 page, il le dit), et muet les 4 premières semaines, le creux du débutant. Un écran de souvenirs avant d'avoir des souvenirs | enregistrer maintenant, dessiner plus tard : oui |
| Fidèle 4 · Un autre voyage | **F** | Il écrit « personne n'ouvre une app de tables pour 24 × 7 ». Trois programmes de plus, juste après avoir défendu une vraie fin | 3 adultes sur 5 choisissent une carte sans hésiter |
| Copain 1 · À ton rythme | **T** | Se mesurer 10 % trop lent suffit à gagner 60 %. Et le plus lent calcule 2,5 fois moins (9 contre 23) : juste pour gagner, pas pour apprendre | les plus lents ne veulent pas de revanche |
| Copain 2 · Défi par lien | G | Le rythme de l'ami vient de 6 calculs, sur un clavier qu'il découvre : s'il y est 15 % trop lent, il gagne 60 %. Le premier défi, celui qui doit donner envie, ne veut donc rien dire. Et le lien n'ouvre pas l'app installée | 5 liens joués sur 10 envoyés |
| Copain 3 · La barque | **F** | La meilleure façon de gagner est d'écarter le plus faible : 68 % quand le rapide prend 3 cartes, 61 % quand on partage. C'est l'inverse de sa promesse | une règle où partager gagne plus, simulée |
| Copain 4 · Débrancher | **T** | On perd le rire du direct. C'est tout ce que j'ai trouvé | 3 duos sur 10 réclament le direct |
| Artiste 1 · Le port | G | Très beau, et la forme dit quelque chose. Mais une grille de 36 cases le dit pour moins cher, une fenêtre fait quelques millimètres, et il ment tant que « su » ment. Sur la maquette, un tiers de l'écran est du ciel | 4 personnes sur 5 comprennent en 10 secondes, et préfèrent le port à la grille |
| Artiste 2 · Une couleur, un sens | **T** pour les boutons et les réponses, G pour le reste | Repeindre 9 jeux dont 3 vont partir, c'est du travail jeté. Et la couleur aide à reconnaître un jeu | faire d'abord les retraits |
| Artiste 3 · Trois joies | G | Le débutant n'a **aucune** pleine lumière avant le jour 14, dit-il : on retire la fête au moment où il doute. Une mélodie que n'entend pas qui joue sans le son | 3 sur 5 préfèrent la fin sobre |
| Artiste 4 · Le canard montre | **T** | La correction de la maquette est la meilleure page du dossier : le dessin, le chemin, on retape. Rien ne prouve qu'on retient mieux | 3 personnes sur 5 le trouvent long dès la 2e erreur |
| Témoin 1 · Calculs mis de côté | **F** pour l'app aujourd'hui | Bonne science, mauvais moment : chaque jeu doit respecter la liste, un oubli fausse tout. Avec 10 personnes, un effet moyen est raté 37 fois sur 100. Et son petit essai sur papier ne teste pas l'app : elle poserait les calculs rayés | 14 personnes prêtes à aller au bout |
| Témoin 2 · Carnet de mesures | G | Utile à l'auteur, pas au joueur. L'écran est de trop ; 1 000 lignes notées en silence, dans une clé à part, suffisent | un joueur le demande |
| Témoin 3 · Cinq personnes | **T** | Aucune attaque : 2 heures, zéro ligne de code, et cela juge toutes les autres | rien |

## 4. Contradictions et doublons, pour former les affaires

**Le plus grave : au moins cinq définitions de « su ».** Prof : de tête, 21 jours, plus 5 dormeurs sur 6. Fidèle : moins de 3 s, à deux dates.
Artiste : mémoire de 21 jours et pas lent. Nouveau : juste en 3 s au bilan. Témoin : la personne le dit. Il en faut **une**, votée en premier.

| Doublons, à fondre | Ceux qui se contredisent |
| --- | --- |
| Prof 1 = Nouveau C : peu de neuf, mêlé au connu | **« Tu peux t'arrêter »** (Fidèle 1) contre « jamais prouvé » (Prof 3, Témoin 1) |
| Prof 4 = Artiste 4 : un dessin, puis on retape | Les 36 à savoir (Fidèle, Artiste, Nouveau) contre 5 calculs bloqués 4 semaines (Témoin 1) et 6 endormis (Prof 3) |
| Nouveau B + Artiste 1 + le compteur du Fidèle : un but sur 36 | Bilan **sans** correction (Témoin 1) contre bonne réponse toujours montrée (Nouveau A) |
| Prof 3 et Témoin 1 : une liste de calculs interdits partout | « Il y a une semaine : 5, aujourd'hui : 14 » (Nouveau) contre zéro pleine lumière au jour 14 (Artiste) |
| Fidèle 3 et Témoin 2 : le même journal, deux écrans | Une vraie fin (Fidèle 1) contre trois programmes de plus (Fidèle 4) |
| Joueur 3, mon R4 et l'audit : les trois jeux qui sortent | Deux jeux de plus (Joueur 1, Copain 3) contre « n'ajoute ni jeu… » (audit) |

## 5. Si l'on adoptait tout

**L'app mourrait de ses améliorations.** Une dizaine d'écrans neufs (port, fiche, arrivée, carnet, trois voyages, défi, résultat du jour 28,
mesures), deux jeux de plus, deux listes de calculs interdits, cinq règles de « su » : pour une personne seule, avec des tests qui ne voient pas
Clash casser. Elle retomberait dans le travers noté par l'audit : beaucoup de choses à moitié vraies. Et sans joueurs, la grille plafonne à 7,5 : **la dixième idée ne rapporte rien.**

**Le plus petit ensemble qui suffirait**, dans l'ordre :

1. **Réparer** (étape 1 de l'audit), et fermer le jeu en ligne tout de suite (Copain 4).
2. **Une seule règle de « su »** : de tête, à ta vitesse, et qui redescend (Prof 2). Noter dès maintenant réponses et temps, sans écran (la moitié de Témoin 2).
3. **Un seul but, sur 36** : on ne devine jamais (Nouveau B), une simple grille. Avec mes retraits R1, R2 et R3.
4. **La leçon refaite une fois** : peu de neuf mêlé au connu (Prof 1), le dessin et on retape (Artiste 4).
5. **Savoir s'arrêter** : un jour de repos, « Rien à revoir aujourd'hui » (Fidèle 2).
6. **Cinq personnes, vingt minutes** (Témoin 3), dès que 1 à 3 sont faits. Puis on décide du reste avec elles.

Soit **7 idées sur 26, aucun jeu neuf, un écran neuf**. En réserve, dans cet ordre : l'œuf en calculant, la course au rythme, R4, le port, Le chenal.
**Ce que je ne promets pas** : que cela vaille 9. Cela peut mener à 7 ou 7,5 (avis) ; la suite dépend de gens, pas d'idées.

## 6. Contre moi

- Retirer est facile à proposer : personne n'a dit que le bilan ou le coffre l'ennuyait. Mes quatre retraits sont aussi des avis, à montrer aux cinq personnes.
- Mon petit ensemble est sage. S'il ne fait sourire personne, l'œuf et Le chenal passent devant.
- Pas vérifié : un vrai iPhone, l'étude citée par chacun, le code du serveur. Mes simulations ont 5 ou 6 tirages pour la séance, 1 500 parties pour Le chenal.
