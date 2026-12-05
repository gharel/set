import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (Smart Sync)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };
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

/** B entre sur le début d’une phrase de A (A part du début de sa 5e phrase : 160 = 5 × 32 temps). */
const demoBonMoment: Demo = {
  titre: 'Lancer sur le début d’une phrase',
  description:
    'A joue une phrase seule. B entre au début de la phrase suivante, graves coupés. Les repères de phrase des deux morceaux tombent ensemble.',
  pistes: { A: 5, B: 6 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity },
    { temps: 0, action: 'lire', voie: 'A', libelle: 'A joue, on compte ses phrases' },
    { temps: 32, action: 'lire', voie: 'B', libelle: 'Début de phrase : B entre' },
    { temps: 32, action: 'texte', libelle: 'Les deux morceaux changent de phrase au même moment.' },
  ],
  dureeTemps: 64,
};

/** B entre 16 temps trop tard : au milieu d’une phrase de A. */
const demoMauvaisMoment: Demo = {
  titre: 'Lancer au milieu d’une phrase',
  description: 'A joue. B entre une demi-phrase plus tard. Écoutez les repères de phrase : ils ne tombent plus ensemble.',
  pistes: { A: 5, B: 6 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 16, action: 'lire', voie: 'B', libelle: 'B entre au milieu de la phrase de A' },
  ],
  dureeTemps: 80,
};

export const lecon: Lecon = {
  id: '3.1',
  niveau: 3,
  lot: 1,
  titre: 'Le phrasé',
  objectif: 'Lancer un morceau sur un début de phrase pour que les deux structures avancent ensemble.',
  dureeMin: 10,
  notions: [
    'Quatre temps font une mesure. Huit mesures font une phrase, soit 32 temps. Dans la house, les changements audibles tombent d’ordinaire tous les 32 temps : un élément entre, un autre part, un breakdown (partie allégée du morceau) commence.',
    'Le phrasé consiste à lancer le morceau entrant sur un début de phrase du morceau en cours. Leurs changements tombent alors en même temps : les deux morceaux respirent ensemble. Lancé au milieu d’une phrase, un breakdown peut arriver sur un moment plein de l’autre morceau, et ça heurte.',
    'Un tempo identique ne suffit pas : il dit à quelle vitesse vont les temps, pas où commencent les phrases.',
    'Pour repérer un début de phrase :',
    '- comptez les mesures de 1 à 8 à voix haute, et repartez de 1 à chaque phrase ;',
    '- regardez la forme d’onde : les breakdowns et les montées marquent les débuts et les fins de phrases ;',
    '- écoutez les changements d’arrangement : un élément qui entre ou qui sort.',
    'Pour la house, le blog de Pioneer DJ cale l’entrée du morceau suivant, l’échange des basses et les pics d’effets sur des phrases de 8 ou 16 mesures.',
    'Méthode : posez un repère sur le premier temps du morceau entrant, calez son tempo, comptez les mesures de l’autre morceau, puis lancez sur le 1 de la phrase suivante.',
  ],
  schema: 'phrase',
  demo: demoBonMoment,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Chargez un morceau sur chaque platine.',
        detail: 'Glissez-déposez le morceau, ou utilisez « Maj + ← » pour la platine 1 et « Maj + → » pour la platine 2.',
      },
      {
        texte: 'Lancez la platine 1 avec « W ».',
        detail: 'Si l’option « playback keys use shift » est cochée dans Setup, ajoutez Maj.',
      },
      { texte: 'Sur la platine 2, placez le morceau sur son premier temps et posez un cue temporaire avec « K ».' },
      {
        texte: 'Appuyez sur « Sync » de la platine 2.',
        detail:
          'Deux modes se choisissent dans Setup > DJ Preferences : Simple Sync (sans grille) et Smart Sync (avec les grilles, réservé à Pro).',
      },
      { texte: 'Repérez le début de la prochaine phrase de la platine 1 : comptez ses mesures de 1 à 8.' },
      { texte: 'Au 1 de la phrase suivante, lancez la platine 2 avec « S ».' },
    ],
    remarque:
      'Sans contrôleur, le Practice Mode (gratuit, sans licence) donne deux platines virtuelles ; ses notes de version citent Espace (platine de gauche) et Entrée (platine de droite) pour lancer la lecture. Les touches viennent de la liste officielle de 2020 : à contrôler dans votre version.',
    sources: [SERATO_RACCOURCIS, SERATO_PRO],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE ».' },
      {
        texte: 'Chargez un morceau sur chaque platine.',
        detail: '« maj + ← » pour la platine 1, « maj + → » pour la platine 2, dans « Performance 1 » comme dans « Performance 2 ».',
      },
      {
        texte: 'Cliquez sur « BEAT SYNC » de la platine 2.',
        detail: 'Touche « Y » dans « Performance 1 ». Le morceau doit d’abord être analysé.',
      },
      {
        texte: 'Placez la platine 2 sur son premier temps et appuyez sur « CUE ».',
        detail: 'Touche « H » dans « Performance 1 », « K » dans « Performance 2 ».',
      },
      { texte: 'Comptez les mesures de la platine 1, de 1 à 8.' },
      {
        texte: 'Au 1 de la phrase suivante, lancez la platine 2 avec lecture / pause.',
        detail: 'Touche « N » dans « Performance 1 », « S » dans « Performance 2 ».',
      },
    ],
    remarque:
      'À l’analyse, rekordbox peut poser un cue sur le premier temps (option « Set to 1.1Bars », dans Preferences > Analysis).',
    sources: [RB_MANUEL, RB_RACCOURCIS],
  },
  exercice: { id: 'lancer', niveau: 'moyen', libelle: 'Lancer sur la prochaine phrase' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Une phrase de house compte combien de mesures ?',
      choix: ['4 mesures', '8 mesures', '16 mesures'],
      bonnes: [1],
      explication: 'Quatre temps font une mesure, huit mesures font une phrase : 32 temps. Les changements audibles tombent d’ordinaire tous les 32 temps.',
    },
    {
      type: 'unique',
      enonce: 'Quand lancer le morceau entrant ?',
      choix: [
        'Sur le 1 d’une mesure quelconque du morceau en cours',
        'Sur le premier temps d’une nouvelle phrase du morceau en cours',
        'Dès que le tempo est calé',
      ],
      bonnes: [1],
      explication: 'Ainsi les changements des deux morceaux tombent ensemble. Le tempo ne dit pas où commencent les phrases.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Si B est calée au même BPM que A, le phrasé n’a plus d’importance.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Le tempo règle la vitesse des temps. Le phrasé règle l’endroit où l’on entre : les deux se travaillent.',
    },
    {
      type: 'multiple',
      enonce: 'Quels indices aident à repérer un début de phrase ?',
      choix: [
        'Compter les mesures de 1 à 8',
        'Les breakdowns et les montées sur la forme d’onde',
        'Un élément qui entre ou qui sort',
        'Le titre du morceau',
      ],
      bonnes: [0, 1, 2],
      explication: 'Le compte, la forme d’onde et l’arrangement donnent les débuts de phrase. Le titre n’en dit rien.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : B entre-t-elle sur un début de phrase de A ?',
      choix: ['Oui', 'Non, au milieu d’une phrase'],
      bonnes: [1],
      explication: 'B entre une demi-phrase trop tard : ses repères de phrase tombent entre ceux de A. Lancée 16 temps plus tôt ou plus tard, elle serait dans la phrase.',
      demo: demoMauvaisMoment,
    },
  ],
  erreurs: [
    'Caler le tempo et lancer n’importe où : les deux morceaux vont à la même vitesse, mais leurs phrases sont décalées.',
    'Compter les mesures à partir d’un point pris au hasard, sans vérifier que c’est un début de phrase.',
    'Ne regarder que la forme d’onde et oublier d’écouter : l’arrangement dit où l’on en est.',
  ],
  sources: [
    {
      titre: 'DJ TechTools, How to DJ 101 : why you must understand phrasing',
      url: 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/',
      date: '2014-11-16',
    },
    { titre: 'Blog Pioneer DJ, tempos et phrases en house', url: 'https://blog.pioneerdj.com/?p=6295', date: '2026-12-05' },
    {
      titre: 'Digital DJ Tips, The only five DJ transitions you’ll ever need (site commercial)',
      url: 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/',
      date: '2026-10-12',
    },
  ],
};
