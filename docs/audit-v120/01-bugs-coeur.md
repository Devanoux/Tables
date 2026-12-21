# Audit v120, agent 1 : les bugs du cœur

(rapport en cours d'écriture : constats lus dans le code, en cours de reproduction)

- Test de départ interrompu : jamais repris. À reproduire.
- Course ou jeu fini après minuit : la série repart à 1 (`16-course.js:391`, `lien-app.js` appDay). À reproduire.
- Sauvegarde abîmée : remplacée tout de suite par une vide. À reproduire.
- « Le chrono me stresse » en pleine séance : la course reste prévue. À reproduire.
