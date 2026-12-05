import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_LITE: Source = { titre: 'Serato DJ Lite : fonctions (FX)', url: 'https://serato.com/dj-lite', date: '2026-12-05' };
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (FX Pro)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };
const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};

/** Trois echos de durées croissantes, chacun lancé sur un début de mesure de A. */
const demoEchos: Demo = {
  titre: 'Un echo de 1, 2 puis 4 temps',
  description:
    'A joue seule. Trois echos se déclenchent sur un début de mesure, de plus en plus longs : 1 temps, 2 temps, puis 4 temps. Chaque répétition tombe sur le rythme.',
  pistes: { A: 15 },
  departs: { A: 160 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: -1 },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 24, action: 'echo', voie: 'A', valeur: 1, libelle: 'Echo de 1 temps' },
    { temps: 40, action: 'echo', voie: 'A', valeur: 2, libelle: 'Echo de 2 temps' },
    { temps: 56, action: 'echo', voie: 'A', valeur: 4, libelle: 'Echo de 4 temps' },
  ],
  dureeTemps: 80,
};

export const lecon: Lecon = {
  id: '3.6',
  niveau: 3,
  lot: 1,
  titre: 'Les effets avec mesure',
  objectif: 'Caler la durée d’un effet sur la mesure du morceau pour qu’il reste dans le rythme.',
  dureeMin: 8,
  notions: [
    'Un effet transforme le son d’une voie : echo, reverb, flanger… Il se règle en durée ou en intensité, et se lance ou se coupe d’un geste.',
    'Un effet « avec mesure » a une durée calée sur le tempo, comptée en temps : un temps, deux temps, quatre temps. L’echo répète alors le son pile sur le rythme. Sans mesure, les répétitions tombent entre les temps et brouillent le groove.',
    'Un temps dure 60 ÷ BPM secondes : à 128 BPM, environ 0,47 s.',
    'Où poser un effet ? En house, les événements de mixage (entrée du morceau suivant, échange des basses, pics d’effets) se calent sur des phrases de 8 ou 16 mesures. Lancez l’effet sur un début de mesure, laissez-le jouer, coupez-le sur le 1 de la phrase suivante.',
    'Un seul effet à la fois, et un geste net : un effet qui reste allumé finit par ne plus rien dire.',
    'Dans les logiciels : Serato DJ Lite compte 6 préréglages FX et 2 FX de voie, Pro plus de 20 FX. rekordbox a ses effets dans le mode Performance. Les noms des effets et de leur réglage de durée ne figurent pas dans nos sources : cherchez-les dans votre version.',
  ],
  schema: 'phrase',
  demo: demoEchos,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur la platine 1 et lancez-le avec « W ».' },
      { texte: 'Ouvrez le panneau des effets (FX) et choisissez un effet pour la voie de la platine 1.' },
      { texte: 'Cherchez le réglage qui cale la durée de l’effet sur le tempo, en temps.' },
      { texte: 'Sur un début de mesure, activez l’effet. Écoutez : les répétitions tombent-elles sur le rythme ?' },
      { texte: 'Coupez l’effet sur le 1 de la phrase suivante.' },
    ],
    remarque:
      'À vérifier dans votre logiciel : les noms des effets, du réglage de durée en temps et de l’activation ne figurent pas dans nos sources. Serato DJ Lite offre 6 préréglages FX et 2 FX de voie ; Pro ajoute plus de 20 FX.',
    sources: [SERATO_LITE, SERATO_PRO],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et lancez un morceau sur la platine 1.' },
      { texte: 'Ouvrez la section des effets et choisissez un effet pour la voie 1.' },
      { texte: 'Cherchez le réglage qui cale la durée de l’effet sur le tempo, en temps.' },
      { texte: 'Sur un début de mesure, activez l’effet. Écoutez : les répétitions tombent-elles sur le rythme ?' },
      { texte: 'Coupez l’effet sur le 1 de la phrase suivante.' },
    ],
    remarque:
      'À vérifier dans votre logiciel : les noms des effets et de leur réglage de durée ne figurent pas dans nos sources. Les RMX EFFECTS demandent un plan Creative ou plus.',
    sources: [RB_MANUEL, { titre: 'rekordbox, plans', url: 'https://rekordbox.com/en/plan/', date: '2026-12-05' }],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Pourquoi caler un effet sur la mesure ?',
      choix: [
        'Pour que ses répétitions tombent sur le rythme',
        'Pour qu’il soit plus fort',
        'Pour changer la tonalité du morceau',
      ],
      bonnes: [0],
      explication: 'Calé sur le tempo, l’effet reste dans le groove. Décalé, il brouille le rythme.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Un temps dure 60 ÷ BPM secondes.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'À 128 BPM, 60 ÷ 128 donne environ 0,47 s par temps.',
    },
    {
      type: 'unique',
      enonce: 'En house, où poser un pic d’effet ?',
      choix: ['N’importe où', 'Sur un changement de phrase de 8 ou 16 mesures', 'Uniquement à la toute fin du morceau'],
      bonnes: [1],
      explication: 'Pour la house, les pics d’effets se calent sur des phrases de 8 ou 16 mesures (blog de Pioneer DJ).',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez les trois echos. Lequel dure le plus longtemps ?',
      choix: ['Le premier', 'Le deuxième', 'Le troisième'],
      bonnes: [2],
      explication: 'Les trois durent 1, 2 puis 4 temps : le troisième est le plus long.',
      demo: demoEchos,
    },
  ],
  erreurs: [
    'Laisser l’effet allumé en permanence : il finit par ne plus rien dire.',
    'Lancer l’effet entre deux temps : les répétitions décalées brouillent le rythme.',
    'Oublier de couper l’effet sur le 1 de la phrase suivante : il couvre la suite.',
  ],
  sources: [
    { titre: 'Blog Pioneer DJ, tempos et phrases en house', url: 'https://blog.pioneerdj.com/?p=6295', date: '2026-12-05' },
    SERATO_LITE,
    SERATO_PRO,
    RB_MANUEL,
  ],
};
