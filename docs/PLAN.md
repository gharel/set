# Set : plan et spécifications

Application web installable (PWA) pour **apprendre à mixer de la house et de l’électro avec Serato DJ ou rekordbox** : un parcours de leçons courtes, des exercices notés à l’oreille, des platines d’entraînement dans le navigateur (deux platines, une mixette, de la musique générée), chaque geste montré dans les deux logiciels, une roue harmonique, un préparateur de set et un journal d’entraînement. En français, hors ligne, sans compte : les données restent sur l’appareil.

Ce document est la référence produit. Les fonctionnalités sont détaillées dans `docs/specs/` (une par fichier, validée avant le code), l’analyse des applis existantes dans `docs/BENCHMARK.md`, les faits vérifiés sur Serato DJ et rekordbox dans `docs/LOGICIELS.md`, les décisions dans `docs/adr/`.

## 1. Pour qui, pour quoi

- **Qui** : une personne qui vient d’installer Serato DJ (Lite ou Pro) ou rekordbox, avec ou sans contrôleur, et qui veut mixer de la house (deep house, house, tech house) et de l’électro (electro house, big room). Aussi celle qui sait déjà caler avec Sync et veut passer au phrasé, aux égaliseurs, au mix harmonique et à la construction d’un set.
- **Le besoin** : comprendre **quoi faire** (une notion à la fois, dans l’ordre), **l’entraîner** jusqu’à ce que l’oreille et les mains le sachent, **le retrouver dans son logiciel** (où est le bouton, comment il s’appelle), **voir qu’on progresse**.
- **Ce qui manque ailleurs** (`docs/BENCHMARK.md`) : des platines d’entraînement dans le navigateur existent depuis peu (Backspin, gratuit, lancé le 21 novembre 2026, Chrome ou Edge de bureau), mais **rien ne montre Serato DJ et rekordbox côte à côte**, rien n’est gratuit et complet **en français** (Tuto Mix 997 €, Serato Master 297 €, Elephorm de 2016 et 2019), et aucune offre lue ne réunit, **sur téléphone et hors ligne**, exercices mesurés, préparation de set et journal d’entraînement. Set se distingue par là, pas par le seul fait d’avoir des platines dans le navigateur.

## 2. Principes

1. **Apprendre en faisant.** Chaque leçon tient en une notion : on l’entend (démonstration audio), on l’entraîne (exercice noté sur les platines intégrées), puis on la refait dans son logiciel (liste d’étapes à cocher).
2. **Les deux logiciels, à égalité.** Chaque geste est décrit pour Serato DJ et pour rekordbox, dans des onglets ; l’appli ouvre celui de l’utilisateur. Tout fait sur un logiciel vient d’une source officielle, avec la version (`docs/LOGICIELS.md`).
3. **Musique générée, aucun morceau sous droits.** Les platines d’entraînement jouent des pistes house et électro synthétisées dans le navigateur (Web Audio) : pas de fichier à télécharger, rien de protégé, tout marche hors ligne. Les vrais morceaux de l’utilisateur restent dans Serato ou rekordbox.
4. **L’oreille d’abord, les yeux ensuite.** Formes d’onde, grille, écart de BPM s’affichent pour comprendre, puis se masquent pour s’entraîner à l’oreille (chaque exercice a un réglage « aides visuelles »).
5. **Mesurer, pas flatter.** Un exercice rend des mesures (écart en millisecondes, en BPM, en décibels) et ce qu’elles veulent dire. Les seuils (« calé », « presque », « ça s’entend ») sont des choix de l’appli, dits comme tels, réglables.
6. **Local d’abord.** IndexedDB, aucun compte, aucune requête réseau après le chargement, export et import en un geste.
7. **Sobre.** Socle shadcn des applis perso (`perso/design.md`), une couleur de marque, sombre et clair, aucune animation gratuite.

## 3. Identité

| Élément | Valeur |
|---|---|
| Nom | **Set**, choisi par l’utilisateur le 5 déc. 2026 : le but de l’élève, jouer son set. Noms écartés : Bascule (appli iPhone de traduction homonyme), Cabine, Enchaîné, Calé, Premier set, Sur le un, Mixons, Prémix ; Calage (module « Calage Express » de Tuto Mix) et Sillon (appli « Les Sillons ») écartés pour collision |
| Dossier, dépôt | `www/set`, `gharel/set` (public, MIT) |
| Adresse | https://gharel.github.io/set/ |
| Icône | n° 1 « jog » de la série à une seule platine (`docs/identite/une-platine/01-jog.svg`), choisie le 5 déc. 2026 : tuile de la marque, plateau blanc avec repère, découpes dans la couleur de la tuile |
| Marque | aqua, teinte 178, **validée le 5 déc. 2026** : `--marque: oklch(0.5 0.092 178)` (#007463), `--marque-sombre: oklch(0.8 0.14 178)` (#2bdbbe) |
| Police | Inter (socle) |

Écart à `perso/design.md` § 3.2 : plus aucune teinte n’est à 25° de toutes celles déjà prises (onze applis). L’aqua 178 est la plus éloignée de ses voisines (23° de Tea Time, 22° de Horizon) et se distingue par sa saturation (Horizon est un bleu pétrole grisé, #1b7075). Contrastes : blanc sur #007463 à 5,7:1 ; #2bdbbe sur fond sombre à 11:1.

**Couleurs de données** : les deux platines. Platine A en bleu (teinte 255), platine B en orange (teinte 55), en clair et en sombre, toujours avec la lettre A ou B à côté (la couleur n’est jamais la seule information). Usage : en-tête de platine, forme d’onde, voyant du VU-mètre, courbes des bilans.

## 4. Navigation et écrans

Cinq onglets en bas sur téléphone, barre latérale dès 900 px (`perso/design.md` § 7). Réglages en icône dans l’en-tête.

| Onglet | Rôle |
|---|---|
| **Parcours** | Reprendre (prochaine leçon), séance du jour (15, 30 ou 45 min), avancement par niveau, cette semaine (minutes, exercices), dernier résultat |
| **Leçons** | Les 24 leçons en 4 niveaux, état de chacune ; fiche leçon |
| **Platines** | Mix libre sur les platines d’entraînement ; liste des exercices notés et leurs records |
| **Outils** | Roue harmonique, calculateur de tempo, compteur de temps et de phrases (tap tempo), préparer un set, correspondances Serato ↔ rekordbox, raccourcis clavier |
| **Journal** | Séances (automatiques et saisies), mixes enregistrés et auto-évalués, progrès (courbes des exercices, minutes par semaine) |

Écrans plein écran hors onglets : **Fiche leçon**, **Exercice en cours** (platines avec consigne et chrono), **Bilan d’exercice**, **Évaluer un mix**, **Fiche piste** (structure et repères d’une piste d’entraînement). Routage par ancre (`#lecons/phrase`), retour système respecté.

Premier lancement : trois questions facultatives (logiciel, matériel, niveau), puis le point de départ conseillé dans le parcours. Tout se change ensuite dans Réglages.

## 5. Le parcours (spec 001)

Quatre niveaux, 24 leçons de 5 à 15 minutes. Une leçon = objectif, notions (texte court, schéma), « À l’oreille » (démonstration générée), « Dans Serato DJ » et « Dans rekordbox » (étapes), exercice intégré, quiz de 3 à 5 questions, erreurs fréquentes, sources.

| Niveau | Leçons |
|---|---|
| **1. Les bases** | Ce que fait un DJ house · Découvrir son logiciel (avec ou sans contrôleur) · Préparer sa bibliothèque (import, analyse, crates et playlists) · Tempo, temps et mesures · La structure d’un morceau house et électro (phrases de 8 mesures) · Les niveaux (gain, VU-mètres, rester hors du rouge) |
| **2. Caler** | Sync : ce qu’il fait et ses limites · La pré-écoute au casque · Caler à l’oreille (pitch et nudge) · Vérifier et corriger la grille · Cue points et hot cues · Key lock (Master Tempo) |
| **3. Enchaîner** | Le phrasé · L’égaliseur et la bascule des basses · La transition longue · Les boucles · Les transitions courtes (coupe, echo, filtre) · Les effets avec mesure |
| **4. Construire un set** | Le mix harmonique (notation 1A-12B) · Tempo et énergie · Passer de la house à l’électro · Préparer un set · S’enregistrer et s’écouter · Du salon au club (clé USB, platines de club, retour cabine) |

Une leçon est « faite » quand son quiz est réussi et son exercice passé au seuil « bon » ; on peut toujours la marquer faite soi-même. Aucun verrou : tout le parcours est ouvert, l’ordre est un conseil.

## 6. La musique générée (spec 002)

- **Pistes d’entraînement** : 24 pistes générées à partir d’une graine (même graine = même piste), réparties par genre : deep house, house, tech house, electro house, big room house (les genres dont le tempo habituel est sourcé ; progressive, bass house et electro « breakbeat » viendront avec une source). Chacune a un tempo, une tonalité, une structure DJ (intro et outro rythmiques de 16 ou 32 mesures, couplets, breakdown, montée, drop) en phrases de 8 mesures.
- **Instruments** synthétisés : grosse caisse, clap, charleston fermé et ouvert, percussions, basse, accords, nappe, lead, cymbale et montée de bruit en début de phrase (repère audible, qu’on peut couper).
- **Key lock simulé** : sans key lock, accélérer de 6 % monte la piste d’environ un demi-ton, comme dans les logiciels ; avec, la hauteur reste. C’est la démonstration de la leçon 2.6.
- **Forme d’onde** à trois bandes (graves, médiums, aigus), calculée par rendu hors ligne et gardée en cache.

## 7. Les platines d’entraînement (spec 003)

- **Deux platines** (A et B) : lecture, cue, 4 hot cues, boucles (1 à 32 temps), pitch (±8, ±16 ou ±50 %), nudge (accélérer ou freiner tant qu’on appuie), sync (désactivable par exercice), key lock, affichage BPM, temps écoulé et restant, position dans la phrase (« phrase 5, mesure 3, temps 2 »).
- **Mixette** : gain, égaliseur 3 bandes (avec coupure totale), filtre (passe-bas à gauche, passe-haut à droite), fader de voie, crossfader (courbe douce ou franche), VU-mètres par voie et master, bouton de pré-écoute par voie, mélange cue/master, master avec limiteur.
- **Casque** : le navigateur n’a qu’une sortie ; deux modes : « mélange » (on règle la part cue/master) et **split cue** (cue dans l’oreille gauche, master dans la droite), le mode des DJ qui n’ont qu’un casque.
- **Formes d’onde** des deux pistes superposées (A au-dessus, B en dessous) avec grille et numéros de phrase, et vue d’ensemble de chaque piste ; masquables.
- **Clavier** au bureau, avec les touches de Serato DJ et du préréglage « Performance 2 » de rekordbox (W et S pour lancer, I et K pour cue, T, Y, G, H pour le nudge…), pour que les doigts apprennent une seule fois, **gestes** au téléphone (pitch par curseur fin, nudge par boutons maintenus). Mise en page : côte à côte dès 900 px et en paysage, empilée en portrait (testée à 320 px).

## 8. Les exercices notés (spec 004)

| Exercice | Ce qu’on fait | Ce qu’on mesure |
|---|---|---|
| Taper les temps | Taper sur chaque temps, puis seulement sur le 1 | Écart moyen en ms, régularité |
| Repérer les phrases | Toucher au début de chaque nouvelle phrase | Phrases trouvées, écart en temps |
| Qui va plus vite ? | Deux boucles légèrement décalées : laquelle est en avance | Bonnes réponses selon l’écart (de 2 % à 0,2 %) |
| Caler le tempo | Ramener B au tempo de A au pitch, puis le garder calé 8 mesures | Écart final en BPM, décalage en ms, temps mis |
| Lancer au bon moment | Lancer B sur le 1 de la prochaine phrase de A | Écart en ms, phrase respectée ou non |
| Régler les niveaux | Égaliser le volume de B sur A au gain, sans rouge | Écart en dB, saturations |
| Bascule des basses | Échanger les graves de A et B au début d’une phrase | Moment de la bascule, durée des deux basses ensemble ou d’aucune |
| Garder le calage | B dérive lentement : le garder calé au nudge pendant 32 mesures | Part du temps à moins de 10 ms |
| Transition complète | Passer de A à B en 16 à 32 mesures | Calage, phrasé, niveaux, basses, sortie : une note par critère et une frise |
| Compatible ou pas ? | Deux accords : s’accordent-ils ? | Bonnes réponses, puis avec la notation 1A-12B |

Chaque exercice a trois niveaux (facile, moyen, difficile : écart de départ, aides visuelles, sync interdit), garde l’historique et le record, et renvoie à la leçon qui l’explique.

## 9. Serato DJ et rekordbox (spec 005)

- Dans chaque leçon, onglets **Serato DJ** et **rekordbox** : étapes numérotées, nom exact des boutons tel qu’affiché, raccourcis officiels, version du logiciel et source.
- **Correspondances** : tableau cherchable des termes équivalents (crate ↔ playlist, Key Lock ↔ Master Tempo…).
- **Sans contrôleur** : rekordbox a un mixeur à l’écran (égaliseur 3 bandes, faders, crossfader) ; le Practice Mode de Serato DJ a deux platines et un crossfader, son égaliseur à l’écran n’est pas vérifié. Les leçons le disent, et les platines de Bascule comblent le manque.
- **Un contrôleur type** : schéma original d’un contrôleur à deux voies (aucun logo ni dessin d’un modèle réel), pour situer pitch, jog, cue, play, gain, égaliseur, filtre, faders.
- Les faits sont vérifiés dans les manuels officiels et datés ; une page « À vérifier » liste ce qui change souvent (prix, plans, versions).

## 10. Outils (spec 006 et 007)

- **Roue harmonique** : 24 tonalités, notation 1A-12B ou classique (la même que dans le logiciel de l’utilisateur), compatibilités d’une tonalité (même case, ±1, A ↔ B), écoute de l’accord de chaque case, effet du pitch sans key lock.
- **Calculateur de tempo** : pitch nécessaire pour passer d’un BPM à un autre, dans la plage du pitch ou non, décalage de tonalité qui en résulte.
- **Compteur** : tap tempo, puis temps, mesure et phrase en cours, avec clic facultatif.
- **Préparer un set** (spec 007) : saisir ses morceaux ou importer une collection rekordbox (XML) ; BPM, tonalité, énergie (note de 1 à 10), durée ; contrôle de chaque enchaînement (harmonie, écart de tempo, saut d’énergie), ordre proposé selon une courbe (montée, plateau, montée et descente), durée totale, export texte.

## 11. Journal et progrès (spec 008)

- **Séances** : enregistrées seules quand on fait leçons et exercices ; saisies à la main pour l’entraînement dans son logiciel (durée, thèmes travaillés, note libre).
- **Mixes** : titre, date, durée, logiciel, liste des morceaux (facultative), grille d’auto-évaluation en six critères (calage, phrasé, niveaux, basses et égaliseur, sélection et harmonie, énergie), points à travailler qui renvoient aux leçons et exercices. Le fichier audio n’est pas stocké (on note où il est).
- **Progrès** : courbe de chaque exercice (record, moyenne des 5 derniers), minutes par semaine, leçons faites par niveau.

## 12. Réglages, données, installation (spec 009)

- **Profil** : logiciel (Serato DJ Lite, Serato DJ Pro, rekordbox, les deux), matériel (sans contrôleur, contrôleur, platines de club), niveau de départ.
- **Affichage** : thème (règle commune), notation des tonalités, aides visuelles par défaut.
- **Audio** : mode casque (mélange ou split cue), volume master, test de latence avec compensation des taps.
- **Données** : export et import JSON, tout effacer (confirmé), rappel de sauvegarde mensuel.
- **PWA** : installable, hors ligne après la première visite, mise à jour annoncée.
- **À propos** : sources, versions de logiciels vérifiées, licences, « Vos données restent sur cet appareil. »

## 13. Pile technique (ADR 0001)

Vite, React 19, TypeScript strict, Tailwind CSS v4, **shadcn/ui** (composants copiés dans `src/components/ui/`, base neutral, jetons du socle perso), icônes `lucide-react`, Inter, Zustand pour l’état, Dexie pour IndexedDB, `vite-plugin-pwa`. Audio : **Web Audio API sans bibliothèque** (horloge et ordonnanceur propres à chaque platine, ADR 0002). Tests : Vitest (moteur, notation des exercices, harmonie, set, import) et Playwright avec axe-core (parcours, affichage de 320 à 1440 px en clair et en sombre). GitHub Pages par Actions.

## 14. Hors v1

- **Lire ses propres fichiers audio** dans les platines d’entraînement : les morceaux de l’utilisateur se mixent dans son logiciel ; proposé pour un lot 3 (spec 010, à valider).
- **Piloter les platines avec un contrôleur MIDI** (apprentissage des commandes) : lot 3 (spec 010, à valider).
- **Deux sorties audio** (casque et enceintes séparés) : lot 3.
- Scratch, DVS, vinyle ; lien direct avec Serato ou rekordbox (seul l’export XML de rekordbox est lu) ; analyse automatique d’un enregistrement ; compte, partage, services de streaming.

## 15. Lots

| Lot | Contenu |
|---|---|
| **1** | Coque, thème, premier lancement, réglages, moteur audio et 24 pistes, platines, 8 premiers exercices, niveaux 1 à 3 (18 leçons) avec Serato et rekordbox, roue harmonique, calculateur, compteur, journal des séances, PWA |
| **2** | Niveau 4 (6 leçons), « Compatible ou pas ? » et « Transition complète », préparer un set et import rekordbox, mixes auto-évalués, progrès en courbes, correspondances et raccourcis complets |
| **3** (à valider) | Vos propres morceaux, contrôleur MIDI, deux sorties audio |

## 16. Critères d’acceptation

- Toutes les leçons des lots 1 et 2 rédigées, avec Serato DJ et rekordbox, chaque fait logiciel sourcé et daté.
- Les 10 exercices jouables au clavier, à la souris et au doigt, notés avec des tests sur des cas connus (taps parfaits, décalage de 20 ms, bascule en retard d’un temps…).
- Le moteur garde deux platines calées à moins de 1 ms de dérive sur 10 minutes au même tempo (test sur l’horloge).
- Aucun défilement horizontal de 320 à 1440 px, clair et sombre ; axe-core sans violation ; cibles de 44 px au doigt.
- Hors ligne après la première visite (test Playwright, réseau coupé).
