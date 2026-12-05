import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '2.2',
  niveau: 2,
  lot: 1,
  titre: 'La pré-écoute au casque : cue, mélange, split cue',
  objectif: 'Écouter le morceau suivant au casque, sans que la salle l’entende, avant de l’ouvrir.',
  dureeMin: 10,
  notions: [
    'Le casque est l’outil central du DJ : il permet de préparer B pendant que A joue seule dans la salle. Quand B est calée et réglée, vous l’ouvrez.',
    'Attention, le mot « cue » a deux sens :',
    '- le bouton cue d’une voie envoie cette voie dans le casque ;',
    '- un cue point est un repère dans un morceau (leçon 2.5).',
    'Dans cette leçon, « cue » désigne le casque.',
    'Deux réglages dosent ce que vous entendez :',
    '- le mélange cue/master : un curseur qui choisit si votre casque donne plutôt la voie pré-écoutée (cue) ou ce que la salle entend (master) ;',
    '- le split cue : le casque donne la voie pré-écoutée dans une oreille et la salle dans l’autre.',
    'Le split cue sert quand on n’a qu’un casque et qu’on veut comparer sans rien couper : une oreille pour la salle, l’autre pour B. Vous entendez directement si les kicks se doublent. Dans Set, il fonctionne ainsi : cue en mono à gauche, master en mono à droite.',
    'Avant d’ouvrir une voie, trois contrôles au casque : le tempo (B va-t-elle comme A ?), les temps (les kicks se superposent-ils ?) et le niveau (voir la leçon 1.6).',
    'Sans contrôleur, la pré-écoute dépend de votre sortie audio : vérifiez-le dans votre logiciel.',
  ],
  schema: 'cue-casque',
  demo: {
    titre: 'B au casque, puis dans la salle',
    description:
      'Au début, A joue seule dans la salle et B n’est que dans le casque. Ensuite B passe dans la salle, calée sur A.',
    pistes: { A: 13, B: 14 },
    reperesPhrase: true,
    actions: [
      { temps: 0, action: 'crossfader', valeur: -1, libelle: 'Salle : A seule' },
      { temps: 0, action: 'cueCasque', voie: 'B', valeur: true, libelle: 'Casque : B en pré-écoute' },
      { temps: 0, action: 'lire', voie: 'A' },
      { temps: 0, action: 'lire', voie: 'B' },
      { temps: 0, action: 'texte', libelle: 'B ne s’entend que dans le casque : la salle n’entend que A.' },
      { temps: 32, action: 'crossfader', valeur: 0, libelle: 'B passe dans la salle' },
      { temps: 32, action: 'cueCasque', voie: 'B', valeur: false },
      { temps: 32, action: 'texte', libelle: 'B est ouverte : la salle entend A et B, calées.' },
    ],
    dureeTemps: 64,
  },
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Branchez votre casque sur votre contrôleur ou sur votre interface audio.',
        detail: 'Nos sources ne confirment pas de pré-écoute au casque en Practice Mode : à vérifier dans votre logiciel.',
      },
      {
        texte: 'Sur la mixette, activez le bouton cue (casque) de la voie B.',
        detail: 'Selon votre contrôleur. Le nom exact de la commande dans Serato DJ Pro 5.2.0 n’est pas documenté dans nos sources.',
      },
      {
        texte: 'Réglez le mélange cue/master de votre contrôleur : plutôt cue pour entendre B, plutôt master pour entendre la salle.',
      },
      {
        texte: 'Le split cue : à vérifier dans votre logiciel.',
        detail: 'Nos sources ne documentent pas de commande « split cue » dans Serato DJ Pro 5.2.0.',
      },
      { texte: 'Écoutez B calée sur A au casque : tempo, temps, niveau. Puis ouvrez la voie.' },
    ],
    remarque:
      'Avec un contrôleur, la pré-écoute passe par ses boutons. En Practice Mode, la pré-écoute au casque n’est pas confirmée par nos sources. Le split cue n’est pas documenté.',
    sources: [
      { titre: 'Serato DJ Lite (Practice Mode, contrôleurs)', url: 'https://serato.com/dj-lite', date: '2026-12-05' },
      { titre: 'Serato DJ Pro : Practice Mode, notes de la 2.0.0', url: 'https://serato.com/dj/pro/downloads/2.0.0', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et branchez votre casque.' },
      {
        texte: 'Sans contrôleur, repérez dans le mixeur interne la pré-écoute au casque.',
        detail: 'Le mixeur interne propose la pré-écoute au casque : le nom exact des boutons n’est pas détaillé dans nos sources, à vérifier dans votre logiciel.',
      },
      { texte: 'Activez la pré-écoute de la voie B et réglez ce que vous entendez entre B et la salle.' },
      { texte: 'Écoutez B calée sur A au casque : tempo, temps, niveau. Puis ouvrez la voie.' },
    ],
    remarque:
      'Le mixeur interne de rekordbox propose la pré-écoute au casque. Un split cue n’est pas documenté dans nos sources. Sans contrôleur, la pré-écoute dépend de votre sortie audio.',
    sources: [
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    ],
  },
  exercice: { id: 'lancer', niveau: 'facile' },
  quiz: [
    {
      type: 'unique',
      enonce: 'À quoi sert la pré-écoute (cue) d’une voie ?',
      choix: [
        'À entendre cette voie dans le casque sans que la salle l’entende',
        'À baisser le volume de la salle',
        'À enregistrer le morceau',
      ],
      bonnes: [0],
      explication: 'Le bouton cue envoie la voie dans le casque seulement : vous préparez B pendant que la salle écoute A.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Le split cue donne la pré-écoute dans une oreille et la salle dans l’autre.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: 'Vrai. C’est utile avec un seul casque : une oreille écoute la salle (master), l’autre la voie préparée (cue).',
    },
    {
      type: 'unique',
      enonce: 'Que faut-il vérifier au casque avant d’ouvrir la voie de B ?',
      choix: [
        'Le tempo, les temps et le niveau',
        'Seulement le titre du morceau',
        'La couleur de la forme d’onde',
      ],
      bonnes: [0],
      explication: 'On contrôle que B va au même tempo, que ses kicks se superposent à ceux de A et qu’elle a le même niveau.',
    },
    {
      type: 'ecoute',
      enonce: 'Dans la première partie, la salle entend-elle B ?',
      choix: ['Oui, B est ouverte', 'Non, B n’est que dans le casque'],
      bonnes: [1],
      explication: 'Au début, le crossfader laisse la salle sur A et B n’est que dans le casque (cue). Au milieu, B passe dans la salle.',
      demo: {
        titre: 'B au casque, puis dans la salle',
        description: 'A joue seule dans la salle, puis B est ouverte.',
        pistes: { A: 13, B: 14 },
        reperesPhrase: true,
        actions: [
          { temps: 0, action: 'crossfader', valeur: -1 },
          { temps: 0, action: 'cueCasque', voie: 'B', valeur: true },
          { temps: 0, action: 'lire', voie: 'A' },
          { temps: 0, action: 'lire', voie: 'B' },
          { temps: 32, action: 'crossfader', valeur: 0 },
          { temps: 32, action: 'cueCasque', voie: 'B', valeur: false },
        ],
        dureeTemps: 64,
      },
    },
  ],
  erreurs: [
    'Ouvrir B avant de l’avoir écoutée au casque : le public entend le raté en direct.',
    'Confondre cue (le casque) et cue point (un repère dans le morceau).',
    'Oublier le réglage du mélange cue/master : vous croyez entendre la salle alors que vous n’entendez que B.',
  ],
  sources: [
    { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
    { titre: 'Serato DJ Lite (Practice Mode)', url: 'https://serato.com/dj-lite', date: '2026-12-05' },
  ],
};
