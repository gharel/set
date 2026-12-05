import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.4',
  niveau: 2,
  lot: 1,
  titre: 'Vérifier et corriger la grille',
  objectif: 'Reconnaître une grille de temps fausse et la corriger dans votre logiciel.',
  dureeMin: 12,
  notions: [
    'La grille de temps (beatgrid) est l’ensemble des lignes que le logiciel pose sur la forme d’onde pour marquer les temps. Sync, Quantize, les boucles et les cues s’appuient dessus.',
    'L’analyse automatique se trompe parfois. Trois cas courants :',
    '- la grille est décalée : les lignes tombent un peu avant ou après les grosses caisses ;',
    '- le BPM est le double ou la moitié du vrai tempo ;',
    '- le tempo du morceau varie, et une grille régulière finit par se désaligner.',
    'Comment vérifier : lancez le morceau, regardez si les lignes de la grille tombent sur le début de chaque grosse caisse, et écoutez-le avec le métronome du logiciel si vous en avez un. Contrôlez au début, au milieu et à la fin.',
    'Comment corriger :',
    '- décaler toute la grille, pour que le premier temps tombe sur le premier kick ;',
    '- corriger le BPM (le saisir, le taper, le doubler ou le diviser) ;',
    '- si le tempo varie, poser des marqueurs de tempo en plusieurs endroits.',
    'Une fois la grille bonne, protégez-la : sinon une nouvelle analyse peut l’écraser.',
    'Pourquoi c’est important : une grille juste rend Sync fiable. Une grille fausse fait croire au logiciel que deux morceaux sont calés quand l’oreille entend le contraire.',
  ],
  demo: {
    titre: 'Un décalage de 20 ms',
    description:
      'Deux morceaux au même tempo : B est d’abord décalée de 20 ms, ce qui s’entend comme deux coups très serrés. Puis les temps sont alignés. C’est ce que corrige une grille bien placée.',
    pistes: { A: 17, B: 18 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'lire', voie: 'B' },
      { temps: 0, action: 'decaler', voie: 'B', valeur: 20, libelle: 'Grille fausse : 20 ms de décalage' },
      { temps: 16, action: 'decaler', voie: 'B', valeur: 0, libelle: 'Grille corrigée : temps alignés' },
    ],
    dureeTemps: 32,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez le morceau sur une platine et regardez si la grille tombe sur les grosses caisses.' },
      {
        texte: 'Activez Smart Sync, ou Simple Sync avec « Snap to Beatgrid », pour faire apparaître le bouton d’édition.',
        detail: 'Sans cela, « Edit Grid » n’apparaît pas.',
      },
      { texte: 'Cliquez sur « Edit Grid ».' },
      {
        texte: 'Utilisez « Set Grid Start » pour déplacer le premier temps fort sur le premier kick, en gardant la grille.',
        detail: 'Les raccourcis clavier de Serato DJ Pro 5 pour éditer la grille ne sont pas vérifiés : à vérifier dans votre logiciel.',
      },
      {
        texte: 'Si le tempo varie, posez des marqueurs avec « Set Beat » (au niveau d’un temps) ou « Set Bar » (au niveau d’une mesure).',
        detail: '« BPM Resolution » (Bar ou Beat) règle la précision du tempo.',
      },
      { texte: 'Réécoutez au début, au milieu et à la fin du morceau.' },
    ],
    remarque:
      'La version 5 a changé l’édition de la grille : « Warp Marker » et « Beatgrid Mode » (Fixed ou Flexible) apparaissent dans les notes de la 5.2.0. Les anciens raccourcis (blog de 2013) ne sont pas à reprendre sans les vérifier. Pour que les anciens morceaux profitent du nouveau moteur Lucid Beatgrids, une nouvelle analyse est nécessaire (non officiel).',
    sources: [
      { titre: 'Serato DJ Pro 5.2.0 : notes de version', url: 'https://serato.com/dj/pro/downloads/5.2.0', date: '2026-12-05' },
      { titre: 'Serato DJ Pro 5.0.0 : notes de version (Lucid Beatgrids)', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes', date: '2026-12-05' },
      { titre: 'Serato : beatgrids (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/202856014-Beatgrids-in-Serato-DJ', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez le morceau sur une platine et mettez en pause sur le premier kick.' },
      {
        texte: 'Ouvrez le panneau « GRID EDIT » de la platine.',
        detail: 'Raccourci : Alt + G (platine 1), Alt + ; (platine 2). Préréglage « Performance 1 ».',
      },
      { texte: 'Faites glisser l’onde pour aligner la ligne blanche sur le temps.' },
      {
        texte: 'Décalez toute la grille avec « Set the nearest grid position to 1.1Bars ».',
        detail: 'Décalage de 1 ms ou de 3 ms par pas. Alt + 3 (platine 1) ou Alt + 8 (platine 2) cale la grille sur la position de lecture.',
      },
      {
        texte: 'Si le BPM est faux, utilisez « TAP » pour le taper, saisissez-le, ou doublez-le ou divisez-le.',
      },
      { texte: 'Activez le métronome pour vérifier à l’oreille.' },
      {
        texte: 'Activez « Analysis Lock » pour qu’une grille corrigée ne soit pas écrasée par une nouvelle analyse.',
      },
    ],
    remarque:
      'Pour un décalage fin : Alt + 4 (grille vers la droite) et Alt + 2 (vers la gauche) pour la platine 1 ; Alt + 9 et Alt + 7 pour la platine 2. « Dynamic » pendant l’analyse crée une grille à tempo variable.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais), GRID EDIT, pages 141 et 142, 158 et 159', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Les lignes de la grille tombent un peu avant les grosses caisses. Que faut-il faire ?',
      choix: [
        'Décaler toute la grille pour que le premier temps tombe sur le premier kick',
        'Changer de morceau',
        'Doubler le BPM',
      ],
      bonnes: [0],
      explication: 'La grille est décalée mais son tempo est juste : on déplace toute la grille d’un seul bloc.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Dans Serato DJ Pro, le bouton « Edit Grid » est toujours visible.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Faux. Il n’apparaît qu’avec Smart Sync, ou avec Simple Sync si « Snap to Beatgrid » est activé.',
    },
    {
      type: 'unique',
      enonce: 'À quoi sert « Analysis Lock » dans rekordbox ?',
      choix: [
        'À empêcher qu’une grille corrigée soit écrasée par une nouvelle analyse',
        'À verrouiller la tonalité',
        'À empêcher de charger le morceau',
      ],
      bonnes: [0],
      explication: 'Analysis Lock protège la grille que vous avez corrigée.',
    },
    {
      type: 'unique',
      enonce: 'Un morceau house affiche 63 BPM alors que vous le comptez à 126. Que faire ?',
      choix: ['Doubler le BPM', 'Diviser le BPM', 'Rien : c’est normal'],
      bonnes: [0],
      explication: 'Le logiciel a pris un temps sur deux. Les deux logiciels permettent de doubler ou de diviser le BPM.',
    },
    {
      type: 'ecoute',
      enonce: 'Au début de l’extrait, que remarquez-vous ?',
      choix: [
        'Un seul kick net',
        'Deux coups très serrés',
        'Un seul morceau joue',
      ],
      bonnes: [1],
      explication: 'B est décalée de 20 ms : on entend deux coups serrés. Après correction, les temps sont alignés et il ne reste qu’un kick.',
      demo: {
        titre: 'Un décalage de 20 ms',
        description: 'Deux morceaux : B est d’abord décalée de 20 ms, puis alignée.',
        pistes: { A: 17, B: 18 },
        reperesPhrase: false,
        actions: [
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 0, action: 'lire', voie: 'B' },
          { temps: 0, action: 'decaler', voie: 'B', valeur: 20 },
          { temps: 16, action: 'decaler', voie: 'B', valeur: 0 },
        ],
        dureeTemps: 32,
      },
    },
  ],
  erreurs: [
    'Vérifier la grille seulement au début du morceau : si le tempo varie, le décalage grandit plus loin.',
    'Doubler ou diviser le BPM sans écouter : vous risquez d’aggraver l’erreur.',
    'Corriger la grille puis la perdre à la prochaine analyse : protégez-la (Analysis Lock dans rekordbox).',
  ],
  sources: [
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    { titre: 'Serato DJ Pro 5.2.0 : notes de version', url: 'https://serato.com/dj/pro/downloads/5.2.0', date: '2026-12-05' },
  ],
};
