import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const SERATO_PRACTICE: Source = {
  titre: 'Serato DJ Pro 2.0.0 : notes de version (Practice Mode)',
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

/** Bascule des basses au début de la 2e phrase (A part d’un début de phrase : 160 = 5 × 32 temps). */
const demoBascule: Demo = {
  titre: 'La bascule des basses',
  description:
    'A et B jouent calées. B entre avec ses graves coupés. Au début de la phrase suivante, les graves de A se coupent et ceux de B s’ouvrent : une seule basse à la fois.',
  pistes: { A: 7, B: 8 },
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
    { temps: 32, action: 'texte', libelle: 'Début de phrase : la basse change de morceau.' },
    { temps: 64, action: 'fader', voie: 'A', valeur: 0 },
    { temps: 64, action: 'pause', voie: 'A' },
  ],
  dureeTemps: 96,
};

/** Les deux basses jouent ensemble pendant une phrase, puis celles de A se coupent. */
const demoBoueux: Demo = {
  titre: 'Deux basses en même temps',
  description: 'A et B jouent avec tous leurs graves pendant une phrase. Puis les graves de A se coupent : le son s’éclaircit.',
  pistes: { A: 7, B: 8 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'A', bande: 'graves', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: 0 },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 0, action: 'lire', voie: 'B' },
    { temps: 0, action: 'texte', libelle: 'Les deux basses jouent ensemble.' },
    { temps: 32, action: 'eq', voie: 'A', bande: 'graves', valeur: -Infinity, libelle: 'Graves de A coupés' },
  ],
  dureeTemps: 64,
};

export const lecon: Lecon = {
  id: '3.2',
  niveau: 3,
  lot: 1,
  titre: 'L’égaliseur et la bascule des basses',
  objectif: 'Échanger les graves de deux morceaux au début d’une phrase pour que la grosse caisse et la basse restent nettes.',
  dureeMin: 12,
  notions: [
    'L’égaliseur (EQ) règle chaque voie en trois bandes : graves, médiums et aigus. Baisser une bande retire ces sons de la voie, la baisser au minimum les coupe.',
    'Le problème : deux lignes de basse jouées en même temps donnent un son boueux. Dans la house, la grosse caisse et la basse portent le rythme. Les entendre en double, c’est perdre la netteté.',
    'La parade, c’est le bass swap (échange des basses) :',
    '- baissez complètement les graves du morceau entrant avant de le lancer ;',
    '- laissez-le jouer avec ses médiums et ses aigus, au-dessus de la basse de l’autre ;',
    '- au début d’une phrase, coupez les graves du morceau sortant et ouvrez ceux du morceau entrant.',
    'Digital DJ Tips en donne un exemple : quatre mesures après le début d’une transition de huit mesures, on échange les graves. Une idée plus ancienne va dans le même sens : couper les graves de A autant que possible pour laisser la place à la basse de B.',
    'Pourquoi au début d’une phrase ? Le changement de basse tombe alors avec le changement de structure, et l’oreille le prend pour un événement du morceau, pas pour un défaut.',
    'Deux façons de faire : franche (on coupe l’un et on ouvre l’autre sur le même temps) ou progressive sur une mesure.',
    'Sans contrôleur, rekordbox a un mixeur interne avec HIGH, MID et LOW. Pour Serato DJ, l’égaliseur à l’écran du Practice Mode n’est pas vérifié : entraînez-vous sur les platines de Set.',
  ],
  schema: 'bascule-basses',
  demo: demoBascule,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Branchez un contrôleur, chargez un morceau sur chaque platine et lancez la platine 1 avec « W ».' },
      { texte: 'Sur la voie de la platine 2, baissez le réglage des graves au minimum.' },
      { texte: 'Montez le fader de voie de la platine 2 (ou le crossfader).' },
      { texte: 'Lancez la platine 2 sur un début de phrase de la platine 1, avec « S ».' },
      { texte: 'Au début de la phrase suivante, baissez les graves de la platine 1 au minimum et remontez ceux de la platine 2, ensemble.' },
      { texte: 'Écoutez : la grosse caisse reste-t-elle nette, sans trou ni double basse ?' },
    ],
    remarque:
      'Avec un contrôleur. Sans contrôleur, le Practice Mode donne deux platines et un crossfader à l’écran ; son égaliseur et ses faders de voie ne sont pas vérifiés : À vérifier dans votre logiciel. Les noms exacts des réglages de graves ne sont pas dans nos sources : cherchez le réglage de graves de chaque voie.',
    sources: [SERATO_RACCOURCIS, SERATO_PRACTICE],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      {
        texte: 'Passez en mode « PERFORMANCE », sans contrôleur : le mixeur interne s’affiche.',
        detail: 'Il comporte HIGH, MID, LOW, un fader de voie, la courbe du crossfader et la pré-écoute casque.',
      },
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine 1.', detail: '« Z » dans « Performance 1 », « W » dans « Performance 2 ».' },
      { texte: 'Sur la voie de la platine 2, descendez « LOW » au minimum.' },
      { texte: 'Lancez la platine 2 sur un début de phrase de la platine 1.', detail: '« N » dans « Performance 1 », « S » dans « Performance 2 ».' },
      { texte: 'Au début de la phrase suivante, descendez « LOW » de la platine 1 et remontez « LOW » de la platine 2.' },
      { texte: 'Écoutez : la grosse caisse reste-t-elle nette ?' },
    ],
    remarque:
      'À la souris, on règle un bouton à la fois : la bascule se fait en deux gestes rapprochés, sur le même temps. Aucun raccourci par défaut pour l’égaliseur n’a été lu dans le PDF officiel.',
    sources: [RB_MANUEL, RB_RACCOURCIS],
  },
  exercice: { id: 'basses', niveau: 'facile', libelle: 'Bascule des basses' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Pourquoi coupe-t-on les graves du morceau entrant avant de le lancer ?',
      choix: [
        'Pour qu’il paraisse plus fort',
        'Pour éviter deux lignes de basse en même temps, qui donnent un son boueux',
        'Pour le caler sur le tempo de l’autre morceau',
      ],
      bonnes: [1],
      explication: 'Deux basses superposées brouillent la grosse caisse. On laisse la basse à un seul morceau à la fois.',
    },
    {
      type: 'unique',
      enonce: 'Quand échange-t-on les graves ?',
      choix: ['À n’importe quel moment de la phrase', 'Au début d’une phrase', 'À la toute fin du morceau sortant'],
      bonnes: [1],
      explication: 'Le changement de basse tombe avec le changement de structure : il paraît naturel.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Pendant la bascule, il vaut mieux entendre un instant les deux basses à fond ensemble.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Le chevauchement des graves brouille le son. Mieux vaut un échange net, sur le même temps.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : qu’est-ce qui rend le son boueux au début ?',
      choix: [
        'Les deux lignes de basse jouent en même temps',
        'Le tempo des deux morceaux diffère',
        'Les aigus de B sont coupés',
      ],
      bonnes: [0],
      explication: 'Quand les graves de A se coupent, la grosse caisse redevient nette : c’était le double de basse qui brouillait.',
      demo: demoBoueux,
    },
  ],
  erreurs: [
    'Ouvrir les graves du morceau entrant avant d’avoir coupé ceux du morceau sortant : le son devient boueux.',
    'Couper les graves de A sans rouvrir ceux de B : la basse disparaît et le mix sonne creux.',
    'Échanger les graves au milieu d’une phrase : le changement se remarque comme un défaut.',
  ],
  sources: [
    {
      titre: 'Digital DJ Tips, Why your DJ mixes sound muddy (site commercial)',
      url: 'https://www.digitaldjtips.com/why-your-dj-mixes-sound-muddy/',
      date: '2026-11-06',
    },
    {
      titre: 'Digital DJ Tips, The only five DJ transitions you’ll ever need (site commercial)',
      url: 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/',
      date: '2026-10-12',
    },
    {
      titre: 'DJ TechTools, EQ mixing : critical techniques and theory',
      url: 'https://djtechtools.com/2012/03/11/eq-critical-dj-techniques-theory/',
      date: '2012-03-11',
    },
    RB_MANUEL,
  ],
};
