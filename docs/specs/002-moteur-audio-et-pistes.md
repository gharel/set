# 002 : moteur audio et pistes générées

Statut : codée (version 0.1.0, 5 décembre 2026). Pas encore vérifiée à l’oreille sur des enceintes ou un casque.

## Besoin
Entendre et mixer de la house et de l’électro crédibles sans télécharger de morceaux, hors ligne, sur un ordinateur comme sur un téléphone, avec un tempo assez stable pour mesurer un calage à la milliseconde.

## Comportement

### Pistes d’entraînement
- 24 pistes définies par une **graine** et un **genre** ; même graine et même version du moteur = même piste, note pour note.
- Répartition : 4 deep house, 6 house, 6 tech house, 5 electro house, 3 big room house. Ce sont les genres dont la fourchette de tempo est sourcée (`docs/LOGICIELS.md` § D1 : deep house 110 à 125, house 115 à 130, tech house 124 à 135, electro house 125 à 135, big room 126 à 132). Progressive house, bass house et electro « breakbeat » s’ajouteront quand une source fiable donnera leur fourchette.
- Le tempo d’une piste est pris au cœur de la fourchette (deep house 118 à 123, house 121 à 126, tech house 124 à 128, electro house 126 à 130, big room 127 à 130), pour que deux pistes voisines restent à moins de 6 % l’une de l’autre.
- Tonalité tirée pour que les 24 tonalités de la roue soient couvertes au moins une fois.
- Nom affiché : numéro, genre, tempo, tonalité dans la notation choisie (« 07 · Tech house · 126 · 8A »). Pas de faux titre ni de faux artiste.
- **Structure** en phrases de 8 mesures de 4 temps (32 temps) : intro rythmique (16 ou 32 mesures), groove, breakdown (sans grosse caisse), montée, drop, groove, outro rythmique (16 ou 32 mesures). Durée de 4 à 7 min.
- Chaque début de phrase porte un **repère audible** (cymbale, roulement ou montée de bruit) ; le réglage « Repères de phrase » le coupe (utilisé par l’exercice « Repérer les phrases » en difficile).
- **Fiche piste** : genre, tempo, tonalité, durée, structure en frise (sections, numéros de phrase), lecture depuis une section.

### Instruments
- Grosse caisse, clap ou caisse claire, charleston fermé et ouvert, percussions (rimshot, shaker, conga), basse (plusieurs timbres selon le genre), accords (stab), nappe, lead (electro house, bass house), cymbale, montée de bruit.
- Chaque son est **précalculé** une fois par piste en tampon audio (rendu hors ligne), puis joué par `AudioBufferSourceNode`. Les notes de basse, d’accords et de lead sont précalculées pour les hauteurs utilisées par la piste.
- Variations par phrase (motifs de charleston, remplissages, ouverture du filtre de la basse) tirées de la graine, pour que deux phrases ne soient pas identiques.
- Volume : chaque piste est normalisée à la même sonie de référence (mesurée sur le drop) ; un exercice peut ensuite décaler le gain.

### Horloge des platines
- Chaque platine a sa propre position en **temps musicaux** (beats, en nombre réel) : `position(t) = position(t0) + (t − t0) × tempo / 60`, avec `tempo = tempo d’origine × (1 + pitch)` plus le nudge en cours.
- Tout changement (pitch, nudge, saut de cue, boucle) réancre l’horloge sur l’heure de `AudioContext.currentTime` : jamais de cumul d’arrondis.
- **Ordonnanceur** : une minuterie toutes les 25 ms planifie les événements des 100 ms suivantes à leur heure exacte d’`AudioContext` (principe « deux horloges ») ; un événement déjà planifié n’est pas rejoué après un réancrage, un événement annulé est arrêté.
- **Key lock désactivé** : les tampons sont joués à `playbackRate = tempo / tempo d’origine` : accélérer de 6 % monte la hauteur d’environ un demi-ton, comme sur une platine (`docs/LOGICIELS.md` § D). **Key lock activé** : `playbackRate = 1`, seul l’espacement des notes change.
- **Boucles** : de 1/4 à 32 temps, calées sur la grille (début arrondi au temps le plus proche si « quantize » est actif) ; sortie de boucle sans trou.
- **Sync** : aligne le tempo, puis la phase (au temps près, et à la mesure si « sync de mesure » est actif) sur l’autre platine ; désactivable par exercice.

### Chaîne de mixage
- Par voie : source → gain (−24 à +12 dB) → égaliseur 3 bandes (graves, médiums et aigus réglés pour qu’une coupure des graves enlève vraiment la grosse caisse et la basse (fréquences ajustées à l’oreille et notées dans le code) ; −26 dB à +6 dB, coupure totale au minimum) → filtre (passe-bas à gauche, passe-haut à droite, neutre au centre) → fader de voie (courbe réglable) → crossfader (courbe douce ou franche) → master.
- Master → **limiteur** (DynamicsCompressor réglé en limiteur) → sortie. Les VU-mètres lisent avant le limiteur, pour que le rouge reste visible.
- **Pré-écoute** : chaque voie a un bouton cue ; le bus cue se mélange au master selon le réglage « mélange cue/master », ou, en **split cue**, cue en mono à gauche et master en mono à droite.
- **Mesures** exposées aux exercices : position et tempo de chaque platine à tout instant, niveau RMS et crête par voie et au master (par tranche de 1/16 de temps), état de chaque commande (pour la frise des bilans).

### Formes d’onde
- Calculées par un rendu hors ligne de la piste à 22 050 Hz, séparé en trois bandes, une valeur par 1/32 de temps ; mises en cache dans IndexedDB par graine et version du moteur.
- En attendant le calcul (2 s au plus sur un téléphone récent visé), une forme approchée tirée des événements s’affiche.

### Démonstrations
- Une démonstration est un petit scénario : pistes, réglages, et suite d’actions datées en temps musicaux (« à la mesure 9, couper les graves de A »). Elle se joue dans le lecteur compact des leçons, avec pause et reprise.

### Performances
- Moins de 15 % d’un cœur sur un ordinateur portable récent pour deux platines en lecture ; pas de craquement à 128 BPM avec deux pistes sur un iPhone 12 mini (Brave et Safari).
- L’`AudioContext` ne démarre qu’au premier geste (règle des navigateurs) ; il se suspend quand rien ne joue depuis 30 s et quand l’appli passe en arrière-plan.

## Hors périmètre
- Lire des fichiers audio de l’utilisateur (spec 010).
- Étirement temporel d’un enregistrement : inutile ici, les pistes générées changent de tempo sans traitement.
- Bibliothèque audio externe (Tone.js, etc.) : ADR 0002.

## Tests
- Horloge : deux platines au même tempo, lancées au même instant, restent à moins de 1 ms l’une de l’autre sur 10 min simulées ; réancrage après pitch, nudge, boucle et cue sans saut de position.
- Pistes : graine fixe → mêmes événements (instantané) ; chaque phrase commence à un multiple de 32 temps ; intro et outro rythmiques présentes ; fourchettes de tempo du genre respectées ; les 24 tonalités couvertes.
- Key lock : rapport de lecture = rapport de tempo sans key lock, 1 avec.
- Mixage : égaliseur au minimum = coupure ; crossfader au centre = deux voies à −3 dB (courbe douce) ; split cue = canaux gauche et droit séparés (rendu hors ligne).
- E2E : jouer une piste, changer le pitch, vérifier l’affichage du BPM et de la position dans la phrase.

## Sources
- `docs/LOGICIELS.md` § D : fourchettes de tempo par genre, phrases de 8 mesures, demi-ton ≈ 6 %.
- Chris Wilson, « A Tale of Two Clocks » (web.dev), principe de l’ordonnanceur Web Audio.
