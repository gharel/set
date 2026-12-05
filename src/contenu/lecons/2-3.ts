import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.3',
  niveau: 2,
  lot: 1,
  titre: 'Caler à l’oreille : pitch et nudge',
  objectif: 'Régler le tempo de B avec le pitch, puis recaler ses temps avec le nudge, en vous fiant à l’oreille.',
  dureeMin: 12,
  notions: [
    'Caler à l’oreille se fait en deux gestes, toujours dans cet ordre :',
    '- le pitch règle le tempo de B (sa vitesse), durablement ;',
    '- le nudge (« coup de pouce ») accélère ou ralentit B tant que vous appuyez, pour recaler ses temps. Il ne change pas le tempo.',
    'Pourquoi cet ordre ? Si le tempo est faux, B dérive : vous aurez beau pousser avec le nudge, le décalage revient. Il faut d’abord un bon tempo, puis un bon décalage.',
    'La méthode, au casque :',
    '- lancez B et écoutez : ses kicks avancent-ils sur ceux de A ? Alors B est trop rapide, baissez le pitch. Prennent-ils du retard ? Montez le pitch ;',
    '- quand le décalage ne grandit plus, il reste à corriger avec un coup de nudge, court, puis vous lâchez ;',
    '- vérifiez sur huit mesures sans toucher à rien.',
    'Dans rekordbox, l’étendue du curseur de tempo se règle avec Tempo Range : ±6, ±10, ±16 ou WIDE. Une petite plage permet des réglages plus fins. Dans Serato DJ, la plage de pitch du logiciel seul n’est pas documentée dans nos sources.',
    'Le BPM affiché aide quand il est visible, mais l’oreille décide : deux BPM égaux au dixième peuvent encore se décaler. Échauffez votre oreille avec l’exercice « Qui va plus vite ? » dans l’onglet Platines.',
  ],
  schema: 'pitch-nudge',
  demo: {
    titre: 'Pitch trop haut, puis pitch réglé et phase recalée',
    description:
      'B est d’abord réglée 2 % trop vite : ses kicks avancent sur ceux de A, le décalage grandit. Ensuite le pitch est bon et la phase recalée.',
    pistes: { A: 15, B: 16 },
    pitchs: { B: 0.02 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'lire', voie: 'B' },
      { temps: 0, action: 'texte', libelle: 'B est 2 % trop rapide : le décalage grandit.' },
      { temps: 16, action: 'pitch', voie: 'B', valeur: 0, libelle: 'Pitch réglé' },
      { temps: 16, action: 'decaler', voie: 'B', valeur: 0, libelle: 'Phase recalée au nudge' },
      { temps: 16, action: 'texte', libelle: 'Pitch réglé, phase recalée au nudge : un seul kick.' },
    ],
    dureeTemps: 32,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur chaque platine et lancez A.' },
      { texte: 'Écoutez B au casque en la lançant sur le « 1 » de A.' },
      {
        texte: 'Réglez le pitch de B avec le curseur de pitch.',
        detail: 'En Practice Mode, le curseur de pitch est à l’écran. La plage de pitch du logiciel seul n’est pas documentée dans nos sources.',
      },
      {
        texte: 'Recalez avec le pitch bend : maintenez T ou G pour ralentir, Y ou H pour accélérer.',
        detail: 'Platine gauche : T (ralentir) et Y (accélérer). Platine droite : G (ralentir) et H (accélérer).',
      },
      { texte: 'Lâchez dès que les kicks se confondent, puis écoutez huit mesures sans rien toucher.' },
    ],
    remarque:
      'Le nudge s’appelle « pitch bend » dans Serato DJ. Les touches viennent de la liste officielle de 2020 (clavier américain).',
    sources: [
      { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/', date: '2020-07-03' },
      { titre: 'Serato DJ Pro : Practice Mode, notes de la 2.0.0', url: 'https://serato.com/dj/pro/downloads/2.0.0', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Chargez un morceau sur chaque platine et lancez la platine 1.' },
      { texte: 'Écoutez la platine 2 au casque en la lançant sur le « 1 » de la platine 1.' },
      {
        texte: 'Choisissez l’étendue du curseur de tempo avec « Tempo Range » : « ±6 », « ±10 », « ±16 » ou « WIDE ».',
        detail: 'En WIDE, la valeur varie par pas de 0,5 %.',
      },
      {
        texte: 'Réglez le tempo avec le curseur, ou par pas avec Maj + E (plus) et Maj + W (moins) pour la platine 1.',
        detail: 'Platine 2 : Maj + I et Maj + U. Préréglage « Performance 1 ».',
      },
      {
        texte: 'Recalez avec le pitch bend : maintenez le bouton sur le platter, ou E (plus) et W (moins) pour la platine 1.',
        detail: 'Platine 2 : I (plus) et U (moins).',
      },
      { texte: 'Lâchez dès que les kicks se confondent, puis écoutez huit mesures sans rien toucher.' },
    ],
    remarque:
      'Le nudge s’appelle « Pitch Bend » dans rekordbox. La valeur par défaut de Tempo Range n’est pas vérifiée.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais), page 156', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  exercice: { id: 'caler', niveau: 'moyen' },
  autresExercices: [{ id: 'plus-vite', niveau: 'facile' }],
  quiz: [
    {
      type: 'unique',
      enonce: 'Les tempos sont égaux, mais B garde 30 ms de retard. Que faites-vous ?',
      choix: [
        'Un coup de nudge, court',
        'Je baisse le pitch de B',
        'Je change de morceau',
      ],
      bonnes: [0],
      explication: 'Le tempo est bon : il reste une différence de phase. Un coup de nudge, court, la corrige sans changer le tempo.',
    },
    {
      type: 'unique',
      enonce: 'Les kicks de B avancent peu à peu sur ceux de A. Que faut-il faire ?',
      choix: ['Baisser le pitch de B', 'Monter le pitch de B', 'Monter le master'],
      bonnes: [0],
      explication: 'Si B avance, elle va plus vite que A : on baisse son pitch, puis on recale avec le nudge.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Le nudge change durablement le tempo de la platine.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication: 'Faux. Le nudge est un coup de pouce temporaire de vitesse : dès que vous lâchez, le tempo reprend sa valeur.',
    },
    {
      type: 'ecoute',
      enonce: 'Dans l’extrait, la platine B est-elle plus rapide ou plus lente que A ?',
      choix: ['Plus rapide', 'Plus lente'],
      bonnes: [0],
      explication: 'B est réglée 2 % trop haut au début : ses kicks avancent sur ceux de A, le décalage grandit.',
      demo: {
        titre: 'Qui va plus vite ?',
        description: 'Écoutez comment les kicks de B se décalent par rapport à ceux de A.',
        pistes: { A: 15, B: 16 },
        pitchs: { B: 0.02 },
        reperesPhrase: false,
        actions: [
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 0, action: 'lire', voie: 'B' },
        ],
        dureeTemps: 16,
      },
    },
  ],
  erreurs: [
    'Pousser au nudge sans arrêt : si le tempo est faux, B dérive de nouveau. Réglez d’abord le pitch.',
    'Corriger trop fort : un coup de nudge long fait passer B de l’autre côté.',
    'Se fier aux seuls chiffres du BPM : deux BPM égaux au dixième peuvent encore se décaler. Écoutez.',
  ],
  sources: [
    { titre: 'rekordbox 7.3.0 : manuel (anglais), Tempo Range', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/', date: '2020-07-03' },
  ],
};
