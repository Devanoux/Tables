# 04 · Le Fidèle : une vraie fin, puis des rendez-vous

## Faut-il retenir quelqu'un 6 mois ?

**Non.** Une app de tables a réussi quand tu n'en as presque plus besoin. Au bout de deux mois, au moins 85 % des calculs posés
à l'adulte simulé sont déjà sus (rapport 04) : lui garder 10 minutes par jour, c'est voler son temps. **Mais s'arrêter net fait
oublier.** Donc : **une fin méritée, puis une minute de temps en temps, et d'autres voyages pour qui en veut.** Un 9 au 6e mois,
c'est « j'ai fini, j'en suis fier, je reviens quand c'est utile, et ça tient ». Pas « j'ouvre tous les jours ».

**Lu** (pages résumées par un outil) :
- Suivi d'activité, 1,3 million d'inscrits : on part souvent après un progrès, et plus de 75 % reviennent après 30 jours d'arrêt
  ou plus ([étude](https://ar5iv.arxiv.org/html/1802.08972)). Limite : une seule app, de sport, sans expérience.
- Une fois le but atteint, repenser au **chemin** aide à continuer : six expériences, plus de 1 600 personnes
  ([Stanford](https://gsb.stanford.edu/insights/redefining-success-adopt-journey-mindset-move-forward)).

## L'essai : cette fin est-elle atteignable ?

**Mesuré en simulation** (× seul, vraie mémoire de l'app, élève de l'audit 04, 20 tirages, `/tmp/canard-4/fin3.js`) : 20 calculs par jour jusqu'à la fin,
puis seulement ce qui est à revoir. « Tenu » = tapé juste en moins de 3 s, à deux dates séparées de 21 jours, sans faute entre
les deux à la **première réponse du jour**.

| Élève simulé | Tenus, semaines 4 / 8 / 12 | Les 36 tenus (médiane) | Entretien, semaines 21 à 26 |
| --- | --- | --- | --- |
| Débutant | 0 / 21 / 34 | jour 104 | 2,2 min par semaine |
| Adulte, moitié oubliée | 25 / 34 / 36 | jour 63 | 0,1 min par semaine |
| Adulte qui sait déjà (révisions seules) | 32 / 36 / 36 | jour 51 | un jour toutes les 2 à 3 semaines |

- **Mal réglée, la fin n'arrive jamais.** Si **chaque** faute remet les 21 jours à zéro, avec 40 calculs par jour : 0 débutant
  sur 60 finit en 6 mois. Plus il s'entraîne, plus il risque une faute. D'où « la première réponse du jour ».
- **La fin ne protège pas pour toujours** : au 6e mois, le débutant a 77 % de chances de retrouver un calcul, d'où l'entretien.
- Limites : calculs nouveaux plus rapides que les leçons (ajouter une à deux semaines) ; ces jours ne prédisent personne.

## Idée 1 · L'arrivée (ma préférée)

**Le joueur.** L'accueil dit « 29 calculs sur 36 tiennent ». Quand les 36 tiennent, le canard te repose les calculs du premier jour
et montre les deux essais côte à côte : « 19 justes, puis 36 ». Il prend sa forme finale, et l'app ose dire : « Tu sais tes
tables. Tu peux t'arrêter là. »
- **Corrige** : M1 et C2 (« Tu as fini » dès le premier jour, puis rien), M4 (le canard grandit à 6, 18 et 36 calculs tenus, et non à 5
  et 15 jours ; un canard déjà grand ne rétrécit pas). Avant la grande fin, chaque table de 2 à 9 a sa petite arrivée.
- **Pourquoi** : un but qui approche, une preuve, une permission de partir. L'écran raconte le chemin, pas une médaille.
- **Coût** : moyen (une règle, un écran). **Risque** : les derniers calculs résistent ; ils passent alors en tête de séance.
- **Plus petit essai** : passer la règle sur 5 vraies sauvegardes. Fin dès le premier jour, ou hors de portée : règle à jeter.
- **Point faible** : 3 s mesurent aussi les doigts. Il faut tenir compte de la vitesse de frappe, et prévoir le « sans chrono ».

## Idée 2 · Les rendez-vous

**Le joueur.** Quand rien n'est à revoir, l'app le dit : « Rien aujourd'hui. Prochain rendez-vous : jeudi, 6 calculs, 1 minute. » Tu
peux le mettre dans ton agenda. En retard ? Les calculs t'attendent, sans reproche.
- **La série change de sens.** En apprenant : un jour de repos par semaine, automatique, et « 84 jours joués », qui ne baisse
  jamais. Un jour sans rien à revoir ne casse rien. À l'arrivée, la flamme **se range** dans le carnet, avec son record.
- **Corrige** : M2 (un jour manqué efface tout), C3 (l'app ne sait pas s'arrêter), M7 (rien ne rappelle de revenir).
- **Pourquoi** : dans un défi de marche d'un mois (plus de 270 personnes), une petite réserve « au cas où » fait atteindre le but
  jusqu'à 40 % plus souvent ([UCLA](https://anderson-review.ucla.edu/emergency-reserves/)). Et espacer fait tenir : 77 % de rappel
  trois semaines après une 4e séance ([revue](https://link.springer.com/article/10.1007/s10648-023-09809-2) ; pas des tables).
- **Coût** : petit à moyen. Chaque calcul a déjà sa date (`f.next`) ; les grouper sur 7 jours. Agenda : un fichier, sans serveur.
- **Risque** : on oublie. Accepté : au retour, l'app réveille ce qui dort, comme aujourd'hui.
- **Plus petit essai** : le fichier d'agenda sur un vrai iPhone. Plus de 3 touchers : on le retire.
- **Point faible** : on ouvrira l'app **moins** souvent. Qui juge au nombre d'ouvertures dira « échec ».

## Idée 3 · Le carnet du canard

**Le joueur.** Un soir, sans annonce, le canard ouvre son carnet : « 7 × 8. En octobre, tu l'as raté 9 fois. Tu répondais 54.
Aujourd'hui : 1,9 seconde. » La page reste, avec sa date. En six mois, tu as un petit livre que personne d'autre ne peut avoir.
- **Corrige** : M5 (on ne voit pas qu'on progresse), M9 (la boutique, vite vue). C'est aussi **ce qui grandit**.
- **Quatre pages possibles** : un piège dompté (2 fautes ou plus, puis tenu), une table qui tient, deux calculs que tu ne mélanges
  plus, « il y a trois mois ». Une par jour au plus. Ni tirage au sort, ni page « rare », ni liste des manquantes, ni pièces.
- **Ce qui fait qu'on en parle** : « Montrer cette page » (une image) ou « Essaie mes pièges » (un lien avec tes 5 calculs les plus
  durs, et rien d'autre). Ni rang, ni nom.
- **Pourquoi** : on sous-estime le plaisir de se relire. 27 % préféraient noter une conversation que voir une vidéo ; un mois
  après, 58 % préféraient la relire
  ([étude](https://www.psychologicalscience.org/news/releases/rediscovering-our-mundane-moments-brings-us-unexpected-pleasure.html)).
- **Coût** : moyen, puis zéro par mois. Le journal s'arrête à 300 erreurs : garder par calcul le nombre de fautes, la première, la
  réponse fausse fréquente, le premier temps. **À enregistrer tout de suite** : ce passé ne se rattrape pas.
- **Risque** : rappeler des échecs. Une page ne s'écrit que lorsque c'est gagné. **Plus petit essai** : 3 pages écrites à la main
  depuis 3 vraies sauvegardes. Personne ne sourit : on tue l'idée.
- **Point faible** : l'adulte qui sait déjà n'a **aucun** piège à dompter (0 page simulée, contre environ 18 pour le débutant et 8
  pour l'adulte qui a oublié). Sans l'idée 4, son carnet est presque vide.

## Idée 4 · Un autre voyage

**Le joueur.** Quand tes séances se vident, même avant l'arrivée, trois cartes s'ouvrent : **Le retour** (56 ÷ 8), **Au large**
(13 × 7), **De tête** (24 × 7, en coupant). Tu en choisis une : 20 calculs pour te situer, un nombre qui descend, les mêmes 20 à la
fin. « Non merci, juste l'entretien » est un bouton aussi grand que les autres.
- **Corrige** : la fin de M1, et l'adulte sans but dès la semaine 2. **Pourquoi** (avis) : un choix, du neuf, une fin proche.
- **Coût** : moyen. Ces calculs existent déjà dans l'app ; il faut un modèle de voyage et trois listes. **Pas un quatrième.**
- **Risque** : un programme sans fin ; donc un seul voyage à la fois, qui se quitte sans perte. **Plus petit essai** : 5 adultes
  qui savent leurs tables, trois cartes. Si trois disent « aucune », on abandonne l'idée.
- **Point faible** : personne n'ouvre une app de tables pour 24 × 7. C'est la moins prouvée des quatre.

## 26 semaines, vues par deux joueurs

Calculs tenus : simulés aux semaines 4, 8 et 12, estimés entre les deux. Durée des voyages : avis.

| Semaine | Débutant, 10 min par jour | Adulte qui sait déjà |
| --- | --- | --- |
| 1 | l'œuf, premières tables, premiers jeux | bilan des 36 : « à confirmer » ; choisit Le retour |
| 2, 3 | tables jusqu'à 9, jeux nouveaux, jour de repos | premiers rendez-vous ; le nombre du voyage descend |
| 4 | tables de 10 à 12 ; rien ne tient encore 21 jours : **le creux** | 32 tenus ; premières tables arrivées, premières pages |
| 5 | **première page** : un piège dompté | fin du voyage : les 20 calculs, avant et après |
| 6, 7 | 6 tenus : le canard grandit ; première table arrivée ; des pages | les derniers calculs à confirmer |
| 8 | 18 tenus : le canard grandit encore | **l'arrivée** ; flamme rangée ; le choix |
| 9, 10, 11 | une page ou deux par semaine ; une paire démêlée | choisit De tête, ou s'arrête, content |
| 12 | 34 tenus : « il en reste 2 », nommés | fin du deuxième voyage |
| 13, 14 | page « il y a trois mois » ; les derniers calculs | page « il y a trois mois » ; un rendez-vous |
| 15, 16, 17 | **l'arrivée**, forme finale du canard, le choix | choisit Au large, ou rien |
| 18, 19, 20 | Le retour ; premières pages de division | voyage, puis sa fin |
| 21 à 25 | fin du voyage ; entretien, 2 min par semaine | un rendez-vous toutes les 2 à 3 semaines |
| 26 | **six mois** : les 36, comparés à l'arrivée ; on ravive | pareil, en deux minutes |

**Les semaines vides de la fin sont voulues** : c'est une réussite. Le vrai creux est la semaine 4 du débutant ; je n'ai pas mieux.
**Coût pour une personne seule** : une règle, 3 écrans, un fichier d'agenda, une douzaine de phrases modèles, 3 listes de calculs,
aucun dessin neuf. Ensuite, **rien à produire chaque mois**. Ordre : enregistrer les souvenirs, puis 1, 2, 3, et 4 si l'essai dit oui.

## Ma défense

- **« C'était dans l'audit. »** En partie : bilan des 36, traversée, histoire d'un calcul, repos. Le neuf : une règle de fin
  essayée, une app qui dit « tu peux t'arrêter », une série qui se range, des dates données au joueur.
- **« Tu pousses les gens dehors. »** Oui, une fois qu'ils savent. Ceux qui reviennent ont une vraie raison.
- **« Doublon avec la côte. »** La côte dit où j'en suis, le carnet par où je suis passé : une lanterne touchée ouvre sa page.
- **Le 9 reste une promesse** tant que de vrais joueurs n'ont pas 32 justes sur 36 au 6e mois, et un rendez-vous sur deux tenu.
