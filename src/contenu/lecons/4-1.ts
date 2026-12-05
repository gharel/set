import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const SERATO_CLES: Source = {
  titre: 'Serato, détection et affichage de la tonalité (blog, 2015, version 1.8)',
  url: 'https://serato.com/latest/blog/18396/learn-serato-key-detection-and-display',
  date: '2015',
};
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (analyse de tonalité)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };

/** Paire compatible du catalogue (tonalités qui s’accordent, tempos à moins de 6 %). */
const demoCompatible: Demo = {
  titre: 'Deux tonalités compatibles',
  description:
    'A et B ont des tonalités voisines sur la roue. Elles jouent ensemble pendant une phrase, graves de B coupés, puis les basses s’échangent. Écoutez : aucune note ne frotte.',
  pistes: { A: 1, B: 2 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 0, action: 'lire', voie: 'B' },
    { temps: 0, action: 'texte', libelle: 'Tonalités compatibles : elles s’accordent.' },
    { temps: 32, action: 'eq', voie: 'A', bande: 'graves', valeur: -Infinity },
    { temps: 32, action: 'eq', voie: 'B', bande: 'graves', valeur: 0 },
  ],
  dureeTemps: 64,
};

export const lecon: Lecon = {
  id: '4.1',
  niveau: 4,
  lot: 2,
  titre: 'Le mix harmonique (notation 1A-12B)',
  objectif: 'Choisir des morceaux dont les tonalités s’accordent, grâce à la notation 1A à 12B.',
  dureeMin: 12,
  notions: [
    'Chaque morceau est écrit dans une tonalité, par exemple do mineur. Deux morceaux dont les tonalités s’accordent sonnent bien ensemble pendant un mélange. Sinon, certaines notes frottent.',
    'La notation 1A à 12B les range sur une roue de 12 numéros. La lettre A désigne un mineur, la lettre B un majeur : 8A est do mineur, 8B est mi bémol majeur. Elle a été créée par Mixed In Key.',
    'À partir d’une case, par exemple 8A, sont compatibles :',
    '- la même case : 8A ;',
    '- un numéro de plus ou de moins, avec la même lettre : 7A et 9A ;',
    '- le même numéro avec l’autre lettre : 8B.',
    'Ce sont des points de départ, pas une garantie : fiez-vous aussi à votre oreille. Mixed In Key signale encore +2 avec la même lettre (de 8A à 10A), à utiliser avec modération.',
    'Attention au pitch. Sans Key Lock (Master Tempo dans rekordbox), changer le tempo change la hauteur : environ 6 % de tempo valent un demi-ton. Le calcul exact donne 5,946 %. La tonalité affichée peut alors ne plus être la bonne.',
    'Chaque logiciel affiche la tonalité à sa façon. Serato DJ propose Camelot, Open Key, Musical Key ou Original Tag (la clé telle qu’écrite dans le fichier). rekordbox propose Classic (noms de notes) ou Alphanumeric (« 1A », « 2A »…).',
  ],
  schema: 'roue',
  demo: demoCompatible,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Ouvrez Setup et cherchez l’affichage de la tonalité (onglet « Library + Display »).',
        detail: 'Emplacement à vérifier en version 5.2. Un seul format sert pour toute la bibliothèque.',
      },
      { texte: 'Choisissez « Camelot » pour lire les tonalités en 1A-12B.', detail: 'Les autres choix sont « Open Key », « Musical Key » et « Original Tag ».' },
      { texte: 'Relevez la tonalité du morceau en cours dans la bibliothèque.' },
      { texte: 'Cherchez un morceau de la même case, d’un numéro voisin avec la même lettre, ou de l’autre lettre au même numéro.' },
      { texte: 'Mélangez, puis écoutez : si ça frotte, changez de morceau.' },
    ],
    remarque:
      'Le calcul de la tonalité d’un morceau fait partie des fonctions de Serato DJ Pro. La clé est enregistrée dans les tags ; Camelot n’est qu’un affichage. Le nom exact de la colonne de tonalité est à vérifier dans votre logiciel.',
    sources: [SERATO_CLES, SERATO_PRO],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      {
        texte: 'Ouvrez Preferences > Analysis > Track Analysis > Auto Analysis et cochez « KEY ».',
        detail: 'Les éléments analysés au choix sont BPM / Grid, KEY, Phrase et Vocal.',
      },
      {
        texte: 'Ouvrez Preferences > View > Display Type et réglez « Key display format ».',
        detail: '« Alphanumeric » affiche 1A, 2A… ; « Classic » affiche les noms de notes.',
      },
      { texte: 'Dans « Collection », filtrez par « KEY » pour ne garder que les tonalités compatibles.' },
      { texte: 'Mélangez, puis écoutez : si ça frotte, changez de morceau.' },
    ],
    remarque:
      'Le manuel ne dit pas que « Alphanumeric » suit exactement la notation 1A-12B de la roue : vérifiez sur un morceau dont vous connaissez la tonalité. Les Intelligent Playlists acceptent des règles sur le BPM et la tonalité.',
    sources: [RB_MANUEL],
  },
  exercice: { id: 'compatible', niveau: 'moyen', libelle: 'Compatible ou pas ?' },
  quiz: [
    {
      type: 'multiple',
      enonce: 'Quelles tonalités sont compatibles avec 8A ?',
      choix: ['7A', '9A', '8B', '10B'],
      bonnes: [0, 1, 2],
      explication: 'Même lettre avec un numéro de plus ou de moins (7A, 9A), ou même numéro avec l’autre lettre (8B). 10B n’est pas dans ces cas.',
    },
    {
      type: 'vrai-faux',
      enonce: 'La lettre A désigne une tonalité majeure.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'A désigne un mineur, B un majeur : 8A est do mineur, 8B est mi bémol majeur.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Sans Key Lock, accélérer un morceau de 6 % le fait monter d’environ un demi-ton.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'Environ 6 % de tempo valent un demi-ton (5,946 % au calcul exact). Avec Key Lock, la hauteur reste.',
    },
    {
      type: 'unique',
      enonce: 'Dans rekordbox, où règle-t-on le format d’affichage de la tonalité ?',
      choix: ['Preferences > View > Display Type > Key display format', 'Dans le panneau JOG', 'Dans le mixeur interne'],
      bonnes: [0],
      explication: 'Le réglage s’appelle « Key display format » : Classic ou Alphanumeric.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Si deux tonalités sont compatibles sur la roue, le mélange sonne forcément bien.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Les règles sont des points de départ, pas une garantie. L’oreille a le dernier mot.',
    },
  ],
  erreurs: [
    'Suivre la roue sans écouter : les règles sont des points de départ.',
    'Oublier que le pitch, sans Key Lock, change la tonalité : à 6 % de tempo, la tonalité affichée n’est plus la bonne.',
    'Croire que la notation « Alphanumeric » de rekordbox et Camelot sont forcément identiques : le manuel ne le dit pas.',
  ],
  sources: [
    {
      titre: 'Mixed In Key, How to use the Camelot wheel',
      url: 'https://mixedinkey.com/workflows/how-to-use-the-camelot-wheel/',
      date: '2026-12-05',
    },
    {
      titre: 'Mixed In Key, Harmonic mixing explained',
      url: 'https://mixedinkey.com/wiki/harmonic-mixing-explained-everything-you-need-to-know/',
      date: '2026-10-06',
    },
    {
      titre: 'Digital DJ Tips, Beginners’ guide to keylocking (site commercial)',
      url: 'https://www.digitaldjtips.com/keylocking-dj-beginners/',
      date: '2018',
    },
    SERATO_CLES,
    RB_MANUEL,
  ],
};
