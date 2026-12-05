# 007 : préparer un set

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Avant de jouer, choisir un ordre de morceaux qui s’enchaînent bien (tempo, tonalité, énergie), repérer les enchaînements risqués, et retrouver cet ordre dans son logiciel.

## Comportement

### Les morceaux
- Un set a un nom, une durée visée (facultative), une courbe d’énergie (montée, plateau, montée puis descente, libre) et une liste de morceaux.
- Un morceau : titre, artiste, BPM, tonalité (une des 24), énergie (1 à 10, note personnelle), durée, note libre ; origine (saisi, importé).
- **Saisie** : formulaire court ; la tonalité se choisit sur une mini-roue ou se tape (« 8A », « Am », « la mineur »).
- **Import rekordbox** : fichier XML exporté depuis rekordbox (« collection au format XML ») ; on choisit une playlist ou des morceaux de la collection ; titre, artiste, BPM, tonalité, durée, et emplacement du fichier sont lus (format : `docs/LOGICIELS.md` § B). Lecture locale, rien n’est envoyé.
- **Import Serato** : par l’export lisible que Serato DJ propose s’il existe (`docs/LOGICIELS.md` § B), sinon par la saisie ; à confirmer avant le code.
- Les fichiers audio ne sont jamais lus.

### Les enchaînements
- Pour chaque paire de morceaux qui se suivent : harmonie (compatible, plus risqué, incompatible : spec 006), écart de tempo en % (≤ 3 % confortable, ≤ 6 % possible, au-delà « à changer de tempo progressivement ou à couper »), saut d’énergie (≥ 3 points signalé).
- Pastille par enchaînement (vert, orange, rouge, toujours avec un mot : « facile », « attention », « risqué ») et explication en une ligne.

### Ordre proposé
- « Proposer un ordre » : garde le premier morceau s’il est épinglé, puis cherche l’ordre qui minimise un coût (incompatibilité harmonique, écart de tempo, écart à la courbe d’énergie, tempo qui redescend dans une courbe montante). Algorithme déterministe : glouton puis amélioration par échanges (2-opt) ; même liste = même proposition.
- La proposition s’affiche à côté de l’ordre actuel, avec le nombre d’enchaînements « facile » gagnés ; « Garder » ou « Annuler ».
- Réordonner à la main par glisser-déposer (et boutons monter / descendre, accessibles au clavier).

### Vues et export
- Courbes : tempo et énergie le long du set, avec la courbe visée en pointillé.
- Durée totale et heure de fin si l’on saisit l’heure de début.
- **Export** : texte à copier (« 1. Artiste, Titre (124, 8A) »), CSV, et **M3U8** quand les morceaux viennent d’un XML rekordbox (emplacements connus), pour réimporter l’ordre comme playlist dans le logiciel (procédure : spec 005).

## Hors périmètre
- Recommandation de morceaux qu’on n’a pas, connexion à un magasin ou à un service de streaming.
- Calcul automatique de l’énergie d’un morceau.

## Tests
- Import : fichier XML rekordbox d’exemple (fourni dans `tests/fixtures/`, morceaux fictifs) → morceaux, playlists, tonalités converties ; fichier invalide → message clair.
- Enchaînements : 124 → 128 = 3,2 % « confortable » ; 8A → 3A « incompatible » ; énergie 4 → 8 signalée.
- Ordre : liste de 8 morceaux fictifs → proposition stable, aucun enchaînement plus mauvais que l’ordre de départ sur le coût total.
- Export M3U8 : chemins repris du XML, encodage UTF-8.
- E2E : créer un set, ajouter 4 morceaux, proposer un ordre, exporter le texte.

## Sources
- `docs/LOGICIELS.md` § B (format XML de rekordbox, export Serato, import de playlists M3U), § D (compatibilités).
