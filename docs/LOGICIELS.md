# Serato DJ et rekordbox : fiche de recherche pour les spécifications

Date de la recherche : 2026-12-05. Tout est écrit d’après des pages et des PDF réellement lus par WebFetch ou par lecture locale des PDF téléchargés. Trois niveaux de preuve sont utilisés :

- **Lu** : page ou PDF ouvert et lu (URL donnée).
- **Lu via résumé de recherche** : la page n’a pas pu être ouverte (le site support.serato.com renvoie une erreur 403 à la lecture automatique), l’information vient d’un résumé de recherche web qui cite la page. À revérifier à la main avant de la mettre dans une leçon.
- **Non vérifié** : rien de lisible trouvé, ou sources contradictoires.

Règle appliquée : les faits sur les logiciels viennent de serato.com, support.serato.com, rekordbox.com, cdn.rekordbox.com, pioneerdj.com. Les sources tierces (blogs, Wikipédia, écoles) ne servent que pour la partie D, avec mention quand le site vend quelque chose.

---

## 0. Points qui changent la conception (à lire en premier)

1. **Mode sans contrôleur, Serato** : le « Practice Mode » est gratuit, sans licence, sans matériel. Il offre **2 platines virtuelles et un crossfader à l’écran**, cues et boucles, sync par curseur de pitch ou BPM, accès aux crates. Il **n’enregistre pas**. Le sampler n’y fonctionne pas. Rien de lu sur un égaliseur ou des faders de voie à l’écran en Practice Mode : **non vérifié**. Ne pas promettre « bass swap à l’EQ » côté Serato sans contrôleur tant que ce n’est pas confirmé dans le logiciel.
2. **Mode sans contrôleur, rekordbox** : le mode Performance a un **panneau « mixer » interne** (HIGH, MID, LOW, fader de voie, assignation et courbe du crossfader, pré-écoute casque) qui s’affiche quand aucun contrôleur n’est branché. Le bass swap à la souris est donc faisable dans rekordbox. Le plan Free permet de mixer à l’ordinateur seul (page des plans : « Operate with mouse and keyboard »), mais **l’enregistrement sans matériel en Free est contradictoire dans les sources officielles : non vérifié**.
3. **Export lisible** : rekordbox exporte toute la collection en **XML** (menu « Export Collection in xml format »), format documenté par AlphaTheta (PDF officiel). Serato n’a **pas d’export de bibliothèque lisible** trouvé ; seul l’**historique de session** s’exporte en .txt, .csv ou .m3u (blog Serato de 2014, à revérifier en version 5.2). Pour l’appli : importer le XML rekordbox est réaliste ; côté Serato, proposer l’import d’un CSV d’historique ou une saisie manuelle.
4. **Notation des tonalités** : rekordbox propose « Classic » (noms de notes) ou « Alphanumeric » (« 1A », « 2A »…) ; Serato propose Camelot, Open Key, Musical Key ou « Original Tag ». Dans le XML rekordbox, l’attribut `Tonality` est documenté seulement comme « Kind of musical key » : **le format exact des valeurs n’est pas documenté, à tester sur un vrai export**.
5. **Versions** : rekordbox **7.3.0** (sortie le 2026-12-03, il y a deux jours) ; Serato DJ Pro **5.2.0** (date non affichée), Serato DJ Lite en suit la version. Les captures et les noms de boutons changent vite : dater chaque leçon.
6. **Le manuel rekordbox complet n’existe qu’en anglais** ; seul le guide d’introduction est en français. Serato DJ a une interface traduite (dont le français).
7. **Raccourcis clavier** : rekordbox publie un PDF officiel (deux préréglages, « Performance 1 » et « Performance 2 »). Serato a des listes officielles anciennes (2014 et 2020) sur son blog. Aucun des deux ne documente de raccourci d’égaliseur ou de crossfader par défaut dans ce qui a été lu.

---

## A. Éditions et accès

### A1. Serato DJ Lite et Serato DJ Pro

| Fait | Valeur | Preuve et URL |
|---|---|---|
| Version actuelle de Serato DJ Pro | **5.2.0** (la date de sortie n’est pas affichée) | Lu : https://serato.com/dj/pro/downloads/win (« What’s New in 5.2.0 ») et https://serato.com/dj/pro/downloads/5.2.0 |
| Version 5.0 | Annoncée comme finale après une bêta publique de septembre 2026 ; une date du 2026-10-20 est citée par la presse (non vérifiée côté Serato) | Notes 5.0.0 lues : https://serato.com/dj/pro/downloads/5.0.0/releasenotes ; date : résumé de recherche, non vérifié |
| Nouveautés 5.0 | Lucid Beatgrids (nouveau moteur d’analyse, suit les changements de tempo), Open Streaming, Cue Loops, Serato DJ for iOS | Lu : https://serato.com/dj/pro/downloads/5.0.0/releasenotes |
| Serato DJ Lite | **Gratuit**, sans licence ni abonnement ; mêmes technologies de base que Pro | Lu : https://serato.com/dj-lite |
| Ce que Lite offre | Stems en temps réel, 6 préréglages FX et 2 FX de voie, panneau Sampler à 4 emplacements, panneaux Prepare et History, streaming (Apple Music, Beatport, SoundCloud, Spotify, Tidal), 50+ contrôleurs, **Practice Mode** | Lu : https://serato.com/dj-lite |
| Ce que Lite ne fait pas | Pas d’enregistrement de set, pas de CDJ ni de tables de club. Pro ajoute Quantize, jusqu’à 8 points de repère et Cue Loops, boucles sauvegardées, beat jump, Stems FX, plusieurs vues d’onde, Smart Sync, analyse de tonalité, mappage MIDI, 20+ FX Pro | Lu : https://serato.com/dj-lite , https://serato.com/dj/pro , https://serato.com/campaign/play-for-pro |
| Prix Serato DJ Pro | **11,99 USD par mois** ou **299 USD** à l’achat | Lu : https://serato.com/dj/pricing et https://serato.com/dj/buy (une réponse de recherche citait 449 USD : démentie par la page lue) |
| Prix Serato DJ Suite | **14,99 USD par mois** ou **499 USD** (Pro + toutes les extensions, Serato DJ for iOS, Serato Studio, DVS, Video, Pitch ’n Time DJ, etc.) | Lu : https://serato.com/dj/pricing |
| Prix en euros | Non affichés dans le contenu lu : **non vérifié** | |
| Essai de Pro | 14 jours, sans carte bancaire, uniquement si Pro n’a jamais été utilisé et si le matériel demande une mise à niveau payante ; ensuite Lite reste gratuit | Lu : https://serato.com/dj/pro/free-trial et https://serato.com/campaign/play-for-pro |
| Matériel qui débloque Pro | Certains contrôleurs débloquent Pro quand ils sont branchés (par exemple Denon DJ PRIME 4 G2) : pas besoin de licence | Lu : https://serato.com/dj/pro/downloads/5.2.0 ; résumé de recherche pour la règle générale |
| Plateformes | Mac et Windows pour Pro ; pas d’iPhone/iPad pour Pro (Serato DJ for iOS est un autre produit) ; macOS 11 Big Sur et antérieurs ne sont plus pris en charge depuis 5.0.0 | Lu : https://serato.com/dj/pro/free-trial , https://serato.com/dj/pro/downloads/5.0.0/releasenotes . Configuration exacte (RAM, version de Windows) : **non vérifié**, la page ne la restitue pas |

**Practice Mode (mixer sans contrôleur)**

| Question | Réponse | Preuve et URL |
|---|---|---|
| Qu’est-ce que c’est ? | « Version gratuite et basique de Serato DJ Pro » qui ne demande pas de matériel DJ | Lu : https://serato.com/campaign/play-for-pro (FAQ) |
| Licence ? | Aucune : « anyone can download and use Serato DJ Pro in Practice Mode without a license or hardware connected » | Lu : https://serato.com/dj/pro/downloads/2.0.0 |
| Combien de platines ? | **2** platines virtuelles (remplace l’ancien « Offline Mode » à une platine) | Lu : https://serato.com/dj/pro/downloads/2.0.0 ; remplacement d’Offline Mode : lu via résumé de recherche (https://support.serato.com/hc/en-us/articles/360001274635-Practice-mode, page 403) |
| Crossfader ? | **Oui, à l’écran** (« onscreen crossfader »). Shift + glisser = réglage fin, Ctrl (Commande) + clic = remise à zéro | Lu : https://serato.com/dj/pro/downloads/2.0.0 ; modificateurs de souris : lu via résumé de recherche (manuel Serato DJ Lite) |
| Mixette (EQ, faders de voie, gain) ? | **Non vérifié.** Les pages lues ne parlent que du crossfader. Seule l’extension « Serato Play » (Suite) documente des raccourcis d’EQ, filtre et crossfader | Lu via résumé de recherche : https://support.serato.com/hc/en-us/articles/360001274856-Serato-Play |
| Que peut-on faire ? | Cues et boucles, sync avec le curseur de pitch à l’écran ou l’ajustement de BPM, accès aux crates et à la bibliothèque iTunes | Lu : https://serato.com/dj/pro/downloads/2.0.0 (notes de la 2.0.0, anciennes : à revérifier en 5.2) |
| Ce qui ne marche pas | Pas d’enregistrement ; le sampler ne fonctionne pas en Practice Mode (Lite) ; pas de pré-écoute casque (source de 2018, non ouverte) | Enregistrement : lu : https://serato.com/dj/pro et https://serato.com/campaign/play-for-pro . Sampler : lu via résumé de recherche (https://support.serato.com/hc/en-us/articles/360000067635-Main-Screen-Overview). Casque : non vérifié |
| Disponible dans Lite ? | Oui : « Mix with nothing but your laptop in Practice Mode. No controller needed. » | Lu : https://serato.com/dj-lite |
| Chargement des morceaux | Glisser-déposer ou Maj + flèche gauche (platine 1) / Maj + flèche droite (platine 2) | Lu via résumé de recherche : https://support.serato.com/hc/en-us/articles/360000067635-Main-Screen-Overview (Lite) |

### A2. rekordbox

| Fait | Valeur | Preuve et URL |
|---|---|---|
| Version actuelle | **rekordbox 7.3.0**, datée **2026.12.03** | Lu : https://rekordbox.com/en/download/ |
| Configuration | Windows 11 ou 10 ; macOS Tahoe 26, Sequoia 15, Sonoma 14, Ventura 13 ; Mac Apple M1 ou plus récent ; Windows : Intel Core Ultra/i9/i7/i5/i3 ou AMD Ryzen série 1000+, AVX2 requis ; 8 Go de RAM minimum (16 Go pour STEMS) ; 2 Go libres ; écran 1280 × 768 ; formats ALAC, FLAC, WAV, AIFF, MP3, AAC | Lu : https://rekordbox.com/en/download/ |
| Plans | Free, Core, Creative, Professional, avec « Cloud Option » en plus pour Free, Core et Creative | Lu : https://rekordbox.com/en/plan/ et https://rekordbox.com/fr/plan/ |
| Prix (USD, facturation annuelle, équivalent mensuel) | Free 0 ; Free + Cloud 9 ; Core 10 (120 par an) ; Core + Cloud 19 ; Creative 15 (180 par an) ; Creative + Cloud 23 ; Professional 30 (360 par an, 5 To Dropbox inclus). Facturation mensuelle : Core 12, Creative 18, Professional 36 | Lu : https://rekordbox.com/en/plan/ |
| Prix en euros | La page affiche des dollars et indique que la devise locale apparaît au panier : **non vérifié** | https://rekordbox.com/fr/plan/ |
| Essai | 30 jours (fonctions presque toutes disponibles sauf certaines fonctions cloud), puis retour automatique au plan Free ; l’essai ne s’utilise qu’une fois | Lu : https://rekordbox.com/en/support/faq/rekordbox7/ ; https://cdn.rekordbox.com/files/20260409151246/rekordbox7.2.14_introduction_EN.pdf |
| Modes | **EXPORT** (préparer la bibliothèque, exporter vers clé USB, PRO DJ LINK) et **PERFORMANCE** (mixer avec jusqu’à 4 platines, 16 samplers, effets) | Lu : https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf (pages 62 et 127) et le guide d’introduction ci-dessus |
| Mode Performance sans matériel | La page des plans annonce « Operate with mouse and keyboard » (le DECK se commande à la souris, au clavier, au pavé ou à l’écran tactile) sans restriction de plan apparente. La FAQ v7 précise que le **contrôle par un équipement DJ** et l’**enregistrement avec un équipement DJ** exigent un abonnement (Core ou plus) ou un appareil « Hardware Unlock » | Lu : https://rekordbox.com/en/plan/ ; https://rekordbox.com/en/support/faq/rekordbox7/ . La FAQ v6 (ancienne) disait : sans abonnement, on peut mixer à l’ordinateur mais pas piloter par un équipement : https://www.rekordbox.com/en/support/faq/plans/ |
| Enregistrement en Free sans matériel | **Contradictoire** : la page des plans liste « record and share DJ mixes » pour tous les plans, la FAQ v6 dit que l’enregistrement est indisponible en Free, le manuel dit « Depending on your subscription plan or the DJ equipment connected… you may not be able to record ». **Non vérifié** : à tester sur un Free réel | Mêmes URL que ci-dessus |
| Limites du plan Free (FAQ v7) | Vidéo avec messages d’avertissement ; Cloud Library Sync limité à 20 morceaux ; RMX EFFECTS et MIX POINT LINK verrouillés avec un appareil MIDI/HID ; STEMS non pilotable au clavier | Lu : https://rekordbox.com/en/support/faq/plans-7/ |
| Core et au-delà | Core : branchement d’un équipement DJ. Creative : en plus mode EDIT, cloud complet, RMX EFFECTS, Lyric, vidéo, détection des voix. Professional : en plus sauvegarde de la bibliothèque et stockage Dropbox (page de la v6, à revalider pour la v7) | Lu : https://www.rekordbox.com/en/support/faq/plans/ (v6) et https://rekordbox.com/en/plan/ |
| Hardware Unlock | Brancher un appareil compatible débloque le contrôle du mode Performance, l’enregistrement, MIDI LEARN, SAMPLE SCRATCH sans abonnement ; liste « à jour de novembre 2026 » | Lu : https://rekordbox.com/en/support/faq/rekordbox7/ |
| Interface en français | Le guide d’introduction FR montre des menus traduits (« [Fichier] », « [Préférences] », « [Importer] », « [Contenu supplémentaire] ») mais garde [BPM], [Collection], [EXPORT], [PERFORMANCE] en anglais. Le **manuel complet n’est qu’en anglais** ; les libellés français de Beat Sync, Master Tempo, Quantize, etc. : **non vérifié** | Lu : https://cdn.rekordbox.com/files/20260409151336/rekordbox7.2.14_introduction_FR.pdf ; liste des manuels : https://rekordbox.com/fr/download/ |

### A3. Contrôleurs d’entrée de gamme compatibles avec les deux

| Fait | Preuve et URL |
|---|---|
| La page produit Pioneer DJ du **DDJ-FLX4** annonce : « You can use the DJ software rekordbox, djay, Serato DJ Lite and Traktor Play for free ». Pas de prix ni de licence fournie lisibles sur la page | Lu : https://www.pioneerdj.com/en/product/controller/ddj-flx4/black/overview/ |
| Serato : le FLX4 est listé avec le badge Serato DJ Lite ; la page de campagne Serato dit que Lite est débloqué gratuitement par le contrôleur et que Pro se prend ensuite (un mois offert, puis 11,99 USD par mois) | Lu : https://serato.com/dj/hardware , https://serato.com/campaign/flx4 |
| rekordbox : DDJ-FLX4, DDJ-200, DDJ-FLX2 et DDJ-GRV6 figurent dans la liste « Hardware Unlock » des contrôleurs. Les cases « applicable » par fonction n’ont pas pu être lues | Lu : https://rekordbox.com/en/support/hardware-unlock |
| Prix du FLX4 et disponibilité : **non vérifié** | |

---

## B. Fonctions et noms exacts

Légende : « R » = rekordbox 7.3.0 (manuel EN, https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf, numéros de page du manuel). « S » = Serato DJ Pro 5.2.0 (les noms viennent surtout de pages support lues via résumés, la version 5 a changé la gestion de la grille).

### B1. Sync, tonalité de lecture, quantize, slip, pitch

| Sujet | Serato DJ Pro | rekordbox |
|---|---|---|
| Sync | Bouton **Sync**. Deux modes à choisir dans Setup > DJ Preferences : **Simple Sync** (sans grille, aligne le BPM et les transitoires les plus proches) et **Smart Sync** (utilise les grilles, aligne grille, tempo et position de mesure). **Smart Sync est réservé à Pro** | Bouton **[BEAT SYNC]** sur chaque platine et bouton **[MASTER]** pour désigner la platine maître. Il faut d’abord analyser le morceau. Sync à vitesse égale, double ou moitié : boutons **[x 1] [x 2] [x 1/2]** (R p. 169-170) |
| Preuves | Lu via résumé : https://support.serato.com/hc/en-us/articles/203056994-SYNC-with-Serato-DJ , https://support.serato.com/hc/en-us/articles/227627088-Smart-Sync-Using-Beatgrids , https://support.serato.com/hc/en-us/articles/226378287-Simple-Sync-No-Beatgrids . Smart Sync en Pro seulement : lu : https://serato.com/dj/pro | Lu (manuel) |
| Tonalité préservée | **Keylock** (nom dans les raccourcis). « Enabling Keylock means the song will maintain its key (pitch) when the tempo is changed » | **Master Tempo**, bouton **[MT]** sur le platter : la hauteur ne change pas quand on change la vitesse ; le son est retraité numériquement (R p. 156) |
| Preuves | Lu : https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/ (nom) ; définition : lu via résumé (page « Software Overview Serato DJ Pro 4.0 », https://support.serato.com/hc/en-us/articles/14173738028175-Software-Overview-Serato-DJ-Pro-4-0) | Lu (manuel) |
| Quantize | **Quantize** : les points sont calés sur la grille quand on les pose, les déclenchements restent dans le temps. **Réservé à Pro** (Lite : non) | **[Q]** dans le panneau JOG, par platine, s’allume en rouge. Les cues et boucles se posent sur le temps le plus proche. Avec des fractions de temps (1/16 à 1/2), le BEAT SYNC est désactivé (R p. 160) |
| Preuves | Lu : https://serato.com/dj-lite ; définition : résumé de recherche (page produit Serato) | Lu (manuel) |
| Slip | **Slip Mode** : on peut scratcher, boucler, déclencher des cues, puis la lecture revient là où elle aurait été | **[SLIP]** dans le panneau JOG, par platine : active sur hot cue, scratch, pause, boucles, reverse ; la lecture continue en arrière-plan (R p. 168) |
| Preuves | Résumé de recherche (produit Serato) : non vérifié dans le manuel | Lu (manuel) |
| Plage du pitch | Plages de 8 %, 16 %, 50 % et 100 % citées dans un tableau de correspondance matériel (donc dépendantes du contrôleur) ; **non vérifié** pour le logiciel seul | **Tempo Range** : **±6, ±10, ±16, WIDE** ; la valeur « WIDE » varie par pas de 0,5 % (R p. 156). Valeur par défaut : non vérifiée |
| Preuves | Lu via résumé : https://support.serato.com/hc/en-us/articles/10173688377103 | Lu (manuel) |
| Nudge | **Pitch bend** : touches T/G (ralentir) et Y/H (accélérer) | **Pitch bend** : maintenir le bouton sur le platter ; touches « Pitch Bend + / - » (voir E) |
| Hauteur après changement de BPM | Keylock désactivé : la tonalité change | Master Tempo désactivé : l’affichage de la tonalité change aussi quand le BPM change avec BEAT SYNC (R p. 130) |
| Décaler la tonalité volontairement | Extension Pitch ’n Time DJ (Suite seulement) | **[KEY SYNC]**, **[KEY SHIFT]** (pad, de -12 à +12), **[SEMITONE UP/DOWN]**, **[KEY RESET]** (R p. 171-172). Plan requis : non vérifié |

### B2. Grille de beats et analyse

| Sujet | Serato DJ Pro | rekordbox |
|---|---|---|
| Analyse | Dans le lecteur hors ligne, option « set beat grids » (à côté de « set auto tempo »). Version 5 : nouveau moteur **Lucid Beatgrids**, reconnaît changements de tempo, batterie jouée, intros et outros complexes ; les anciens morceaux doivent être réanalysés pour en profiter (presse, non officiel) | Analyse automatique à l’import (**Preferences > Analysis > Track Analysis > Auto Analysis**) ; éléments analysés au choix : **BPM / Grid, KEY, Phrase, Vocal** ; modes **Normal, Dynamic, Auto** ; option « Use high precision BeatGrid analysis » ; cue posé automatiquement au premier temps (« Set to 1.1Bars ») (R p. 14) |
| Preuves | Notes 5.0.0 lues : https://serato.com/dj/pro/downloads/5.0.0/releasenotes ; blog 2013 lu : https://serato.com/latest/blog/16797/pro-tips-beatgrids-in-serato-dj ; réanalyse : résumé, non vérifié | Lu (manuel) |
| Corriger la grille | Bouton **Edit Grid** (n’apparaît qu’avec Smart Sync ou Simple Sync avec « Snap to Beatgrid » activé). Blog de 2013 : Alt + Espace ouvre l’édition, Suppr efface la grille, Alt + X ou Alt + clic pose le premier temps (**à revérifier en v5, l’édition a changé**). Version 5 : **Set Grid Start** (déplace le premier temps fort en gardant la grille), **Set Beat** / **Set Bar** (marqueurs de tempo au niveau du temps ou de la mesure), **BPM Resolution** (Bar ou Beat), notion de **Warp Marker** et **Beatgrid Mode Fixed / Flexible** (notes 5.2.0). Raccourcis v5 : **non vérifié** | Panneau **[GRID EDIT]** (bouton de la platine) : on met en pause, on fait glisser l’onde pour aligner la ligne blanche sur le temps, puis on décale toute la grille ; « Set the nearest grid position to [1.1Bars] » ; décalage de 1 ms ou 3 ms ; **TAP** pour fixer le BPM ; BPM manuel ; doubler ou diviser le BPM ; métronome ; **Analysis Lock** pour qu’une grille corrigée ne soit pas écrasée (R p. 141-142, 158-159) |
| Preuves | https://support.serato.com/hc/en-us/articles/202856014-Beatgrids-in-Serato-DJ (résumé), https://serato.com/dj/pro/downloads/5.0.0/releasenotes , https://serato.com/dj/pro/downloads/5.2.0 (lus) | Lu (manuel) |
| Raccourcis grille | Non vérifiés pour la v5 | Par défaut (« Performance 1 », platine 1 / 2) : Adjust beatgrid to playback position = alt+3 / alt+8 ; Fine shift Beatgrid right = alt+4 / alt+9 ; left = alt+2 / alt+7 ; Expand beat intervals = alt+E / alt+I ; Shrink = alt+W / alt+U ; Show Grid Panel = alt+G / alt+; (PDF raccourcis) |

### B3. Points de repère, boucles

| Sujet | Serato DJ Pro | rekordbox |
|---|---|---|
| Cue points / Hot cues | Pro : **jusqu’à 8 points de repère** et **Cue Loops** (cue + boucle sur un pad, nouveau en 5.0). Lite : moins (raccourcis 1 à 4 et 6 à 9 pour Lite ; 1 à 5 et 6 à 0 pour Pro) | **Hot Cues : jusqu’à 16 par morceau (A à P)** ; clic droit sur un hot cue pour le commenter ou changer sa couleur ; « Convert Memory Cues to Hot Cues » ; « Sort Hot Cues by Time » (R p. 165-167) |
| Preuves | Lu : https://serato.com/dj-lite , https://serato.com/dj/pro . Lite 4 repères : lu via résumé, https://support.serato.com/hc/en-us/articles/360000067035-Getting-Started | Lu (manuel) |
| Memory cues | Pas d’équivalent nommé trouvé | **Memory cue** : repères sauvegardés pour les lecteurs CDJ/XDJ, **10 par morceau**, dans le mode pad **[MEMORY CUE]** (R p. 162) |
| Cue de travail | Cue temporaire (touches I / K) | **[CUE]** : un seul point de cue par platine ; « Back Cue », « Cue Point Sampler » (maintenir), « Real-Time Cue » via **[IN]** (R p. 161-162) |
| Boucles | Boucle manuelle, **Auto Loop** (tailles 1/8 à 16 temps sur certains contrôleurs), **Loop Roll** (boucle tant qu’on maintient), **Saved Loops** (8 par morceau). Raccourcis : Auto Loop Alt + 1 à 5 / 6 à 0, Loop Roll Ctrl + Alt + 1 à 5 / 6 à 0 | **Auto Beat Loop** (bouton **[AU]**, longueur par **[<] [>]**), boucle manuelle (**[MA]**, **[IN]**, **[OUT]**, **[RELOOP]** / **[EXIT]**), mode pad **[BEAT LOOP]**, boucles sauvegardées (10 par morceau, dans MEMORY CUE), « Hot Cue Loop ». **« Loop Roll » : aucune occurrence dans le manuel 7.3.0** (R p. 163-165) |
| Preuves | Résumé : https://support.serato.com/hc/en-us/articles/10173705065871 ; raccourcis lus : https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/ | Lu (manuel) |

### B4. Tonalité : notation affichée

| Logiciel | Options | Où | Preuve |
|---|---|---|---|
| Serato | **Camelot, Open Key, Musical Key** ou **Original Tag** (la clé telle qu’écrite dans le fichier) ; un seul format pour toute la bibliothèque. La clé est enregistrée dans les tags ; Camelot n’est qu’un affichage | Setup, onglet « Library + Display » (emplacement lu via résumé, **non vérifié** en v5.2) | Lu : https://serato.com/latest/blog/18396/learn-serato-key-detection-and-display (2015, version 1.8, menu non précisé) ; emplacement : résumé de recherche |
| rekordbox | **Classic** (noms de notes) ou **Alphanumeric** (« 1A », « 2A »…) ; option « Display key information on the database » = affichage tel qu’enregistré dans le morceau. Le manuel ne dit pas que « Alphanumeric » est exactement la notation Camelot : **non vérifié** | **Preferences > View > Display Type > Key display format** | Lu (manuel p. 69, 130, et page des préférences) |

### B5. Bibliothèque

| Sujet | Serato DJ Pro | rekordbox |
|---|---|---|
| Organisation | **Crates** et **Subcrates** (glisser un crate dans un autre ; option « include subcrate tracks ») ; **Smart Crates** (se remplissent d’après des mots-clés sur les tags). Lite gère aussi les crates | **[Collection]** (tout), **[Playlists]** (dossiers et listes), **Intelligent Playlists** (règles : =, ≠, >, < sur BPM, tonalité, etc.), **Related Tracks**, **Track Suggestion**, **Playlist Palette** (R p. 14-60) |
| Preuves | Lu via résumé : https://support.serato.com/hc/en-us/articles/227561407 , https://support.serato.com/hc/en-us/articles/203021384-How-to-use-Smart-Crates | Lu (manuel p. 31-60) |
| Notes et tags | Colonnes de tags standards (pas de « My Tag » trouvé) ; couleurs : non vérifié | **Rating** (étoiles), **Color**, **Comment**, **My Tag** (catégories et étiquettes que l’on crée, utilisables comme filtre), filtres par BPM, KEY, RATING, COLOR (R p. 74, 29-31) |

### B6. Enregistrement, historique, exports

| Sujet | Serato DJ Pro | rekordbox |
|---|---|---|
| Enregistrer son mix | Bouton **REC** en haut de l’écran ; source **Mix** ; dossier d’enregistrement réglable (**REC Location**) ; **ne pas oublier d’enregistrer** (sinon fichier temporaire effacé). **Pro requis**, indisponible en Practice Mode et avec du streaming | Panneau **Recording** (bouton dans la section globale) ; source **[Master Out]** pour le mixeur interne ; fichier **WAV** ; arrêt automatique après 20 secondes de silence ; la FAQ v7 dit qu’il faut un abonnement ou un Hardware Unlock pour enregistrer avec un équipement (voir A2) ; pas d’enregistrement des morceaux en streaming (R p. 180) |
| Preuves | Lu : https://serato.com/latest/blog/20326/recording-your-sets-with-serato-dj (2017) ; chemin par défaut et limite de 2 Go : lu via résumé (https://support.serato.com/hc/en-us/articles/202304734-Recording-Your-Set-with-Serato-DJ) ; Pro et Practice Mode : lu : https://serato.com/dj/pro | Lu (manuel) |
| Historique | Panneau **History** (sessions par date, y compris en Lite) | **[Histories]** : un morceau joué plus d’une minute en PERFORMANCE est consigné dans « HISTORY aaaa-mm-jj » (R p. 19). Vide pour une session à la souris : non vérifié |
| Export de l’historique | Formats **.txt, .csv, .m3u** (et « Serato Playlists » en ligne) selon un blog Serato de **2014** : à revérifier en 5.2. Les tracks insérés manuellement n’apparaissent pas dans un .m3u (résumé) | Pas d’export direct d’un historique trouvé : clic droit sur l’historique pour le copier dans une playlist ; la playlist s’exporte en **.txt** ou **.m3u8** (clic droit sur la playlist > « Export a playlist to a file ») (R p. 19, 39) |
| Preuves | Lu : https://serato.com/latest/blog/17233/pro-tips-serato-dj-playlists ; https://serato.com/latest/blog/17729/learn-history (n’évoque que « Serato Playlists ») | Lu (manuel) |

### B7. Export de la collection rekordbox en XML

**Commande** : menu **File > Export Collection in xml format** (libellé dans le manuel : « [Export Collection in xml format] » ; « exporte toutes les informations des playlists de la bibliothèque rekordbox, soit [Collection], [Playlists], etc., et toutes les informations des morceaux de ces playlists, en un seul fichier XML ». Les morceaux d’un autre ordinateur ou mobile avec Cloud Library Sync ne sont pas exportés) (R p. 254 du manuel 7.3.0).

**Option liée** : *Preferences > Advanced > Database > rekordbox xml > « Export BeatGrid information »* : sans elle, la grille (balises TEMPO) n’est pas écrite (R p. 247).

**Spécification officielle** : https://cdn.rekordbox.com/files/20200410160904/xml_format_list.pdf (une page, liée depuis https://rekordbox.com/en/support/developer/). Le texte du PDF est partiellement illisible à l’extraction (colonne de droite codée), donc la structure ci-dessous est recoupée avec la documentation tierce https://pyrekordbox.readthedocs.io/en/stable/formats/xml.html , qui s’appuie sur ce PDF.

Structure :

- Racine **`DJ_PLAYLISTS`** (`Version`, ex. « 1.0.0 »).
  - **`PRODUCT`** : `Name`, `Version`, `Company`.
  - **`COLLECTION`** (`Entries` = nombre de TRACK).
    - **`TRACK`** : attributs `TrackID`, `Name`, `Artist`, `Composer`, `Album`, `Grouping`, `Genre`, `Kind`, `Size`, `TotalTime` (secondes entières), `DiscNumber`, `TrackNumber`, `Year`, `AverageBpm`, `DateModified`, `DateAdded` (aaaa-mm-jj), `BitRate`, `SampleRate`, `Comments`, `PlayCount`, `LastPlayed`, `Rating`, `Location`, `Remixer`, `Tonality`, `Label`, `Mix`, `Colour`. Le PDF dit que **`Location` est indispensable** pour chaque morceau.
      - **`TEMPO`** (un ou plusieurs, grille) : `Inizio` (début, secondes), `Bpm`, `Metro` (ex. « 4/4 »), `Battito` (numéro du temps dans la mesure, 1 à 4 en 4/4).
      - **`POSITION_MARK`** (un ou plusieurs) : `Name`, `Type` (0 Cue, 1 Fade-In, 2 Fade-Out, 3 Load, 4 Loop), `Start`, `End` (secondes), `Num` (hot cue A = 0, B = 1, C = 2…, **memory cue = -1**).
  - **`PLAYLISTS`** contenant des **`NODE`** : `Type="0"` dossier (`Name`, `Count`), `Type="1"` playlist (`Name`, `Entries`, `KeyType` 0 = TrackID, 1 = Location) ; les membres sont des `<TRACK Key="…"/>`.
- Encodage UTF-8, entités XML échappées ; `Location` est une URI du type `file://localhost/C:/Music/NOISE.wav` (espaces en `%20`).
- Valeurs de `Rating` : 0, 51, 102, 153, 204, 255 pour 0 à 5 étoiles ; `Colour` en RGB sur 3 octets (source tierce : pyrekordbox ; le PDF officiel contient bien une ligne `Rating` en étoiles et une liste de couleurs).

Exemple tiré de la documentation (rekordbox 5.4.3, donc ancien) :

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<DJ_PLAYLISTS Version="1.0.0">
<PRODUCT Name="rekordbox" Version="5.4.3" Company="Pioneer DJ"/>
<COLLECTION Entries="1">
<TRACK TrackID="1" Name="NOISE" Artist="" Kind="WAV File" Size="1382226"
TotalTime="5" AverageBpm="0.00" DateAdded="2017-09-07" Rating="0"
Location="file://localhost/C:/Music/NOISE.wav" Tonality="" Colour="FF0000">
<TEMPO Inizio="0.232" Bpm="172.00" Metro="4/4" Battito="1"/>
<POSITION_MARK Name="" Type="0" Start="0.232" Num="-1"/>
</TRACK>
</COLLECTION>
<PLAYLISTS>
<NODE Type="0" Name="ROOT" Count="1">
<NODE Name="Favourites" Type="1" KeyType="0" Entries="1">
<TRACK Key="1"/>
</NODE>
</NODE>
</PLAYLISTS>
</DJ_PLAYLISTS>
```

À signaler pour la conception :

- **Non vérifié** : aucun export réel de rekordbox 7.3.0 n’a été ouvert. Formats exacts de `Tonality` (selon « Classic » ou « Alphanumeric » ?), de `Colour`, de `Rating` et présence d’attributs plus récents à contrôler sur un vrai fichier fourni par l’utilisateur.
- Les attributs de couleur des repères (`Red`, `Green`, `Blue` sur `POSITION_MARK`) ne sont pas documentés dans les sources lues.
- rekordbox peut aussi **importer** un XML (« rekordbox xml » dans le Media Browser) : le fichier est donc relu par le logiciel lui-même (R p. 19, 46).
- **Serato** : aucun export de bibliothèque lisible trouvé dans les sources officielles. Les crates et les marqueurs sont stockés dans le dossier `_Serato_` ; leur format (binaire) n’est pas documenté par Serato dans ce qui a été lu : **non vérifié**, ne pas en faire une fonctionnalité sans source. Les seuls formats lisibles : historique en .txt/.csv/.m3u (voir B6), et, pour les playlists, l’import .m3u (nouveauté 5.0, https://serato.com/dj/pro/downloads/5.0.0/releasenotes ).

### B8. Raccourcis clavier utiles sans contrôleur

#### rekordbox (source officielle, version du PDF : 7.0.5 ; le manuel 7.3.0 renvoie à ce même PDF)

URL : https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf (lu en local, tableaux relus sur images). Les raccourcis sont **réservés au mode Performance** (le mode Export a ses propres réglages), personnalisables dans **Preferences > Keyboard** et exportables en fichier. « ctrl/command » = Ctrl sous Windows, Commande sous Mac ; « alt/option » = Alt ou Option.

**Préréglage « Performance 1 »** (platine 1 / platine 2) :

| Fonction | Platine 1 | Platine 2 |
|---|---|---|
| Charger sur la platine | maj + ← | maj + → |
| Lecture / pause | Z | N |
| Cue | A | H |
| Retour au début du morceau | maj + A | maj + H |
| BEAT SYNC | Q | Y |
| Beat Sync Master | maj + Q | maj + Y |
| Master Tempo | maj + 5 | maj + O |
| Pitch Bend + / - | E / W | I / U |
| Tempo + / - (moyen) | maj + E / maj + W | maj + I / maj + U |
| Slip Reverse | S | J |
| Set Memory Cue | maj + T | maj + P |
| Hot Cue A à D (pose) | 1 à 4 | 6 à 9 |
| Hot Cue A à D (efface) | ctrl/cmd + maj + 1 à 4 | ctrl/cmd + maj + 6 à 9 |
| Loop In / Loop Out / Exit-Reloop | D / F / G | K / L / ; |
| Auto Beat Loop ON/OFF | maj + F | maj + L |
| Boucle 1/2, 1, 2, 4, 8 temps | ctrl/cmd + 1 à 5 | ctrl/cmd + 6 à 9 puis 0 |
| Moitié / double de la boucle | maj + D / maj + G | maj + K / maj + : |
| Grille : caler sur la position de lecture | alt/option + 3 | alt/option + 8 |
| Enregistrement | ctrl/cmd + Entrée | |

**Préréglage « Performance 2 »** (platine 1 / platine 2) : lecture W / S ; cue I / K ; Master Tempo F5 / F10 ; Pitch Bend + Y / H, - T / G ; tempo petit pas R / F (plus) et E / D (moins) ; Reverse Q / A ; Slip Reverse U / J ; Hot Cue A à E : 1 à 5 / 6 à 0 ; charger : maj + ← / →.

**Ce qui n’y est pas** : aucun raccourci par défaut pour l’égaliseur, les faders de voie ou le crossfader n’a été lu dans ce PDF. Un raccourci « BEAT SYNC » existe dans Performance 1 mais n’apparaît pas dans le tableau de Performance 2 tel que lu. À régler dans **Preferences > Keyboard** si besoin.

Note de conception : le préréglage Performance 2 reprend la disposition de Serato (W/S pour lecture, I/K pour cue, F5/F10 pour Master Tempo/Keylock, T/Y pour le pitch bend). C’est une observation sur les deux tableaux, pas une affirmation des éditeurs.

#### Serato DJ Pro et Lite

- **Liste officielle (blog de Serato, 3 juillet 2020, clavier américain, Mac : Ctrl = Commande, Alt = Option)** : https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/ (lu). Platine gauche / droite :
  - Lecture / pause : **W / S** ; sens inverse : Q / A ; cue temporaire : I / K.
  - Poser ou rappeler un cue : **1 à 5 / 6 à 0** ; ajouter : Ctrl + 1 à 5 / 6 à 0 ; effacer : Ctrl + Maj + 1 à 5 / 6 à 0.
  - Charger : **Maj + ← / →** ; doubler la platine : Ctrl + Maj + ← / → ; éjecter : Maj + Alt + ← / → ; annuler un chargement : Ctrl + Z.
  - Boucle on/off : [ / ’ ; Autoloop : **Alt + 1 à 5 / 6 à 0** ; **Loop roll : Ctrl + Alt + 1 à 5 / 6 à 0** ; Reloop / sortie : Alt + [ / Alt + ’ ; Loop In : O / L ; Loop Out : P / ;.
  - **Pitch bend** - : T / G ; + : Y / H ; **Keylock : F5 / F10** ; Censor : U / J.
  - Samples 1 à 8 : Z X C V B N M , ; stop : Alt + même touche.
  - **Non couverts par cette page : Sync, crossfader, égaliseur.**
  - Option « playback keys use shift » : si elle est cochée dans Setup, les touches de lecture demandent Maj ou Verr. Maj.
- **Practice Mode** : lecture/pause **Espace** (platine gauche) et **Entrée** (platine droite), cues et boucles : lu : https://serato.com/dj/pro/downloads/2.0.0 (notes de 2018). **Aucune liste de raccourcis propre au Practice Mode** trouvée : « View Keys » dans le logiciel est l’endroit à regarder (non vérifié).
- **Serato Lite** : cues sur 1 à 4 et 6 à 9 ; Alt + W/S/Q/A pour charger le morceau suivant ou précédent : lu via résumé, https://support.serato.com/hc/en-us/articles/360000067035-Getting-Started
- **Serato Play** (extension, Suite) : raccourcis pour EQ, filtre et crossfader activables dans ses réglages, liste via « View Keys » : lu via résumé : https://support.serato.com/hc/en-us/articles/360001274856-Serato-Play
- **Les raccourcis de Sync et de crossfader par défaut ne sont pas clairement documentés** dans ce qui a pu être lu. Dire « non documenté » dans l’appli tant que ce n’est pas confirmé par la page support de la version 5.2.

---

## C. Table de correspondance « Serato DJ | rekordbox | ce que c’est »

| Serato DJ | rekordbox | Ce que c’est |
|---|---|---|
| Practice Mode | Mode PERFORMANCE sans contrôleur (souris et clavier) | Mixer sur l’ordinateur seul |
| Serato DJ Lite (gratuit) | Plan Free | Accès gratuit (le contenu diffère, voir A) |
| Serato DJ Pro (11,99 USD/mois ou 299 USD) | Plans Core / Creative / Professional (10 / 15 / 30 USD/mois en annuel) | Accès complet payant |
| Sync | **[BEAT SYNC]** | Caler tempo et temps sur l’autre platine |
| Simple Sync (sans grille) | pas d’équivalent nommé (BEAT SYNC exige une analyse) | Sync par transitoires, sans grille |
| Smart Sync (avec grille) | **[BEAT SYNC]** + **[MASTER]** | Sync par grille de beats |
| (pas de bouton « maître » trouvé) | **[MASTER]** | Platine de référence du tempo |
| Keylock | **Master Tempo [MT]** | Tempo change, hauteur conservée |
| Quantize | **[Q]** (Quantize) | Cales les cues et boucles sur la grille |
| Slip Mode | **[SLIP]** | La lecture continue en arrière-plan pendant scratch, boucle ou cue |
| Pitch bend (T/G, Y/H) | Pitch Bend (maintenir sur le platter) | Nudge : coup de pouce temporaire de vitesse |
| Plage de pitch (8, 16, 50, 100 % selon le matériel) | Tempo Range (±6, ±10, ±16, WIDE) | Étendue du curseur de tempo |
| Edit Grid, Set Grid Start, Set Beat / Set Bar (v5) | **[GRID EDIT]**, TAP, 1.1Bars | Corriger la grille de beats |
| Beatgrid Mode Fixed / Flexible, Warp Marker (v5) | grille avec plusieurs TEMPO, « Dynamic » à l’analyse | Grille à tempo variable |
| (analyse du lecteur hors ligne ; réanalyse) | Analyze Track, Analysis Lock | Analyse BPM, tonalité, grille |
| Cue points (jusqu’à 8 en Pro) | **Hot Cues (A à P, 16)** | Repères à déclencher |
| (pas d’équivalent trouvé) | **Memory Cue (10)** | Repères mémoire pour CDJ/XDJ |
| Cue Loop (v5) | Hot Cue Loop | Un pad = repère + boucle |
| Autoloop | Auto Beat Loop [AU] | Boucle de N temps |
| Loop Roll | (non trouvé dans le manuel) | Boucle temporaire tant qu’on maintient |
| Saved Loops (8) | boucles sauvegardées (10, dans MEMORY CUE) | Boucles rappelables |
| Crates / Subcrates | Playlists / dossiers | Rangement manuel |
| Smart Crates | **Intelligent Playlists** | Listes à règles |
| Key display : Camelot / Open Key / Musical / Original Tag | Key display format : Classic / Alphanumeric | Notation de la tonalité |
| (tags de couleur de la bibliothèque : non vérifié) | **My Tag**, Rating, Color | Étiquettes, notes, couleurs |
| REC (Pro) | Recording [Master Out] (WAV) | Enregistrer son mix |
| History (export .txt/.csv/.m3u, 2014) | [Histories] (copie en playlist, puis .txt ou .m3u8) | Historique des morceaux joués |
| (pas d’export de bibliothèque trouvé) | **Export Collection in xml format** | Export lisible de la collection |

---

## D. Repères musicaux sourcés pour la pédagogie

Avertissement de fond : les fourchettes de BPM ne sont **pas normées**. Les sources sérieuses se contentent de fourchettes larges ; les chiffres précis par sous-genre viennent de sites commerciaux (logiciel ou pool de morceaux). À présenter comme « ordres de grandeur » dans l’appli.

### D1. Fourchettes de BPM

| Genre | Fourchette trouvée | Source et nature |
|---|---|---|
| House (en général) | « typical tempo of 115 to 130 BPM » ; formes typiques entre 120 et 130 BPM | Wikipédia, lu : https://en.wikipedia.org/wiki/House_music (encyclopédie collaborative). Berklee donne 120 à 150 BPM pour « house » : https://www.berklee.edu/berklee-now/news/electronic-music-genres-a-guide-to-the-most-influential-styles (école, 2025) : écart notable, à ne pas reprendre tel quel |
| Deep house | « typiquement de 110 à 125 BPM » (une source citée : 120 à 125) ; « autour de 125 » selon un magazine de 2012 | Wikipédia, lu : https://en.wikipedia.org/wiki/Deep_house ; Digital DJ Pool (pool de morceaux payant, 2026), lu : https://digitaldjpool.com/blog/dj-bpm-guide/ |
| Tech house | **124 à 135** (« mid-tempo ») ; **125 à 130** ; 122 à 128 | Blog de Pioneer DJ (AlphaTheta), lu : https://blog.pioneerdj.com/?p=6295 (sans date) ; DJ.Studio (éditeur de logiciel), lu : https://dj.studio/blog/tempos-bpms-edm (3 avril 2026) ; Digital DJ Pool |
| Progressive house | **Non vérifié** : Wikipédia ne donne pas de tempo ; un résumé de recherche cite 124 à 132 sur des sites tiers non ouverts | Lu : https://en.wikipedia.org/wiki/Progressive_house (aucune valeur) |
| Electro house | **125 à 135** | Wikipédia, lu : https://en.wikipedia.org/wiki/Electro_house (cite le guide « Beat Explorers ») ; DJ.Studio, lu : https://dj.studio/blog/tempos-bpms-edm |
| Big room house | **126 à 132** | Wikipédia, lu : https://en.wikipedia.org/wiki/Big_room_house |
| Bass house | **Non vérifié** (aucune valeur dans les sources lues) | |
| Electro « breakbeat » / Detroit | **Non vérifié** : Wikipédia ne donne aucun tempo pour l’electro (https://en.wikipedia.org/wiki/Electro_(music)). Les fiches Beatport de morceaux d’Egyptian Lover et de Drexciya sont étiquetées entre environ 124 et 132 BPM, mais ce sont des métadonnées déposées par les labels, pas une définition (résumé de recherche, pages Beatport non ouvertes). « Breakbeat » en général : 110 à 150 (DJ.Studio, éditeur de logiciel) | https://dj.studio/blog/tempos-bpms-edm |

Pour l’appli : afficher le BPM réel des morceaux de l’utilisateur (colonne `AverageBpm`) plutôt qu’une fourchette « officielle » ; n’annoncer une fourchette que comme repère approximatif et sourcé.

### D2. Structure : phrases, intro, outro, breakdown, drop

| Fait | Source et nature |
|---|---|
| 4 temps = 1 mesure ; le compteur de phrase avance toutes les **8 mesures** ; « audible changes typically occur every 32 beats » ; la forme d’onde aide à repérer le début et la fin des phrases (breakdowns, montées) | DJ TechTools, 2014, lu : https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/ (site d’actualité DJ, pas un manuel) |
| « Beats are grouped into bars of four, and bars are grouped into phrases of eight » ; poser l’intro d’un morceau sur l’outro d’un autre ; lancer le nouveau morceau sur un changement de phrase | Digital DJ Tips, mis à jour le 2026-10-12, lu : https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/ (**site commercial** : cours payants et abonnement) |
| Pour la house, les événements de mixage (entrée du morceau suivant, échange des basses, pics d’effets) se calent sur des phrases de **8 ou 16 mesures** | Blog Pioneer DJ, lu : https://blog.pioneerdj.com/?p=6295 (éditeur du matériel, sans date) |
| Structure type : intro, montée, drop, breakdown, deuxième montée, deuxième drop, outro, chaque partie de **8, 16 ou 32 mesures** ; intro et outro DJ de **16 à 32 mesures** ; à 128 BPM, 8 mesures durent environ 15 s, 16 mesures environ 30 s, 32 mesures environ 1 min | Résumé de recherche d’après des guides de production (page tierce non ouverte) : **non vérifié**, à remplacer par une source ouverte. Le calcul de durée est arithmétique : 8 mesures × 4 temps × 60 / 128 = 15 s |
| Définition du breakdown : « reduced instrumentation, literally a break from the main musical material » ; l’intro d’un morceau électronique « is usually a drum beat » ; aucune longueur en mesures | Native Instruments, 2023, lu : https://www.native-instruments.com/blogs/blog/song-structure-101 (**blog d’éditeur** de logiciels, promotionnel) |
| Big room : longues montées suivies d’un « drop » de style electro avec kick à quatre temps (balises « citation needed » sur la page) | Wikipédia, lu : https://en.wikipedia.org/wiki/Big_room_house |
| Le « drop » n’est défini dans aucune des sources ouvertes : **non vérifié** | |

### D3. Tonalités : notation 1A à 12B et compatibilité

| Fait | Source et nature |
|---|---|
| Règles (à partir de 8A) : même clé (8A), un numéro de plus ou de moins avec la même lettre (7A, 9A), même numéro avec l’autre lettre (8B) ; « Energy Boost » avancé : +2 avec la même lettre (8A vers 10A), à utiliser avec modération. A = mineur, B = majeur ; 8A = la mineur, 8B = do majeur (corrigé le 2026-12-05 : la première lecture inversait la roue) ; ce sont des points de départ, pas une garantie | Mixed In Key (éditeur de l’analyseur qui a créé la notation), lu : https://mixedinkey.com/workflows/how-to-use-the-camelot-wheel/ (sans date) et https://mixedinkey.com/wiki/harmonic-mixing-explained-everything-you-need-to-know/ (mis à jour le 2026-10-06) |
| La liste complète 1A à 12B n’est pas donnée sur ces pages : **non vérifié** (12 numéros, lettres A et B, convention de l’horloge) | |
| Décalage de tonalité sans verrouillage : « every time you add or subtract 6% of a tune’s tempo, you move up or down one semitone » ; exemple d’un morceau en do ramené de 6 % qui passe en si | Digital DJ Tips, « Beginners’ Guide To Keylocking », lu : https://www.digitaldjtips.com/keylocking-dj-beginners/ (dernière mise à jour 2018, **site commercial**) |
| Valeur exacte : un demi-ton vaut un rapport de 2^(1/12), soit 5,946 % de variation de vitesse ; « 6 % » est l’arrondi usuel | Calcul (non une source) ; un résumé de recherche cite aussi 5,95 % (source non ouverte) |
| Le verrouillage de tonalité (Keylock, Master Tempo) fonctionne mieux près du tempo d’origine (environ ±6 %) et peut dégrader le son plus on s’éloigne | Digital DJ Tips (même page) ; pour rekordbox, le manuel dit que le son peut changer car il est retraité numériquement (R p. 156) |

### D4. Technique : échange des basses, niveaux, phrasé

| Fait | Source et nature |
|---|---|
| **Bass swap** : baisser complètement le grave de la piste entrante avant de la lancer, puis échanger les graves en début de phrase (« Four bars into the eight-bar transition, swap them over ») ; deux lignes de basse en même temps donnent un son boueux | Digital DJ Tips, « Why Your DJ Mixes Sound Muddy » (mis à jour le 2026-11-06) et « Only Five DJ Transitions » (2026-10-12), lus : https://www.digitaldjtips.com/why-your-dj-mixes-sound-muddy/ , https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/ (**site commercial**) |
| Idée ancienne et reconnue : couper autant que possible les graves de la piste A pour laisser la place à la basse de B | DJ TechTools, « EQ Mixing: Critical Techniques and Theory », 2012, lu : https://djtechtools.com/2012/03/11/eq-critical-dj-techniques-theory/ |
| **Gain staging** : ajuster le gain de chaque voie pour que le niveau tourne autour de 0 dB (haut du vert) avec des pointes dans l’orange ; fader de voie à fond, monter le gain jusqu’avant le rouge ; « keep your channel faders out of the reds » ; garder de la marge sur le master, la salle pleine absorbe du son ; un maillon qui sature déforme même si les suivants ne saturent pas | DJ TechTools, « Gain Staging For DJs », 2015-10-11, lu : https://djtechtools.com/2015/10/11/gain-staging-for-djs-staying-out-of-the-red/ |
| Serato recommande aussi de ne pas pousser le gain master dans le rouge | Lu via résumé : https://support.serato.com/hc/en-us/articles/202538480-Gain-Structure-for-DJs |
| Dans rekordbox, le mixeur interne a un réglage de gain par voie (« Adjust the audio input level for each channel »), un indicateur de niveau avant le fader de voie et un **Auto Gain** issu de l’analyse (R p. 141, 147) | Lu (manuel) |
| Phrasé : lancer le morceau entrant sur un changement de phrase du morceau en cours ; les phrases courtes (hip-hop, pop : intros de 8 ou 16 temps) se rallongent avec une boucle | Digital DJ Tips (ci-dessus) ; boucle : résumé de recherche, **non vérifié** |

---

## E. Liste des pages et fichiers principaux lus

**Serato** (ouverts) : https://serato.com/dj/pricing , https://serato.com/dj/buy , https://serato.com/dj-lite , https://serato.com/dj/pro , https://serato.com/dj/pro/free-trial , https://serato.com/campaign/play-for-pro , https://serato.com/campaign/flx4 , https://serato.com/dj/hardware , https://serato.com/dj/pro/downloads/win , https://serato.com/dj/pro/downloads/5.0.0/releasenotes , https://serato.com/dj/pro/downloads/5.1.0 , https://serato.com/dj/pro/downloads/5.2.0 , https://serato.com/dj/pro/downloads/2.0.0 , https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/ , https://the-drop.serato.com/how-to/pro-tips-serato-dj-keyboard-shortcuts/ , https://serato.com/latest/blog/16797/pro-tips-beatgrids-in-serato-dj , https://serato.com/latest/blog/18396/learn-serato-key-detection-and-display , https://serato.com/latest/blog/17729/learn-history , https://serato.com/latest/blog/17233/pro-tips-serato-dj-playlists , https://serato.com/latest/blog/20326/recording-your-sets-with-serato-dj , https://serato.com/latest/blog/18235/serato-dj-is-multilingual .

**Serato, non ouvertes (403 en lecture automatique), connues seulement par résumé de recherche** : tout support.serato.com, dont Practice-mode (360001274635), Software Overview 4.0 (14173738028175), Simple/Smart Sync, Beatgrids, Gain Structure, Crates, Recording, History. Les manuels PDF de Serato (par exemple le manuel français, https://serato.com:443/downloads/files/147105/Serato+DJ+Pro+French+User+Manual.pdf) redirigent vers un CDN qui refuse aussi la lecture automatique. **Action recommandée pour l’utilisateur** : ouvrir à la main la page Practice mode, la page Sync Preferences et le manuel de Serato DJ Pro 5.x, et relever la liste des commandes disponibles en Practice Mode (égaliseur, gain, faders de voie, pitch, sync).

**rekordbox** (ouverts) : https://rekordbox.com/en/download/ , https://rekordbox.com/fr/download/ , https://rekordbox.com/en/plan/ , https://rekordbox.com/fr/plan/ , https://rekordbox.com/en/support/faq/rekordbox7/ , https://rekordbox.com/en/support/faq/plans-7/ , https://www.rekordbox.com/en/support/faq/plans/ (v6) , https://rekordbox.com/en/support/hardware-unlock , https://rekordbox.com/en/support/developer/ ; PDF lus en local : manuel 7.3.0 (https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf), raccourcis 7.0.5, guides d’introduction 7.2.14 (EN et FR), liste des formats XML (https://cdn.rekordbox.com/files/20200410160904/xml_format_list.pdf).

**Matériel** : https://www.pioneerdj.com/en/product/controller/ddj-flx4/black/overview/ .

**Tierces** : pyrekordbox (https://pyrekordbox.readthedocs.io/en/stable/formats/xml.html), Wikipédia, Berklee, DJ TechTools, Digital DJ Tips (commercial), DJ.Studio (commercial), Digital DJ Pool (commercial), Native Instruments (commercial), Mixed In Key.

## F. Liste des « non vérifié » à lever avant rédaction des leçons

1. Practice Mode de Serato : égaliseur, gain, faders de voie, sync, pitch disponibles à l’écran ? raccourcis ?
2. Enregistrement en rekordbox Free sans matériel (mixeur interne, [Master Out]).
3. Format exact des valeurs `Tonality`, `Colour`, `Rating` dans un export XML de rekordbox 7.3.0 ; correspondance exacte « Alphanumeric » et Camelot.
4. Raccourcis d’édition de grille de Serato DJ Pro 5.x (les raccourcis connus datent de 2013).
5. Plages de pitch de Serato DJ Pro dans le logiciel seul.
6. Export de l’historique de Serato en .csv, .txt, .m3u dans la version 5.2.
7. Prix en euros des deux logiciels.
8. Fourchettes de BPM de progressive house, bass house, electro Detroit ; définition sourcée du « drop ».
9. Libellés français dans rekordbox (hors menus) et dans Serato DJ Pro 5.x.
10. Date de sortie officielle de Serato DJ Pro 5.2.0 et de la 5.0.
