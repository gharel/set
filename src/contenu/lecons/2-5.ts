import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.5',
  niveau: 2,
  lot: 1,
  titre: 'Cue points et hot cues',
  objectif: 'Poser un repère sur le premier temps d’un morceau pour le lancer au bon moment, sans le chercher.',
  dureeMin: 10,
  notions: [
    'Un cue point est un repère dans un morceau : un endroit où vous pouvez revenir ou démarrer en un geste. Il y en a deux sortes.',
    '- Le cue de travail : un repère temporaire, que vous posez et rappelez avec le bouton cue de la platine. Dans rekordbox, il n’y en a qu’un par platine.',
    '- Les hot cues : des repères que le logiciel sauvegarde avec le morceau, chacun sur son bouton, à déclencher d’une touche. rekordbox en propose jusqu’à 16 par morceau (lettres A à P), Serato DJ Pro jusqu’à 8 ; Serato DJ Lite en propose moins.',
    'Où poser le premier hot cue ? Sur le premier temps (le « 1 ») de la première grosse caisse. Ensuite, vous lancez B sur ce repère, au bon moment, sans la chercher : il part pile sur le « 1 ». D’autres hot cues peuvent marquer un début de phrase, un breakdown ou un drop.',
    'Le Quantize cale les repères sur la grille : quand vous en posez un, il se place au temps le plus proche. C’est confortable, mais il faut une grille juste (leçon 2.4). Quantize est réservé à Serato DJ Pro ; dans rekordbox, c’est le bouton Q de chaque platine.',
    'rekordbox a aussi des memory cues (10 par morceau), pensés pour les lecteurs CDJ et XDJ, et Serato DJ Pro 5 des Cue Loops (un repère avec une boucle).',
    'Dans l’exercice, Quantize est désactivé : vous lancez B vous-même, sur le « 1 » de la mesure ou de la phrase de A.',
  ],
  schema: 'hot-cues',
  demo: {
    titre: 'Lancer B sur le « 1 » de la phrase',
    description:
      'A joue. Le texte annonce le début de la phrase suivante : B, arrêtée sur son hot cue 1, part exactement sur le « 1 ». Les deux kicks ne forment qu’un.',
    pistes: { A: 19, B: 20 },
    reperesPhrase: true,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 24, action: 'texte', libelle: 'B attend sur son hot cue 1. Préparez-vous : la prochaine phrase approche.' },
      { temps: 32, action: 'lire', voie: 'B', libelle: 'B part du hot cue 1, sur le « 1 »' },
      { temps: 32, action: 'texte', libelle: 'B part sur le « 1 » de la phrase : un seul rythme.' },
    ],
    dureeTemps: 64,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur une platine et lancez-le.' },
      {
        texte: 'Posez un hot cue sur le premier kick avec la touche 1 (platine gauche) ou 6 (platine droite).',
        detail: 'Poser ou rappeler : 1 à 5 à gauche, 6 à 0 à droite. Avec Serato DJ Lite : 1 à 4 et 6 à 9.',
      },
      {
        texte: 'Ajoutez d’autres repères avec Ctrl + 1 à 5 (gauche) ou Ctrl + 6 à 0 (droite).',
        detail: 'Pour effacer : Ctrl + Maj + 1 à 5 ou 6 à 0.',
      },
      { texte: 'Utilisez le cue temporaire avec I (platine gauche) ou K (platine droite).' },
      {
        texte: 'Activez « Quantize » si vous avez Serato DJ Pro.',
        detail: 'Quantize cale les repères sur la grille quand vous les posez. Réservé à Serato DJ Pro.',
      },
      { texte: 'Rappelez le hot cue : le morceau repart sur le « 1 » exact.' },
    ],
    remarque:
      'Serato DJ Pro propose jusqu’à 8 points de repère et, depuis la version 5.0, les Cue Loops. Les touches viennent de la liste officielle de 2020 (clavier américain). Le nom exact de l’interrupteur Quantize n’est pas détaillé dans nos sources.',
    sources: [
      { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/', date: '2020-07-03' },
      { titre: 'Serato DJ Pro : fonctions Pro (repères, Quantize)', url: 'https://serato.com/dj/pro', date: '2026-12-05' },
      { titre: 'Serato DJ Lite : fonctions', url: 'https://serato.com/dj-lite', date: '2026-12-05' },
      { titre: 'Serato DJ Pro 5.0.0 : notes de version (Cue Loops)', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez un morceau analysé sur une platine et mettez en pause sur le premier kick.' },
      {
        texte: 'Posez un hot cue avec la touche 1 (platine 1) ou 6 (platine 2) : c’est le « Hot Cue A ».',
        detail: 'Hot Cues A à D : 1 à 4 (platine 1), 6 à 9 (platine 2). Pour effacer : Ctrl/Cmd + Maj + la même touche. Préréglage « Performance 1 ».',
      },
      {
        texte: 'Faites un clic droit sur le hot cue pour le commenter ou changer sa couleur.',
      },
      {
        texte: 'Posez un memory cue avec Maj + T (platine 1) ou Maj + P (platine 2).',
        detail: 'Les memory cues servent aux lecteurs CDJ et XDJ : 10 par morceau.',
      },
      {
        texte: 'Activez « Q » (Quantize) de la platine : il s’allume en rouge.',
        detail: 'Les repères se posent alors sur le temps le plus proche. Avec des fractions de temps (1/16 à 1/2), BEAT SYNC est désactivé.',
      },
      { texte: 'Utilisez « CUE » (A pour la platine 1, H pour la platine 2) pour poser un repère de travail.' },
    ],
    remarque:
      'rekordbox propose jusqu’à 16 hot cues par morceau (A à P), et « Convert Memory Cues to Hot Cues » ou « Sort Hot Cues by Time » pour les ranger. Un « Hot Cue Loop » mêle repère et boucle.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais), pages 160 à 167', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  exercice: { id: 'lancer', niveau: 'moyen' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Combien de hot cues rekordbox propose-t-il par morceau ?',
      choix: ['4', '8', '16'],
      bonnes: [2],
      explication: 'rekordbox propose jusqu’à 16 hot cues par morceau, de A à P. Serato DJ Pro en propose jusqu’à 8.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Quantize est disponible dans Serato DJ Lite.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Faux. Quantize est réservé à Serato DJ Pro. Dans rekordbox, c’est le bouton Q de chaque platine.',
    },
    {
      type: 'unique',
      enonce: 'Où poser le premier hot cue d’un morceau house ?',
      choix: [
        'Sur le premier temps de la première grosse caisse',
        'N’importe où dans le morceau',
        'À la fin du morceau',
      ],
      bonnes: [0],
      explication: 'Posé sur le « 1 » de la première grosse caisse, il vous permet de lancer B pile sur le premier temps, sans la chercher.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Quantize cale un repère sur le temps le plus proche de la grille quand on le pose.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'Vrai. C’est pratique, à condition que la grille soit juste.',
    },
  ],
  erreurs: [
    'Poser le hot cue à l’oreille sans vérifier qu’il tombe pile sur la grosse caisse : B part avec un décalage.',
    'Activer Quantize avec une grille fausse : les repères se calent sur de mauvais temps.',
    'Confondre le cue de travail (temporaire) avec un hot cue (sauvegardé avec le morceau).',
  ],
  sources: [
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    { titre: 'Serato DJ Pro : fonctions Pro', url: 'https://serato.com/dj/pro', date: '2026-12-05' },
  ],
};
