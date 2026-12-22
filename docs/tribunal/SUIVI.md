# Suivi du tribunal des canards

Toute session qui reprend le travail lit ce fichier en premier, puis `REGLES.md`.

- **Branche** : `claude/tribunal-v120`. Jamais `main`, pas de pull request. On n'écrit que dans `docs/tribunal/` et
  `docs/plan-9-sur-10.md`. Le code de l'app n'est pas modifié : Devan décide après avoir lu le plan.
- **Version jugée** : v120, commit `ee78488`.

## Verrou

Dernier signe de vie = dernier commit de la branche. Moins de 90 minutes et état non « terminé » : une autre session
travaille, s'arrêter.

- **État** : terminé

## Étapes

| Étape | État |
| --- | --- |
| 1. Grille du 9/10 (canard 10) | fait |
| 2. Proposition 4 Fidèle | fait |
| 2. Proposition 3 Nouveau | fait |
| 2. Proposition 1 Prof | fait |
| 2. Proposition 2 Joueur | fait |
| 2. Proposition 5 Copain | fait |
| 2. Proposition 6 Artiste | fait |
| 2. Proposition 7 Mécano | fait |
| 2. Proposition 9 Témoin | fait |
| 2. Proposition 8 Procureur (lit les autres) | fait |
| 3. Affaires | fait (18) |
| 4. Plaidoiries et réponses | fait |
| 5. Votes | fait (10 bulletins, `votes/depouillement.md`) |
| 6. Verdicts | fait |
| 7. Plan vers 9/10, contre-vérifié par un agent neuf | fait |
| Document Claude privé, état « terminé », tâche planifiée mise en pause | fait |

5 canards à la fois au plus. Un commit et un push après chaque groupe.

## Journal

- 22 déc. 2026 : tribunal ouvert. Canards 10, 1, 2, 3 et 4 appelés.
- Grille écrite, relue, moyenne pesée recalculée (6,05). Plafond sans vrais joueurs : 7,5. Les seuils sont des avis ; ils
  ne bougent plus après les votes, sauf source ouverte apportée par le Témoin. Canard 5 appelé.
- Proposition du Copain reçue. Canard 6 appelé. Le canard 2 attend une autorisation de lecture d'une page web.
- Proposition de l'Artiste reçue, maquette rangée dans maquettes/le-port.html. Canard 7 appelé.
- Proposition du Fidèle reçue. Canard 9 appelé.
- Proposition du Nouveau reçue, prototype jetable rangé dans maquettes/oeuf-prototype.html. Restent 1, 2, 7 et 9, puis 8.
- Proposition du Prof reçue. **À vérifier par le superviseur avant les votes** : « en × seul, presque aucune révision après
  7 jours ou plus » (contredit « la mémoire espace bien » de l'audit). **À trancher par le Juge** : le critère « 3 secondes,
  tenu 21 jours » de la grille, contesté par le Prof (21 jours réels, vitesse personnelle).
- **Vérifié par le superviseur** (avec `tests/simulation.js`, pas l'élève du Prof ; 60 jours joués tous les jours, 2e moitié
  de la période) : en × seul, 65 % des calculs revus le sont dès le lendemain, 0 % après 7 jours ou plus. Avec les 4
  opérations : 35 % et 14 %. Le constat du Prof tient. La phrase de l'audit « la mémoire espace bien les révisions » est
  fausse en × seul pour qui joue tous les jours : l'intervalle est bien prévu, mais le calcul revient avant.
- Témoignage reçu ; les probabilités de la grille refaites (0,2 % ; 1,2 % ; 60 % ; 26 %) : justes. **À trancher par le
  Juge** : les 7 seuils contestés par le Témoin. Restent 2 et 7, puis 8.
- Proposition du Joueur reçue, prototype jouable rangé dans maquettes/le-chenal.html. Il vote contre la tournée du rapport 10. Canard 8 appelé ; le 7 finit.
- 18 affaires formées. Déroulé des débats : **(a)** chaque canard écrit ses attaques dans `plaidoiries/attaques-NN-nom.md` ;
  **(b)** les défenseurs répondent dans `plaidoiries/reponses-NN-nom.md` avec leur texte final ; **(c)** votes séparés.
  Attaques : 9 (affaires 1, 11, 14), 4 (2, 12, 16), 2 (3, 8), 5 (4, 17), 6 (5, 15), 8 (6, 18), 1 (7), 3 (9, 13), 7 (10).
- Attaques du Copain (4, 17) reçues. Canards 1, 6 et 8 appelés pour attaquer.
- Attaques du Témoin (1, 11, 14) reçues : sur « su », seuil = ton temps **plus** un temps fixe, pas multiplié ; pas d'attente réelle exigée par calcul.
- Attaques de l'Artiste (5, 15) reçues. L'attaque de l'affaire 6 est celle du réquisitoire (08) ; celle de la 18 attend le Mécano.
- Attaques du Fidèle (2, 12, 16) reçues. Il a raison sur l'affaire 2 : le gain du fragile (« 54 au lieu de 57 ») est du bruit ; texte de l'affaire corrigé.
- Attaques du Nouveau (9, 13) reçues. Réponses demandées : Nouveau (4, 5), Copain (14, 15).
- Réponses du Nouveau (4, 5) reçues, textes finaux prêts.
- Réponses du Copain (14, 15) reçues ; la barque est retirée par son auteur. Réponses restantes : 6 Artiste (3, 6, 17), 4 Fidèle (7, 8, 9), 9 Témoin (10), 1 Prof (1, 2), 2 Joueur (11, 12, 13), 8 Procureur (16), 7 Mécano (18). On attend les attaques du Joueur, du Prof et du Mécano.
- Attaque du Prof (7) et relecture reçues. Il retire ses jours 20 et 27, confirme l'essai du Procureur (48 → 37,5 ; rien
  pour le fragile) et trouve mieux : hors des leçons, ne poser que les 12 calculs les moins sûrs parmi les 36, puis 9 + 3 de
  11-12 dès 30 sus. Fragile 54 → 34, débutant 48 → 33 (simulé). **À contre-vérifier par le superviseur avant le verdict.**
- Réponses demandées : Prof (1, 2), Artiste (6, 17).
- **Vérifié par le superviseur** (élèves de `tests/simulation.js`, 30 jours, 3 tirages par profil) : 47 à 53 % des questions
  sont hors des 36 (× 1 : 17 à 26 %, × 10 : 7 à 14 %, × 11 et × 12 : 20 à 29 % à eux deux). Le Prof disait 39 à 47 % : la cause
  tient. Le gain en jours (54 → 34, 48 → 33) vient de sa seule simulation : à annoncer comme tel.
- Réponses de l'Artiste (6, 17) reçues : il choisit la grille d'abord, le port ensuite s'il plaît. Maquette : maquettes/la-grille.html.
- Réponses du Prof (1, 2) reçues. Alerte pour l'affaire 8 : si l'app ne repose jamais un calcul avant sa date, la mémoire du
  débutant simulé tombe de 77 à 38 % 90 jours après l'arrêt. Réponses demandées : Fidèle (7, 8, 9), Témoin (10).
- Attaques du Joueur (3, 8) reçues ; règle des étoiles du chenal simulée : fuir les calculs durs ne paie plus (45 % contre 60). Réponses demandées : Joueur (11, 12, 13), Artiste (3), Procureur (16).
- Réponse du Témoin (10) reçue : essai à part avec 14 personnes, rien dans l'app de tous. Il **retire toutes ses baisses de seuils**.
- Réponses du Joueur (11, 12, 13) reçues. Restent : Artiste (3), Fidèle (7, 8, 9), Procureur (16), et le Mécano (18).
- Réponse de l'Artiste (3) reçue, maquette du port corrigée. Restent : Fidèle (7, 8, 9), Procureur (16), Mécano (18).
- Réponses du Fidèle (7, 8, 9) reçues : l'alerte du Prof est confirmée, plus de « Rien aujourd'hui » avant l'arrivée. Restent : Procureur (16), Mécano (18).
- Réponse du Procureur (16) reçue. Il refait l'essai du Prof avec son code : débutant 50 → 33 ou 34, fragile 57 → 40, et retire son attaque. Reste le Mécano (18) avant les votes.
- **Reprise** le 22 déc. 2026 à 15 h 25 UTC : proposition 7 et affaire 18 (Mécano) à finir, puis votes.
- Proposition du Mécano (7) et attaque de l'affaire 10 reçues. Restent : attaque (Procureur) et réponse (Mécano) sur l'affaire 18, réponse du Témoin (10), puis les votes.
- Affaire 18 plaidée (le Procureur : 5 cassures vues sur 10 avec ses propres choix), affaire 10 corrigée. Votes ouverts : modèle dans votes/MODELE.md ; canards 1 à 5, puis 6 à 10.
- 10 votes reçus et dépouillés (votes/depouillement.md). Rejets nets : 12 (10 non), 10 et 11 (6 non). Le Juge écrit verdict.md.
- Verdicts rendus (verdict.md) : 7 adoptées, 6 sous condition, 3 à essayer d'abord, 3 rejetées. Le superviseur écrit le plan.
- Plan écrit (plan-9-sur-10.md), envoyé à un agent neuf pour contre-vérification.
- Contre-vérification reçue : 3 points graves (« 9 possible » contredisait le verdict, fin de l'étape 2 impossible, étape 3 trop chargée), 8 importants, 9 petits. Tous corrigés dans le plan. Relecture finale demandée au même agent.
- Relecture finale : tous les points sont réglés, deux petites erreurs neuves corrigées. **Tribunal terminé.** Plan : `../plan-9-sur-10.md`.
