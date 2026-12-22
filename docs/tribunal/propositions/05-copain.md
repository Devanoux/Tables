# Canard 5 · Le Copain : quatre propositions

22 décembre 2026 · v120. Simulations : `/tmp/canard-5/` (`sim.js`, `sim2.js`, `sim3.js`, `lien.js`). Aucune vraie personne n'a joué.

**Ce que ça vaut, sans gonfler** : cette partie pèse 5 sur 100. Passer de 5,5 à 9 ajoute 0,18 point à la note globale. Donc
rien ici ne passe avant « dire vrai » et « ne rien perdre ». L'effet possible ailleurs : en parler à un ami (Produit, critère du 9).

## 1. Chacun contre son rythme (la règle de Canard Race) — ma préférée

**Ce que vit le joueur.** Léo répond en 2 s, Mia en 5 s. Chacun a un parcours d'environ une minute : 23 calculs pour Léo, 9 pour
Mia. Gagne celui qui bat le plus son propre rythme : « Mia : 9 % plus vite que d'habitude. Léo : 4 %. »

**Défaut corrigé** : C2 et C3 (rapport 06), le plus rapide gagne toujours. Même règle en solo, à côté et par lien.
**Vise** : Clash 8 (le plus lent gagne 40 à 60 % des courses, et veut sa revanche).

**La règle exacte.** Ton rythme = ton temps par bonne réponse sur tes 20 dernières, erreurs comprises. `S.rh` ne convient pas : il
ignore les erreurs et s'arrête à 8 s. Parcours = 60 s ÷ ton rythme, entre 6 et 24 calculs. Chacun reçoit **ses** calculs.

**Mesuré** (20 000 courses par ligne ; forme du jour ± 8 % ; calculs durs plus lents et plus ratés ; 2 s perdues par erreur) :

| Duel (temps, justesse) | Le plus lent gagne aujourd'hui | Avec la règle | S'il va 20 % plus vite | Rythme mesuré sur 6 calculs |
| --- | --- | --- | --- | --- |
| 2 s, 95 % contre 3 s, 85 % | 1 % | **50 %** | 68 % | 47 % |
| 2 s, 95 % contre 5 s, 80 % | 0 % | **51 %** | 68 % | 48 % |
| 2 s, 95 % contre 8 s, 70 % | 0 % | **53 %** | 67 % | 50 % |
| 2 s, 70 % contre 5 s, 95 % | 8 % | **50 %** | 67 % | 49 % |

L'effort compte : ce n'est pas pile ou face. On change de meneur 1 à 2 fois. Entre niveaux différents, l'attente à l'arrivée est de 16 à 30 s.
**Pas de pitié** : la règle est la même pour les deux, et le plus rapide gagne aussi une fois sur deux. On compare des progrès.

- **Coût** : petit à moyen. Une mesure de rythme, une longueur par joueur, la piste, le podium. À côté, l'hôte décide du classement.
- **Point faible, sérieux** : dans une étude sur un jeu de danse à deux, l'équilibrage **affiché** a baissé l'estime de soi et le lien
  entre joueurs, et l'équilibrage **caché** l'a améliorée ([CHI 2014](https://dx.doi.org/10.1145/2556288.2556963), résumé seulement).
  Cacher serait mentir. Je dis donc la règle, la même pour tous, sans les mots « avance » ni « aide ». Rien ne prouve que cela suffit.
- **Autre faiblesse** : être lent exprès. Un rythme gonflé de 30 % donne 70 à 78 % de victoires. Entre amis, sans enjeu, je l'accepte.
- **Essai qui la tue** : 5 duos de niveaux différents, 2 courses chacun. Moins de 3 plus lents sur 5 veulent la revanche : on arrête.

## 2. Le défi qui tient dans un lien

**Ce que vit le joueur.** Après une course, Léo touche « Défier » et envoie le lien, ou montre un QR code. Mia l'ouvre, sans compte
ni app installée : 6 calculs d'échauffement, puis elle court contre le canard de Léo. Elle renvoie sa course quand elle veut.

**Défaut corrigé** : l'ami fait 9 touchers et tape un code ; à côté, il faut deux scans par ami (rapport 06).
**Vise** : Clash 9 (5 duos sur 10 rejouent un autre jour) et Produit 9 (10 personnes sur 20 l'ont montrée).

| Parcours | Celui qui défie | L'ami | Aujourd'hui |
| --- | --- | --- | --- |
| Par message, à la fin d'une course | 3 : Défier, le contact, envoyer | **2** : le lien, Partir | 5 + le partage, et 9 |
| À côté, par QR code | 1 : Défier (le code s'affiche) | **3** : l'appareil photo, le lien, Partir | 8 et 5, plus deux scans |

Depuis l'accueil, 2 de plus ; « Défier » envoie alors la dernière course finie. L'ami devrait jouer en moins de 20 s (estimé, pas chronométré).
**Ce qui tient dans une adresse, mesuré** (essai avec le générateur de QR code de l'app) : 20 calculs, leurs temps et « juste ou raté »
font 88 caractères, soit une adresse de 137 et un QR code de 45 × 45. Au plus long, 24 calculs : 104, 153, et la même taille.
Dedans : version, opération, habit, rythme, calculs, temps, contrôle. **Ni nom, ni pseudo, ni date, ni texte libre.** L'écran dit « le canard
de ton ami ». Tout est après le `#`, une partie que le navigateur n'envoie pas à l'hébergeur. Relu sans perte ; un caractère changé est refusé.
**Pourquoi ça marcherait** : la forme existe. Dans Times Tables Rock Stars, un défi d'une minute se joue [contre le fantôme](https://intercom.help/times-tables-rock-stars/en/articles/7234361-rock-slams) de celui
qui l'a lancé, chacun à son heure. Rien ne dit qu'elle fait revenir.

- **Coût** : moyen : le lien, et un écran « On te défie » avant le premier lancement. Un lien se fabrique à la main : ni pièces ni classement.
- **Point faible, sérieux** : sur iPhone, un lien ne s'ouvre pas dans l'app installée
  ([notes de Maximiliano Firtman](https://firt.dev/notes/pwa-ios/)), et elle ne partage pas ses données avec Safari
  ([WebKit](https://bugs.webkit.org/show_bug.cgi?id=181849)). Pour l'ami sans app, c'est sans effet. Celui qui l'a déjà joue en invité, ou
  copie le lien et touche « J'ai un défi » dans l'app : 2 ou 3 touchers de plus.
- **Essai qui la tue** : 10 liens envoyés par de vrais joueurs. Moins de 5 ouverts et joués, ou moins de 2 réponses : on arrête.

## 3. La barque à deux, sur un seul téléphone

**Ce que vit le joueur.** Le téléphone est posé entre vous, un pavé de chaque côté. Quatre cartes au milieu : 4 × 5, 3 × 6, 6 × 7, 8 × 9.
Chacun prend celle qu'il sait, tape, et la barque avance ; la vague ne passe que si **les deux** ont ramé. On finit par se crier « prends 8 × 9, toi ! »
**Défaut corrigé** : aucun jeu ensemble (tout est « contre »), et rien à deux sans deuxième téléphone, compte ou réseau.
**Vise** : Clash 9 (rejouer un autre jour). Pas « bien choisir » des petits jeux : tout donner au plus rapide marche trop bien.

**La règle.** 10 vagues de 4 cartes, au moins une par joueur. Les 2 premières mesurent votre rythme **à deux**, puis la marée part à cette
vitesse. Faux ? La bonne réponse reste 1 s, la carte aussi, et l'autre peut expliquer. Marée perdue : la barque arrive quand même, trempée.

**Mesuré** (8 000 traversées par cas, les deux dernières colonnes quand on choisit bien) :

| Duo | Avant la marée : bien choisir | au hasard | à l'envers | Part du plus lent | Attente du plus rapide, par vague |
| --- | --- | --- | --- | --- | --- |
| 2 s et 3 s | 56 % | 44 % | 38 % | 55 % | 1,0 s |
| 2 s et 5 s | 61 % | 42 % | 26 % | 46 % | 2,0 s |
| 2 s et 8 s | 65 % | 41 % | 16 % | 36 % | 3,7 s |

« Bien choisir » : le plus rapide prend les grandes cartes. Durée : 1 min à 2 min 20 ici, mais 3 min 20 à 5 s et 8 s (alors, moins de vagues).
**Preuve modeste** : chez 274 enfants de 5 à 8 ans, jouer à plusieurs (ensemble ou contre) a plus amusé les garçons que jouer seul, pas
les filles ([Child Development, 2023](https://academic.oup.com/chidev/article/94/5/1239/8255182), lu en partie).

- **Touchers** : 3 pour deux (Jeux, La barque, Partir). **Coût** : moyen, un écran neuf, deux pavés, aucun réseau. C'est un jeu de plus.
- **Point faible, sérieux** : le plus rapide peut prendre 3 cartes sur 4. À 2 s et 5 s, cela gagne même plus souvent (68 % contre 61 %).
  J'ai essayé deux cartes chacun : à 2 s et 8 s, il attend alors 8 s par vague. Je garde « au moins une », et le lent fait au moins un quart.
- **Essai qui la tue** : 20 cartes en papier, un chronomètre, 3 duos. Si personne ne dit « encore », on ne code rien.

## 4. Débrancher le serveur, garder un seul Clash

**Ce que vit le joueur.** Plus de compte ni de code à 4 lettres. Avec un ami : à côté, ou un lien. Clash devient un jeu solo, court et juste.

**Défaut corrigé** : les failles en ligne, la double victoire après une coupure (C4), les parties perdues d'avance et trop longues (C1, C6).
**Vise** : Clash 7 (45 à 55 % contre le bot, jamais deux gagnants) et Technique 7 (aucune faille connue en ligne).

| Morceau | Décision |
| --- | --- |
| Course en direct par le serveur | retirée dès que le lien (2) marche ; en attendant, fermée |
| Course à côté, jusqu'à 25 | gardée, avec la règle 1 ; l'hôte décide du classement |
| Clash contre le bot | gardé ; corrections C1 et C6 du rapport 06 : 50 à 53 % de victoires de 3 à 9 s, 2 min 18 en moyenne |
| Clash en ligne et mode histoire (déjà cachés) | retirés, avec la carte et ses 40 niveaux ; **les 4 décors restent**, un par jour dans la partie normale |

- **Pourquoi** : un serveur demande des comptes, une surveillance, des textes légaux et des corrections, pour 5 % de la note.
  **Coût** : moyen, surtout du retrait. Le code propre à l'histoire et au réseau fait environ 73 Ko non compressés ; une partie sert à la course à côté.
- **Point faible, sérieux** : deux amis loin l'un de l'autre ne se verront plus courir **en même temps**. Un fantôme fait moins rire
  qu'un ami en direct. Et l'auteur perd un vrai serveur à montrer : il peut vivre dans un dépôt à part.
- **Essai qui la tue** : après deux semaines de liens, 3 duos sur 10 réclament le direct.

## Au Procureur

- **« As-tu jeté quelque chose ? »** Oui, la corde : à deux sur un téléphone, le meneur reçoit les grands calculs. Simulée, elle ne sauve
  personne : à 2 s contre 5 s, le plus lent gagne 0 % ; à 3 s contre 5 s, 4 %. C'est ce qui a donné l'idée 1.
- **« Le plus rapide mérite de gagner. »** Il garde son temps à l'écran. Mais aujourd'hui l'autre gagne 0 à 8 fois sur 100 : il n'y a pas de jeu.
- **« Quatre chantiers pour 5 % de la note. »** Oui. Donc l'ordre : 1, puis fermer le serveur, puis 2. La barque attend le papier.
- **« Tes joueurs sont faux. »** Oui : ils ne se découragent pas et ne trichent pas. La simulation tue une mauvaise règle, elle ne prouve pas le plaisir.
- **« Donc c'est 9 ? »** Non. Sans vrais duos, je ne revendique que 7.
