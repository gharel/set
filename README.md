<p align="center"><img src="public/favicon.svg" alt="" width="96" height="96"></p>

# Set

Apprendre à mixer la house et l’électro avec Serato DJ ou rekordbox : un parcours de 24 leçons, des platines d’entraînement dans le navigateur, des exercices notés à l’oreille (écarts en millisecondes, en BPM, en décibels), chaque geste montré dans les deux logiciels, une roue harmonique, un préparateur de set et un journal d’entraînement. Application web installable, en français, hors ligne, sans compte : vos données restent sur votre appareil.

Application : https://gharel.github.io/set/

- Produit : [docs/PLAN.md](docs/PLAN.md) et [docs/specs/](docs/specs/)
- Faits vérifiés sur Serato DJ et rekordbox : [docs/LOGICIELS.md](docs/LOGICIELS.md)
- Benchmark : [docs/BENCHMARK.md](docs/BENCHMARK.md)
- Versions : [CHANGELOG.md](CHANGELOG.md)
- Consignes de développement : [AGENTS.md](AGENTS.md)

La musique des platines est générée dans le navigateur (Web Audio) : aucun morceau ni échantillon sous droits. Set n’est lié ni à Serato ni à AlphaTheta ; Serato DJ et rekordbox sont des marques de leurs propriétaires.

## Développer

```sh
npm install
npm run dev        # serveur de développement
npm run check      # types, lint, tests unitaires
npm run build      # construction dans dist/
npm run test:e2e   # parcours, affichage de 320 à 1440 px, accessibilité, hors ligne
```

Licence MIT. Icônes Lucide (ISC) ; police Inter (OFL).
