import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_LITE: Source = { titre: 'Serato DJ Lite : fonctions (FX, Practice Mode)', url: 'https://serato.com/dj-lite', date: '2026-12-05' };
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (FX Pro)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };
const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};

/** Coupe sur un début de phrase, avec un echo sur A et un filtre qui s’ouvre sur B. */
const demoCourte: Demo = {
  titre: 'Une transition courte',
  description:
    'A joue. Juste avant la fin de la phrase, un echo se déclenche sur A. Au début de la phrase suivante, le crossfader coupe A et B entre, filtre passe-haut qui s’ouvre.',
  pistes: { A: 13, B: 14 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: -1 },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 28, action: 'echo', voie: 'A', valeur: 2, libelle: 'Echo sur A' },
    { temps: 32, action: 'crossfader', valeur: 1, libelle: 'Coupe : A disparaît' },
    { temps: 32, action: 'filtre', voie: 'B', valeur: 0.8 },
    { temps: 32, action: 'lire', voie: 'B', libelle: 'B entre sur le début de phrase' },
    { temps: 36, action: 'filtre', voie: 'B', valeur: 0.4 },
    { temps: 40, action: 'filtre', voie: 'B', valeur: 0, libelle: 'Le filtre de B s’ouvre' },
    { temps: 40, action: 'pause', voie: 'A' },
  ],
  dureeTemps: 64,
};

export const lecon: Lecon = {
  id: '3.5',
  niveau: 3,
  lot: 1,
  titre: 'Les transitions courtes : coupe, echo, filtre',
  objectif: 'Enchaîner vite avec une coupe, un echo ou un filtre quand un mélange long ne convient pas.',
  dureeMin: 10,
  notions: [
    'Une transition courte dure une phrase ou moins, au lieu de plusieurs. Elle sert quand un long mélange sonnerait mal : tempos ou tonalités éloignés (leçon 4.1), ou changement d’ambiance voulu.',
    'Trois gestes, souvent combinés :',
    '- la coupe (cut) : on coupe le morceau en cours, avec le crossfader ou le fader de voie, et le nouveau démarre sur le 1 d’un début de phrase ;',
    '- l’echo : un effet qui répète la fin du son, comme un écho dans une salle. On le lance sur A, puis on coupe A : la queue de l’echo remplit le vide ;',
    '- le filtre : un réglage qui retire les aigus ou les graves d’une voie. On l’utilise pour faire entrer B en douceur, ou pour faire disparaître A.',
    'Les trois partagent une règle : le nouveau morceau démarre sur un début de phrase. Même une coupe sèche passe bien si elle tombe là, et se remarque si elle tombe ailleurs.',
    'Comme les deux morceaux ne jouent presque pas ensemble, un petit écart de tempo ou de tonalité se remarque moins. Le lancement, lui, doit toujours tomber sur le temps.',
    'Pour synchroniser un effet sur la mesure, voir la leçon 3.6.',
  ],
  schema: 'crossfader',
  demo: demoCourte,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine 1 avec « W ».' },
      { texte: 'Sur la platine 2, posez un cue temporaire sur le premier temps avec « K ».' },
      {
        texte: 'Dans le panneau FX, choisissez un effet d’echo pour la voie de la platine 1 et réglez sa durée.',
        detail: 'Serato DJ Lite offre 6 préréglages FX et 2 FX de voie ; Pro compte plus de 20 FX.',
      },
      { texte: 'Sur le dernier temps de la phrase, activez l’effet.' },
      {
        texte: 'Au début de la phrase suivante, coupez la platine 1 avec le crossfader ou son fader de voie, et lancez la platine 2 avec « S ».',
        detail: 'En Practice Mode, le crossfader est à l’écran.',
      },
      { texte: 'Coupez l’effet une fois la coupe passée.' },
    ],
    remarque:
      'À vérifier dans votre logiciel : le nom exact de l’effet d’echo, du filtre et de leur réglage de durée ne figure pas dans nos sources. Cherchez-les dans le panneau des effets de votre version.',
    sources: [SERATO_LITE, SERATO_PRO, SERATO_RACCOURCIS],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et chargez un morceau sur chaque platine.' },
      { texte: 'Lancez la platine 1, puis posez un cue sur le premier temps de la platine 2 avec « CUE ».' },
      {
        texte: 'Dans la section des effets, choisissez un effet d’echo pour la voie 1 et réglez sa durée.',
        detail: 'La section des effets fait partie du mode Performance. Les RMX EFFECTS demandent un plan Creative ou plus.',
      },
      { texte: 'Sur le dernier temps de la phrase, activez l’effet.' },
      {
        texte: 'Au début de la phrase suivante, coupez la voie 1 avec le crossfader du mixeur interne, et lancez la platine 2.',
        detail: 'Le mixeur interne règle l’assignation et la courbe du crossfader : une courbe franche rend la coupe plus nette.',
      },
      { texte: 'Coupez l’effet une fois la coupe passée.' },
    ],
    remarque:
      'À vérifier dans votre logiciel : le nom exact des effets et de leur réglage de durée ne figure pas dans nos sources. Un appareil MIDI ou HID verrouille RMX EFFECTS en plan Free.',
    sources: [RB_MANUEL],
  },
  exercice: { id: 'transition', niveau: 'moyen', variante: 'courte', libelle: 'Transition complète, version courte' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Quand préférer une transition courte à un long mélange ?',
      choix: [
        'Quand les morceaux ne se prêtent pas à un long mélange, par exemple des tempos ou des tonalités éloignés',
        'Quand on veut garder les deux morceaux ensemble le plus longtemps possible',
        'Jamais : un mélange long est toujours meilleur',
      ],
      bonnes: [0],
      explication: 'La coupe, l’echo et le filtre évitent un long chevauchement qui sonnerait mal.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Avec une coupe, le nouveau morceau peut démarrer n’importe où dans la phrase.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Une coupe tombe bien sur un début de phrase et se remarque ailleurs : la règle du phrasé reste la même.',
    },
    {
      type: 'multiple',
      enonce: 'Lesquels de ces gestes sont des transitions courtes ?',
      choix: ['La coupe', 'L’echo', 'Le filtre', 'Un mélange de 32 mesures'],
      bonnes: [0, 1, 2],
      explication: 'Coupe, echo et filtre sont courts. Un mélange de 32 mesures est une transition longue.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : qu’est-ce qui remplit le vide quand A est coupée ?',
      choix: ['La queue de l’echo de A', 'Un silence complet', 'Un deuxième morceau en plus de B'],
      bonnes: [0],
      explication: 'L’echo lancé sur A continue après la coupe : il fait le lien jusqu’à ce que B s’installe.',
      demo: demoCourte,
    },
  ],
  erreurs: [
    'Couper sans lancer le nouveau morceau sur un début de phrase : la coupe se remarque.',
    'Laisser l’effet actif après la transition : l’echo couvre le nouveau morceau.',
    'Utiliser la coupe par défaut, parce qu’on n’a pas calé le tempo : choisissez-la quand elle sert le morceau.',
  ],
  sources: [
    {
      titre: 'Digital DJ Tips, The only five DJ transitions you’ll ever need (site commercial)',
      url: 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/',
      date: '2026-10-12',
    },
    SERATO_LITE,
    RB_MANUEL,
    { titre: 'rekordbox, limites du plan Free (FAQ)', url: 'https://rekordbox.com/en/support/faq/plans-7/', date: '2026-12-05' },
  ],
};
