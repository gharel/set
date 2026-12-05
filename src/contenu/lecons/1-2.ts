import type { Lecon } from '@/contenu/types';

export const lecon: Lecon = {
  id: '1.2',
  niveau: 1,
  lot: 1,
  titre: 'Découvrir son logiciel, avec ou sans contrôleur',
  objectif: 'Savoir ce que votre logiciel permet sans matériel, ce qu’un contrôleur ajoute, et charger un premier morceau.',
  dureeMin: 10,
  notions: [
    'Serato DJ et rekordbox montrent la même chose : deux platines (une par morceau), une mixette au milieu et une bibliothèque en bas ou sur le côté. Les noms changent un peu, la logique est la même.',
    'La mixette (le mixer) règle ce que la salle entend. Un fader est un curseur à glisser. Le crossfader est le curseur horizontal entre les deux voies : tout à gauche, vous n’entendez que A ; tout à droite, que B.',
    'Un contrôleur est un boîtier avec de vrais boutons, faders et molettes qui pilote le logiciel. Il est confortable, mais pas obligatoire pour apprendre : la souris et le clavier suffisent pour les bases.',
    'Sans contrôleur, dans Serato DJ :',
    '- le Practice Mode est gratuit, sans licence ni matériel branché ;',
    '- il offre deux platines virtuelles et un crossfader à l’écran, des cues, des boucles et un réglage du tempo ;',
    '- il n’enregistre pas ;',
    '- un égaliseur et des faders de voie à l’écran ne sont pas confirmés par nos sources : Set ne l’affirme pas. Vérifiez dans votre logiciel.',
    'Sans contrôleur, dans rekordbox : le mode PERFORMANCE affiche un mixeur interne (HIGH, MID, LOW, fader de voie, crossfader, pré-écoute au casque). Le plan Free suffit pour mixer à l’ordinateur seul. L’enregistrement sans matériel en plan Free n’est pas confirmé.',
    'Avec un contrôleur, le logiciel peut se débloquer gratuitement. Exemple : le DDJ-FLX4 est annoncé compatible avec rekordbox et Serato DJ Lite. Ce n’est pas un conseil d’achat, seulement un exemple.',
    'Besoin d’un égaliseur à portée de main ? Les platines de Set (onglet Platines) en ont un, et elles marchent sans rien installer.',
  ],
  schema: 'controleur',
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      {
        texte: 'Installez Serato DJ depuis serato.com.',
        detail: 'Serato DJ Lite est gratuit. Serato DJ Pro s’achète ou s’essaie 14 jours dans certains cas.',
      },
      {
        texte: 'Lancez le logiciel sans rien brancher : vous êtes en « Practice Mode ».',
        detail: 'Aucune licence ni matériel n’est nécessaire. Si l’écran ne montre pas deux platines, voir la remarque.',
      },
      { texte: 'Repérez les deux platines virtuelles et le crossfader à l’écran.' },
      {
        texte: 'Chargez un morceau sur la platine 1 en le glissant depuis la bibliothèque, ou avec Maj + ←.',
        detail: 'Pour la platine 2 : Maj + →.',
      },
      {
        texte: 'Lancez la lecture : W (platine gauche) ou S (platine droite).',
        detail:
          'Liste officielle de 2020. Les notes de la 2.0.0 (2018) indiquent Espace et Entrée en Practice Mode. Si les touches ne répondent pas, essayez Maj + la touche : l’option « playback keys use shift » existe dans Setup.',
      },
      {
        texte: 'Cherchez un égaliseur et un fader de voie à l’écran.',
        detail: 'À vérifier dans votre logiciel : leur présence en Practice Mode n’est pas confirmée.',
      },
    ],
    remarque:
      'Practice Mode : gratuit, deux platines et un crossfader à l’écran, cues, boucles, réglage du tempo ; pas d’enregistrement. La façon exacte d’y entrer et la pré-écoute au casque ne sont pas confirmées : à vérifier. Avec un contrôleur compatible, Serato DJ Lite se débloque gratuitement ; Serato DJ Pro demande ensuite un abonnement (11,99 USD par mois) ou un achat (299 USD), prix en euros non vérifiés.',
    sources: [
      { titre: 'Serato DJ Lite (gratuit, Practice Mode)', url: 'https://serato.com/dj-lite', date: '2026-12-05' },
      { titre: 'Serato DJ Pro : Practice Mode, notes de la 2.0.0', url: 'https://serato.com/dj/pro/downloads/2.0.0', date: '2026-12-05' },
      { titre: 'Serato : essayer Serato DJ Pro', url: 'https://serato.com/campaign/play-for-pro', date: '2026-12-05' },
      { titre: 'Serato : liste officielle des raccourcis clavier (2020)', url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/', date: '2020-07-03' },
      { titre: 'Serato DJ Pro : tarifs', url: 'https://serato.com/dj/pricing', date: '2026-12-05' },
    ],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      {
        texte: 'Installez rekordbox depuis rekordbox.com.',
        detail: 'Windows 11 ou 10, ou macOS récent ; 8 Go de RAM au minimum.',
      },
      {
        texte: 'Passez en mode « PERFORMANCE ».',
        detail: 'Le mode « EXPORT » sert à préparer la bibliothèque et à exporter vers une clé USB.',
      },
      {
        texte: 'Sans contrôleur, repérez le mixeur interne : « HIGH », « MID », « LOW », fader de voie, crossfader et pré-écoute au casque.',
        detail: 'Il s’affiche quand aucun contrôleur n’est branché.',
      },
      {
        texte: 'Chargez un morceau sur la platine 1 avec Maj + ←, ou sur la platine 2 avec Maj + →.',
        detail: 'Préréglage « Performance 1 ». Les raccourcis ne fonctionnent qu’en mode PERFORMANCE.',
      },
      {
        texte: 'Lancez la lecture : Z (platine 1) ou N (platine 2).',
        detail: 'Cue : A (platine 1) ou H (platine 2). Les raccourcis se changent dans « Preferences > Keyboard ».',
      },
    ],
    remarque:
      'Le plan Free permet de mixer à l’ordinateur seul (« Operate with mouse and keyboard »). Piloter avec un équipement DJ et enregistrer avec un équipement demandent un abonnement (Core ou plus) ou un appareil « Hardware Unlock ». L’enregistrement en plan Free sans matériel : les sources se contredisent, à tester. Le manuel complet n’existe qu’en anglais.',
    sources: [
      { titre: 'rekordbox : téléchargement et configuration', url: 'https://rekordbox.com/en/download/', date: '2026-12-03' },
      { titre: 'rekordbox : plans', url: 'https://rekordbox.com/en/plan/', date: '2026-12-05' },
      { titre: 'rekordbox 7 : questions fréquentes', url: 'https://rekordbox.com/en/support/faq/rekordbox7/', date: '2026-12-05' },
      { titre: 'rekordbox 7.3.0 : manuel (anglais)', url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf', date: '2026-11-25' },
      { titre: 'rekordbox : raccourcis clavier par défaut (PDF 7.0.5)', url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf', date: '2024-12-03' },
    ],
  },
  quiz: [
    {
      type: 'unique',
      enonce: 'Que permet le Practice Mode de Serato DJ ?',
      choix: [
        'Mixer sur deux platines virtuelles et un crossfader à l’écran, sans licence ni matériel',
        'Enregistrer ses mixes sans contrôleur',
        'Piloter un contrôleur sans licence',
      ],
      bonnes: [0],
      explication:
        'Le Practice Mode est gratuit et ne demande ni licence ni matériel : deux platines et un crossfader à l’écran. Il n’enregistre pas.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Les sources officielles consultées confirment un égaliseur à l’écran dans le Practice Mode de Serato.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication:
        'Faux. Les pages lues ne parlent que du crossfader. Tant que ce n’est pas confirmé dans le logiciel, Set ne l’affirme pas : regardez dans le vôtre.',
    },
    {
      type: 'unique',
      enonce: 'Où trouver l’égaliseur (HIGH, MID, LOW) de rekordbox quand aucun contrôleur n’est branché ?',
      choix: [
        'Dans le mixeur interne du mode PERFORMANCE',
        'Dans le mode EXPORT',
        'Il faut obligatoirement un contrôleur',
      ],
      bonnes: [0],
      explication:
        'En mode PERFORMANCE, sans contrôleur, rekordbox affiche un mixeur interne avec HIGH, MID, LOW, fader de voie, crossfader et pré-écoute.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Un contrôleur est indispensable pour apprendre les bases du mixage.',
      choix: ['Vrai', 'Faux'],
      bonnes: [1],
      explication:
        'Faux. Avec la souris et le clavier, on peut déjà charger, lancer, caler et enchaîner. Un contrôleur rend les gestes plus confortables, il n’est pas nécessaire pour commencer.',
    },
  ],
  erreurs: [
    'Chercher un bouton d’enregistrement en Practice Mode : il n’enregistre pas.',
    'Croire qu’il faut un contrôleur pour commencer : les deux logiciels se pilotent à la souris et au clavier.',
    'Utiliser les raccourcis de rekordbox hors du mode PERFORMANCE : ils ne servent qu’à lui.',
  ],
  sources: [
    { titre: 'Serato DJ Lite (gratuit, Practice Mode)', url: 'https://serato.com/dj-lite', date: '2026-12-05' },
    { titre: 'rekordbox : plans', url: 'https://rekordbox.com/en/plan/', date: '2026-12-05' },
    { titre: 'Pioneer DJ : contrôleur DDJ-FLX4 (compatible rekordbox et Serato DJ Lite)', url: 'https://www.pioneerdj.com/en/product/controller/ddj-flx4/black/overview/', date: '2026-12-05' },
    { titre: 'rekordbox : liste Hardware Unlock', url: 'https://rekordbox.com/en/support/hardware-unlock', date: '2026-12-05' },
  ],
};
