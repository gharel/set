# 006 : roue harmonique, calculateur, compteur

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Avoir sous la main, pendant qu’on mixe dans son logiciel, les petits outils qui répondent à « ces deux morceaux vont-ils ensemble ? », « de combien dois-je pitcher ? », « où en suis-je dans la phrase ? ».

## Comportement

### Roue harmonique
- 24 cases sur deux anneaux (mineures dedans, majeures dehors), numérotées de 1 à 12, dans la **notation choisie** : 1A-12B (dite Camelot ; rekordbox affiche une notation « Alphanumeric » du même type, correspondance exacte à vérifier), Open Key (proposée par Serato DJ) ou classique (la mineur, do majeur, avec la notation anglaise Am, C entre parenthèses). Le réglage par défaut suit le logiciel de l’utilisateur (`docs/LOGICIELS.md` § B, affichage des tonalités).
- Toucher une case : elle s’allume, ses **compatibles** aussi, avec la raison : même tonalité, ±1 (voisines), A ↔ B au même numéro (relative). D’autres relations (+2, +7, dites « montée d’énergie ») ne seront montrées, marquées « plus risqué », que si une source fiable les documente (aucune lue à ce jour).
- **Écouter** : l’accord de la case (synthétisé), et « écouter les deux » pour comparer deux cases.
- **Pitch sans key lock** : curseur de −8 à +8 % ; la tonalité affichée se décale d’un demi-ton tous les 6 % environ (+7 sur la roue par demi-ton montant), avec le calcul exact en demi-tons et en centièmes.
- Accès rapide « Deux morceaux » : saisir deux tonalités (et deux BPM facultatifs) → compatible ou non, et pourquoi.

### Calculateur de tempo
- Saisir BPM de départ et BPM visé → pitch nécessaire en % (deux décimales), dans la plage ±8 % ou non (et ±16 %), décalage de tonalité sans key lock.
- Variante « morceau à moitié ou au double » : signale qu’un morceau à 87 BPM se cale à 174 en tempo double (utile pour l’électro rapide), sans l’imposer.

### Compteur de temps et de phrases
- **Tap tempo** : taper au moins 4 fois ; BPM = moyenne des 8 derniers intervalles, deux décimales ; remise à zéro après 2 s sans tap.
- Puis **compteur** : temps 1 à 4, mesure 1 à 8, numéro de phrase, qui avancent au tempo trouvé ; « Recaler sur le 1 » au prochain tap ; clic facultatif (aigu sur le 1, grave sur les autres, accent sur le début de phrase).
- Usage : compter les phrases d’un morceau qu’on écoute dans son logiciel ou ailleurs.

### Correspondances et raccourcis
- **Correspondances** : tableau cherchable « Serato DJ | rekordbox | ce que c’est » (spec 005).
- **Raccourcis** : ceux de Set (spec 003), puis ceux de Serato DJ et de rekordbox vérifiés dans les sources officielles (spec 005), avec la version.

## Hors périmètre
- Détection automatique de la tonalité ou du BPM d’un fichier audio.

## Tests
- Harmonie : compatibilités de 8A (8A, 7A, 9A, 8B), de 12B (12B, 11B, 1B, 12A) ; conversion 1A-12B ↔ classique pour les 24 cases ; +6 % sans key lock = +1 demi-ton (arrondi), 8A devient 3A.
- Tempo : 124 → 128 = +3,23 % ; 120 → 132 = +10 %, hors de ±8 %.
- Tap tempo : taps réguliers à 500 ms → 120,00 BPM ; remise à zéro après 2 s.
- E2E : toucher une case, lire les compatibles ; tap tempo au clavier (barre d’espace).

## Sources
- `docs/LOGICIELS.md` § D (règles de compatibilité de la notation 1A-12B, demi-ton ≈ 6 %), § B (affichage des tonalités dans chaque logiciel).
