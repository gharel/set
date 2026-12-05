import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.1',
  niveau: 2,
  lot: 1,
  titre: 'Sync : ce qu’il fait, quand s’en passer',
  objectif: 'Savoir ce que fait le bouton Sync, ce qu’il ne vérifie pas, et pourquoi apprendre à caler sans lui.',
  dureeMin: 10,
  notions: [
    'Sync (de « synchroniser ») règle le tempo de la platine B sur celui de la platine A, puis aligne les temps. C’est un gain de temps réel, et il n’y a aucune honte à l’utiliser.',
    'Son défaut : Sync fait confiance à la grille de temps du morceau, celle que l’analyse a calculée. Si la grille est décalée ou fausse, Sync cale des temps faux. Vous entendez alors les deux kicks se doubler, alors que le logiciel affiche « calé ».',
    'Il y a deux façons de caler :',
    '- sur une grille : Serato DJ propose Smart Sync (Pro seulement), rekordbox propose BEAT SYNC ;',
    '- sans grille : Simple Sync dans Serato DJ, qui aligne le BPM et les transitoires les plus proches. rekordbox n’a pas d’équivalent nommé : BEAT SYNC demande une analyse.',
    'Dans rekordbox, le bouton MASTER désigne la platine de référence du tempo : les autres platines suivent. Les boutons x 1, x 2 et x 1/2 permettent de caler à vitesse égale, double ou moitié.',
    'Quand s’en passer ? Quand la grille est douteuse, quand vous voulez comprendre pourquoi deux morceaux ne s’accordent pas, ou quand votre matériel n’a pas de Sync. Savoir caler à l’oreille (leçon 2.3) rend aussi Sync plus sûr : vous reconnaissez tout de suite quand il se trompe.',
    'Les exercices de Set interdisent Sync, sauf en facile pour « Caler le tempo », où il sert à comparer.',
  ],
  demo: {
    titre: 'Sync cale aussi la phase',
    description:
      'Deux morceaux au même tempo : B est d’abord en retard, on entend un galop. Puis les temps de B sont alignés sur ceux de A, comme le fait Sync.',
    pistes: { A: 11, B: 12 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'lire', voie: 'B' },
      { temps: 0, action: 'decaler', voie: 'B', valeur: 40, libelle: 'B en retard de 40 ms : un galop' },
      { temps: 16, action: 'decaler', voie: 'B', valeur: 0, libelle: 'Temps alignés, comme après Sync : un seul kick' },
    ],
    dureeTemps: 32,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine A.' },
      {
        texte: 'Choisissez le mode de Sync dans « Setup » > « DJ Preferences » : « Simple Sync » ou « Smart Sync ».',
        detail: 'Smart Sync utilise les grilles et est réservé à Serato DJ Pro. Simple Sync n’en utilise pas.',
      },
      { texte: 'Appuyez sur « Sync » sur la platine B.' },
      {
        texte: 'Écoutez : les deux kicks ne doivent faire qu’un. Sinon, arrêtez Sync et vérifiez la grille (leçon 2.4).',
        detail: 'Le raccourci clavier de Sync n’est pas documenté dans nos sources.',
      },
    ],
    remarque:
      'Smart Sync : Serato DJ Pro seulement. Les pages d’aide de Serato sur Sync n’ont pas pu être ouvertes automatiquement : le chemin « Setup > DJ Preferences » est à confirmer dans votre version.',
    sources: [
      { titre: 'Serato DJ Pro : fonctions Pro (Smart Sync, Quantize)', url: 'https://serato.com/dj/pro', date: '2026-12-05' },
      { titre: 'Serato : Sync (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/203056994-SYNC-with-Serato-DJ', date: '2026-12-05' },
      { titre: 'Serato : Smart Sync (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/227627088-Smart-Sync-Using-Beatgrids', date: '2026-12-05' },
      { titre: 'Serato : Simple Sync (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/226378287-Simple-Sync-No-Beatgrids', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Analysez les morceaux : BEAT SYNC en a besoin (leçon 1.3).' },
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine 1.' },
      {
        texte: 'Désignez la platine de référence avec « MASTER ».',
        detail: 'Raccourci : Maj + Q (platine 1) ou Maj + Y (platine 2).',
      },
      {
        texte: 'Appuyez sur « BEAT SYNC » sur la platine 2.',
        detail: 'Raccourci : Q (platine 1) ou Y (platine 2). Préréglage « Performance 1 ».',
      },
      { texte: 'Si besoin, choisissez « x 1 », « x 2 » ou « x 1/2 » pour caler à vitesse égale, double ou moitié.' },
      { texte: 'Écoutez : les deux kicks ne doivent faire qu’un. Sinon, vérifiez la grille (leçon 2.4).' },
    ],
    remarque:
      'Avec les fractions de temps de Quantize (1/16 à 1/2), BEAT SYNC est désactivé. Le préréglage « Performance 2 » ne montre pas de raccourci BEAT SYNC dans le PDF lu.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais), pages 169 et 170', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  exercice: { id: 'caler', niveau: 'facile' },
  quiz: [
    {
      type: 'unique',
      enonce: 'Que fait Sync ?',
      choix: [
        'Il règle le tempo de B sur A et aligne les temps',
        'Il change la tonalité de B',
        'Il choisit le morceau suivant',
      ],
      bonnes: [0],
      explication: 'Sync règle le tempo de la platine B sur celui de A, puis aligne les temps. Il ne touche ni à la tonalité ni au choix des morceaux.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Smart Sync est disponible dans Serato DJ Lite.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Faux. Smart Sync, qui utilise les grilles de temps, est réservé à Serato DJ Pro.',
    },
    {
      type: 'unique',
      enonce: 'La grille d’un morceau est décalée par l’analyse. Que se passe-t-il avec Sync ?',
      choix: [
        'Sync corrige la grille tout seul',
        'Sync cale sur une grille fausse : les kicks se doublent',
        'Sync refuse de fonctionner',
      ],
      bonnes: [1],
      explication: 'Sync fait confiance à la grille. Si elle est fausse, il aligne des temps faux, et on entend un galop alors que le logiciel affiche « calé ».',
    },
    {
      type: 'unique',
      enonce: 'Que faut-il faire dans rekordbox avant d’utiliser BEAT SYNC sur un morceau ?',
      choix: ['L’analyser', 'Le noter avec des étoiles', 'Activer le mode EXPORT'],
      bonnes: [0],
      explication: 'BEAT SYNC s’appuie sur la grille de temps calculée par l’analyse.',
    },
  ],
  erreurs: [
    'Faire confiance à Sync sans écouter : une grille décalée se voit sur l’écran, mais surtout elle s’entend.',
    'Ne jamais apprendre à caler sans Sync : le jour où la grille est fausse, vous ne saurez pas corriger.',
    'Utiliser BEAT SYNC sur un morceau jamais analysé dans rekordbox.',
  ],
  sources: [
    { titre: 'Serato DJ Pro : fonctions Pro (Smart Sync, Quantize)', url: 'https://serato.com/dj/pro', date: '2026-12-05' },
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
  ],
};
