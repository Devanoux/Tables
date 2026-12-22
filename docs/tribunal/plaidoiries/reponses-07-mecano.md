# Canard 7 · Le Mécano : mes réponses

22 décembre 2026 · v120. Nouvel essai : `/tmp/canard-7/remise.js`, dans une copie de l'app, Chromium seul, réseau extérieur bloqué.

## Affaire 18 · Le filet de sécurité

**Je concède**
- **Le 9 sur 10 n'est pas acquis.** Sur ses 10 cassures, choisies avant de lancer, on en voit 5 (sa mesure, pas refaite). Le départ est 5.
- **Le trou n'est pas que dans Clash.** Une correction vide ou un calcul raté qui ne revient pas, c'est le cœur de l'app. Mon texte l'oubliait.
- **La fausse alerte de `mur`** : je n'avais compté que `seance`. **Lu** : `tests/run.js` ne fixe ni le hasard ni l'horloge.
- **Le doigt et Safari** : **lu**, aucun test ne touche l'écran au doigt ni n'ouvre un autre moteur que Chromium.
- **« Écrire avant d'effacer » était une mauvaise règle.** Elle peut mélanger deux progressions. Je la remplace.

**Mesuré, la bonne règle** : garder l'ancien en mémoire, effacer, écrire la copie ; si ça échoue, remettre l'ancien. J'ai essayé 30 tailles
de place libre. La copie n'entrait pas 23 fois : l'ancienne progression est revenue entière 23 fois, sans mélange. Les 7 autres fois, la
copie est passée entière. **Limite** : c'est un essai de la règle, pas le code de l'app. Je n'ai pas testé une app fermée au milieu.

**Je défends** (avis)
- **Commencer tout de suite.** Les tests partent à chaque envoi dès le premier jour. Ils bloquent la publication après 20 passages sans fausse alerte.
- **Un test par règle changée** : cela ne protège pas les règles qu'on ne touche pas, c'est vrai. D'où la courte liste du cœur, ajoutée au texte.
- **Le moteur de Safari dans les tests n'est pas un iPhone.** Il faut les deux : le test, et un vrai essai à la main avant une grosse mise à jour.

**Coût** (avis) : 4 à 6 jours pour une personne seule, au lieu de 2 ou 3. Passer de 5 à 9 peut demander plusieurs tours : je ne promets pas de date.

**Texte final proposé au vote**
> **Avant les autres affaires**, sauf fermer le jeu en ligne. Les tests partent seuls à chaque envoi, avec le hasard et l'horloge fixés.
> Après 20 passages de suite sans fausse alerte, on ne publie plus que si c'est vert.
> **Le cœur est testé** : une leçon ratée, corrigée, dont le calcul revient, jouée au doigt, aussi dans le moteur de Safari ; Clash jusqu'à la
> fin, perdu puis gagné, et compté ; dans chaque jeu gardé, une réponse fausse reste fausse ; un achat coûte son prix.
> **Chaque règle changée arrive avec son test**, vu rouge une fois.
> **La sauvegarde** : si elle est illisible, l'app reprend la copie de la veille et le dit. Une reprise qui échoue remet tout comme avant.
> **Le bouton commun** passe dans un seul fichier, après l'affaire 13. Ni moteur commun, ni réécriture.
> **C'est réussi si** 9 cassures sur 10 sont vues, sur 10 neuves à chaque mesure, choisies par quelqu'un qui n'a pas écrit les tests. Départ : 5.
