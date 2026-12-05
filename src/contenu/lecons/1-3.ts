import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.3',
  niveau: 1,
  lot: 1,
  titre: 'Préparer sa bibliothèque : importer, analyser, ranger',
  objectif: 'Faire entrer vos morceaux dans le logiciel, les faire analyser, puis les ranger pour les retrouver en quelques secondes.',
  dureeMin: 10,
  notions: [
    'Avant de mixer, le logiciel doit connaître vos morceaux. On parle d’importer (le logiciel les ajoute à sa bibliothèque), d’analyser (il calcule le tempo, la grille de temps, la tonalité) et de ranger (vous les classez).',
    'L’analyse est la plus importante. C’est elle qui donne le BPM, la grille de temps (les repères posés sur chaque temps) et la tonalité. Dans rekordbox, il faut analyser un morceau avant de pouvoir utiliser BEAT SYNC.',
    'Dans rekordbox, l’analyse automatique peut porter sur le BPM et la grille, la tonalité (KEY), les phrases (Phrase) et les voix (Vocal). Serato DJ Pro 5 a un nouveau moteur d’analyse, Lucid Beatgrids, qui suit les changements de tempo.',
    'Pour ranger, les deux logiciels proposent des listes que vous remplissez vous-même :',
    '- Serato DJ : les crates, qui peuvent contenir des subcrates ;',
    '- rekordbox : les playlists, rangées dans des dossiers, à partir de la Collection (tous vos morceaux).',
    'Ils proposent aussi des listes à règles. Dans Serato DJ, les Smart Crates ; dans rekordbox, les Intelligent Playlists, qui se remplissent d’après des critères comme le BPM ou la tonalité.',
    'Un conseil simple : un classement par usage. Par exemple « pour commencer la soirée », « pour monter l’énergie », « pour finir ». Écoutez toujours l’analyse d’un morceau avant de le jouer : une grille fausse se corrige (leçon 2.4).',
  ],
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Ajoutez vos fichiers audio à la bibliothèque de Serato DJ.',
        detail: 'Le chemin exact (glisser-déposer, bouton d’ajout) n’est pas documenté dans nos sources : à vérifier dans votre logiciel.',
      },
      {
        texte: 'Créez un crate pour une première liste, par exemple « Pour commencer ».',
        detail: 'L’emplacement du bouton de création n’est pas documenté dans nos sources : à vérifier dans votre logiciel.',
      },
      { texte: 'Glissez des morceaux dans ce crate.' },
      { texte: 'Pour regrouper, glissez un crate dans un autre : il devient un subcrate.' },
      {
        texte: 'Chargez un morceau sur une platine et regardez si la grille de temps est posée sur les grosses caisses.',
        detail: 'Serato DJ Pro 5 utilise le moteur Lucid Beatgrids. Quand l’analyse se lance et comment réanalyser un ancien morceau : à vérifier.',
      },
    ],
    remarque:
      'Les Smart Crates se remplissent d’après des mots-clés sur les tags. Serato DJ Lite gère aussi les crates. Les pages d’aide de Serato n’ont pas pu être ouvertes automatiquement : les noms de menus sont à confirmer dans votre version.',
    sources: [
      { titre: 'Serato DJ Pro 5.0.0 : notes de version (Lucid Beatgrids)', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes', date: '2026-12-05' },
      { titre: 'Serato : organiser sa bibliothèque en crates (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/227561407', date: '2026-12-05' },
      { titre: 'Serato : Smart Crates (aide en ligne)', url: 'https://support.serato.com/hc/en-us/articles/203021384-How-to-use-Smart-Crates', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      {
        texte: 'Importez vos morceaux depuis le menu « Fichier » > « Importer » (interface en français).',
        detail: 'Formats lus : ALAC, FLAC, WAV, AIFF, MP3, AAC.',
      },
      {
        texte: 'Ouvrez « Preferences > Analysis > Track Analysis > Auto Analysis » et choisissez les éléments à analyser : « BPM / Grid », « KEY », « Phrase », « Vocal ».',
        detail: 'Trois modes sont proposés : « Normal », « Dynamic », « Auto ».',
      },
      { texte: 'Retrouvez tous vos morceaux dans « Collection ».' },
      {
        texte: 'Créez une playlist dans « Playlists » et glissez-y des morceaux.',
        detail: 'Les playlists se rangent dans des dossiers.',
      },
      {
        texte: 'Essayez une « Intelligent Playlist » : une liste dont les règles portent sur le BPM, la tonalité, etc.',
      },
      {
        texte: 'Notez vos morceaux : « Rating » (étoiles), « Color », « Comment », « My Tag ».',
        detail: 'Ils servent ensuite de filtres.',
      },
    ],
    remarque:
      'Le manuel complet n’existe qu’en anglais : les libellés des menus peuvent rester en anglais même si l’interface est en français. L’analyse doit être faite avant d’utiliser BEAT SYNC.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox 7.2.14 : guide d’introduction (français)', url: 'https://cdn.rekordbox.com/files/20260409151336/rekordbox7.2.14_introduction_FR.pdf', date: '2026-04-09' },
    ],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Que devez-vous faire dans rekordbox avant d’utiliser BEAT SYNC sur un morceau ?',
      choix: ['L’analyser', 'Le mettre dans une playlist', 'Le noter avec des étoiles'],
      bonnes: [0],
      explication:
        'BEAT SYNC s’appuie sur la grille de temps, que l’analyse calcule. Sans analyse, le logiciel ne sait pas où sont les temps.',
    },
    {
      type: 'unique',
      enonce: 'Quel est, dans rekordbox, l’équivalent d’un crate de Serato DJ ?',
      choix: ['Une playlist', 'La Collection', 'Un fichier XML'],
      bonnes: [0],
      explication:
        'Les crates de Serato DJ correspondent aux playlists de rekordbox : un rangement que vous remplissez vous-même. La Collection contient tous les morceaux.',
    },
    {
      type: 'multiple',
      enonce: 'Quels éléments l’analyse automatique de rekordbox peut-elle porter ?',
      choix: ['Le BPM et la grille', 'La tonalité', 'Les phrases', 'La pochette de l’album'],
      bonnes: [0, 1, 2],
      explication:
        'rekordbox propose d’analyser BPM / Grid, KEY, Phrase et Vocal. La pochette n’en fait pas partie.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Une Intelligent Playlist de rekordbox se remplit d’après des règles, par exemple sur le BPM ou la tonalité.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication:
        'Vrai. On définit des règles (égal, différent, plus grand, plus petit) sur des critères comme le BPM ou la tonalité, et la liste se remplit toute seule.',
    },
  ],
  erreurs: [
    'Jouer un morceau jamais analysé : sans BPM ni grille fiables, Sync et le calage visuel ne servent à rien.',
    'Tout laisser dans un seul dossier : au moment de choisir le morceau suivant, vous perdez du temps et de l’oreille.',
    'Faire confiance à l’analyse sans la vérifier : une grille décalée ou un BPM doublé existent (leçon 2.4).',
  ],
  sources: [
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    { titre: 'Serato DJ Pro 5.0.0 : notes de version', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes', date: '2026-12-05' },
  ],
};
