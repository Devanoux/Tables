# Clash des Tables : équilibrage du mode histoire

Les réglages de difficulté sont tous dans `BAL` (`js/clash/05-histoire.js`). Pour vérifier un changement, lancer :

```
node tests/equilibrage-histoire.js            # % de victoires au 1er essai, niveaux 1 à 40
MODE=camp node tests/equilibrage-histoire.js  # campagne complète, on réessaie jusqu'à gagner
```

Le test joue de vraies parties avec le moteur du jeu, en accéléré. Le joueur est un « enfant virtuel » :

| Profil   | Temps par calcul | Justes | Grandes tables (> 9)        |
| -------- | ---------------- | ------ | --------------------------- |
| débutant | 4,5 s            | 80 %   | plus lent et plus d'erreurs |
| moyen    | 3 s              | 88 %   | idem                        |
| bon      | 2 s              | 94 %   | idem                        |

## Ce qui n'allait pas (avant)

- Le boss (et le chef de chaque case) détruisait un château en 3 s **sans perdre de vie**, puis le château du roi en 5 s. Même un bon joueur qui l'avait presque battu perdait d'un coup.
- Les PV du boss étaient multipliés par 14 entre le niveau 1 et le niveau 40, alors que la force du joueur (élixir plus rapide, réserve plus grande, grandes cartes) ne fait qu'environ ×2.
- Résultat mesuré : le bon joueur perdait **tous** les combats de boss, et plus personne ne gagnait après le niveau 20.

## Réglages actuels

- Le boss tape les châteaux moins fort (×0,8 au lieu de ×1,4), et le château riposte : 25 % des dégâts reviennent au boss.
- PV du boss : +8 par niveau au lieu de +30. Le boss du niveau 40 a environ 4,5 fois les PV de celui du niveau 1.
- Le bot progresse un peu moins vite (+0,019 par niveau).
- **Coup de pouce** : après 2 défaites de suite sur un niveau, le boss arrive avec 10 % de PV en moins, puis 20 % et 30 %. C'est annoncé sur la fiche du niveau et à la fin de la partie, et ça disparaît dès qu'on gagne. Il ne s'applique qu'en jouant seul.
- Inchangé, la « vitesse qui augmente » : l'élixir se remplit de plus en plus vite (+1,2 % par niveau, jusqu'à +40 %). La réserve passe de 20 à 25 puis 30, et l'élixir de départ monte. Les grandes cartes (10, 12 puis 15) arrivent quand on a vu ces tables dans l'app.

## Résultats (tables connues jusqu'à 10)

% de victoires au premier essai :

| Niveau               | débutant | moyen    | bon   |
| -------------------- | -------- | -------- | ----- |
| 1 à 4                | 100 %    | 100 %    | 100 % |
| 5 (boss)             | 88-100 % | 100 %    | 100 % |
| 10 (boss)            | 17-25 %  | 75-100 % | 100 % |
| 15 (boss)            | 13-17 %  | 83-88 %  | 100 % |
| 20 (boss)            | 13-33 %  | 63-67 %  | 100 % |
| 25 (boss)            | 0-13 %   | 50-67 %  | 100 % |
| 30 (boss)            | 0 %      | 50-63 %  | 88 %  |
| 35 (boss)            | 0 %      | 25-33 %  | 88 %  |
| 40 (boss final)      | 0 %      | 0 %      | 50 %  |
| Cases normales 21-39 | 17-100 % | 83-100 % | 100 % |

Campagne complète (on réessaie jusqu'à gagner, avec le coup de pouce) :

- **bon** : 42 parties pour finir les 40 niveaux ;
- **moyen** : 44 parties ; le boss 35 et le boss final demandent environ 3 essais ;
- **débutant** : il passe le secteur 3 en réessayant (jusqu'à 5 essais sur les boss) et bloque sur le boss final. C'est voulu : il faut avoir progressé sur les tables pour le battre.

Connaître les tables jusqu'à 15 aide beaucoup en fin de jeu : un joueur moyen gagne 67 % au boss final au lieu de 0 %. Le jeu récompense donc l'apprentissage.

Les étoiles restent le vrai défi : un joueur moyen fait en moyenne 2 à 2,8 étoiles par niveau.

## Idées pour monter la difficulté petit à petit

Une nouvelle idée par secteur, pour que la difficulté vienne d'une chose à comprendre et pas seulement de chiffres qui grossissent.

1. **Un pouvoir de boss par secteur.**
   - Secteur 1 : le boss charge (accélère quand il est loin d'une tour).
   - Secteur 2 : il gèle une voie quelques secondes.
   - Secteur 3 : il se dédouble en deux mini-boss à mi-vie.
   - Secteur 4 : il a un bouclier qui ne tombe qu'avec un contre parfait.

   Chaque pouvoir est annoncé sur la fiche du niveau avant la partie.

2. **Des vagues annoncées.** Dans les derniers niveaux, le bot envoie une vague à 2 voies à des moments fixes (un petit compte à rebours sur la voie). Elle se prépare, elle ne punit pas au hasard.
3. **Deux modificateurs à la fois** à partir du niveau 31, par exemple marée + joker, en ne gardant que des paires qui vont bien ensemble.
4. **La 3e étoile demande de la vitesse.** Les deux premières étoiles restent faciles ; la 3e demande de finir avant 2 min 30 ou sans perdre de tour. Les bons joueurs ont un défi, les autres ne sont pas bloqués.
5. **Des calculs qui changent de forme** au fil des secteurs.
   - Secteur 1 : a × b.
   - Secteur 2 : quelques « ? × b = 42 ».
   - Secteur 3 : des divisions.
   - Secteur 4 : un mélange.

   Le nombre d'erreurs du joueur règle la part de chaque forme.

6. **Un mode « Défi des champions » après le niveau 40** : les boss reviennent avec +10 % par victoire, un classement de ta meilleure série et une couronne spéciale pour le canard.
7. **Une jauge de rythme adaptative et visible.** Le bot suit déjà ton rythme (`ST.rh`) ; on peut l'afficher (« le bot s'adapte : rapide ») pour que l'enfant sente qu'il progresse.
8. **Le coup de pouce doit rester discret.** Il est plafonné à 30 % et disparaît après la victoire. Il ne doit jamais rendre un niveau gratuit : garder le plafond.
