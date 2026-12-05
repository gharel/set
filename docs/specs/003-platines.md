# 003 : platines d’entraînement

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Avoir sous la main deux platines et une mixette qui se comportent comme celles de Serato DJ et de rekordbox, pour s’entraîner sans matériel, au clavier, à la souris ou au doigt.

## Comportement

### Disposition
- **Dès 900 px, et en paysage** : formes d’onde superposées sur toute la largeur en haut (A au-dessus, B en dessous, tête de lecture au centre), puis platine A à gauche, mixette au centre, platine B à droite.
- **En portrait (téléphone)** : formes d’onde en haut, puis trois onglets collés en bas « A · Mixette · B », et une barre fixe avec les gestes de calage de la platine choisie (pitch, nudge) et le crossfader. Testé à 320 px.
- Les commandes rares (hot cues 3 et 4, boucles longues, courbes) sont dans un tiroir « Plus ».

### Platine
- En-tête : lettre A ou B dans la couleur de la platine, nom de la piste, BPM courant (deux décimales), écart au tempo d’origine en %, tonalité (qui suit le pitch sans key lock).
- Position : temps écoulé et restant, **phrase, mesure, temps** (« Phrase 5 · mesure 3 · temps 2 ») ; compteur de 1 à 4 qui s’allume sur le temps en cours.
- **Lecture / pause**, **Cue** (comportement des logiciels : à l’arrêt, pose le cue ; en lecture, revient au cue et s’arrête ; maintenu à l’arrêt, joue tant qu’on appuie).
- **Hot cues** 1 à 4 : appuyer pose ou saute ; maintenir pour effacer (avec annulation). Chaque piste arrive avec le hot cue 1 sur le premier temps.
- **Pitch** : curseur vertical (horizontal sur téléphone), plage ±8 % par défaut, ±16 % ou ±50 % au choix ; pas fin de 0,02 % avec les boutons, double-clic ou double-toucher pour revenir à 0.
- **Nudge** : boutons « freiner » et « accélérer » (−4 % et +4 % tant qu’on appuie, réglable) ; sur ordinateur, glisser sur la forme d’onde fait aussi le nudge.
- **Sync**, **Key lock**, **Quantize** : interrupteurs ; un exercice peut les désactiver (grisés avec la raison).
- **Boucles** : boucle auto (1, 2, 4, 8, 16, 32 temps ; diviser par 2, multiplier par 2), sortie de boucle.
- **Saut** : ±1 temps, ±1 mesure, ±1 phrase (utile pour réaligner après un mauvais lancement).
- **Charger une piste** : liste des 24 pistes filtrable par genre, tempo, tonalité ; « compatible avec l’autre platine » met en avant celles en harmonie et à moins de 6 % de tempo.

### Mixette
- Par voie : gain (bouton rotatif), égaliseur aigus, médiums, graves (rotatifs, coupure totale au minimum), filtre (rotatif, neutre au centre), bouton cue, fader de voie, VU-mètre (vert, orange au-dessus de −6 dB, rouge au-dessus de 0 dB).
- Crossfader (courbe douce ou franche), master (volume, VU-mètre), casque (mélange cue/master, volume, interrupteur split cue).
- **Rotatifs** : glisser vers le haut ou le bas (ou molette, ou flèches du clavier), double-clic ou double-toucher pour revenir au neutre ; `role="slider"` avec valeur lue (« Graves A : −26 dB, coupé »).

### Formes d’onde
- Vue rapprochée défilante, les deux pistes l’une sur l’autre, grille des temps (le 1 de chaque mesure plus marqué, le début de phrase numéroté), repères des hot cues, zone de boucle.
- Vue d’ensemble de chaque piste avec sections (intro, breakdown, drop, outro) et position ; toucher la vue d’ensemble à l’arrêt déplace la lecture.
- Zoom (4 niveaux). Interrupteur **Aides visuelles** : masque formes d’onde, grille et BPM pour s’entraîner à l’oreille (les exercices le forcent selon leur niveau).

### Clavier (ordinateur)
- **Mêmes touches que dans les logiciels** quand elles existent : Set reprend la disposition commune à Serato DJ (liste officielle du blog Serato, 2020) et au préréglage « Performance 2 » de rekordbox (PDF officiel des raccourcis), pour que les doigts apprennent une seule fois (`docs/LOGICIELS.md` § B8) :
  - Platine A : `W` lecture, `I` cue, `1` à `4` hot cues, `T` / `Y` nudge − / + (maintenus), `E` / `R` pitch − / + (pas fin), `F5` key lock.
  - Platine B : `S` lecture, `K` cue, `6` à `9` hot cues, `G` / `H` nudge − / +, `D` / `F` pitch − / +, `F10` key lock.
  - Charger une piste : `Maj` + `←` / `→`.
- Touches propres à Set (aucun raccourci par défaut documenté dans les deux logiciels) : `←` / `→` crossfader (`Alt` + flèche : rapide), `C` cue de A, `N` cue de B, `Alt` + `1` à `5` boucle de A, `Alt` + `6` à `0` boucle de B (comme l’Autoloop de Serato).
- La liste s’ouvre avec `?` et dans Outils, avec, pour chaque touche, son équivalent dans Serato DJ et dans les deux préréglages de rekordbox.
- Aucun raccourci actif quand un champ de saisie a le focus.

### Mix libre
- L’onglet Platines s’ouvre en mix libre avec deux pistes compatibles chargées. Une barre « Enregistrer cette session » ajoute au journal la durée et les pistes jouées (pas l’audio).

### Accessibilité
- Toutes les commandes au clavier (Tab) avec nom lisible ; les VU-mètres ont un texte de remplacement (« Voie A : −8 dB ») ; aucune information portée par la seule couleur (lettres A et B, libellés).
- Cibles de 44 px au doigt ; les rotatifs ont une zone de saisie de 44 px même s’ils paraissent plus petits.
- `prefers-reduced-motion` : la forme d’onde avance par sauts d’un temps au lieu de défiler.

## Hors périmètre
- Effets (echo, reverb, flanger) : seulement le filtre en v1 ; les effets sont démontrés dans la leçon 3.6 par des démonstrations préparées.
- Plus de deux platines ; samples ; slip mode ; scratch.
- Contrôleur MIDI (spec 010).

## Tests
- Domaine : comportement de Cue (arrêt, lecture, maintien), hot cues, boucles et sauts sur l’horloge (spec 002).
- E2E : à 320, 390, 820 et 1440 px, clair et sombre, aucun défilement horizontal ; chaque commande atteignable au clavier ; raccourcis Q, P, flèches ; split cue activable.
- axe-core sans violation sur les deux dispositions.

## Sources
- `docs/LOGICIELS.md` § B (comportement de Cue, hot cues, sync, key lock, quantize, plages de pitch dans Serato DJ et rekordbox).
