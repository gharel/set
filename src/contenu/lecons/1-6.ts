import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.6',
  niveau: 1,
  lot: 1,
  titre: 'Les niveaux : gain, VU-mètres, rester hors du rouge',
  objectif: 'Régler le gain de chaque voie pour que deux morceaux sonnent au même niveau, sans saturer.',
  dureeMin: 8,
  notions: [
    'Chaque morceau n’est pas enregistré au même volume. Si vous lancez B sans la régler, elle peut sonner plus fort ou plus faible que A, et le public l’entend tout de suite.',
    'Trois réglages se suivent sur chaque voie :',
    '- le gain (gain) : le niveau d’entrée du morceau, avant tout le reste ;',
    '- le fader de voie : le curseur qui dose la voie ;',
    '- le VU-mètre : la barre de niveau qui montre ce que fait le signal, du vert au rouge.',
    'La méthode : fader de voie à fond, lancez le morceau, montez le gain jusqu’avant le rouge. Visez un niveau autour de 0 dB (le haut du vert), avec des pointes dans l’orange. Gardez les faders de voie hors du rouge.',
    'Pourquoi le gain d’abord ? Un maillon qui sature déforme le son, même si les suivants ne saturent pas. Baisser le master ne répare pas une voie qui sature déjà : il faut baisser son gain.',
    'Gardez aussi de la marge sur le master : une salle pleine absorbe du son, et un master collé au rouge ne laisse aucune place pour les pointes.',
    'Comparez toujours au casque (leçon 2.2) avant d’ouvrir la voie : l’oreille juge « plus fort » comme « meilleur », alors qu’il ne s’agit que de niveau. Dans l’exercice, l’écart idéal est de 1 dB au plus (seuil de Set, pas une valeur scientifique).',
  ],
  schema: 'vu-metre',
  demo: {
    titre: 'B trop forte, puis au même niveau',
    description:
      'Les deux morceaux jouent ensemble. Au début, le gain de B est trop haut : B domine. Ensuite, son gain est ramené au niveau de A.',
    pistes: { A: 9, B: 10 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'lire', voie: 'B' },
      { temps: 0, action: 'gain', voie: 'B', valeur: 6, libelle: 'Gain de B à +6 dB : B domine' },
      { temps: 16, action: 'gain', voie: 'B', valeur: 0, libelle: 'Gain de B ramené à 0 dB : même niveau que A' },
    ],
    dureeTemps: 32,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur une platine et lancez-le.' },
      { texte: 'Montez le fader de voie à fond.' },
      {
        texte: 'Réglez le gain de la voie jusqu’avant le rouge.',
        detail: 'Visez le haut du vert, avec des pointes dans l’orange.',
      },
      { texte: 'Répétez sur l’autre voie, puis comparez les deux au casque.' },
      { texte: 'Vérifiez que le VU-mètre du master ne passe pas dans le rouge.', detail: 'Serato recommande de ne pas pousser le gain master dans le rouge.' },
    ],
    remarque:
      'Le gain et les faders de voie sont ceux de votre contrôleur. En Practice Mode, leur présence à l’écran n’est pas confirmée : à vérifier dans votre logiciel. Nos sources ne donnent pas le nom exact du bouton de gain dans Serato DJ Pro 5.2.0.',
    sources: [
      { titre: 'DJ TechTools : gain staging pour DJ', url: 'https://djtechtools.com/2015/10/11/gain-staging-for-djs-staying-out-of-the-red/', date: '2015-10-11' },
      { titre: 'Serato : structure du gain (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/202538480-Gain-Structure-for-DJs', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et chargez un morceau sur une platine.' },
      { texte: 'Lancez-le et repérez, dans le mixeur interne, le réglage de gain de la voie et l’indicateur de niveau placé avant le fader de voie.' },
      { texte: 'Gardez le fader de voie à fond.' },
      {
        texte: 'Réglez le gain de la voie jusqu’avant le rouge.',
        detail: 'Visez le haut du vert, avec des pointes dans l’orange.',
      },
      { texte: 'Répétez sur l’autre voie, puis comparez les deux au casque.' },
      {
        texte: 'Essayez l’« Auto Gain » issu de l’analyse, puis vérifiez à l’oreille.',
        detail: 'Son emplacement exact n’est pas détaillé dans nos sources : à vérifier dans votre logiciel.',
      },
    ],
    remarque:
      'Le mixeur interne a un réglage de gain par voie (« Adjust the audio input level for each channel »). Un Auto Gain issu de l’analyse existe, mais il ne remplace pas votre oreille.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'DJ TechTools : gain staging pour DJ', url: 'https://djtechtools.com/2015/10/11/gain-staging-for-djs-staying-out-of-the-red/', date: '2015-10-11' },
    ],
  },
  exercice: { id: 'niveaux', niveau: 'facile' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Quelle est la méthode pour régler le niveau d’une voie ?',
      choix: [
        'Fader de voie à fond, puis monter le gain jusqu’avant le rouge',
        'Gain au minimum, puis monter le fader jusqu’au rouge',
        'Monter le master jusqu’à ce que ça sonne fort',
      ],
      bonnes: [0],
      explication:
        'On règle le gain, fader à fond, jusqu’avant le rouge : c’est le niveau d’entrée, il donne la bonne base aux réglages suivants.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Si le VU-mètre d’une voie est dans le rouge, baisser le master suffit à enlever la déformation.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication:
        'Faux. Un maillon qui sature déforme le son même si les suivants ne saturent pas : il faut baisser le gain de cette voie.',
    },
    {
      type: 'unique',
      enonce: 'Quel niveau viser sur le VU-mètre d’une voie ?',
      choix: [
        'Autour de 0 dB, le haut du vert, avec des pointes dans l’orange',
        'Toujours dans le rouge pour avoir du volume',
        'Tout en bas du vert',
      ],
      bonnes: [0],
      explication:
        'DJ TechTools conseille de tourner autour de 0 dB (haut du vert) avec des pointes dans l’orange, sans passer dans le rouge.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez les deux morceaux. Dans la première moitié de l’extrait, laquelle domine ?',
      choix: ['A', 'B', 'Aucune, elles sont au même niveau'],
      bonnes: [1],
      explication:
        'Le gain de B est à +6 dB : B domine. Dans la seconde moitié, son gain est ramené à 0 dB et les deux voies sont au même niveau.',
      demo: {
        titre: 'Qui domine ?',
        description: 'Deux morceaux jouent ensemble. Le gain de B change au milieu.',
        pistes: { A: 9, B: 10 },
        reperesPhrase: false,
        actions: [
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 0, action: 'lire', voie: 'B' },
          { temps: 0, action: 'gain', voie: 'B', valeur: 6 },
          { temps: 16, action: 'gain', voie: 'B', valeur: 0 },
        ],
        dureeTemps: 32,
      },
    },
  ],
  erreurs: [
    'Régler le niveau avec le fader de voie au lieu du gain : le gain sert à normaliser, le fader sert à doser.',
    'Pousser le master dans le rouge : plus aucune marge pour les pointes, et une salle pleine absorbe du son.',
    'Se fier au volume sonore : un morceau plus fort paraît « meilleur ». Comparez au casque.',
  ],
  sources: [
    { titre: 'DJ TechTools : gain staging pour DJ', url: 'https://djtechtools.com/2015/10/11/gain-staging-for-djs-staying-out-of-the-red/', date: '2015-10-11' },
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
  ],
};
