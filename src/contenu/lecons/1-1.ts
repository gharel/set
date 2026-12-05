import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.1',
  niveau: 1,
  lot: 1,
  titre: 'Ce que fait un DJ house : deux morceaux, un seul rythme',
  objectif: 'Comprendre qu’enchaîner deux morceaux, c’est faire tomber leurs grosses caisses ensemble.',
  dureeMin: 6,
  notions: [
    'Un DJ house ne laisse jamais le rythme s’arrêter. Il lance un deuxième morceau pendant que le premier joue encore, puis il fait passer l’un dans l’autre sans que la piste de danse s’en aperçoive.',
    'Pour cela, il utilise deux platines et une mixette. Le morceau qu’on entend dans la salle est sur la platine A. Le suivant, sur la platine B, s’écoute d’abord au casque, pour le régler avant de l’ouvrir.',
    'Dans la house, la grosse caisse (le « kick ») tombe typiquement sur chaque temps. Si les deux kicks tombent exactement ensemble, on n’entend qu’un seul rythme. S’ils sont décalés, même un peu, on entend un « galop » : deux coups là où il n’en faut qu’un.',
    'Il y a donc deux conditions pour caler deux morceaux :',
    '- le même tempo, c’est-à-dire le même nombre de temps par minute (le BPM) ;',
    '- les temps alignés : le kick de B doit partir au moment exact du kick de A.',
    'Le tempo de la house se situe typiquement entre 115 et 130 BPM. C’est un ordre de grandeur, pas une règle : chaque morceau a son tempo, et le logiciel l’affiche.',
    'Le parcours de Set suit cet ordre : les bases (cette partie), caler, enchaîner, puis construire un set. Chaque leçon tient en une notion, que vous entendez, que vous entraînez, puis que vous refaites dans votre logiciel.',
  ],
  demo: {
    titre: 'Un morceau, puis deux, puis un autre',
    description:
      'Écoutez d’abord A seule, puis B qui s’ajoute sur le même rythme : les kicks ne font qu’un. Enfin A sort et B continue seule.',
    pistes: { A: 5, B: 6 },
    reperesPhrase: true,
    actions: [
      { temps: 0, action: 'crossfader', valeur: -1, libelle: 'A seule' },
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'texte', libelle: 'A joue seule. Comptez les kicks : un par temps.' },
      { temps: 32, action: 'crossfader', valeur: 0 },
      { temps: 32, action: 'lire', voie: 'B' },
      { temps: 32, action: 'texte', libelle: 'B arrive sur le premier temps de A : un seul rythme, deux morceaux.' },
      { temps: 64, action: 'crossfader', valeur: 1, libelle: 'A sort' },
      { temps: 64, action: 'texte', libelle: 'A sort, B reste : le rythme n’a pas bougé.' },
    ],
    dureeTemps: 96,
  },
  sansLogiciel: true,
  exercice: { id: 'taper', niveau: 'facile' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Que faut-il pour que deux morceaux sonnent comme un seul rythme ?',
      choix: [
        'Le même tempo seulement',
        'Le même tempo et des temps alignés',
        'La même tonalité seulement',
        'Le même genre musical seulement',
      ],
      bonnes: [1],
      explication:
        'Il faut les deux : le même nombre de temps par minute, et des kicks qui tombent au même moment. Le même tempo avec un décalage donne un galop.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Deux morceaux au même BPM sont forcément calés l’un sur l’autre.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication:
        'Faux. Le BPM égal dit que les temps ont la même durée, pas qu’ils partent au même instant. Il faut aussi lancer B au bon moment, ou la recaler.',
    },
    {
      type: 'unique',
      enonce: 'Dans quelle fourchette se situe typiquement le tempo de la house ?',
      choix: ['60 à 80 BPM', '115 à 130 BPM', '180 à 200 BPM'],
      bonnes: [1],
      explication:
        'La house se situe typiquement entre 115 et 130 BPM (Wikipédia). C’est un ordre de grandeur : le BPM exact de vos morceaux est affiché par votre logiciel.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez les deux morceaux. Que se passe-t-il dans la première moitié de l’extrait ?',
      choix: [
        'Un seul kick net sur chaque temps',
        'Un kick doublé, comme un galop',
        'Un seul morceau joue',
      ],
      bonnes: [1],
      explication:
        'Les deux morceaux ont le même tempo, mais B est décalée de 30 ms au départ : on entend deux coups serrés. Dans la seconde moitié, B est calée et il ne reste qu’un kick.',
      demo: {
        titre: 'Décalés, puis calés',
        description: 'Deux morceaux au même tempo : B est d’abord décalée de 30 ms, puis calée sur A.',
        pistes: { A: 5, B: 6 },
        reperesPhrase: false,
        actions: [
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 0, action: 'lire', voie: 'B' },
          { temps: 0, action: 'decaler', voie: 'B', valeur: 30, libelle: 'B décalée de 30 ms' },
          { temps: 16, action: 'decaler', voie: 'B', valeur: 0, libelle: 'B calée' },
        ],
        dureeTemps: 32,
      },
    },
  ],
  erreurs: [
    'Croire que le même BPM suffit : sans temps alignés, les kicks se doublent et le mix « galope ».',
    'Chercher à tout faire d’un coup. Ici, l’essentiel est d’entendre un seul rythme ; le reste vient après.',
    'Juger avec les yeux seulement : les formes d’onde aident, mais c’est l’oreille qui juge si deux kicks n’en font qu’un.',
  ],
  sources: [
    {
      titre: 'Wikipédia : House music (tempo typique de 115 à 130 BPM)',
      url: 'https://en.wikipedia.org/wiki/House_music',
      date: '2026-12-05',
    },
  ],
};
