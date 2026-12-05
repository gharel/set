import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.4',
  niveau: 1,
  lot: 1,
  titre: 'Tempo, temps et mesures',
  objectif: 'Lire le BPM, compter les temps en mesures de quatre et retrouver le « 1 » d’un morceau.',
  dureeMin: 8,
  notions: [
    'Le tempo se mesure en BPM (beats per minute, « battements par minute »). À 128 BPM, il y a 128 temps en une minute. Un temps dure alors un peu moins d’une demi-seconde : 60 divisé par 128, soit environ 0,47 seconde.',
    'Un temps, c’est ce que vous battriez du pied : dans la house, la grosse caisse tombe typiquement dessus. Les temps se comptent par groupes de quatre. Un groupe de quatre temps s’appelle une mesure : 1, 2, 3, 4, puis 1, 2, 3, 4…',
    'Le « 1 » est le premier temps de la mesure. C’est le point de repère d’un DJ : on lance un morceau sur un « 1 », jamais n’importe où.',
    'Les mesures se regroupent à leur tour : huit mesures font une phrase, soit 32 temps. À 128 BPM, huit mesures durent environ 15 secondes. Vous les retrouverez dans la leçon 1.5.',
    'Pour trouver le « 1 » : écoutez le morceau en comptant sur les grosses caisses. Les changements (un son qui entre, une note de basse nouvelle) tombent le plus souvent sur un « 1 ».',
    'Le BPM affiché par le logiciel vient de l’analyse. Il peut se tromper : parfois il affiche le double ou la moitié du vrai tempo (leçon 2.4).',
    'Les tempos habituels : house de 115 à 130 BPM, deep house de 110 à 125, tech house de 124 à 135, electro house de 125 à 135. Ce sont des ordres de grandeur.',
  ],
  schema: 'grille-temps',
  demo: {
    titre: 'Compter quatre mesures',
    description: 'Comptez 1, 2, 3, 4 sur les grosses caisses. Un texte vous indique chaque nouvelle mesure.',
    pistes: { A: 8 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'texte', libelle: 'Mesure 1 : 1, 2, 3, 4' },
      { temps: 4, action: 'texte', libelle: 'Mesure 2 : le « 1 » revient' },
      { temps: 8, action: 'texte', libelle: 'Mesure 3 : le « 1 » revient' },
      { temps: 12, action: 'texte', libelle: 'Mesure 4 : le « 1 » revient' },
    ],
    dureeTemps: 16,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau house sur une platine.' },
      {
        texte: 'Lisez son BPM sur la platine.',
        detail: 'Le nom exact de l’affichage n’est pas documenté dans nos sources : à vérifier dans votre logiciel.',
      },
      { texte: 'Lancez la lecture et comptez 1, 2, 3, 4 sur les grosses caisses.' },
      { texte: 'Regardez la grille posée sur la forme d’onde : ses lignes doivent suivre les grosses caisses.' },
      { texte: 'Arrêtez et relancez au prochain « 1 », sans aide visuelle, en vous fiant à l’oreille.' },
    ],
    remarque:
      'Les noms d’affichage du BPM et de la grille ne sont pas détaillés dans nos sources. Si le BPM semble doublé ou divisé par deux, voir la leçon 2.4.',
    sources: [
      { titre: 'Serato DJ Pro 5.0.0 : notes de version (Lucid Beatgrids)', url: 'https://serato.com/dj/pro/downloads/5.0.0/releasenotes', date: '2026-12-05' },
      { titre: 'Serato : repères de grille (blog)', url: 'https://serato.com/latest/blog/16797/pro-tips-beatgrids-in-serato-dj', date: '2013' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez un morceau house analysé sur une platine (Maj + ← pour la platine 1).' },
      { texte: 'Lisez son BPM : il s’affiche aussi dans la colonne « BPM » de la bibliothèque.' },
      { texte: 'Lancez la lecture (Z pour la platine 1) et comptez 1, 2, 3, 4 sur les grosses caisses.' },
      {
        texte: 'Ouvrez « GRID EDIT » et activez le métronome pour entendre la grille.',
        detail: 'Raccourci pour afficher le panneau de grille : Alt + G (platine 1), Alt + ; (platine 2). Préréglage « Performance 1 ».',
      },
      { texte: 'Arrêtez et relancez au prochain « 1 », sans aide visuelle.' },
    ],
    remarque:
      'La grille se corrige dans « GRID EDIT » (leçon 2.4). Le préréglage « Performance 1 » est celui utilisé ici.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  exercice: { id: 'taper', niveau: 'moyen', libelle: 'Taper le 1 seulement' },
  quiz: [
    {
      type: 'unique',
      enonce: 'À 128 BPM, combien dure un temps ?',
      choix: ['Environ 0,12 seconde', 'Environ 0,47 seconde', 'Environ 1 seconde'],
      bonnes: [1],
      explication:
        'Un temps dure 60 secondes divisées par le BPM : 60 / 128 ≈ 0,47 seconde.',
    },
    {
      type: 'unique',
      enonce: 'Combien de temps comptent huit mesures de quatre temps ?',
      choix: ['8 temps', '16 temps', '32 temps'],
      bonnes: [2],
      explication: 'Huit mesures fois quatre temps font 32 temps : c’est une phrase.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Le « 1 » est le premier temps de chaque mesure.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication:
        'Vrai. On compte 1, 2, 3, 4 puis on revient à 1. C’est sur un « 1 » qu’on lance un morceau.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez et comptez 1, 2, 3, 4 sur les grosses caisses. Combien de temps y a-t-il en tout dans l’extrait ?',
      choix: ['8 temps', '16 temps', '32 temps'],
      bonnes: [1],
      explication:
        'L’extrait dure quatre mesures de quatre temps : 16 temps.',
      demo: {
        titre: 'Quatre mesures',
        description: 'Un morceau house joue pendant quatre mesures.',
        pistes: { A: 8 },
        reperesPhrase: false,
        actions: [{ temps: 0, action: 'lire', voie: 'A' }],
        dureeTemps: 16,
      },
    },
  ],
  erreurs: [
    'Compter sur le charleston ou sur la basse plutôt que sur la grosse caisse : on perd le « 1 ».',
    'Confondre le BPM (des temps par minute) avec un nombre de mesures.',
    'Compter sans jamais repérer le « 1 » : on lance alors le morceau suivant à n’importe quel temps.',
  ],
  sources: [
    { titre: 'DJ TechTools : how to DJ 101, phrasing (mesures et phrases)', url: 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/', date: '2014-11-16' },
    { titre: 'Wikipédia : House music (115 à 130 BPM)', url: 'https://en.wikipedia.org/wiki/House_music', date: '2026-12-05' },
    { titre: 'Wikipédia : Deep house (110 à 125 BPM)', url: 'https://en.wikipedia.org/wiki/Deep_house', date: '2026-12-05' },
    { titre: 'Pioneer DJ : tempos et phrases (tech house 124 à 135)', url: 'https://blog.pioneerdj.com/?p=6295', date: '2026-12-05' },
    { titre: 'Wikipédia : Electro house (125 à 135 BPM)', url: 'https://en.wikipedia.org/wiki/Electro_house', date: '2026-12-05' },
  ],
};
