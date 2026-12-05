import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const SERATO_PRACTICE: Source = {
  titre: 'Serato DJ Pro 2.0.0 : notes de version (Practice Mode, curseur de pitch à l’écran)',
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

/** Electro house (21) vers big room (22) : deux genres voisins dont les tempos et les tonalités s’accordent. */
const demoGenres: Demo = {
  titre: 'D’un genre à l’autre : electro house vers big room',
  description:
    'Deux genres voisins : l’electro house de A cède la place à la big room de B. Même méthode qu’une transition longue : B entre graves coupés, les basses s’échangent sur un début de phrase, A sort par un filtre.',
  pistes: { A: 21, B: 22 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity, libelle: 'Graves de B coupés' },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 0, action: 'lire', voie: 'B' },
    { temps: 32, action: 'eq', voie: 'A', bande: 'graves', valeur: -Infinity, libelle: 'Graves de A coupés' },
    { temps: 32, action: 'eq', voie: 'B', bande: 'graves', valeur: 0, libelle: 'Graves de B ouverts' },
    { temps: 32, action: 'texte', libelle: 'Début de phrase : la basse change de genre.' },
    { temps: 48, action: 'filtre', voie: 'A', valeur: 1, libelle: 'A s’amincit (filtre passe-haut)' },
    { temps: 56, action: 'fader', voie: 'A', valeur: 0 },
    { temps: 56, action: 'pause', voie: 'A' },
    { temps: 64, action: 'texte', libelle: 'Ensuite, ramenez B à son tempo d’origine par petits pas.' },
  ],
  dureeTemps: 96,
};

export const lecon: Lecon = {
  id: '4.3',
  niveau: 4,
  lot: 2,
  titre: 'Passer de la house à l’électro',
  objectif: 'Changer de genre et de tempo en cours de set sans casser la danse.',
  dureeMin: 12,
  notions: [
    'Les fourchettes de tempo se chevauchent : house de 115 à 130 BPM, electro house de 125 à 135 BPM, big room house de 126 à 132 BPM. Ce sont des ordres de grandeur. Passer de l’un à l’autre demande souvent un petit changement de tempo, parfois aucun.',
    'Trois leviers :',
    '- le tempo : calez B sur A pour le mélange, puis, une fois B seule, ramenez-la à son tempo d’origine par petits pas, ou ramenez A vers B avant le mélange ;',
    '- l’harmonie : vérifiez la compatibilité des tonalités (leçon 4.1) ;',
    '- la structure : la big room enchaîne de longues montées (indication de Wikipédia, sans source). Faites tomber le changement important de B sur un début de phrase de A.',
    'Si l’écart dépasse 6 %, Set conseille de changer de tempo progressivement ou de couper (choix de l’appli) : une transition courte (leçon 3.5) est plus sûre qu’un grand glissement de pitch.',
    'Key Lock (Master Tempo dans rekordbox) garde la hauteur pendant le glissement. Sans lui, la tonalité bouge : environ un demi-ton à 6 % (leçon 4.1).',
    'Le reste ne change pas : phrasé, bascule des basses, niveaux. Un nouveau genre ne dispense d’aucune des règles précédentes.',
  ],
  schema: 'transition-longue',
  demo: demoGenres,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez le morceau de house sur la platine 1, le morceau d’electro sur la platine 2.' },
      { texte: 'Appuyez sur « Sync » de la platine 2, ou réglez son BPM avec le curseur de pitch à l’écran.' },
      {
        texte: 'Activez Keylock pour garder la tonalité pendant le glissement de tempo.',
        detail: '« F5 » pour la platine 1, « F10 » pour la platine 2.',
      },
      { texte: 'Mélangez comme une transition longue : graves coupés, bascule des basses sur un début de phrase.' },
      { texte: 'Une fois la platine 1 sortie, ramenez la platine 2 vers son BPM d’origine par petits pas, avec le curseur de pitch.' },
    ],
    remarque:
      'La plage du curseur de pitch dépend du matériel : elle n’est pas vérifiée pour le logiciel seul. Smart Sync est réservé à Pro. Touches de la liste officielle de 2020 : à contrôler dans votre version.',
    sources: [SERATO_RACCOURCIS, SERATO_PRACTICE],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez le morceau de house sur la platine 1, le morceau d’electro sur la platine 2.' },
      {
        texte: 'Choisissez un « Tempo Range » assez large : ±6, ±10, ±16 ou WIDE.',
        detail: 'La valeur « WIDE » varie par pas de 0,5 %.',
      },
      {
        texte: 'Cliquez sur « BEAT SYNC » de la platine 2.',
        detail: 'Touche « Y » dans « Performance 1 ». « x 1 », « x 2 » et « x 1/2 » calent à vitesse égale, double ou moitié.',
      },
      {
        texte: 'Activez « MT » (Master Tempo) pour garder la tonalité pendant le glissement.',
        detail: 'Touche « maj + 5 » (platine 1) ou « maj + O » (platine 2) dans « Performance 1 » ; « F5 » et « F10 » dans « Performance 2 ».',
      },
      { texte: 'Mélangez comme une transition longue, puis ramenez la platine 2 vers son tempo d’origine par petits pas.' },
    ],
    remarque:
      'Master Tempo désactivé : l’affichage de la tonalité change quand le BPM change avec BEAT SYNC. Le son peut aussi changer, car il est retraité numériquement.',
    sources: [RB_MANUEL, RB_RACCOURCIS],
  },
  exercice: { id: 'transition', niveau: 'moyen', variante: 'genres', libelle: 'Transition complète entre deux genres' },
  quiz: [
    {
      type: 'vrai-faux',
      enonce: 'Les fourchettes de tempo de la house et de l’electro house se chevauchent.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'House : de 115 à 130 BPM. Electro house : de 125 à 135 BPM. Entre 125 et 130, les deux genres se recouvrent.',
    },
    {
      type: 'unique',
      enonce: 'Deux morceaux sont à 7 % d’écart de tempo. Que conseille Set ?',
      choix: [
        'Changer de tempo progressivement ou couper',
        'Mélanger sur 32 mesures sans rien changer',
        'Remonter le gain de B',
      ],
      bonnes: [0],
      explication: 'Au-delà de 6 %, Set conseille de changer de tempo progressivement ou de couper. C’est un choix de l’appli, pas une norme.',
    },
    {
      type: 'unique',
      enonce: 'Pourquoi activer Key Lock (Master Tempo) pendant un changement de tempo ?',
      choix: [
        'Pour que la tonalité ne change pas avec le tempo',
        'Pour caler les phrases',
        'Pour couper les graves',
      ],
      bonnes: [0],
      explication: 'Sans Key Lock, changer le tempo change la hauteur : environ un demi-ton à 6 %.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : le changement de morceau est-il calé sur la phrase ?',
      choix: ['Oui, sur le début d’une phrase de A', 'Non, au milieu d’une phrase'],
      bonnes: [0],
      explication: 'La basse change de morceau au début de la 2e phrase : même un changement de genre suit le phrasé.',
      demo: demoGenres,
    },
  ],
  erreurs: [
    'Changer le tempo d’un seul grand coup, pendant le mélange : l’écart s’entend.',
    'Oublier Key Lock : le glissement de tempo fait aussi bouger la tonalité.',
    'Croire qu’un nouveau genre dispense du phrasé et de la bascule des basses.',
  ],
  sources: [
    { titre: 'Wikipédia, House music', url: 'https://en.wikipedia.org/wiki/House_music', date: '2026-12-05' },
    { titre: 'Wikipédia, Electro house', url: 'https://en.wikipedia.org/wiki/Electro_house', date: '2026-12-05' },
    { titre: 'Wikipédia, Big room house', url: 'https://en.wikipedia.org/wiki/Big_room_house', date: '2026-12-05' },
    {
      titre: 'Digital DJ Tips, Beginners’ guide to keylocking (site commercial)',
      url: 'https://www.digitaldjtips.com/keylocking-dj-beginners/',
      date: '2018',
    },
    RB_MANUEL,
  ],
};
