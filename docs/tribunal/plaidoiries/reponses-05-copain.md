# Canard 5 · Le Copain : mes réponses

22 décembre 2026 · v120. Nouveaux chiffres : `/tmp/canard-5/reponse3.js`, 10 000 courses simulées par cas. Aucune vraie personne.

## Affaire 14 · Chacun contre son rythme

- **Je concède au Témoin** : je ne disais pas d'où vient le rythme, et cela pèse plus que l'effort. Il viendra seulement de courses.
  J'ajoute un piège qu'il n'a pas cité : la course glisse parfois tes calculs fragiles (`makeQs`). Une course classée ne le fera plus.
- **Je concède au Procureur** : le tricheur reste. Avec la médiane des 3 dernières courses, une seule course ralentie de 30 % donne
  57 à 59 % de victoires. Mais ralentir les trois de 10 % donne 57 à 61 %, et de 30 %, 71 à 78 %. Donc aucun prix à gagner.
- **Je concède aussi** que le plus lent calcule moins : c'est un jeu entre amis, pas une leçon.
- **Le premier défi** : il n'a plus de gagnant. Si l'ami a mesuré son rythme 15 % trop lent en découvrant le clavier, il gagne encore
  61 à 64 % du suivant. C'est réduit, pas réglé.
- **Je défends** la règle : à effort égal, le plus lent gagne 50 % des courses (2 s contre 3, 5 ou 8 s), et 65 à 70 % s'il va 20 % plus vite.

**Texte final proposé au vote**
> En course à côté, chacun reçoit un parcours d'environ une minute (6 à 24 calculs). Gagne celui qui bat le plus son propre rythme ; la
> règle est écrite, la même pour tous. **Le rythme** est la médiane du temps par bonne réponse, erreurs comprises, de tes 3 dernières
> courses avec la même opération et les mêmes tables, jamais d'une leçon ; moins de 3 courses : celles que tu as. Toutes ont le même dosage de calculs faciles et durs.
> **La première course** dit « On mesure ton rythme » et n'a pas de gagnant. Aucune pièce ni classement en jeu.
> **Le lien** (ou QR code), sans serveur, vient après, si 3 plus lents sur 5 duos veulent leur revanche à côté. La première course de l'ami
> mesure, la suivante compte. On l'arrête si moins de 5 liens sur 10 sont joués.

**La barque à deux : je la retire.** Écarter le plus lent y gagne plus (68 % contre 61 %), et je n'ai pas de règle qui inverse cela.
Il n'y a donc rien à voter. Elle pourra revenir avec une règle où partager gagne, simulée, puis essayée sur papier.

## Affaire 15 · Débrancher

- **Je concède à L'Artiste** : ma phrase « les décors restent » cachait un travail. Une partie normale se joue toujours sur la plage
  (`03-etat.js`, ligne 118, vérifié). Il faut donc brancher les quatre arènes, et le texte jugé doit le dire.
- **Je choisis de les garder** : elles sont déjà dessinées, et le choix du décor tient à cet endroit du code. Elles n'apprennent rien :
  si le branchement demande plus qu'un petit changement, elles partent.
- **Je concède au Procureur** qu'on perd le rire du direct à distance. La course à côté le garde, dans la même pièce.
- **Je défends** la fermeture sans attendre le lien. Des failles connues plafonnent la note globale à 7, pour une partie qui pèse 5 sur 100.

**Texte final proposé au vote**
> Le jeu en ligne et son serveur ferment tout de suite, sans attendre le lien. Un message court le dit dans l'app ; personne ne perd
> ses pièces, ses habits ni sa progression. La course à côté reste, et l'hôte décide du classement.
> Clash en ligne et le mode histoire sont retirés, avec la carte et ses 40 niveaux. Clash garde le bot, réglé pour 45 à 55 % de victoires de 2 à 9 s par calcul.
> **Les quatre arènes** (pirates, glacier, vallée gourmande, nuages) passent dans la partie normale : avec la plage, une par jour, à tour de
> rôle, sans rien à débloquer et sans effet sur la partie. C'est le dernier ajout à Clash. Si ce n'est pas un petit changement, elles partent aussi.
