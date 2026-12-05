import type { Lecon, Source } from '@/contenu/types';

const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};

export const lecon: Lecon = {
  id: '4.2',
  niveau: 4,
  lot: 2,
  titre: 'Tempo et énergie',
  objectif: 'Ordonner ses morceaux selon le tempo et l’énergie pour qu’un set monte et redescende sans à-coup.',
  dureeMin: 12,
  notions: [
    'Le tempo se mesure en BPM (battements par minute). Les fourchettes par genre ne sont pas normées : ce sont des ordres de grandeur, tirés de sources différentes.',
    '- deep house : de 110 à 125 BPM (Wikipédia) ;',
    '- house : de 115 à 130 BPM (Wikipédia) ;',
    '- tech house : de 124 à 135 BPM (blog de Pioneer DJ) ;',
    '- electro house : de 125 à 135 BPM (Wikipédia) ;',
    '- big room house : de 126 à 132 BPM (Wikipédia).',
    'Pour enchaîner, on cale le morceau entrant avec le pitch. Pitch nécessaire = (BPM visé ÷ BPM de départ − 1) × 100 : de 124 à 128 BPM, il faut +3,23 %. Set juge un écart jusqu’à 3 % confortable et jusqu’à 6 % possible : ce sont des choix de l’appli, pas une norme. Au-delà, changez de tempo progressivement ou coupez.',
    'L’énergie n’est écrite nulle part dans le fichier. C’est une note de 1 à 10 que vous donnez vous-même à chaque morceau, selon ce que vous ressentez. Le numéro d’une case de la roue (leçon 4.1) n’en est pas une.',
    'Un set suit une courbe d’énergie : montée, plateau, montée puis descente, ou libre. Set signale un saut de 3 points ou plus entre deux morceaux, un seuil de l’appli.',
    'Ordonner, c’est équilibrer trois choses : un tempo qui évolue sans à-coup, des tonalités compatibles, une énergie qui suit la courbe voulue.',
  ],
  schema: 'courbe-energie',
  outil: 'set',
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Affichez dans la bibliothèque les colonnes du BPM et de la tonalité.',
        detail: 'Ce sont des colonnes de tags standards ; leurs noms exacts sont à vérifier dans votre logiciel.',
      },
      {
        texte: 'Notez l’énergie de chaque morceau, de 1 à 10, dans un champ de tag que vous réservez à cet usage.',
        detail: 'Par exemple le commentaire : le champ exact est à vérifier dans votre logiciel.',
      },
      {
        texte: 'Créez un Smart Crate qui se remplit d’après ce mot-clé.',
        detail: 'Les Smart Crates se remplissent d’après des mots-clés lus dans les tags.',
      },
      { texte: 'Rangez les morceaux de votre set dans un crate, dans l’ordre voulu.' },
    ],
    remarque:
      'Aucune notion d’énergie n’existe dans Serato DJ : c’est votre note. Pas de « My Tag » trouvé dans nos sources, et les couleurs de la bibliothèque ne sont pas vérifiées.',
    sources: [
      { titre: 'Serato, comment utiliser les Smart Crates', url: 'https://support.serato.com/hc/en-us/articles/203021384-How-to-use-Smart-Crates', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Dans « Collection », filtrez par « BPM » et par « KEY » pour voir les morceaux voisins.' },
      {
        texte: 'Notez l’énergie avec « Rating » (étoiles), « Color » ou un « My Tag » que vous créez.',
        detail: '« Rating » compte de 0 à 5 étoiles : adaptez votre échelle de 1 à 10, ou préférez « My Tag ».',
      },
      {
        texte: 'Créez une « Intelligent Playlist » avec des règles sur le BPM et la tonalité.',
        detail: 'Les règles utilisent =, ≠, > et <.',
      },
      { texte: 'Glissez les morceaux dans une playlist, dans l’ordre de votre courbe.' },
    ],
    remarque: 'Aucune notion d’énergie n’existe dans rekordbox : c’est votre note.',
    sources: [RB_MANUEL],
  },
  quiz: [
    {
      type: 'vrai-faux',
      enonce: 'Les fourchettes de BPM par genre sont normées.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Ce sont des ordres de grandeur. Les sources donnent des fourchettes différentes pour un même genre.',
    },
    {
      type: 'unique',
      enonce: 'Quel pitch faut-il pour passer de 124 à 128 BPM ?',
      choix: ['Environ +1,6 %', 'Environ +3,2 %', 'Environ +6,4 %'],
      bonnes: [1],
      explication: '128 ÷ 124 − 1 = 0,0323, soit +3,23 %. Set juge cet écart confortable (jusqu’à 3 %) ou possible (jusqu’à 6 %).',
    },
    {
      type: 'vrai-faux',
      enonce: 'Le numéro d’une tonalité sur la roue donne l’énergie du morceau.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'L’énergie est votre note personnelle de 1 à 10. Le numéro de la roue sert à juger la compatibilité des tonalités.',
    },
    {
      type: 'unique',
      enonce: 'Dans Set, que se passe-t-il pour un saut d’énergie de 4 points entre deux morceaux ?',
      choix: ['Rien', 'Il est signalé', 'Il est interdit'],
      bonnes: [1],
      explication: 'Set signale un saut de 3 points ou plus : c’est un seuil de l’appli, qui n’interdit rien.',
    },
  ],
  erreurs: [
    'Prendre une fourchette de BPM pour une règle : regardez le BPM réel de vos morceaux.',
    'Confondre énergie, vitesse et tonalité : le BPM, la tonalité et l’énergie sont trois réglages à part.',
    'Trier le set sur un seul critère, par exemple le BPM : un bon ordre équilibre tempo, tonalité et énergie.',
  ],
  sources: [
    { titre: 'Wikipédia, House music', url: 'https://en.wikipedia.org/wiki/House_music', date: '2026-12-05' },
    { titre: 'Wikipédia, Deep house', url: 'https://en.wikipedia.org/wiki/Deep_house', date: '2026-12-05' },
    { titre: 'Wikipédia, Electro house', url: 'https://en.wikipedia.org/wiki/Electro_house', date: '2026-12-05' },
    { titre: 'Wikipédia, Big room house', url: 'https://en.wikipedia.org/wiki/Big_room_house', date: '2026-12-05' },
    { titre: 'Blog Pioneer DJ, tempos de la tech house', url: 'https://blog.pioneerdj.com/?p=6295', date: '2026-12-05' },
    RB_MANUEL,
  ],
};
