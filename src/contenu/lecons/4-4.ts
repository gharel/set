import type { Lecon, Source } from '@/contenu/types';

const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const RB_XML: Source = {
  titre: 'AlphaTheta, format XML de rekordbox (liste des champs)',
  url: 'https://cdn.rekordbox.com/files/20200410160904/xml_format_list.pdf',
  date: '2026-12-05',
};
const SERATO_50: Source = {
  titre: 'Serato DJ Pro 5.0.0 : notes de version (import de playlists .m3u)',
  url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes',
  date: '2026-12-05',
};

export const lecon: Lecon = {
  id: '4.4',
  niveau: 4,
  lot: 2,
  titre: 'Préparer un set',
  objectif: 'Choisir et ordonner ses morceaux avant de jouer, puis retrouver cet ordre dans son logiciel.',
  dureeMin: 15,
  notions: [
    'Préparer un set, c’est décider à l’avance de l’ordre des morceaux et repérer les enchaînements risqués, pour ne pas les découvrir en jouant. La préparation ne remplace pas l’écoute : un enchaînement qui marche sur le papier peut sonner faux.',
    'Cinq étapes :',
    '- rassemblez vos morceaux dans un crate (Serato DJ) ou une playlist (rekordbox) ;',
    '- notez pour chacun le BPM, la tonalité et votre énergie de 1 à 10 (leçon 4.2) ;',
    '- ordonnez-les selon une courbe : montée, plateau, montée puis descente, ou libre ;',
    '- contrôlez chaque enchaînement : tonalités, écart de tempo, saut d’énergie ;',
    '- retrouvez l’ordre dans votre logiciel.',
    'L’outil « Préparer un set » de Set fait les contrôles pour chaque paire de morceaux, propose un ordre et l’exporte en texte ou en CSV. Il ne lit jamais vos fichiers audio, seulement le titre, l’artiste, le BPM, la tonalité, la durée et l’emplacement.',
    'Import : rekordbox sait exporter toute la collection en XML (format documenté par AlphaTheta), et Set le lit. Pour Serato DJ, nous n’avons trouvé aucun export lisible de la bibliothèque : saisissez vos morceaux à la main.',
    'Prévoyez un plan B : deux morceaux possibles pour la suite, au cas où la salle ne répond pas comme prévu.',
  ],
  schema: 'courbe-energie',
  outil: 'set',
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Créez un crate pour votre set et glissez-y vos morceaux.', detail: 'Un crate peut contenir des subcrates : glissez un crate dans un autre.' },
      {
        texte: 'Notez le BPM, la tonalité et l’énergie de chaque morceau dans Set (saisie manuelle).',
        detail: 'Nous n’avons trouvé aucun export de bibliothèque lisible dans les sources officielles de Serato.',
      },
      { texte: 'Dans Set, proposez un ordre et exportez le texte ou le CSV.' },
      {
        texte: 'Remettez les morceaux dans cet ordre dans votre crate, à la main.',
        detail: 'Serato DJ Pro 5.0 a ajouté l’import de playlists .m3u : acceptera-t-il aussi .m3u8, l’export de Set ? À vérifier dans votre logiciel.',
      },
    ],
    remarque:
      'L’historique d’une session s’exporte en .txt, .csv ou .m3u d’après un blog de Serato de 2014 : à revérifier en version 5.2. Set importera ce CSV si le format est confirmé.',
    sources: [SERATO_50, { titre: 'Serato, pro tips : Serato DJ playlists (blog)', url: 'https://serato.com/latest/blog/17233/pro-tips-serato-dj-playlists', date: '2014' }],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Dans « Playlists », créez une playlist pour votre set et glissez-y vos morceaux depuis « Collection ».' },
      {
        texte: 'Ouvrez le menu File et choisissez « Export Collection in xml format ».',
        detail: 'Le fichier contient toute la collection et ses playlists. Les morceaux d’un autre ordinateur, via Cloud Library Sync, ne sont pas exportés.',
      },
      { texte: 'Dans Set, importez le fichier XML, choisissez votre playlist et ordonnez le set.' },
      {
        texte: 'Remettez les morceaux dans cet ordre dans votre playlist, à la main.',
        detail: 'L’import d’un fichier .m3u8 dans rekordbox n’est pas documenté dans nos sources : à vérifier dans votre logiciel.',
      },
    ],
    remarque:
      'L’option « Export BeatGrid information » (Preferences > Advanced > Database > rekordbox xml) n’est pas nécessaire à Set. La valeur exacte de l’attribut de tonalité du fichier est à relever sur un vrai export.',
    sources: [RB_MANUEL, RB_XML],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Quel logiciel exporte toute sa collection dans un format XML documenté ?',
      choix: ['Serato DJ', 'rekordbox', 'Les deux'],
      bonnes: [1],
      explication: 'rekordbox exporte la collection avec « Export Collection in xml format ». Pour Serato DJ, aucun export lisible de la bibliothèque n’a été trouvé.',
    },
    {
      type: 'unique',
      enonce: 'Que lit Set dans un fichier XML rekordbox ?',
      choix: [
        'Le titre, l’artiste, le BPM, la tonalité, la durée et l’emplacement du fichier',
        'Le contenu audio des morceaux',
        'Les réglages de l’égaliseur',
      ],
      bonnes: [0],
      explication: 'Les fichiers audio ne sont jamais lus : Set n’utilise que ces informations, en local.',
    },
    {
      type: 'multiple',
      enonce: 'Que contrôle Set pour chaque enchaînement ?',
      choix: ['L’harmonie des tonalités', 'L’écart de tempo', 'Le saut d’énergie', 'Le volume des morceaux'],
      bonnes: [0, 1, 2],
      explication: 'Harmonie, écart de tempo et saut d’énergie. Le volume se règle avec le gain, pas dans la préparation.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Un enchaînement qui marche sur le papier sonne forcément bien.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Les contrôles sont des points de départ. Écoutez vos enchaînements avant de jouer.',
    },
  ],
  erreurs: [
    'Préparer sans écouter : un enchaînement qui marche sur le papier peut sonner faux.',
    'Trier le set sur le seul BPM : l’énergie et les tonalités comptent autant.',
    'Ne prévoir aucun plan B : prévoyez deux suites possibles pour chaque morceau.',
  ],
  sources: [
    RB_MANUEL,
    RB_XML,
    SERATO_50,
    {
      titre: 'pyrekordbox, format XML de rekordbox (documentation tierce)',
      url: 'https://pyrekordbox.readthedocs.io/en/stable/formats/xml.html',
      date: '2026-12-05',
    },
  ],
};
