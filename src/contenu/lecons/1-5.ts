import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.5',
  niveau: 1,
  lot: 1,
  titre: 'La structure d’un morceau house et électro',
  objectif: 'Reconnaître les parties d’un morceau et trouver le début d’une phrase de huit mesures.',
  dureeMin: 10,
  notions: [
    'Un morceau house ou électro se construit en blocs. Les noms à connaître :',
    '- l’intro : le début, souvent un simple rythme de batterie ;',
    '- la montée (build-up) : l’énergie augmente, avec des sons qui s’ajoutent ;',
    '- le drop : le moment où l’énergie éclate après la montée, avec la grosse caisse et la basse au complet (usage courant : aucune source ouverte ne le définit) ;',
    '- le breakdown : une pause de la partie principale, avec peu d’instruments ;',
    '- l’outro : la fin, qui revient souvent à un rythme simple.',
    'Ces blocs se comptent en phrases. Quatre temps font une mesure, huit mesures font une phrase : 32 temps. Dans un morceau, les changements audibles tombent typiquement tous les 32 temps.',
    'Pourquoi c’est le cœur du mixage : on lance le morceau suivant sur le début d’une phrase du morceau en cours, et on pose l’intro du suivant sur l’outro du précédent. Les deux se terminent et commencent alors ensemble. Pour la house, les moments clés d’un mix (entrée du morceau, échange des basses) se calent sur des phrases de 8 ou 16 mesures.',
    'Dans les morceaux de Set, l’intro et l’outro durent 16 ou 32 mesures, et un repère audible (cymbale, roulement ou montée de bruit) marque chaque début de phrase. Dans les vrais morceaux, la forme d’onde aide : on y voit les breakdowns et les montées, donc les débuts et fins de phrase.',
  ],
  schema: 'structure',
  demo: {
    titre: 'Quatre phrases',
    description:
      'Écoutez le repère qui marque le début de chaque phrase (cymbale, roulement ou montée). Le texte indique chaque phrase, toutes les 32 temps.',
    pistes: { A: 9 },
    reperesPhrase: true,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'texte', libelle: 'Phrase 1' },
      { temps: 32, action: 'texte', libelle: 'Phrase 2 : écoutez le repère' },
      { temps: 64, action: 'texte', libelle: 'Phrase 3' },
      { temps: 96, action: 'texte', libelle: 'Phrase 4' },
    ],
    dureeTemps: 128,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau house sur une platine et lancez-le.' },
      {
        texte: 'Regardez la forme d’onde : repérez où la densité change (un breakdown, une montée).',
        detail: 'Les changements marquent souvent des débuts et des fins de phrase.',
      },
      { texte: 'Comptez huit mesures à partir d’un « 1 » : le prochain début de phrase doit tomber avec un changement.' },
      { texte: 'Arrêtez sur un début de phrase, puis relancez-le au bon moment, à l’oreille.' },
    ],
    remarque:
      'Nos sources ne décrivent pas de compteur de phrases dans Serato DJ : on compte soi-même, avec la grille et la forme d’onde.',
    sources: [
      { titre: 'DJ TechTools : phrasing (phrases de 8 mesures, 32 temps)', url: 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/', date: '2014-11-16' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      {
        texte: 'Ouvrez « Preferences > Analysis > Track Analysis > Auto Analysis » et cochez « Phrase » parmi les éléments analysés.',
        detail: 'Les autres éléments : « BPM / Grid », « KEY », « Vocal ».',
      },
      { texte: 'Chargez un morceau analysé sur une platine et lancez-le.' },
      { texte: 'Regardez la forme d’onde : repérez où la densité change (un breakdown, une montée).' },
      { texte: 'Comptez huit mesures à partir d’un « 1 » : le prochain début de phrase doit tomber avec un changement.' },
    ],
    remarque:
      'L’analyse « Phrase » existe dans rekordbox 7.3.0 ; nos sources ne décrivent pas comment elle s’affiche à l’écran : à vérifier dans votre logiciel.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'DJ TechTools : phrasing (phrases de 8 mesures, 32 temps)', url: 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/', date: '2014-11-16' },
    ],
  },
  exercice: { id: 'phrases', niveau: 'facile' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Combien de mesures dure une phrase ?',
      choix: ['4 mesures', '8 mesures', '12 mesures'],
      bonnes: [1],
      explication:
        'Quatre temps font une mesure, huit mesures font une phrase : 32 temps. Les changements audibles tombent typiquement tous les 32 temps.',
    },
    {
      type: 'unique',
      enonce: 'Qu’est-ce qu’un breakdown ?',
      choix: [
        'Un passage avec peu d’instruments, une pause de la partie principale',
        'La fin du morceau',
        'Le moment où le tempo double',
      ],
      bonnes: [0],
      explication:
        'Un breakdown réduit l’instrumentation : c’est littéralement une pause dans la matière musicale principale.',
    },
    {
      type: 'unique',
      enonce: 'Où lance-t-on idéalement le morceau suivant ?',
      choix: [
        'N’importe où, pourvu que le tempo soit le même',
        'Sur le début d’une phrase du morceau en cours',
        'Au milieu d’une mesure',
      ],
      bonnes: [1],
      explication:
        'Lancer B sur un début de phrase de A fait coïncider leurs changements : les deux morceaux avancent ensemble.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Dans la house, les moments clés d’un mix se calent typiquement sur des phrases de 8 ou 16 mesures.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication:
        'Vrai. Pioneer DJ cite des phrases de 8 ou 16 mesures pour l’entrée du morceau suivant, l’échange des basses et les effets.',
    },
  ],
  erreurs: [
    'Lancer le morceau suivant sur un « 1 » quelconque : il tombe en plein milieu d’une phrase et son intro entre en collision avec le groove de A.',
    'Compter les phrases sans repérer les changements : un morceau peut changer de partie tôt ou tard.',
    'Chercher une règle absolue : les durées de phrases sont des habitudes, pas des normes.',
  ],
  sources: [
    { titre: 'DJ TechTools : phrasing (phrases de 8 mesures, 32 temps)', url: 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/', date: '2014-11-16' },
    { titre: 'Digital DJ Tips : les cinq transitions (site commercial)', url: 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/', date: '2026-10-12' },
    { titre: 'Native Instruments : structure d’un morceau (site d’éditeur)', url: 'https://www.native-instruments.com/blogs/blog/song-structure-101', date: '2023' },
    { titre: 'Pioneer DJ : phrases de 8 ou 16 mesures', url: 'https://blog.pioneerdj.com/?p=6295', date: '2026-12-05' },
  ],
};
