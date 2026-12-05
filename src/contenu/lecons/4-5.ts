import type { Lecon, Source } from '@/contenu/types';

const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const RB_FAQ7: Source = {
  titre: 'rekordbox 7, questions fréquentes (abonnement ou Hardware Unlock pour enregistrer avec un équipement)',
  url: 'https://rekordbox.com/en/support/faq/rekordbox7/',
  date: '2026-12-05',
};
const SERATO_ENREGISTRER: Source = {
  titre: 'Serato, Recording your sets with Serato DJ (blog, 2017)',
  url: 'https://serato.com/latest/blog/20326/recording-your-sets-with-serato-dj',
  date: '2017',
};
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (enregistrement)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };

export const lecon: Lecon = {
  id: '4.5',
  niveau: 4,
  lot: 2,
  titre: 'S’enregistrer et s’écouter',
  objectif: 'Enregistrer un mix, le réécouter avec méthode et choisir ce qu’il faut retravailler.',
  dureeMin: 12,
  notions: [
    'En jouant, on écoute à moitié : on regarde les platines, on prépare la suite. En réécoutant, on entend ce que la salle entend : deux grosses caisses décalées, une basse qui manque, un niveau qui saute.',
    'Pour s’enregistrer, il faut que le logiciel le permette : Serato DJ Pro enregistre avec son bouton REC, rekordbox avec son panneau Recording. Serato DJ Lite et le Practice Mode n’enregistrent pas.',
    'La méthode d’écoute en trois passes :',
    '- une première écoute sans rien noter, pour le ressenti ;',
    '- une deuxième avec le minutage : notez chaque moment faible, par exemple « 12:40, deux kicks » ;',
    '- une notation de 1 à 4 sur six critères.',
    'Les six critères de la grille de Set : calage, phrasé, niveaux, basses et égaliseur, sélection et harmonie, énergie et déroulé. Les deux notes les plus basses renvoient vers la leçon et l’exercice à reprendre.',
    'Set ne stocke pas votre fichier audio : vous notez où il se trouve. Vous pouvez comparer un mix au précédent, critère par critère. Vous ne cherchez pas un mix parfait, mais un mix un peu meilleur que le dernier.',
    'La liste des morceaux jouée se retrouve dans l’historique du logiciel : le panneau History dans Serato DJ, [Histories] dans rekordbox.',
  ],
  outil: 'mix',
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Choisissez où le fichier sera enregistré avec le réglage « REC Location ».' },
      { texte: 'Vérifiez que la source est « Mix ».' },
      { texte: 'Cliquez sur « REC » en haut de l’écran avant de jouer.', detail: 'Si vous oubliez d’enregistrer, le fichier temporaire est effacé.' },
      { texte: 'Jouez votre mix, puis arrêtez l’enregistrement avec « REC ».' },
      { texte: 'Ouvrez le panneau « History » pour retrouver les morceaux joués.' },
    ],
    remarque:
      'Pro seulement : l’enregistrement est indisponible en Practice Mode, avec Serato DJ Lite et avec du streaming. Les sources sur REC datent de 2017 : à revérifier en version 5.2.',
    sources: [SERATO_ENREGISTRER, SERATO_PRO],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Ouvrez le panneau « Recording » dans la section globale.' },
      { texte: 'Choisissez la source « Master Out » pour le mixeur interne.', detail: 'Le fichier est un WAV.' },
      { texte: 'Lancez l’enregistrement avant de jouer, puis jouez votre mix.', detail: 'L’enregistrement s’arrête seul après 20 secondes de silence.' },
      { texte: 'Retrouvez les morceaux joués dans « Histories ».', detail: 'Un morceau joué plus d’une minute en mode PERFORMANCE y est consigné.' },
    ],
    remarque:
      'Raccourci : « ctrl/cmd + Entrée » dans « Performance 1 ». Avec un équipement DJ, la FAQ demande un abonnement ou un appareil « Hardware Unlock ». Enregistrer sans matériel en plan Free : non vérifié, À vérifier dans votre logiciel. Les morceaux en streaming ne s’enregistrent pas.',
    sources: [RB_MANUEL, RB_FAQ7],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Dans quel format rekordbox enregistre-t-il votre mix ?',
      choix: ['MP3', 'WAV', 'AAC'],
      bonnes: [1],
      explication: 'rekordbox enregistre en WAV. L’enregistrement s’arrête seul après 20 secondes de silence.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Serato DJ peut enregistrer votre mix en Practice Mode.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Le Practice Mode n’enregistre pas. L’enregistrement demande Serato DJ Pro.',
    },
    {
      type: 'multiple',
      enonce: 'Lesquels sont des critères de la grille d’auto-évaluation de Set ?',
      choix: ['Le calage', 'Le phrasé', 'Les niveaux', 'Le nombre de morceaux joués'],
      bonnes: [0, 1, 2],
      explication: 'Calage, phrasé, niveaux, basses et égaliseur, sélection et harmonie, énergie et déroulé. Le nombre de morceaux n’en fait pas partie.',
    },
    {
      type: 'unique',
      enonce: 'Que font les deux notes les plus basses de la grille ?',
      choix: [
        'Elles renvoient vers la leçon et l’exercice à reprendre',
        'Elles bloquent la leçon suivante',
        'Elles sont effacées',
      ],
      bonnes: [0],
      explication: 'Elles désignent ce qu’il faut retravailler. Rien n’est bloqué : tout le parcours reste ouvert.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Set stocke le fichier audio de votre mix.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Set ne garde que vos notes et l’endroit où se trouve le fichier.',
    },
  ],
  erreurs: [
    'Oublier de lancer l’enregistrement avant de jouer : dans Serato DJ, le fichier temporaire est alors effacé.',
    'Se noter à l’impression, sans minutage : notez le moment précis de chaque défaut.',
    'Se réécouter une seule fois, en jouant déjà dans sa tête : faites une écoute pour le ressenti, une autre pour le détail.',
  ],
  sources: [SERATO_ENREGISTRER, SERATO_PRO, RB_MANUEL, RB_FAQ7],
};
