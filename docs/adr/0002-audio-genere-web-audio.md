# ADR 0002 : musique générée en Web Audio, sans bibliothèque ni morceau

Date : 5 décembre 2026. Statut : proposé.

## Contexte

Pour s’entraîner, il faut deux morceaux qui se mixent : tempo stable, structure en phrases, intro et outro rythmiques. Fournir de vrais morceaux pose des questions de droits, de poids (plusieurs Mo par morceau) et de hors ligne. Les bibliothèques comme Tone.js n’ont qu’un transport global, alors qu’un mix a besoin de deux horloges indépendantes (deux tempos, nudge, cue, boucles).

## Décision

- Les pistes sont **générées** à partir d’une graine : motifs de genre (house, tech house, electro…), structure en phrases de 8 mesures, sons synthétisés une fois en tampons audio puis rejoués.
- **Web Audio API directe** : une horloge par platine en temps musicaux, ordonnanceur à anticipation (« deux horloges »), chaîne de mixage en nœuds natifs (BiquadFilter, Gain, DynamicsCompressor, Analyser).
- Le changement de tempo sans key lock passe par `playbackRate` des tampons : il change la hauteur comme sur une vraie platine ; avec key lock, seul l’espacement des notes change.

## Conséquences

- Aucun fichier audio dans le dépôt, aucun droit à gérer, appli légère et hors ligne.
- Le réalisme sonore est limité : c’est de la house « d’école », dit comme tel dans l’appli. Les vrais morceaux se mixent dans Serato ou rekordbox.
- Le moteur est du code du projet, testé (horloge, ordonnancement, mesures) ; il doit tenir sur un iPhone 12 mini.
