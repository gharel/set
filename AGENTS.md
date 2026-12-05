# AGENTS.md : Set (apprendre à mixer house et électro)

Consignes pour les agents de code (Claude Code, Codex, Copilot…) et pour les humains qui travaillent sur ce dépôt. Le produit est décrit dans `docs/PLAN.md`, les fonctionnalités dans `docs/specs/`, les faits sur Serato DJ et rekordbox dans `docs/LOGICIELS.md`, l’analyse des applis existantes dans `docs/BENCHMARK.md`, les décisions dans `docs/adr/`.

Les demandes explicites de l’utilisateur priment sur ce document.

## État du projet

Cadrage du 5 décembre 2026 : marque aqua (teinte 178) **validée** ; nom et icône à choisir (noms proposés : Calé conseillé, Premier set, Sur le un, Mixons, Prémix, Bascule ; icônes à une seule platine dans `docs/identite/une-platine/`, n° 9 « diplôme » conseillée, planche `docs/identite/planche-une-platine.png`) ; benchmark, faits vérifiés sur Serato DJ et rekordbox, plan, specs 001 à 010, maquette (`maquette/index.html`, platines de bureau jouables ; captures dans `maquette/captures/`). **En attente de validation** : aucun code d’application, aucun dépôt GitHub avant le go de l’utilisateur.

## Le produit

Application web installable (PWA), en français, hors ligne, sans compte : parcours de 24 leçons en 4 niveaux, platines d’entraînement dans le navigateur (deux platines, mixette, musique house et électro générée en Web Audio), 10 exercices notés par des mesures (ms, BPM, dB), chaque geste montré dans Serato DJ et dans rekordbox, roue harmonique, calculateur de tempo, compteur de phrases, préparation de set (import XML rekordbox), journal et progrès.

## Organisation prévue

```
index.html                Page unique (thème avant affichage, darkreader-lock)
src/main.tsx              Démarrage : styles, thème, service worker, application
src/app/                  Coque, navigation par ancre, état global, premier lancement, réglages
src/components/ui/        Composants shadcn/ui (copiés, ajustés aux règles perso)
src/audio/                Moteur : horloge des platines, ordonnanceur, synthèse, chaîne de mixage, mesures, formes d’onde
src/pistes/               Générateur de pistes (genres, motifs, structure) et liste des 24 graines
src/ecrans/               Parcours, Leçons, Fiche leçon, Platines, Exercice, Bilan, Outils, Set, Journal
src/domaine/              Logique pure et testée : notation des exercices, harmonie, tempo, ordre de set, import XML, séance du jour
src/contenu/              Leçons (un fichier par leçon), quiz, lexique, correspondances, raccourcis, sources
src/donnees/              Base Dexie, schéma, migrations, export et import
tests/                    Vitest (domaine, audio en horloge simulée) ; e2e Playwright et axe-core
maquette/                 Maquette de référence (données fictives), autonome
docs/                     PLAN.md, BENCHMARK.md, LOGICIELS.md, adr/, specs/, identite/
```

## Règles

- **Design** : `perso/design.md` (socle shadcn, Inter, une marque, sombre et clair, 320 px sans défilement horizontal, pastilles à rayon de 12 px, jamais 999px). Couleurs de données : platine A bleue, platine B orange, toujours avec la lettre.
- **Textes** : français, vouvoiement, casse de phrase, typographie française (’, « », espaces insécables avant : ; ! ? et entre nombre et unité), pas d’emoji, pas de tiret cadratin ; règles de copie du skill taste.
- **Serato DJ et rekordbox** : tout fait (nom de bouton, raccourci, plan, prix) vient de `docs/LOGICIELS.md`, avec source et version ; ce qui n’y est pas n’est pas écrit. Pas de logo ni de dessin imitant un produit réel.
- **Musique** : aucune piste ni échantillon sous droits ; tout est généré (ADR 0002).
- **Seuils** des exercices : présentés comme des choix de l’appli, jamais comme des valeurs scientifiques.
- **Specs** : une fonctionnalité nouvelle = un fichier dans `docs/specs/`, validé avant le code ; statut en tête de chaque spec, mis à jour quand elle est codée.
- **Données** : locales (ADR 0003), aucune requête réseau après le chargement.
- **Vérifier** avant de dire « fini » : Vitest, Playwright (320, 390, 820, 1440 px, clair et sombre), axe-core, hors ligne, iPhone (WebKit) avec Dark Reader injecté.
