import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.6',
  niveau: 2,
  lot: 1,
  titre: 'Key lock (Master Tempo)',
  objectif: 'Comprendre ce que fait le key lock quand on change le tempo, et pourquoi on l’active ou non.',
  dureeMin: 6,
  notions: [
    'Quand vous accélérez un morceau avec le pitch, deux choses se passent sur une platine classique : il va plus vite, et il devient aussi plus aigu. Ralenti, il devient plus grave. Le tempo et la hauteur des notes sont liés.',
    'Le key lock (verrouillage de la tonalité) sépare les deux : le tempo change, mais la hauteur des notes reste la même. Serato DJ l’appelle Keylock ; rekordbox l’appelle Master Tempo (bouton MT).',
    'Combien ça change sans key lock ? Environ un demi-ton pour 6 % de variation de tempo (valeur exacte : 5,946 %, arrondie à 6 %). Un morceau en do ralenti de 6 % passe ainsi à peu près en si.',
    'Pourquoi c’est important : deux morceaux harmoniquement compatibles (leçon 4.1) ne le sont plus si l’un d’eux change de tonalité parce qu’on a poussé son pitch. Avec le key lock, la tonalité reste celle du morceau.',
    'Pourquoi ne pas toujours l’activer ? Le son est retraité numériquement et peut changer, surtout quand on s’éloigne du tempo d’origine. Le key lock fonctionne mieux près du tempo d’origine, jusqu’à environ 6 % de variation.',
    'Écoutez la démonstration : le même morceau à +6 %, d’abord sans key lock (plus aigu), puis avec (même hauteur), puis à 0 % pour comparer.',
    'Il n’y a pas d’exercice sur cette leçon : l’essentiel est de reconnaître le son.',
  ],
  demo: {
    titre: 'Key lock activé ou non à +6 %',
    description:
      'Le même morceau à +6 %. D’abord sans key lock : tempo plus rapide et notes plus aiguës, d’environ un demi-ton. Puis avec key lock : même tempo, hauteur d’origine. Enfin à 0 %, la référence.',
    pistes: { A: 21 },
    pitchs: { A: 0.06 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'keylock', voie: 'A', valeur: false },
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'texte', libelle: 'Key lock coupé, +6 % : plus rapide et plus aigu.' },
      { temps: 16, action: 'keylock', voie: 'A', valeur: true, libelle: 'Key lock activé' },
      { temps: 16, action: 'texte', libelle: 'Key lock activé, +6 % : plus rapide, mais la hauteur est celle d’origine.' },
      { temps: 32, action: 'pitch', voie: 'A', valeur: 0, libelle: 'Retour à 0 %' },
      { temps: 32, action: 'texte', libelle: '0 % : la référence.' },
    ],
    dureeTemps: 48,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur une platine et lancez-le.' },
      {
        texte: 'Activez « Keylock » : F5 pour la platine gauche, F10 pour la platine droite.',
        detail: 'Liste officielle de 2020 (clavier américain). Le bouton à l’écran n’est pas décrit dans nos sources.',
      },
      { texte: 'Montez le pitch de 6 % environ : la hauteur des notes ne change pas.' },
      { texte: 'Coupez Keylock et comparez : le morceau devient plus aigu.' },
    ],
    remarque:
      'Keylock désactivé : la tonalité change avec le BPM. Décaler volontairement la tonalité demande l’extension Pitch ’n Time DJ (Serato DJ Suite seulement).',
    sources: [
      { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/', date: '2020-07-03' },
      { titre: 'Serato : aperçu du logiciel (Keylock)', url: 'https://support.serato.com/hc/en-us/articles/14173738028175-Software-Overview-Serato-DJ-Pro-4-0', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez un morceau sur une platine et lancez-le.' },
      {
        texte: 'Activez « MT » (Master Tempo) sur le platter de la platine.',
        detail: 'Raccourci : Maj + 5 (platine 1) ou Maj + O (platine 2) dans « Performance 1 », F5 et F10 dans « Performance 2 ».',
      },
      { texte: 'Montez le tempo de 6 % environ : la hauteur des notes ne change pas.' },
      { texte: 'Coupez « MT » et comparez : le morceau devient plus aigu.' },
    ],
    remarque:
      'Master Tempo retraite le son numériquement : il peut changer un peu. Avec Master Tempo coupé, l’affichage de la tonalité change aussi quand le BPM change avec BEAT SYNC. Décaler volontairement la tonalité : « KEY SHIFT », « SEMITONE UP » et « SEMITONE DOWN », « KEY RESET » (plan requis non vérifié).',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais), Master Tempo, page 156', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Que se passe-t-il quand on accélère de 6 % sans key lock ?',
      choix: [
        'Le morceau est plus rapide et environ un demi-ton plus haut',
        'Le morceau est plus rapide, la hauteur ne change pas',
        'Le morceau est plus rapide et environ un demi-ton plus bas',
      ],
      bonnes: [0],
      explication: 'Environ un demi-ton pour 6 % de variation de tempo : plus rapide, donc plus aigu.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Le key lock empêche le tempo de changer.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Faux. Le tempo change toujours ; c’est la hauteur des notes que le key lock garde fixe.',
    },
    {
      type: 'unique',
      enonce: 'Pourquoi peut-on vouloir couper le key lock ?',
      choix: [
        'Le son est retraité numériquement et peut se dégrader, surtout loin du tempo d’origine',
        'Il fait changer la tonalité du morceau',
        'Il empêche de charger un morceau',
      ],
      bonnes: [0],
      explication: 'Le key lock fonctionne mieux près du tempo d’origine, jusqu’à environ 6 % ; plus loin, le traitement peut altérer le son.',
    },
    {
      type: 'ecoute',
      enonce: 'À quel moment de l’extrait la hauteur des notes est-elle celle d’origine alors que le tempo est plus rapide ?',
      choix: ['Au début', 'Au milieu', 'À la fin'],
      bonnes: [1],
      explication: 'Au milieu, le key lock est activé à +6 % : le tempo est plus rapide mais la hauteur est celle d’origine. Au début, le morceau est plus aigu ; à la fin, il est à 0 %.',
      demo: {
        titre: 'Où est le key lock ?',
        description: 'Le même morceau à +6 %, puis à 0 %.',
        pistes: { A: 21 },
        pitchs: { A: 0.06 },
        reperesPhrase: false,
        actions: [
          { temps: 0, action: 'keylock', voie: 'A', valeur: false },
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 16, action: 'keylock', voie: 'A', valeur: true },
          { temps: 32, action: 'pitch', voie: 'A', valeur: 0 },
        ],
        dureeTemps: 48,
      },
    },
  ],
  erreurs: [
    'Penser que le key lock règle le tempo : il ne règle que la hauteur des notes.',
    'Oublier qu’un pitch poussé sans key lock change la tonalité du morceau et peut le rendre incompatible avec l’autre.',
    'L’activer à fond de course : plus on s’éloigne du tempo d’origine, plus le son peut changer.',
  ],
  sources: [
    { titre: 'Digital DJ Tips : guide du key lock (site commercial)', url: 'https://www.digitaldjtips.com/keylocking-dj-beginners/', date: '2018' },
    { titre: 'rekordbox 7.3.0 : manuel (anglais), page 156', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
  ],
};
