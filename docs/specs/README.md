# Spécifications

Une fonctionnalité = un fichier `NNN-nom.md`, validé avant le code. Le statut est écrit en tête de chaque fichier (à valider, validée, codée en partie, codée).

| Spec | Titre | Lot | Statut |
|---|---|---|---|
| [001](001-parcours-et-lecons.md) | Parcours et leçons | 1 (niveaux 1 à 3), 2 (niveau 4) | codée |
| [002](002-moteur-audio-et-pistes.md) | Moteur audio et pistes générées | 1 | codée |
| [003](003-platines.md) | Platines d’entraînement | 1 | codée |
| [004](004-exercices.md) | Exercices notés | 1 (8 exercices), 2 (2 exercices) | codée |
| [005](005-serato-et-rekordbox.md) | Serato DJ et rekordbox | 1 (leçons des niveaux 1 à 3), 2 (correspondances et raccourcis complets) | codée |
| [006](006-outils.md) | Roue harmonique, calculateur, compteur | 1 | codée |
| [007](007-preparer-un-set.md) | Préparer un set | 2 | codée |
| [008](008-journal-et-progres.md) | Journal et progrès | 1 (séances), 2 (mixes, courbes) | codée |
| [009](009-reglages-donnees-pwa.md) | Premier lancement, réglages, données, installation | 1 | codée |
| [010](010-lot-3.md) | Vos morceaux, contrôleur MIDI, deux sorties | 3 | à valider |

## Modèle

```markdown
# NNN : titre

Statut : à valider.

## Besoin
Ce que l’utilisateur veut faire, en une ou deux phrases.

## Comportement
- Règles observables, une par ligne.

## Hors périmètre
- Ce qu’on ne fait pas ici.

## Tests
- Les cas vérifiés (domaine, e2e).

## Sources
- Entrées de docs/LOGICIELS.md ou docs/BENCHMARK.md concernées.
```
