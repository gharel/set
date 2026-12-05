# 009 : premier lancement, réglages, données, installation

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Que l’appli parte du bon endroit (son logiciel, son matériel, son niveau), qu’on puisse régler le son et l’affichage, que les données ne se perdent pas et que tout marche hors ligne.

## Comportement

### Premier lancement
- Trois écrans facultatifs (« Passer » sur chacun) :
  1. **Votre logiciel** : Serato DJ Lite, Serato DJ Pro, rekordbox, les deux, pas encore choisi (dans ce cas, la leçon 1.2 aide à choisir).
  2. **Votre matériel** : rien (clavier et souris), un contrôleur (modèle en texte libre, facultatif), des platines de club.
  3. **Où en êtes-vous ?** : jamais mixé, je cale avec Sync, je cale à l’oreille.
- Puis : le point de départ conseillé (spec 001) et « Tester le son » (une mesure de piste, avec le rappel de régler un volume modéré au casque).

### Réglages (icône dans l’en-tête)
- **Profil** : les trois réponses ci-dessus.
- **Affichage** : thème (règle commune aux outils : clé `skazy-outils:theme`, trois états) ; notation des tonalités (1A-12B ou classique) ; aides visuelles par défaut (visibles, masquées en exercice) ; repères de phrase audibles (oui ou non).
- **Audio** : mode casque (mélange ou split cue), volume master, plage du pitch par défaut (±8, ±16, ±50 %), force du nudge, courbe du crossfader.
- **Latence** : test « tapez sur le clic » (16 taps) qui mesure le décalage moyen et le retire des mesures de taps ; valeur modifiable à la main.
- **Seuils des exercices** : valeurs par défaut de la spec 004, modifiables, avec « Revenir aux valeurs par défaut ».
- **Données** : exporter (fichier JSON daté : profil, réglages, progression, journal, sets), importer (remplace, après confirmation et aperçu du contenu), tout effacer (confirmation en tapant « effacer »). Rappel discret d’exporter si rien n’a été exporté depuis 30 jours et qu’il y a au moins 5 séances.
- **À propos** : version de l’appli, versions de Serato DJ et rekordbox vérifiées pour les leçons et date de vérification, sources, licences (MIT pour le code ; polices et icônes avec leurs licences), « Vos données restent sur cet appareil. ».

### Données
- IndexedDB (Dexie) : profil, réglages, leçons (état, quiz), essais d’exercice, séances, mixes, sets, cache des formes d’onde (effaçable seul).
- Schéma versionné, migrations testées ; l’export porte le numéro de schéma.
- Aucune requête réseau après le chargement ; aucune mesure d’audience.

### Installation et hors ligne
- PWA : manifeste (nom, icônes de la marque, couleur de thème), service worker qui met en cache l’appli entière à la première visite.
- Bouton « Installer » dans l’en-tête quand le navigateur le permet ; sur iPhone, aide « Partager, puis Sur l’écran d’accueil ».
- Mise à jour : bandeau « Nouvelle version prête » avec « Recharger » ; jamais de rechargement pendant qu’une piste joue.
- Écran allumé pendant un exercice ou un mix libre (Wake Lock quand disponible).

## Hors périmètre
- Compte, synchronisation entre appareils (l’export et l’import suffisent).

## Tests
- Premier lancement : réponses → point de départ ; « Passer » partout → leçon 1.1.
- Export puis import → mêmes données ; import d’un fichier d’un autre schéma → migré ou refusé avec un message.
- Latence : taps simulés décalés de 40 ms → latence mesurée de 40 ms, retirée des mesures.
- E2E : hors ligne après la première visite (Playwright, réseau coupé) ; thème clair et sombre ; Dark Reader injecté (Brave sur iPhone) sans effet grâce à `darkreader-lock`.
