# Moteur audio et pistes générées : API

Ce qu’un écran ou un exercice peut appeler. Tout passe par `@/audio` (moteur, magasin, calculs purs) et `@/pistes`
(catalogue et générateur). Rien d’autre n’est public : `graphe.ts`, `sons.ts`, `rendu.ts`, `synthese/` sont internes.

Unités, partout : positions en **temps** (battements, nombre réel, 0 = premier temps de la piste), heures en
**secondes d’heure audio** (`AudioContext.currentTime`), tempos en **BPM**, pitch en **fraction** (0,02 = +2 %),
niveaux en **dBFS**, décalages en **ms**. Une phrase = 32 temps = 8 mesures de 4 temps.

## Exemple : deux pistes, lecture, positions et niveaux

```tsx
import { useMoteur, moteur } from '@/audio';

// Dans un geste de l’utilisateur (clic) : l’AudioContext ne peut naître qu’ici.
async function preparer() {
  moteur.demarrerAudio();
  await Promise.all([moteur.charger('A', 7), moteur.charger('B', 8)]); // 07 House 125 5A, 08 House 123 5B
  moteur.pitch('B', 125 / 123 - 1); // B au tempo de A
  const t = moteur.maintenant() + 0.1;
  moteur.lire('A', t); // départs à la même heure audio : platines calées
  moteur.lire('B', t);
}

// Lecture ponctuelle (exercice, notation) : valeurs exactes à l’instant.
function mesurer() {
  const pos = moteur.positions(); // { A: 12.53, B: 12.53 }
  const ecart = moteur.decalageMs(); // 0 si calées, positif si B est en retard
  const niveaux = moteur.niveaux(); // { A: { rmsDb, creteDb }, B: …, master: … }
  return { pos, ecart, niveaux };
}

// Affichage (React) : sélecteurs de valeurs simples, rafraîchis au plus une fois par image.
function Compteur() {
  const texte = useMoteur((s) => s.platines.A.textePosition); // « Phrase 1 · mesure 4 · temps 2 »
  const bpm = useMoteur((s) => s.platines.A.bpm);
  const vu = useMoteur((s) => s.platines.A.niveau.creteDb);
  const lire = useMoteur((s) => s.basculerLecture);
  return <button onClick={() => lire('A')}>{texte} · {bpm.toFixed(1)} BPM · {vu.toFixed(0)} dB</button>;
}
```

Pour lire plusieurs champs d’un coup sans rendu à chaque image, `useShallow` de `zustand/react/shallow` ; ne pas
sélectionner tout `s.platines.A` (objet neuf à chaque image pendant la lecture).

## Magasin `useMoteur` (store.ts)

État publié (`InstantaneMoteur`), rafraîchi par `requestAnimationFrame` tant que quelque chose joue, et après chaque
commande. Les commandes (toutes les méthodes du moteur listées plus bas) sont aussi dans le magasin, liées au moteur :
`useMoteur((s) => s.fader)` est stable.

### `audio`
`'absent'` (pas encore de geste), `'suspendu'` (veille : 30 s de silence, page cachée), `'actif'`.

### `reperesPhrase`
Repères de phrase audibles (cymbale sur le 1 de chaque phrase, roulement et montée avant). Réglage : `reglerReperesPhrase`.

### `platines.A` / `platines.B` (`EtatPlatineUi`)
- `etat` : `'vide'`, `'chargement'` (sons en calcul, 0,3 à 0,5 s), `'prete'`.
- `def`, `piste` : définition et piste générée (sections, événements).
- `forme` : forme d’onde (voir plus bas), approchée pendant le calcul puis exacte (`forme.approchee`).
- `lecture`, `apercuCue` (lecture tant que Cue est maintenu).
- `bpmOrigine`, `bpm` (affiché, sans nudge), `bpmReel` (nudge compris), `pitch`, `plagePitch` (8, 16, 50), `pasPitch`, `nudge`.
- `position` (temps), `phrase`, `mesure`, `temps` (comptés à partir de 1), `textePosition`
  (« Phrase 5 · mesure 3 · temps 2 », « Avant le début » si négative), `section` (`intro`, `groove`, `breakdown`,
  `montee`, `drop`, `outro`).
- `ecouleS` (au tempo d’origine), `restantS` (au tempo en cours), `dureeS`, `totalTemps`.
- `cue`, `hotCues` (4 cases, `null` = libre ; la 1 est sur le premier temps au chargement), `boucle`
  (`{ debut, fin, longueur }` ou `null`), `tailleBoucle`.
- `keylock`, `sync`, `syncMesure`, `quantize`, `restrictions` (fonctions interdites et raison affichée).
- `tonalite`, `tonaliteEntendue` (suit le pitch sans key lock, au demi-ton le plus proche), `demiTons`.
- `niveau` : `{ rmsDb, creteDb }` de la voie avant fader (VU-mètre).

### `mixette` (`EtatMixetteUi`)
`voies.A|B` (`gainDb`, `eq.graves|mediums|aigus` en dB, `-Infinity` = coupé, `filtre`, `fader`, `cue`, `echo`),
`crossfader`, `courbeCrossfader`, `courbeFader`, `volumeMaster`, `modeCasque`, `melangeCue`, `volumeCasque`,
`niveauMaster` (avant limiteur), `gravesDb.A|B` (niveau de graves effectif).

### `demo` (`EtatDemoUi` ou `null`)
`titre`, `etat` (`'chargement'`, `'lecture'`, `'pause'`, `'finie'`), `temps` et `dureeTemps` (temps de la
démonstration), `progression` (0 à 1), `libelle` (dernier libellé d’action).

## Audio et pistes

### `demarrerAudio(): boolean`
Crée ou réveille l’AudioContext. À appeler dans un geste ; `lire`, `basculerLecture`, `cueAppui`, `hotCue`,
`jouerDemo`, `jouerAccord`, `jouerClic` l’appellent d’eux-mêmes. Faux si le navigateur n’a pas Web Audio. Sur iPhone,
règle la session audio en lecture (le bouton silencieux ne coupe pas le son).

### `charger(voie, numero | def): Promise<Piste>`
Charge une piste du catalogue (1 à 24) ou une `DefPiste`. Arrête la platine, position 0, cue et hot cue 1 au premier
temps, pitch gardé. Résout quand la piste peut jouer ; rejette `AbortError` si un autre chargement l’a remplacée.
Recharger la même piste la remet au début sans recalcul.

### `vider(voie)`
Arrête et vide la platine.

### `maintenant(): number`
Heure audio (s). Avant le premier geste, horloge de la page.

## Platines

Toutes prennent la voie en premier argument. `heure` (facultative) = heure audio exacte de l’action, pour un départ
ou un changement calé (démonstrations, départ simultané) ; par défaut, maintenant.

### `lire(voie, heure?)`, `pause(voie, heure?)`, `basculerLecture(voie)`
Lecture et pause. Sans effet tant que la piste charge. Avec sync, la lecture se cale sur l’autre platine si elle joue.

### `cueAppui(voie)`, `cueRelache(voie)`
Comme les logiciels : en lecture, Cue revient au point de cue et s’arrête ; à l’arrêt hors du cue, pose le cue (au
temps le plus proche avec quantize) ; à l’arrêt sur le cue, joue tant qu’on appuie (`apercuCue`), et le relâchement
revient au cue. Lecture pendant l’appui : la lecture continue.

### `hotCue(voie, i)`, `poserHotCue(voie, i, position)`, `effacerHotCue(voie, i)`
`i` de 0 à 3. Libre : pose à la position ; posé : saute (en gardant la phase dans le temps avec quantize en lecture).

### `allerA(voie, position)`, `sauter(voie, n)`
Aller à une position ; sauter de ±n temps (1, 4 = mesure, 32 = phrase), borné de −32 à la fin. En boucle, la boucle
se déplace avec le saut.

### `boucle(voie, longueur, heure?)`, `diviserBoucle(voie)`, `doublerBoucle(voie)`, `sortirBoucle(voie, heure?)`
Boucle automatique de 1/4 à 32 temps (`TAILLES_BOUCLE`), posée sur la position (au temps avec quantize) ; la même
longueur une deuxième fois la quitte. Sortie sans trou. À chaque tour, ce qui sonne est coupé et rejoué depuis le
début de la boucle, comme un extrait.

### `pitch(voie, fraction)`, `pitchPas(voie, ±1)`, `plagePitch(voie, 8 | 16 | 50)`
Pitch borné à la plage (±8 % par défaut). Toucher le pitch coupe la sync de cette platine. Pas par défaut 0,02 %
(`PAS_PITCH_FIN`).

### `nudge(voie, sens)`
−1 freine, +1 accélère (±4 % par défaut) tant qu’on appuie ; 0 au relâchement.

### `keylock(voie, actif, heure?)`
Avec key lock, la hauteur ne suit plus le tempo : les sons sont joués à vitesse 1 et seul leur espacement change
(`rapportLecture`). Sans key lock, vitesse = tempo / tempo d’origine (6 % ≈ un demi-ton).

### `quantize(voie, actif)`, `sync(voie, actif, heure?)`, `syncMesure(voie, actif)`
Sync : prend le tempo de l’autre platine puis, si les deux jouent, cale la phase au temps près (à la mesure près avec
`syncMesure`). Une platine en sync suit ensuite les changements de tempo de l’autre.

### `decaler(voie, ms, positionReference?, heure?)`
Cale la platine au temps le plus proche de la référence (l’autre platine par défaut), puis la met **en retard** de
`ms` (négatif = en avance). `decaler(voie, 0)` recale. Même signe que `decalageMs`.

### `optionsPlatine(voie, { plagePitch, pasPitch, arrondirPitch, forceNudge, syncMesure })`
Options d’exercice : `pasPitch: 0.001` (exercice « Garder le calage »), `arrondirPitch` (pitch à pas grossier
imposé), `forceNudge`.

### `restreindre(voie, { sync?, quantize?, keylock? })`
Interdit des fonctions pour un exercice, avec la raison affichée (`{ sync: 'Calez à l’oreille.' }`). `{}` lève tout.

## Mixette

### `gain(voie, dB)`
Gain d’entrée, −24 à +12 dB.

### `eq(voie, bande, dB)`
Égaliseur à trois bandes séparées (filtres de Linkwitz-Riley d’ordre 4 à 300 Hz et 3 200 Hz) : −26 à +6 dB ; au
minimum (ou `-Infinity`), la bande est **coupée**.

### `filtre(voie, valeur)`
−1 passe-bas (jusqu’à 100 Hz) … 0 neutre … +1 passe-haut (jusqu’à 8 kHz).

### `fader(voie, 0 à 1)`, `courbeFader('douce' | 'lineaire' | 'franche')`
Courbes : position², position, 1 − (1 − position)⁴.

### `crossfader(−1 à +1)`, `courbeCrossfader('douce' | 'franche')`
Douce : puissance constante, −3 dB pour chaque voie au centre. Franche : les deux pleines sauf sur les derniers 5 %.

### `cueCasque(voie, actif)`, `modeCasque('melange' | 'split')`, `melangeCue(0 à 1)`, `volumeCasque(0 à 1)`
Le navigateur n’a qu’une sortie : c’est le casque. Mélange : (1 − m) × master + m × cue, master seul si aucune voie
n’est en pré-écoute. Split : cue (mono) à gauche, master (mono) à droite. La pré-écoute est prise avant le fader.

### `echo(voie, temps)`
Echo calé sur le tempo de la platine (1, 2, 4 temps…), 0 l’arrête et laisse la traîne s’éteindre.

### `volumeMaster(0 à 1)`, `reglerReperesPhrase(actif)`
Volume master (0,8 par défaut, limiteur après). Repères de phrase audibles ou non.

### `mixetteAuNeutre()`, `reinitialiser()`
Neutre : faders en haut, crossfader au centre, égaliseur, gain et filtre à 0 (casque, master et courbes gardés).
`reinitialiser` (début d’exercice) : arrête tout, lève les restrictions, coupe sync, pitch à 0, mixette au neutre,
mesures vidées.

## Mesures (exercices et bilans)

### `position(voie, heure?)`, `positions(heure?)`
Position exacte (temps) à une heure audio, `null` si vide. À lire au moment de la mesure plutôt que dans le magasin.

### `tempo(voie)`, `piste(voie)`, `heureDePosition(voie, position)`
Tempo réel (nudge compris), piste chargée, heure audio où une position sera atteinte (lecture sans boucle).

### `decalageMs(heure?)`
Écart entre les temps de B et ceux de A, au temps le plus proche (±1/2 temps) : **positif = B en retard**. `null` si
l’une ne joue pas.

### `niveaux()`
Dernier relevé (toutes les 25 ms environ) : voies avant fader, master avant limiteur, `{ rmsDb, creteDb }`, −100 au
silence (`SILENCE_DB`).

### `niveauxParSeizieme(reference, depuis?)`
Relevés depuis une heure audio, regroupés par 1/16 de temps de la platine de référence (`indice`, `temps`, `A`, `B`,
`master`). Pour « Bascule des basses », « Couper les basses » et la frise des bilans.

### `niveauGravesDb(voie)`
Égaliseur graves × fader × crossfader en dB (`-Infinity` si coupé) : une voie « a ses basses » au-dessus de −6 dB.

### `etatMixette()`
Copie de l’état de la mixette.

### `heureAudioDe(instantPageMs)`
Heure audio entendue à un instant de la page (`event.timeStamp` ou `performance.now()`), latence de sortie comprise :
pour dater un tap sur ce qu’on entendait (tap tempo, « tapez sur le 1 »).

### `journal`, `releves`, `viderMesures()`, `marquerJournal(commande, valeur?)`
`moteur.journal` : chaque commande datée en heure audio, avec voie, valeur, positions et tempos des deux platines et
l’état de la mixette après elle (`EntreeJournal`). `moteur.releves` : niveaux et positions à chaque tic (10 min
gardées). `viderMesures` au début d’un essai ; `marquerJournal('début de l’essai')` pour une marque.

## Outils

### `jouerAccord(tonalite)`, `jouerClic(aigu)`
Accord de la tonalité (roue harmonique) ; clic de métronome (aigu pour le début de mesure).

## Démonstrations

### `jouerDemo(demo)`, `pauseDemo()`, `reprendreDemo()`, `arreterDemo()`
À appeler dans un geste. Remet la mixette au neutre (key lock, sync, boucles coupés), charge les pistes, place chaque
platine sur `departs` (0 par défaut), puis :
- A garde son tempo d’origine, réglé par `pitchs.A` ;
- B prend le tempo de départ de A : `pitchs.B` et les actions `pitch` sur B sont **relatifs au tempo de A** (0 = même
  tempo que A, 0,02 = 2 % plus vite) ; les actions `pitch` sur A restent relatives au tempo d’origine de A ;
- les temps des actions comptent depuis le début de la démonstration, au tempo de A (de B si A est absente) ; chaque
  action est exécutée à son heure audio exacte (réglages de mixette compris) ;
- `lire` sur B au temps 32 sans `departs` : B part de son temps 0 sur le 1 de la phrase 2 de A (temps et phrases
  alignés) ;
- `decaler` (ms) : B (ou A) calée au temps le plus proche de l’autre platine, puis en retard de `valeur` ms
  (négatif = en avance) ; 0 recale ;
- `sync` : tempo puis phase sur l’autre platine ; `boucle` pose la boucle (sans la quitter si elle existe déjà) ;
  `cueCasque` s’entend dans le mélange du casque en cours ; `echo` : durée en temps ;
- `reperesPhrase` (oui par défaut) vaut pendant la démonstration, l’ancien réglage revient à la fin ;
- à `dureeTemps`, les platines s’arrêtent et `demo.etat` passe à `'finie'`.
Pause et reprise arrêtent et relancent ensemble les platines qui jouaient, toujours calées.

## Calculs purs exportés (sans audio)

- `textePosition(p)`, `positionMusicale(p)` ; `rapportLecture(tempo, tempoOrigine, keylock)` ; `TAILLES_BOUCLE`,
  `PLAGES_PITCH`, `PAS_PITCH_FIN`.
- `gainEq`, `gainFader`, `gainsCrossfader`, `routageCasque`, `niveauGravesDb(mixette, voie)`, `dbVersGain`,
  `gainVersDb`, `EQ_MIN_DB` (−26), `EQ_MAX_DB` (6), `GAIN_MIN_DB`, `GAIN_MAX_DB`, `FREQ_GRAVES_MEDIUMS` (300),
  `FREQ_MEDIUMS_AIGUS` (3 200).
- `decalageMs(posA, posB, tempoA, tempoB)`, `parSeizieme(releves, reference)`, `combinerNiveaux`, `SILENCE_DB`.

## Formes d’onde

### `formeApprochee(piste)`, `formeOnde(piste): Promise<FormeOnde>`
Trois bandes (graves, médiums, aigus, mêmes fréquences que l’égaliseur), `VALEURS_PAR_TEMPS` = 32 valeurs par temps
(la valeur i couvre [i/32, (i+1)/32[ temps), chaque bande ramenée à son maximum (0 à 1). La forme exacte vient d’un
rendu à 22 050 Hz, gardée dans `db.formes` sous une clé faite de la graine, de la piste et de `VERSION_MOTEUR` (à
changer si le générateur ou la synthèse changent). La platine l’expose dans `platines.X.forme` sans rien à faire.

## Pistes (`@/pistes`)

- `PISTES` : 24 définitions `{ numero, graine, genre, bpm, tonalite }` ; 1 à 4 deep house, 5 à 10 house, 11 à 16 tech
  house, 17 à 21 electro house, 22 à 24 big room. Les pistes 2k − 1 et 2k sont relatives (nA et nB) et à moins de 6 %
  de tempo ; les 24 tonalités sont toutes présentes une fois.
- `pisteNumero(n)`, `pisteJumelle(n)`, `ecartTempo(a, b)`, `tonalitesCompatibles(a, b)`.
- `nomPiste(def, formater?)` : « 07 · House · 125 · 5A » ; `formater` reçoit la tonalité (notation choisie dans les
  réglages), `formaterCamelot` par défaut.
- `GENRES`, `ORDRE_GENRES`, `libelleGenre(id)` : libellé, fourchette de tempo et cœur, avec la source.
- `genererPiste(def): Piste` (pur, déterministe) : `totalTemps`, `sections` (`{ type, debut, fin }` en temps, toutes
  sur des multiples de 32), `evenements` triés (`instrument`, `temps`, `duree`, `velocite`, `notes` MIDI, `variante`,
  `repere` pour les repères de phrase coupables), `timbre`. Intro et outro rythmiques de 16 ou 32 mesures, breakdown
  sans grosse caisse, 4 à 7 minutes.
- `sectionA(piste, position)`, `dureeSecondes(piste)`, `LIBELLES_SECTIONS`, `TEMPS_PAR_MESURE`, `TEMPS_PAR_PHRASE`,
  `VERSION_GENERATEUR`.
- `toniqueDe(tonalite)` (8A = la mineur, 8B = do majeur), `tonaliteDecalee(tonalite, demiTons)` (+7 sur la roue par
  demi-ton), `demiTonsDe(rapport)`.
