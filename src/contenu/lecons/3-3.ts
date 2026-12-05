import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const SERATO_PRACTICE: Source = {
  titre: 'Serato DJ Pro 2.0.0 : notes de version (Practice Mode, crossfader à l’écran)',
  url: 'https://serato.com/dj/pro/downloads/2.0.0',
  date: '2026-12-05',
};
const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const RB_RACCOURCIS: Source = {
  titre: 'rekordbox, raccourcis clavier par défaut (anglais, version 7.0.5)',
  url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf',
  date: '2026-12-05',
};

/** Deux phrases de recouvrement (64 temps = 16 mesures), puis B seule. */
const demoLongue: Demo = {
  titre: 'Une transition longue',
  description:
    'B entre à bas volume, graves coupés, et monte phrase après phrase. Les basses s’échangent au début de la 2e phrase, puis A sort. Les deux morceaux se mélangent sur 16 mesures.',
  pistes: { A: 9, B: 10 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 0 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity, libelle: 'Graves de B coupés' },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 0, action: 'lire', voie: 'B', libelle: 'B entre, fader au minimum' },
    { temps: 8, action: 'fader', voie: 'B', valeur: 0.3 },
    { temps: 16, action: 'fader', voie: 'B', valeur: 0.6 },
    { temps: 24, action: 'fader', voie: 'B', valeur: 0.8 },
    { temps: 32, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 32, action: 'eq', voie: 'A', bande: 'graves', valeur: -Infinity, libelle: 'Graves de A coupés' },
    { temps: 32, action: 'eq', voie: 'B', bande: 'graves', valeur: 0, libelle: 'Graves de B ouverts' },
    { temps: 32, action: 'texte', libelle: 'Début de la 2e phrase : bascule des basses.' },
    { temps: 48, action: 'fader', voie: 'A', valeur: 0.6 },
    { temps: 56, action: 'fader', voie: 'A', valeur: 0.3 },
    { temps: 64, action: 'fader', voie: 'A', valeur: 0, libelle: 'A sort' },
    { temps: 64, action: 'pause', voie: 'A' },
  ],
  dureeTemps: 96,
};

export const lecon: Lecon = {
  id: '3.3',
  niveau: 3,
  lot: 1,
  titre: 'La transition longue',
  objectif: 'Fondre un morceau dans l’autre sur plusieurs phrases en gardant le calage, les niveaux et les basses propres.',
  dureeMin: 15,
  notions: [
    'Dans une transition longue (un blend, en anglais), les deux morceaux jouent ensemble pendant une ou plusieurs phrases. On les mélange plutôt qu’on ne coupe. Dans l’exercice de Set, elle dure de 16 à 32 mesures.',
    'Le principe est de poser l’intro d’un morceau sur l’outro de l’autre (Digital DJ Tips). Le déroulé :',
    '- calez le tempo du morceau entrant et lancez-le sur un début de phrase, graves coupés ;',
    '- montez son volume peu à peu, avec le fader de voie ou le crossfader (le curseur qui passe d’une voie à l’autre) ;',
    '- au début d’une phrase, échangez les graves (leçon 3.2) ;',
    '- baissez le morceau sortant et coupez-le avant la fin de sa piste ;',
    '- laissez le nouveau morceau jouer seul.',
    'Garder le calage : deux morceaux peuvent se décaler pendant qu’ils jouent. Si vous entendez deux grosses caisses, un coup de nudge (pitch bend, un coup de pouce de vitesse tant que vous appuyez) les ramène ensemble. Set propose aussi l’exercice « Garder le calage ».',
    'Garder les niveaux : deux morceaux qui jouent ensemble font plus de volume qu’un seul. Gardez de la marge sur le master et restez hors du rouge, comme dans la leçon 1.6.',
    'Set note chaque transition sur cinq points : calage, phrasé, niveaux, basses, sortie.',
  ],
  schema: 'transition-longue',
  demo: demoLongue,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine 1 avec « W ».' },
      {
        texte: 'Calez la platine 2 sur la platine 1 avec « Sync ».',
        detail: 'Smart Sync (avec les grilles) est réservé à Pro ; Simple Sync fonctionne sans grille.',
      },
      { texte: 'Avec un contrôleur, baissez les graves de la platine 2 au minimum.' },
      { texte: 'Lancez la platine 2 sur un début de phrase de la platine 1, avec « S ».' },
      {
        texte: 'Montez peu à peu le fader de voie de la platine 2, ou le crossfader.',
        detail: 'En Practice Mode, le crossfader est à l’écran.',
      },
      { texte: 'Au début de la phrase suivante, échangez les graves, puis baissez la platine 1 et coupez-la avant la fin de sa piste.' },
      {
        texte: 'Si les deux grosses caisses se décalent, corrigez avec le pitch bend.',
        detail: '« T » ralentit et « Y » accélère la platine 1 ; « G » et « H » font de même sur la platine 2.',
      },
    ],
    remarque:
      'L’égaliseur à l’écran du Practice Mode n’est pas vérifié : pour la bascule des basses, utilisez un contrôleur ou les platines de Set. Raccourcis de la liste officielle de 2020 : à contrôler dans votre version.',
    sources: [SERATO_RACCOURCIS, SERATO_PRACTICE],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et chargez un morceau sur chaque platine.' },
      {
        texte: 'Cliquez sur « BEAT SYNC » de la platine 2.',
        detail: 'Touche « Y » dans « Performance 1 ». Le morceau doit d’abord être analysé. « MASTER » désigne la platine de référence du tempo.',
      },
      { texte: 'Sur le mixeur interne, descendez « LOW » de la voie 2 au minimum.' },
      { texte: 'Lancez la platine 2 sur un début de phrase de la platine 1.' },
      {
        texte: 'Montez peu à peu le fader de la voie 2, ou le crossfader.',
        detail: 'Le mixeur interne permet de régler l’assignation et la courbe du crossfader.',
      },
      { texte: 'Au début de la phrase suivante, échangez les « LOW », puis baissez la voie 1 et coupez-la avant la fin de sa piste.' },
      {
        texte: 'Si les deux grosses caisses se décalent, maintenez le bouton de pitch bend sur le platter de la platine 2.',
        detail: 'Touches « Pitch Bend + / - » : « E » (plus) et « W » (moins) pour la platine 1, « I » (plus) et « U » (moins) pour la platine 2 dans « Performance 1 ».',
      },
    ],
    remarque: 'Mode Performance sans contrôleur : le mixeur interne remplace la mixette.',
    sources: [RB_MANUEL, RB_RACCOURCIS],
  },
  exercice: { id: 'transition', niveau: 'moyen', variante: 'longue', libelle: 'Transition complète, version longue' },
  autresExercices: [{ id: 'garder', niveau: 'facile' }],
  quiz: [
    {
      type: 'unique',
      enonce: 'Que fait-on des graves du morceau entrant pendant le début d’une transition longue ?',
      choix: ['Ils sont ouverts dès le départ', 'Ils sont coupés jusqu’à la bascule des basses', 'Ils sont toujours à fond'],
      bonnes: [1],
      explication: 'Les graves restent coupés jusqu’à l’échange, au début d’une phrase, pour ne pas avoir deux basses en même temps.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Si deux grosses caisses se décalent pendant le mélange, un coup de nudge (pitch bend) peut les ramener ensemble.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'Le nudge est un coup de pouce de vitesse temporaire : il rattrape un petit décalage sans toucher au réglage de tempo.',
    },
    {
      type: 'multiple',
      enonce: 'Parmi ces points, lesquels soigne-t-on pendant une transition longue ?',
      choix: ['Le calage', 'Le phrasé', 'Les niveaux', 'Les basses'],
      bonnes: [0, 1, 2, 3],
      explication: 'Les quatre : calage, phrasé, niveaux et basses, auxquels s’ajoute la sortie du morceau précédent.',
    },
    {
      type: 'unique',
      enonce: 'Quand coupe-t-on le morceau sortant ?',
      choix: ['Avant la fin de sa piste, une fois les basses échangées', 'Dès que le morceau entrant démarre', 'Jamais : il joue jusqu’au bout'],
      bonnes: [0],
      explication: 'On le baisse après la bascule des basses et on le coupe avant que sa piste ne s’arrête.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : à quel moment la basse passe-t-elle d’un morceau à l’autre ?',
      choix: ['Au début de la première phrase', 'Au début de la 2e phrase du mélange', 'À la fin du mélange'],
      bonnes: [1],
      explication: 'Les graves de B restent coupés pendant la première phrase. La bascule tombe sur le début de la 2e phrase, puis A sort.',
      demo: demoLongue,
    },
  ],
  erreurs: [
    'Monter le volume du morceau entrant d’un seul coup : il écrase le morceau en cours au lieu de s’y fondre.',
    'Oublier les niveaux : deux morceaux ensemble font plus de volume, et le master passe dans le rouge.',
    'Laisser les deux morceaux avec leurs graves ouverts, ou garder A trop longtemps : le son devient boueux.',
  ],
  sources: [
    {
      titre: 'Digital DJ Tips, The only five DJ transitions you’ll ever need (site commercial)',
      url: 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/',
      date: '2026-10-12',
    },
    {
      titre: 'Digital DJ Tips, Why your DJ mixes sound muddy (site commercial)',
      url: 'https://www.digitaldjtips.com/why-your-dj-mixes-sound-muddy/',
      date: '2026-11-06',
    },
    {
      titre: 'DJ TechTools, Gain staging for DJs',
      url: 'https://djtechtools.com/2015/10/11/gain-staging-for-djs-staying-out-of-the-red/',
      date: '2015-10-11',
    },
    RB_MANUEL,
  ],
};
