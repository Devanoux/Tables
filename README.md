# Serveur de l'app Tables

Cette branche ne contient que le serveur ; l'app elle-même est sur `main`.
Il gère les pseudos, les amis, les invitations et les salons en direct : les courses de chevaux et Clash des Tables en 1 contre 1.
C'est un seul fichier, `server.js`, pour Node 18 ou plus, sans dépendance.

- Les comptes sont gardés dans `data/tables.json`. Ce fichier est écrit à chaque changement, toujours en entier, donc jamais à moitié.
- Les salons et les invitations restent en mémoire : un redémarrage les efface, mais pas les comptes.

## Lancer

Récupère uniquement cette branche sur ton homelab :

```bash
git clone -b server --single-branch https://github.com/Devanoux/Tables.git tables-server
cd tables-server
```

Avec Docker :

```bash
docker compose up -d --build
```

Sans Docker :

```bash
PORT=3000 node server.js
```

Pour mettre à jour plus tard :

```bash
git pull
docker compose up -d --build
```

Vérifie que ça répond :

```bash
curl http://localhost:3000/api/health
```

Le Cloudflare Tunnel doit pointer `table.devanoux.fr` vers `http://localhost:3000`, ou vers le port que tu choisis avec `PORT`.

## Réglages (variables d'environnement)

| Variable | Par défaut | Rôle |
|---|---|---|
| `PORT` | `3000` | port d'écoute |
| `DATA_FILE` | `./data/tables.json` | fichier des comptes |
| `ALLOWED_ORIGINS` | (toutes) | adresses de l'app autorisées, séparées par des virgules, ex. `https://devanoux.github.io` |

## Ce que le serveur accepte

| Appel | Rôle |
|---|---|
| `POST /api/register {pseudo}` | crée un compte et renvoie `{token, me}` |
| `GET /api/me` | ton profil |
| `GET /api/friends` | `{me, friends, invites}` |
| `POST /api/friends {code}` | ajoute un ami avec son code ami (dans les deux sens) |
| `POST /api/invites {to, code}` | invite un ami dans un salon. Les codes en `Z` sont ceux de Clash |
| `DELETE /api/invites/:id` | refuse ou efface une invitation |
| `POST /api/race-result {won, ms}` | enregistre une course |
| `POST /api/rooms/:code/join {color, host, status}` | entre dans un salon (un seul à la fois) |
| `POST /api/rooms/:code/status {status}` | `lobby`, `run` ou `done` |
| `POST /api/rooms/:code/send {event, payload}` | relaie un message aux autres joueurs du salon |
| `POST /api/rooms/:code/leave` | quitte le salon |
| `GET /api/events?token=…` | flux SSE en direct : `invite`, `presence` et `bc` |

Toutes les routes, sauf `register` et `health`, demandent le jeton dans l'en-tête `Authorization: Bearer …`.
Le flux SSE est l'exception : il reçoit le jeton dans l'adresse.

Limites prévues pour Clash des Tables :
- pendant une partie, celui qui a créé le salon envoie l'état environ 7 fois par seconde ;
- le serveur accepte 25 messages par seconde par joueur, avec des pointes à 60 ;
- un message fait 8 Ko au plus.

Un joueur dont le flux reste coupé plus de 20 s sort de son salon. Dans Clash, son adversaire gagne par abandon.
