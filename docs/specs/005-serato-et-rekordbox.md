# 005 : Serato DJ et rekordbox

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Retrouver dans son propre logiciel chaque geste appris dans Set : où est le bouton, comment il s’appelle, quelle touche, ce que permet la version gratuite et ce qu’il faut sans contrôleur.

## Comportement

### Dans chaque leçon
- Onglets **Serato DJ** et **rekordbox** ; celui du profil s’ouvre d’abord, l’autre reste à un toucher (« les deux » : Serato DJ d’abord, ordre alphabétique).
- Étapes numérotées, à cocher (cochage gardé par leçon et par logiciel), courtes : une action par étape, le nom exact du bouton tel qu’affiché dans le logiciel, en anglais si l’interface l’est (`[BEAT SYNC]`, `Edit Grid`), la touche si elle existe (`Y`, préréglage « Performance 1 »).
- En pied d’onglet : version vérifiée (Serato DJ Pro 5.2.0, rekordbox 7.3.0 au 5 décembre 2026), source officielle (manuel, page d’aide, PDF des raccourcis), date de vérification.
- **Disponibilité**, en tête d’onglet quand elle limite : « Serato DJ Pro seulement » (Smart Sync, Quantize, enregistrement), « avec un contrôleur », « plan payant », d’après `docs/LOGICIELS.md` § A.
- Une étape dont le fait n’est pas vérifié **n’est pas écrite** ; l’onglet dit alors « À vérifier dans votre logiciel » et explique quoi chercher, sans inventer de nom de bouton.

### Sans contrôleur
- Leçon 1.2 : ce que chaque logiciel permet sans matériel, d’après `docs/LOGICIELS.md` § 0 et A :
  - **Serato DJ** : Practice Mode, gratuit, 2 platines virtuelles et un crossfader à l’écran, cues, boucles, sync ; pas d’enregistrement. Égaliseur et faders de voie à l’écran : **non vérifié** à ce jour ; tant que ce n’est pas confirmé, les leçons d’égaliseur (3.2, 3.3) disent « avec un contrôleur » côté Serato et renvoient aux platines de Bascule.
  - **rekordbox** : mode Performance avec mixeur interne (HIGH, MID, LOW, faders de voie, crossfader, casque) quand aucun contrôleur n’est branché ; enregistrement sans matériel en plan Free : **non vérifié**.
- Un contrôleur d’entrée de gamme compatible avec les deux (par exemple le DDJ-FLX4, d’après la page produit et la liste « Hardware Unlock » de Serato) est cité comme exemple, sans lien marchand ni recommandation d’achat.

### Correspondances (Outils)
- Le tableau « Serato DJ | rekordbox | ce que c’est » de `docs/LOGICIELS.md` § C, cherchable (on tape « crate », « master tempo », « grille »), avec la leçon qui en parle.

### Raccourcis (Outils)
- Trois colonnes : Set, Serato DJ (liste officielle de 2020), rekordbox (PDF 7.0.5, préréglages « Performance 1 » et « Performance 2 »). Une case vide = non documenté, jamais deviné.

### Notation des tonalités
- Serato DJ propose Camelot, Open Key, Musical Key ou Original Tag ; rekordbox propose Classic ou Alphanumeric (« 1A », « 2A »). La leçon 4.1 montre où se règle l’affichage dans chacun, et Set propose 1A-12B ou classique (spec 006). Le manuel de rekordbox ne dit pas que « Alphanumeric » suit exactement la roue 1A-12B : à vérifier sur un vrai morceau avant de l’écrire.

### Import et export
- rekordbox : « Export Collection in xml format » (format documenté par AlphaTheta : `docs/LOGICIELS.md` § B7) ; l’option « Export BeatGrid information » n’est pas nécessaire à Set. La valeur exacte de l’attribut `Tonality` est à relever sur un vrai export avant le code de la spec 007.
- Serato DJ : aucun export lisible de la bibliothèque trouvé ; l’historique d’une session s’exporte en texte, CSV ou M3U (source de 2014, à revérifier en 5.2). Set importera ce CSV si le format est confirmé, sinon la saisie.

### Maintenance
- `docs/LOGICIELS.md` porte chaque fait, sa source et sa date. Une page « À vérifier » (Réglages, À propos) liste les points ouverts (§ F) pour que l’utilisateur les confirme dans son logiciel ; une confirmation de sa part est notée « vu dans le logiciel le … ».
- À chaque version majeure de Serato DJ ou de rekordbox, les leçons touchées sont relues (champ `verifieLe` par onglet).

## Hors périmètre
- Captures d’écran des logiciels et logos (droits, et ils changent à chaque version) : on nomme les boutons, on ne les dessine pas.
- Autres logiciels (Traktor, VirtualDJ, djay, Mixxx), CDJ en détail, DVS.

## Tests
- Contenu : chaque onglet logiciel a une version, une source et une date ; aucune étape ne cite un raccourci absent de `src/contenu/raccourcis.ts` ; chaque correspondance renvoie à une leçon existante.
- Profil « rekordbox » → onglet rekordbox ouvert d’abord ; « les deux » → Serato DJ d’abord.
- E2E : chercher « master tempo » dans les correspondances → ligne Key Lock.

## Sources
- `docs/LOGICIELS.md` (sections 0, A, B, C, F).

## Points à lever avant la rédaction (rappel de `docs/LOGICIELS.md` § F)
- Ouvrir la page Practice Mode et le manuel de Serato DJ Pro 5.x : égaliseur, gain, faders de voie, pitch en Practice Mode ; raccourcis d’édition de grille en 5.x.
- Faire un vrai export XML depuis rekordbox 7.3.0 : format de `Tonality`, emplacements de fichiers.
- Vérifier l’export de l’historique de Serato DJ 5.2.
