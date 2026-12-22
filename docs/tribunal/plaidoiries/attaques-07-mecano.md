# Canard 7 · Le Mécano : mon attaque, affaire 10 (La preuve)

22 décembre 2026 · v120. Essai dans Chromium, en local : `/tmp/canard-7/copie.js`. Je vise le texte final du Témoin (B, avec une copie d'essai).

**Le protocole est honnête, je ne l'attaque pas. Son point le plus faible : « une copie, à une autre adresse » n'est pas sans danger.**

- **Le fait, mesuré.** J'ai mis la copie dans un autre dossier du même site. Elle a ouvert la **vraie** sauvegarde (42 pièces). Elle en a
  écrit 7 : de retour dans l'app, il en reste 7. Et sa mise en cache a **effacé la version hors ligne** de la vraie app. L'essai pour
  savoir si l'app fait retenir pourrait donc abîmer la progression de ses joueurs.
- **Deuxième trou : « jamais posé » ne veut pas dire « jamais vu ».** La Découverte de la table de 7 affiche les 12 lignes, dont 7 × 6 et son 42
  (mesuré). Le test des 1 000 journées, écrit comme dans le texte, resterait vert. Le calcul gardé serait lu, donc plus vraiment gardé.
- **Troisième : « la séance sans jeux libres » contient encore des jeux.** Celui du jour choisit ses calculs lui-même, sans liste reçue de la séance
  (lu, `17-programme.js`). Il faut donc filtrer aussi chaque jeu, ou l'enlever, et ce n'est plus la séance de l'app.
- **Le prix** (avis) : une semaine de code et plus, puis 28 jours où l'on ne corrige rien dans la copie. Pour quoi ? Si 3 personnes sur 10 arrêtent
  vite, un effet moyen n'est vu que 48 fois sur 100. C'est le chiffre du Témoin : pile ou face.

**Les deux autres textes.** A est pire : la liste des dormeurs irait dans l'app de tous, dans chaque jeu. C coûte peu, mais ne dit pas si le
progrès vient de l'app ; le Témoin a raison.

**Ce qui me ferait changer d'avis**
1. La copie a son **propre nom de site**, pas un dossier, avec sa propre clé de sauvegarde. Un test vérifie que la vraie app ne bouge pas.
2. Le test lit **l'écran**, pas seulement les questions : ni un gardé, ni son résultat à côté, Découverte et jeux compris.
3. On commence par ce qui sert à tous (affaire 9), et on ne code la copie que si 14 personnes ont **déjà** dit oui.

Avec ces trois lignes dans le texte, je vote oui, plus tard. Sans la première, je vote non.
