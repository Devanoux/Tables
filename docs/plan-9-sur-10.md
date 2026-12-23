# Tables du jour : le plan vers 9/10

22 décembre 2026 · pour Devan · app v120, notée 6/10

**La réponse courte : ce plan mène à 7/10 par ton seul travail, puis à 8,5 au plus avec de vrais joueurs. Pour le 9, il manque encore deux choses, et personne ne les a trouvées ici.** Un 9
ne se décrète pas : il se vérifie avec des gens et un vrai iPhone. Neuf canards ont proposé et attaqué, un dixième a jugé, et les dix ont voté. Sur 19 sujets : 7 adoptés, 6 adoptés sous condition, 3 à essayer d'abord, 3 rejetés. Aucun jeu neuf.

## Les priorités

1. **Ferme le jeu en ligne tout de suite.** Une faille connue bloque toute l'app à 7, pour une partie qui pèse 5 sur 100.
2. **Pose un filet** : des tests qui partent à chaque envoi, et une sauvegarde qui ne s'efface plus.
3. **Dis vrai** : un calcul est « su aujourd'hui » seulement s'il vient de tête, et cela peut redescendre.
4. **Montre un seul but** : une grille de 36 cases, à la place de tous les compteurs.
5. **Puis arrête-toi, et regarde cinq personnes jouer.** Vingt minutes chacune. Le reste se décide avec elles.

**Si tu n'en fais que deux : les étapes 1 et 2.**

## Avancement

**Décidé par Devan le 23 décembre 2026 : le parcours façon Duolingo reste l'écran d'accueil.** Pas de port. La grille
de 36 cases va dans l'onglet Progrès ; l'accueil n'en montre qu'une ligne (proposition, maquettes à valider).

**Fait en v121 (étape 1, premier paquet)**, chacun avec son test (`v121-…` dans `tests/run.js`), vu rouge avant :

- [x] la correction reste à l'écran au doigt, et avec Entrée gardée appuyée (`v121-doigt`) ; à essayer sur un iPhone
- [x] une course ou un jeu fini après minuit continue la série ; horloge reculée : rien n'est perdu (`v121-minuit`)
- [x] sauvegarde illisible : l'app reprend la copie de la veille et le dit ; copie juste quand le téléphone est plein ;
      une reprise ratée remet tout comme avant (`v121-sauvegarde`)
- [x] Le Phare : plus de victoire fantôme ni de victoire perdue (`v121-phare`)
- [x] Quelle opération ? : le schéma dessine le bon nombre de paquets (`v121-schema`)
- [x] les astuces fausses de + et −, et les retenues qui n'existent pas (`v121-astuces`)
- [x] les tests partent à chaque envoi (`.github/workflows/tests.yml`), sans bloquer la mise en ligne

**Reste de l'étape 1** : le jeu en ligne, le test de départ quitté, les deux onglets, la séance à cheval sur minuit, les
tables jamais apprises dans les jeux, 0 étoile sous 50 %, « Étape suivante » toujours visible, le lecteur d'écran,
Clash joué jusqu'au bout dans les tests, le hasard et l'horloge fixés partout.

## Ce que chaque étape fait gagner

Les notes suivent la [grille du tribunal](tribunal/grille.md), écrite avant les idées. Un niveau compte seulement si **tous** ses critères passent. Les efforts sont des avis, pour une
personne seule à plein temps, tests compris. Le soir et le week-end, compte bien plus.

| Étape | Effort | Note globale | Ce qui monte |
| --- | --- | --- | --- |
| Aujourd'hui | | **6** (6,05) | |
| 1. Réparer | 2 à 3 semaines | **6** (6,19) | Bugs du cœur 6,5 → 7 · Bugs des jeux 6,5 → 7 · Technique 6,5 → 7,5 |
| 2. Dire vrai | 4 à 6 semaines | **6,5** (6,56) | Apprentissage 6 → 7 · Courbe 6 → 6,5 · Design 6,5 → 7 · Produit 6 → 7 |
| 3. Cinq personnes | 2 heures d'essais, puis une semaine de corrections | 6,5 | rien tout de suite : elle évite de construire pour rien |
| 4. Alléger | 6 à 9 semaines | **7** (7,11) | Motivation 5,5 → 7 · Petits jeux 6 → 7 · Courbe → 7 · Clash 5,5 → 7 · Bugs du cœur → 7,5 · Technique → 8 |
| 5. Dix personnes, 4 semaines | un mois d'essai | **7,5 si tout va bien**, 8 au plus | Motivation et Produit → 8, si les gens le montrent |
| 6. Vingt personnes, 3 mois | le travail du niveau 8, puis 3 mois | **8,5 au plus** avec ce dossier | 9 seulement si l'on trouve les deux choses qui manquent |

- **L'étape 1 ne change presque pas la note.** C'est normal : elle enlève un danger et permet de changer le reste sans casser.
- **La Technique à 8 n'est pas acquise.** Il faut que les tests voient 9 règles cassées sur 10. Aujourd'hui, ils en voient 5. Les 10 cassures sont neuves à
  chaque mesure, et choisies par quelqu'un qui n'a pas écrit les tests. Sinon, la mesure est arrangée.

## Étape 1 · Réparer

**D'abord, en un jour :**
- Ferme le jeu en ligne et son serveur, avec un message court. Personne ne perd ses pièces ni ses habits. Décide aussi du sort des données
  gardées sur le serveur : les effacer est le plus sûr.
- Essaie une leçon sur ton iPhone, 10 erreurs : la correction reste-t-elle ? Corrige ce bug dans tous les cas.

**Ensuite, le filet :**
- Les tests partent seuls à chaque envoi. Fixe le hasard et l'horloge. Après 20 passages sans fausse alerte, on ne publie que si c'est vert.
- Clash joué jusqu'au bout, perdu puis gagné. Une leçon ratée puis corrigée, au doigt, aussi avec le moteur de Safari.
- Dans chaque jeu gardé, une réponse fausse reste fausse. Un achat coûte son prix.
- Une copie de la veille : si la sauvegarde est illisible, l'app reprend la copie et le dit. Une reprise ratée remet tout comme avant.

**Puis les bugs graves et importants de l'audit**, chacun avec son test : minuit, le test de départ quitté, les deux onglets, le téléphone plein, Le Phare, le schéma faux, les astuces
fausses de + et −, les tables jamais apprises posées dans Clash, La Pêche, Le mur et Rectangles. Dans tous les jeux, moins de 50 % donne 0 étoile et pas de bravo. Ajoute « Étape suivante » toujours visible, et « juste » et « faux » lus par le lecteur d'écran.

**Partout dans ce plan : une seule version à la fois touche la sauvegarde.** Six idées adoptées la modifient.

**C'est fini quand** chaque bug a son test, et que la correction reste à l'écran 10 fois sur 10 au doigt.

## Étape 2 · Dire vrai

Dans cet ordre, une version par ligne.

1. **Le carnet, sans écran.** L'app note, sur le téléphone, l'histoire de chaque calcul : premier essai, fautes, temps, chance prévue, date du premier « su ». Elle note aussi ton temps sur × 1 et × 10.
   **Et ton départ** : combien de calculs venaient de tête au début. Sans lui, l'arrivée n'aura rien à comparer. Une réponse recopiée ou aidée n'entre pas. Rien n'est envoyé.
2. **« Su aujourd'hui ».** Trois conditions : tapé juste, venu de tête, mémoire estimée à 21 jours. « De tête » veut dire : en moins de **ton temps sur un calcul évident, plus 1,5 seconde**.
   Une faute fait redescendre, une longue pause aussi. Quatre mots partout : « pas encore vu », « en cours », « su aujourd'hui », « à revoir ». Deux calculs évidents par jour servent à mesurer ton temps.
   Le jour de la mise à jour, l'app explique pourquoi le compte repart de zéro.
3. **Ne jamais deviner.** Le test de départ de × disparaît. Les calculs sont posés un par un sur les deux premières séances. Après deux « Je ne
   sais pas » de suite, on arrête : les autres arriveront par les leçons. En simulation, si plus de 3 calculs sur 36 sont acceptés à tort, on resserre. Le premier jour, l'app dit « trouvé vite », jamais « su ».
4. **La grille.** 36 cases en escalier, de 2 × 2 à 9 × 9, et un seul grand nombre : « 8 commencés », puis « 24 en route », puis « 1 su, encore 35 ». Il bouge après
   une leçon, une révision ou un jeu où l'on tape. La table de 1 et celles de 13 à 15 quittent le chemin. « Tu as fini tout le programme » disparaît.
5. **Le canard montre.** Après une erreur, 7 × 8 devient des points : 5 rangées, puis 2. Tu cherches le total avant de voir 56. Le calcul revient 3 questions plus loin. Le même dessin ouvre la Découverte.
6. **Un jour de repos par semaine**, automatique. Un compteur « jours joués » ne baisse jamais.
7. **Plus de faux bravo** : une leçon sous 60 % n'est pas validée. Le bilan du lundi ne dit plus « tu la maîtrises ». La bonne réponse n'est jamais en rouge.

**C'est fini quand**, en × seul, l'app ne dit plus « su », « fini » ou « réussi » à tort : un test le vérifie pour chaque écran. En +, − et ÷, c'est l'étape 4.

## Étape 3 · Cinq personnes, vingt minutes chacune

Tu donnes le téléphone, réglé en × seul, et tu te tais. Tu notes ce qu'elles font, pas « c'est bien ».

- **À 5 minutes** : « À quoi sert cette app ? » **À 10** : « Joue à ce que tu veux. » Est-ce qu'elles relancent ?
- **La grille** : comprennent-elles ce qu'il reste à savoir ?
- **Le 1,5 seconde** : fais taper 10 calculs évidents, puis une dizaine de vrais. Pour chacun : « Tu le savais, ou tu l'as calculé ? » Si l'app se trompe plus d'une fois sur 4, on règle.
- **Le dessin** : trois personnes sur cinq le trouvent long ? Alors il ne vient qu'en touchant le canard.

**Les règles de tous les essais** : débutants et adultes rouillés à parts égales. Ni nom, ni âge, ni photo. Pour un enfant, il faut l'accord d'un parent. Chacun arrête quand il veut.
Compte tes proches et les inconnus à part : tes proches seront gentils.

## Étape 4 · Alléger

- **Clash** : le mode en ligne et le mode histoire sont retirés. Le bot est réglé pour 45 à 55 % de victoires, de 2 à 9 secondes par calcul, et part de ton rythme : au moins 40 % de victoires sur les 5 premières parties. Les quatre autres décors
  passent dans la partie normale si cela prend moins d'un jour ; sinon, ils partent. Après, on n'ajoute plus rien à Clash.
- **Les petits jeux** : d'abord un test « jamais le même jeu deux fois le même jour, ni deux jours de suite ». Puis Le mur sort, Le nombre caché reste seulement en + et −, et Vrai ou faux
  entre dans Bulles pour × et ÷. **Arrête-toi là** et regarde des gens jouer avant d'aller plus loin.
- **Les jeux gardés** montent après une partie parfaite, avec une seconde d'attente au plus. C'est le plus long de cette étape.
- **Les récompenses** : une fin sobre, et une fête seulement quand un calcul est su, ou « raté avant, trouvé aujourd'hui ». Le bilan du lundi devient une page dans Progrès,
  avec la courbe de tes calculs sus sur 12 semaines. Le coffre du jour
  part le même jour que les nouveaux prix, avec trois règles de pièces au plus.
- **Les couleurs** : un bouton principal noir (blanc la nuit), écrit à un seul endroit.
- **Ne jamais deviner, en +, − et ÷** : une étape jamais posée est « pas vérifiée », jamais « faite ».
- **Deux simulations** : du neuf ou un but chaque semaine jusqu'à la 12e, débutant ou adulte, et la séance qui ne répète pas ses jeux. Si la première montre un trou, fais passer avant les petites
  arrivées par table et l'arrivée. Si tu ne le fais pas, la Motivation reste à 6,5, et la note globale à 7.
- **Sept jours de suite sur ton iPhone**, dans Safari puis en app installée, sans rien perdre.

**Trois idées à essayer avant de les construire.** Elles ne comptent dans aucune note du tableau :

| Idée | L'essai | On la garde si |
| --- | --- | --- |
| **Rester sur les 36** : hors des leçons, l'app pose surtout les 12 calculs les moins sûrs | quelques jours de code sur une branche, les élèves simulés, puis cinq personnes pendant une semaine | l'élève simulé le plus fragile gagne 7 jours, et moins de 3 personnes sur 5 se lassent |
| **L'œuf s'ouvre en calculant** : le premier écran est l'œuf et « 2 × 5 » | la maquette, avec 6 personnes, 3 par version | moins de 2 personnes sur 3 se crispent au premier calcul |
| **La course contre ton propre rythme** : gagne celui qui bat le plus son rythme habituel | cinq duos, une feuille, un chronomètre, une soirée | 3 plus lents sur 5 veulent leur revanche |

**Commence par la première** : elle a le plus gros gain simulé du dossier. Le débutant sait ses 36 calculs au jour 32 à 34 au lieu de 50, le plus fragile au jour 40 au lieu de 57. Deux canards
l'ont trouvé, avec le même modèle de mémoire : ce n'est pas encore une preuve.

## Étape 5 · Dix personnes pendant 4 semaines, et une vraie fin

- **L'essai** : dix personnes, sur leur téléphone, sans aucun rappel de ta part. **Bon signe** : 6 sur 10 jouent encore au moins 2 jours en semaine 4, et 90 % de leurs calculs « sus » sont
  justes à l'oral. **Moins de 3 sur 10** : arrête d'ajouter, et demande pourquoi.

**La fin du voyage s'écrit à part, quand quelqu'un passe 25 calculs sus**, ou plus tôt si la simulation de l'étape 4 montre un trou. Ces 4 semaines ne la testeront pas : en simulation, l'adulte arrive entre les jours 38 et 81, le débutant entre 91 et 124.

- **L'arrivée** : quand les 36 ont été sus au moins une fois : « Au début, 25 venaient de tête. Aujourd'hui, 34. » Le canard prend sa forme finale.
- **Le rendez-vous**, après l'arrivée seulement : les 36 calculs, 3 minutes, le jour que tu choisis. En simulation, le débutant en garde 87 % après 6 mois, contre 62 % sans rien.
- **Un seul lien** à l'arrivée : « Et à l'envers ? 56 ÷ 8 ». Il ouvre une leçon qui existe déjà.

## Étape 6 · Le travail du niveau 8, puis vingt personnes pendant 3 mois

**À faire avant, seulement si l'étape 5 donne envie de continuer :**
- 1 000 journées simulées avec coupures, minuit, deux onglets et téléphone plein : 0 perte.
- La Découverte pose ses calculs dans le désordre. L'adulte simulé sait ses tables au jour 3. La séance raccourcit quand presque tout tient.
- Des zones à toucher de 44 px, rien de coupé avec un texte agrandi de 30 %, une séance entière avec VoiceOver.
- Une solution pour les deux manques ci-dessous.

**Puis l'essai** : vingt personnes, dont dix que tu ne connais presque pas, pendant 3 mois.

## Ce que veut dire 9/10

**Le 9 demande toutes ces choses à la fois :**

| Critère | Comment on le vérifie |
| --- | --- |
| L'app ne ment jamais sur « su », « fini », « réussi » | un test par écran, puis des questions à l'oral |
| Aucune progression perdue | 1 000 journées simulées, puis 20 personnes pendant 3 mois |
| Tout marche au doigt sur un vrai iPhone | des séances entières, dans Safari et en app installée |
| On retient | à 3 mois, encore 85 % des calculs « sus », demandés hors de l'app |
| L'app en est la cause | les calculs travaillés battent d'au moins 1 sur 5 des calculs gardés de côté |
| On revient sans pression | 10 personnes sur 20 jouent encore au moins 2 jours en semaine 12, et aucune ne se sent obligée |
| On la recommande | 10 personnes sur 20 l'ont montrée d'elles-mêmes, et 10 la préfèrent à leur ancien moyen |
| Aucune partie faible | toutes à 8 au moins, l'apprentissage et la motivation à 9, une moyenne de 8,75 |

Quelqu'un qui arrête parce qu'il sait compte comme une réussite, si 34 de ses 36 calculs sont justes hors de l'app.

**Ces nombres sont très durs.** Dans l'étude la plus proche trouvée par le Témoin, une [app de lecture](https://arxiv.org/html/2310.10850v2) poussée par l'école, 19 % des élèves revenaient encore
à 3 mois, avec une façon de compter généreuse. Les seuils sont des avis, fixés avant les idées. Même atteint, un 9 sur 20 personnes reste « 9 selon cet essai ».

**Les plafonds de la note :**

| Tant que… | Note au plus |
| --- | --- |
| l'app dit « su », « fini » ou « réussi » à tort | 6,5 |
| une faille est connue, une perte se reproduit, aucun vrai iPhone n'a été essayé, ou l'on revient par pression | 7 |
| personne n'a été suivi pendant 4 semaines | 7,5 |
| 10 personnes suivies 4 semaines, pas plus | 8 |
| pas 20 personnes sur 3 mois, pas de calculs gardés de côté, ou **une partie sous 8** | 8,5 |

### Ce qui manque encore pour le 9

**Ce dossier n'a pas de solution pour deux choses. Sans elles, la note s'arrête à 8,5.**

1. **Des jeux où bien choisir compte.** La grille demande trois jeux où un bon choix bat « toujours le même choix » de 20 points. Aucune idée adoptée n'y arrive : les petits jeux restent à 7.
   Trois pistes à essayer sur papier d'abord : Le chenal, ta propre découpe dans Le Phare, et le pari « J'ai tout trouvé » dans La chasse. Seul Le chenal a été simulé.
2. **La preuve que l'app fait retenir.** Il faut une copie d'essai où 5 calculs par personne ne sont jamais montrés pendant 4 semaines. C'est cher. On la rouvre seulement si 7 personnes sur 10
   tiennent les 4 semaines de l'étape 5, et avec 20 personnes.

## Les idées adoptées, et l'argument qui a gagné

Votes : oui / oui si / non, sur 10.

| Idée | Votes | L'argument qui a gagné |
| --- | --- | --- |
| **Le filet de sécurité** | 10 / 0 / 0 | six idées touchent la même sauvegarde ; les tests voient 5 règles cassées sur 10 |
| **Fermer le jeu en ligne** | 10 / 0 / 0 | un plafond à 7 levé pour peu de travail |
| **Le carnet** | 10 / 0 / 0 | ce qu'on ne note pas aujourd'hui est perdu |
| **La grille de 36** | 10 / 0 / 0 | une case dit « 56 » ; une fenêtre du port, large de 13 px, ne dit pas quel calcul manque |
| **Un seul lien vers la division** | 10 / 0 / 0 | les leçons existent déjà : presque gratuit |
| **Ne jamais deviner** | 9 / 1 / 0 | en +, un seul calcul juste valide aujourd'hui 11 étapes sur 12 |
| **Le canard montre** | 8 / 2 / 0 | retaper un 56 affiché, c'est recopier ; il faut d'abord le chercher |
| **« Su aujourd'hui »** (sous condition) | 7 / 3 / 0 | un temps multiplié récompensait les doigts lents ; un temps ajouté, non |
| **L'arrivée** (sous condition) | 7 / 3 / 0 | comparer ce qui vient de tête montre le progrès, même chez l'adulte |
| **Repos et rendez-vous** (sous condition) | 5 / 5 / 0 | le jour de repos sert demain ; le rendez-vous attend l'arrivée |
| **Moins de récompenses** (sous condition) | 2 / 8 / 0 | des confettis à 0 sur 15 ne fêtent rien |
| **Moins de petits jeux** (sous condition) | 1 / 9 / 0 | les jeux faibles reculent, mais jamais le même jeu deux fois à la place |
| **Une couleur, un sens** (sous condition) | 1 / 9 / 0 | réponses et boutons d'abord ; on ne repeint pas un jeu qui part |

## Les idées rejetées, retirées ou en attente

Les trois premières sont rejetées par le vote. Le port attend. Les autres sont tombées pendant les débats.

| Idée | Pourquoi | Ce qui la ferait revenir |
| --- | --- | --- |
| **Le filet de La Pêche** : tout miser ou remonter (0 / 0 / 10) | bien choisir n'y rapporte que 0 à 7 %, mesuré par son auteur, qui a voté non | une règle simulée à 20 points d'écart |
| **Le chenal** : aligner quatre feux (0 / 4 / 6) | un gros jeu de plus ; on reconnaît la réponse sur la grille, donc il n'aide presque pas à savoir | deux duos sur trois en redemandent sur papier, après la sortie du Mur |
| **La copie d'essai** pour prouver l'effet (0 / 4 / 6) | si 3 personnes sur 10 arrêtent, 14 personnes ne montrent un effet moyen que 48 fois sur 100 | 7 personnes sur 10 tiennent 4 semaines |
| **Le port aux 36 fenêtres** | beau, mais il coûte bien plus que la grille et se lit moins bien | 4 personnes sur 5 le comprennent, et 3 le préfèrent |
| **La tournée**, l'idée de l'audit | une règle toute faite réussit 100 % des traversées : pas de vrai choix | rien pour l'instant |
| **La barque à deux** | on y gagne mieux en écartant le plus lent ; retirée par son auteur | une règle où partager gagne |
| **Les calculs qui dorment 21 jours** | le débutant simulé retient moins bien | rien pour l'instant |
| **« Rien aujourd'hui »** avant l'arrivée | en simulation, suivre les dates de l'app fait oublier | des dates corrigées grâce au carnet |
| **Trois nouveaux programmes** à la fin | la division existe déjà | rien pour l'instant |

## Ce qu'on arrête

- **Ajouter.** Ni jeu, ni habit, ni opération avant la fin de l'étape 4.
- **Le jeu en ligne**, Clash en ligne et le mode histoire.
- **Les mots faux** : « par cœur », « maîtrisé », « Tu as fini tout le programme », les bravos sous 50 %.
- **Le test de départ de ×**, la table de 1 et celles de 13 à 15 sur le chemin.
- **Le coffre du jour, le bonus de série et les 9 pages du lundi.**
- **Le mur** comme jeu.
- **L'idée de tout réécrire** : aucun joueur n'y gagnerait cette année (avis).

**Laissé de côté pour l'instant**, sans être oublié : plus d'énoncés dans Quelle opération ?, des adversaires à ton niveau dans Canard Race en solo, Clash proposé le week-end malgré « Le chrono
me stresse », Rectangles coupé dans Safari. Le bug de Clash est petit : glisse-le dans l'étape 1. Celui de Rectangles demande plus de travail.

## Ce qui n'est pas sûr

- **Aucune vraie personne et aucun iPhone** n'ont servi pour ce plan. Les élèves sont simulés : ils comparent des règles, ils ne prédisent pas des gens.
- **Les dix canards sont le même modèle d'IA.** Leur accord veut dire que l'argument tient à la lecture, pas qu'il est vrai.
- **La règle « de tête »** laisse encore passer, environ une fois sur deux, quelqu'un qui calcule très vite.
- **L'app ne vérifie presque jamais une longue attente** : en × seul, presque aucun calcul n'est revu après 7 jours. « Su aujourd'hui » est une estimation, pas une preuve.
- **Les durées sont des avis.** Compte plusieurs mois pour les étapes 1 à 4.

## Pour aller plus loin

[Les verdicts](tribunal/verdict.md) · [les votes](tribunal/votes/depouillement.md) · [la grille](tribunal/grille.md) · [les textes des idées](tribunal/affaires.md) · [l'audit](audit-v120.md)
