# 001 : parcours et leçons

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Apprendre à mixer dans le bon ordre, une notion à la fois, en sachant toujours quoi faire ensuite, sans être bloqué si l’on sait déjà une partie.

## Comportement

### Le parcours
- 24 leçons en 4 niveaux (liste ci-dessous). L’ordre est conseillé, jamais imposé : toutes les leçons sont ouvertes dès le départ.
- État d’une leçon : à faire, commencée (ouverte au moins une fois), faite. Elle est **faite** quand son quiz est réussi (toutes les réponses justes, en un ou plusieurs essais) et que son exercice a atteint le seuil « bon » au moins une fois ; on peut aussi la marquer faite soi-même (« Je sais déjà ») ou la remettre à faire.
- Le premier lancement (spec 009) propose un point de départ : « jamais mixé » → leçon 1.1 ; « je cale avec Sync » → 2.3 ; « je cale à l’oreille » → 3.1. Les leçons d’avant ne sont pas marquées faites.
- **Reprendre** (onglet Parcours) : la première leçon à faire dans l’ordre du parcours après le point de départ.

### Une leçon
Blocs, dans cet ordre, tous facultatifs sauf l’objectif et les notions :
1. **Objectif** en une phrase et durée estimée (5 à 15 min).
2. **Notions** : texte court (300 mots au plus), un schéma si utile (dessiné en SVG par le code : grille de temps, structure, roue, courbes d’égaliseur).
3. **À l’oreille** : une démonstration générée (spec 002) jouée dans un lecteur compact, par exemple « deux boucles décalées de 20 ms, puis calées ». Le lecteur s’arrête quand on quitte la leçon.
4. **Dans Serato DJ** / **Dans rekordbox** : onglets, celui du logiciel de l’utilisateur ouvert d’abord ; étapes numérotées à cocher, avec le nom exact des boutons et la version vérifiée (spec 005).
5. **S’entraîner** : bouton vers l’exercice lié (spec 004) avec son niveau conseillé.
6. **Quiz** : 3 à 5 questions (choix unique, choix multiple, vrai ou faux, « écoutez et répondez »), correction expliquée après chaque réponse.
7. **Erreurs fréquentes** : 2 ou 3 puces.
8. **Sources** : liens repliés en bas.

### Les 24 leçons

| N° | Leçon | Exercice lié |
|---|---|---|
| 1.1 | Ce que fait un DJ house : deux morceaux, un seul rythme | Taper les temps |
| 1.2 | Découvrir son logiciel, avec ou sans contrôleur | (pas d’exercice, étapes dans le logiciel) |
| 1.3 | Préparer sa bibliothèque : importer, analyser, ranger | (étapes dans le logiciel) |
| 1.4 | Tempo, temps et mesures | Taper les temps, niveau « le 1 seulement » |
| 1.5 | La structure d’un morceau house et électro | Repérer les phrases |
| 1.6 | Les niveaux : gain, VU-mètres, rester hors du rouge | Régler les niveaux |
| 2.1 | Sync : ce qu’il fait, quand s’en passer | Caler le tempo (facile, sync permis pour comparer) |
| 2.2 | La pré-écoute au casque (cue, mélange, split cue) | Lancer au bon moment (facile) |
| 2.3 | Caler à l’oreille : pitch et nudge | Qui va plus vite ?, Caler le tempo |
| 2.4 | Vérifier et corriger la grille | (étapes dans le logiciel) |
| 2.5 | Cue points et hot cues | Lancer au bon moment |
| 2.6 | Key lock (Master Tempo) | Démonstration seulement |
| 3.1 | Le phrasé | Lancer au bon moment (prochaine phrase) |
| 3.2 | L’égaliseur et la bascule des basses | Bascule des basses |
| 3.3 | La transition longue | Transition complète (lot 2), Garder le calage |
| 3.4 | Les boucles : prolonger une intro ou une outro | Transition complète, variante « boucle » |
| 3.5 | Les transitions courtes : coupe, echo, filtre | Transition complète, variante « courte » |
| 3.6 | Les effets avec mesure | (démonstration et étapes) |
| 4.1 | Le mix harmonique (notation 1A-12B) | Compatible ou pas ? |
| 4.2 | Tempo et énergie | Préparer un set (exemple guidé) |
| 4.3 | Passer de la house à l’électro | Transition complète entre deux genres |
| 4.4 | Préparer un set | Préparer un set |
| 4.5 | S’enregistrer et s’écouter | Évaluer un mix (spec 008) |
| 4.6 | Du salon au club : clé USB, platines de club, retour cabine | (étapes dans le logiciel) |

### Séance du jour (onglet Parcours)
- Trois durées : 15, 30 ou 45 min. Le contenu est calculé, sans hasard :
  - 15 min : un échauffement de l’oreille (3 min : « Qui va plus vite ? » ou « Taper les temps », celui des deux fait le moins récemment), la leçon à reprendre, son exercice.
  - 30 min : la même chose, plus l’exercice dont le dernier résultat est le plus faible, plus 10 min dans son logiciel (étapes de la dernière leçon faite).
  - 45 min : la même chose, plus une « Transition complète » ou 10 min de mix libre sur les platines.
- La séance se suit étape par étape ; elle s’enregistre dans le journal (spec 008) même interrompue.

### Écriture du contenu
- Français, vouvoiement, phrases courtes, casse de phrase, typographie française (’, « », espaces insécables), pas d’emoji.
- Termes anglais gardés quand c’est ce qu’on lit dans le logiciel (cue, hot cue, sync, key lock, crossfader), expliqués à la première occurrence et dans un lexique.
- Aucun chiffre inventé : tout repère (BPM d’un genre, longueur d’une phrase, compatibilités) renvoie à une source de `docs/LOGICIELS.md`.
- Contenu dans `src/contenu/lecons/*.ts` (type `Lecon`), un fichier par leçon, relu à l’écran avant d’être marqué terminé dans le CHANGELOG.

## Hors périmètre
- Vidéos (aucune ressource distante) ; on peut citer en source une vidéo officielle, sans l’intégrer.
- Scratch et techniques de vinyle.
- Badges, séries de jours, points : aucune gamification au-delà des records d’exercice.

## Tests
- Domaine : calcul de « Reprendre » selon le point de départ et les leçons faites ; règle « faite » (quiz réussi + exercice bon, ou marquée) ; contenu de la séance du jour pour 15, 30 et 45 min sur un historique fictif.
- Données : chaque leçon a un objectif, des notions, au moins une source ; chaque exercice lié existe ; chaque leçon des niveaux 1 à 4 a ses deux onglets logiciels sauf 1.1, 3.6 (démonstration) et ceux marqués « sans logiciel ».
- E2E : ouvrir une leçon, changer d’onglet logiciel, réussir le quiz, lancer l’exercice lié, revenir.

## Sources
- `docs/LOGICIELS.md` § D (repères musicaux), § A à C (logiciels).
