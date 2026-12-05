import type { Lecon, Source } from '@/contenu/types';

const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais), modes EXPORT et PERFORMANCE',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const RB_INTRO: Source = {
  titre: 'rekordbox 7.2.14, guide d’introduction (français)',
  url: 'https://cdn.rekordbox.com/files/20260409151336/rekordbox7.2.14_introduction_FR.pdf',
  date: '2026-12-05',
};
const SERATO_LITE: Source = { titre: 'Serato DJ Lite : ce qu’il offre et ne fait pas', url: 'https://serato.com/dj-lite', date: '2026-12-05' };
const SERATO_MATERIEL: Source = { titre: 'Serato DJ : matériel compatible', url: 'https://serato.com/dj/hardware', date: '2026-12-05' };

export const lecon: Lecon = {
  id: '4.6',
  niveau: 4,
  lot: 2,
  titre: 'Du salon au club : clé USB, platines de club, retour cabine',
  objectif: 'Savoir ce qui change quand on joue sur le matériel d’un club, et comment préparer sa clé USB.',
  dureeMin: 10,
  notions: [
    'Chez vous, votre ordinateur fait tout : bibliothèque, analyse, lecture. Dans un club, le matériel est celui de la salle, et vous n’y apportez parfois qu’une clé USB, ou votre ordinateur.',
    'Avec rekordbox, deux modes existent : EXPORT, pour préparer la bibliothèque et l’exporter vers une clé USB, et PERFORMANCE, pour mixer. On prépare donc tout en amont, dans le mode EXPORT.',
    'Les memory cues sont des repères sauvegardés pour les lecteurs CDJ et XDJ, à raison de 10 par morceau. Les boucles sauvegardées sont rangées au même endroit. Posez-les sur vos points de départ de mix.',
    'Avec Serato DJ Lite, pas de CDJ ni de tables de club. Pour Serato DJ Pro, vérifiez la liste du matériel compatible. Nos sources ne décrivent pas de procédure de clé USB pour CDJ avec Serato.',
    'Le retour de cabine (booth) est la sortie qui alimente l’enceinte tournée vers le DJ, pour s’entendre sans le son de la salle. Son niveau se règle sur la table du club : nos sources ne disent rien de plus, demandez à l’équipe sur place.',
    'Avant le soir J :',
    '- demandez le modèle des platines et de la table du club ;',
    '- vérifiez que vos fonctions favorites (boucles, effets, repères) passent sur ce matériel ;',
    '- gardez la liste de votre set sur vous (l’export texte de Set).',
  ],
  schema: 'controleur',
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Ouvrez la page du matériel compatible sur serato.com et cherchez le modèle de platines ou de table du club.' },
      { texte: 'Contrôlez le plan nécessaire : Serato DJ Lite ne se branche pas à des CDJ ni à des tables de club.' },
      { texte: 'Gardez la liste de votre set, par exemple l’export texte de Set.' },
    ],
    remarque:
      'À vérifier dans votre logiciel : la préparation d’une clé USB pour des CDJ avec Serato n’est pas documentée dans nos sources. Serato n’a pas d’export de bibliothèque lisible : seul l’historique d’une session s’exporte.',
    sources: [SERATO_LITE, SERATO_MATERIEL],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « EXPORT » : c’est là qu’on prépare la bibliothèque et qu’on l’exporte vers une clé USB.' },
      { texte: 'Analysez vos morceaux, puis vérifiez les grilles (leçon 2.4).' },
      {
        texte: 'Posez vos memory cues avec le mode pad « MEMORY CUE ».',
        detail: '10 par morceau. Au clavier dans « Performance 1 » : « maj + T » (platine 1) ou « maj + P » (platine 2).',
      },
      { texte: 'Exportez vers la clé USB, en suivant le mode EXPORT du manuel (page 62).', detail: 'À vérifier dans votre logiciel : les noms exacts des boutons d’export ne figurent pas dans nos sources.' },
      { texte: 'Gardez la liste de votre set, par exemple l’export texte de Set.' },
    ],
    remarque:
      'Les memory cues servent aux lecteurs CDJ et XDJ. Le contrôle d’un équipement DJ en mode PERFORMANCE demande un abonnement (Core ou plus) ou un appareil Hardware Unlock.',
    sources: [RB_MANUEL, RB_INTRO, { titre: 'rekordbox 7, questions fréquentes', url: 'https://rekordbox.com/en/support/faq/rekordbox7/', date: '2026-12-05' }],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Quel mode de rekordbox sert à préparer sa bibliothèque et à l’exporter vers une clé USB ?',
      choix: ['PERFORMANCE', 'EXPORT'],
      bonnes: [1],
      explication: 'EXPORT prépare la bibliothèque et l’exporte (clé USB, PRO DJ LINK). PERFORMANCE sert à mixer.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Les memory cues sont des repères sauvegardés pour les lecteurs CDJ et XDJ.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'rekordbox en accepte 10 par morceau, posés avec le mode pad MEMORY CUE.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Serato DJ Lite se branche à des CDJ et à des tables de club.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'D’après la page de Serato DJ Lite, il n’y a pas de CDJ ni de tables de club avec Lite.',
    },
    {
      type: 'unique',
      enonce: 'Que désigne le retour de cabine (booth) ?',
      choix: [
        'La sortie qui alimente l’enceinte tournée vers le DJ',
        'La sortie vers le public',
        'Le casque de pré-écoute',
      ],
      bonnes: [0],
      explication: 'Il permet au DJ de s’entendre sans le son de la salle. Son niveau se règle sur la table du club.',
    },
  ],
  erreurs: [
    'Découvrir le matériel du club le soir même : demandez le modèle des platines et de la table avant.',
    'Compter sur des fonctions qui ne passent pas sur ce matériel (effets, boucles, repères) : vérifiez-les avant.',
    'Venir sans la liste de son set : gardez-la sur vous, hors de l’ordinateur.',
  ],
  sources: [RB_MANUEL, RB_INTRO, SERATO_LITE, SERATO_MATERIEL],
};
