import type { Lecon, Source } from '@/contenu/types';
import type { Demo } from '@/domaine/types';

const SERATO_RACCOURCIS: Source = {
  titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
  url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
  date: '2020-07-03',
};
const SERATO_PRO: Source = { titre: 'Serato DJ Pro : fonctions (Quantize, boucles sauvegardées)', url: 'https://serato.com/dj/pro', date: '2026-12-05' };
const RB_MANUEL: Source = {
  titre: 'rekordbox 7.3.0, manuel (anglais)',
  url: 'https://cdn.rekordbox.com/files/20261125175011/rekordbox7.3.0_manual_EN.pdf',
  date: '2026-12-05',
};
const RB_RACCOURCIS: Source = {
  titre: 'rekordbox, raccourcis clavier par défaut (anglais, version 7.0.5)',
  url: 'https://cdn.rekordbox.com/files/20241203185020/rekordbox7.0.5_default_keyboard_shortcut_reference_EN.pdf',
  date: '2026-12-05',
};

/** A boucle 8 temps pendant que B avance : A reste sur place, B progresse. */
const demoBoucle: Demo = {
  titre: 'Prolonger l’outro avec une boucle',
  description:
    'B entre, graves coupés. A est mise en boucle sur 8 temps : elle n’avance plus, pendant que B progresse. Les basses s’échangent, puis A sort de la boucle et s’en va.',
  pistes: { A: 11, B: 12 },
  departs: { A: 160, B: 0 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: 'fader', voie: 'A', valeur: 1 },
    { temps: 0, action: 'fader', voie: 'B', valeur: 1 },
    { temps: 0, action: 'crossfader', valeur: 0 },
    { temps: 0, action: 'eq', voie: 'B', bande: 'graves', valeur: -Infinity },
    { temps: 0, action: 'lire', voie: 'A' },
    { temps: 0, action: 'lire', voie: 'B' },
    { temps: 16, action: 'boucle', voie: 'A', valeur: 8, libelle: 'A boucle sur 8 temps' },
    { temps: 32, action: 'eq', voie: 'A', bande: 'graves', valeur: -Infinity, libelle: 'Graves de A coupés' },
    { temps: 32, action: 'eq', voie: 'B', bande: 'graves', valeur: 0, libelle: 'Graves de B ouverts' },
    { temps: 56, action: 'sortirBoucle', voie: 'A', libelle: 'A sort de la boucle' },
    { temps: 64, action: 'fader', voie: 'A', valeur: 0 },
    { temps: 64, action: 'pause', voie: 'A' },
  ],
  dureeTemps: 96,
};

export const lecon: Lecon = {
  id: '3.4',
  niveau: 3,
  lot: 1,
  titre: 'Les boucles : prolonger une intro ou une outro',
  objectif: 'Boucler la fin d’un morceau pour gagner du temps et terminer la transition à l’aise.',
  dureeMin: 10,
  notions: [
    'Une boucle (loop) répète sans fin un court passage du morceau. Elle se cale sur la grille des temps : sa longueur se compte en temps ou en mesures.',
    'Elle sert surtout à prolonger une partie trop courte. Si l’outro du morceau en cours finit avant que votre transition soit terminée, vous la bouclez : le morceau reste sur place pendant que l’autre avance. À vous de juger à l’oreille.',
    'Un calcul simple aide : une boucle de 8 temps répétée quatre fois remplit une phrase de 32 temps. Une boucle d’un nombre entier de mesures garde le compte des phrases facile à suivre.',
    'Trois réglages comptent :',
    '- la longueur : plus elle est courte, plus la répétition s’entend ;',
    '- le calage : avec Quantize, les repères et les boucles se posent sur le temps le plus proche ;',
    '- la sortie : sans Slip (le mode qui laisse la lecture continuer en arrière-plan), la suite du morceau reprend à la fin de la boucle, donc en retard sur ce qu’il aurait joué.',
    'Dans les logiciels, la boucle automatique (Auto Loop dans Serato DJ, Auto Beat Loop dans rekordbox) se pose en un geste, avec une longueur en temps. Serato DJ a aussi le Loop Roll : la boucle ne dure que tant que vous maintenez la touche. Le manuel 7.3.0 de rekordbox n’emploie pas ce terme.',
  ],
  schema: 'boucle',
  demo: demoBoucle,
  serato: {
    version: 'Serato DJ Pro 5.2.0',
    etapes: [
      { texte: 'Chargez un morceau sur la platine 1 et lancez-le avec « W ».' },
      {
        texte: 'Activez Quantize pour que la boucle commence sur un temps.',
        detail: 'Quantize est réservé à Pro.',
      },
      {
        texte: 'Quand le morceau atteint son outro, posez une boucle automatique avec « Alt + 1 » à « Alt + 5 ».',
        detail: 'Platine 2 : « Alt + 6 » à « Alt + 0 ». Chaque touche donne une taille : à vérifier dans votre logiciel.',
      },
      { texte: 'Lancez le morceau suivant, calé, sur un début de phrase, pendant que la boucle tourne.' },
      {
        texte: 'Pour sortir de la boucle de la platine 1, appuyez sur « Alt + [ ».',
        detail: 'Reloop et sortie : « Alt + [ » (platine 1) et « Alt + ’ » (platine 2). Boucle on/off : « [ » et « ’ ».',
      },
    ],
    remarque:
      'Pro seulement : Quantize, les boucles sauvegardées (8 par morceau) et le Loop Roll au clavier (« Ctrl + Alt + 1 » à « 5 »). Le Slip Mode fait revenir la lecture là où elle aurait été. Touches de la liste officielle de 2020 : à contrôler dans votre version.',
    sources: [SERATO_RACCOURCIS, SERATO_PRO],
  },
  rekordbox: {
    version: 'rekordbox 7.3.0',
    etapes: [
      { texte: 'Passez en mode « PERFORMANCE » et lancez un morceau sur la platine 1.' },
      { texte: 'Activez « Q » (Quantize) dans le panneau JOG : le bouton s’allume en rouge.' },
      {
        texte: 'Quand le morceau atteint son outro, cliquez sur « AU » (Auto Beat Loop).',
        detail: 'La longueur se change avec « < » et « > ». Au clavier dans « Performance 1 » : « maj + F » (activer ou arrêter), « ctrl/cmd + 1 » à « 5 » pour 1/2, 1, 2, 4 et 8 temps.',
      },
      { texte: 'Lancez le morceau suivant, calé, sur un début de phrase, pendant que la boucle tourne.' },
      {
        texte: 'Pour sortir de la boucle, cliquez sur « EXIT ».',
        detail: 'Touche « G » (platine 1) ou « ; » (platine 2) dans « Performance 1 » : Exit / Reloop.',
      },
      { texte: 'Facultatif : activez « SLIP » avant la boucle pour que la lecture continue en arrière-plan.' },
    ],
    remarque:
      'Boucle manuelle : « MA », « IN », « OUT », « RELOOP ». Les boucles sauvegardées vont dans le mode pad « MEMORY CUE » (10 par morceau). Aucun raccourci de boucle n’a été lu pour le préréglage « Performance 2 ».',
    sources: [RB_MANUEL, RB_RACCOURCIS],
  },
  exercice: { id: 'transition', niveau: 'moyen', variante: 'boucle', libelle: 'Transition complète, avec une boucle' },
  quiz: [
    {
      type: 'unique',
      enonce: 'À quoi sert Quantize quand on pose une boucle ?',
      choix: [
        'À caler le début de la boucle sur le temps le plus proche',
        'À augmenter le volume de la boucle',
        'À changer la tonalité du morceau',
      ],
      bonnes: [0],
      explication: 'Avec Quantize, les repères et les boucles se calent sur la grille. Sans lui, la boucle peut commencer entre deux temps et boiter.',
    },
    {
      type: 'vrai-faux',
      enonce: 'Une boucle de 8 temps répétée quatre fois remplit une phrase de 32 temps.',
      choix: ['Vrai', 'Faux'],
      bonnes: [0],
      explication: '4 × 8 = 32 temps, soit 8 mesures : une phrase.',
    },
    {
      type: 'unique',
      enonce: 'Que fait le mode Slip (Slip Mode dans Serato DJ, SLIP dans rekordbox) pendant une boucle ?',
      choix: [
        'Il coupe le son de la voie',
        'La lecture continue en arrière-plan et revient là où elle aurait été à la sortie',
        'Il change le tempo de la boucle',
      ],
      bonnes: [1],
      explication: 'À la sortie de la boucle, le morceau retrouve la position qu’il aurait atteinte sans boucle : pas de retard sur la grille des phrases.',
    },
    {
      type: 'ecoute',
      enonce: 'Écoutez : que se passe-t-il sur A pendant que B avance ?',
      choix: ['A joue normalement', 'A tourne en boucle sur 8 temps', 'A est en pause'],
      bonnes: [1],
      explication: 'A répète 8 temps pendant que B progresse : la boucle prolonge la durée utile de A.',
      demo: demoBoucle,
    },
  ],
  erreurs: [
    'Poser une boucle sans Quantize : elle commence entre deux temps et le rythme boite.',
    'Oublier qu’après la sortie, sans Slip, le morceau reprend en retard : les phrases ne tombent plus où vous les attendez.',
    'Laisser tourner la même boucle trop longtemps : l’oreille se lasse, sortez de la boucle avant.',
  ],
  sources: [
    { titre: 'Serato DJ Pro : fonctions', url: 'https://serato.com/dj/pro', date: '2026-12-05' },
    {
      titre: 'Serato, liste des raccourcis clavier de Serato DJ (blog, clavier américain)',
      url: 'https://the-drop.serato.com/how-to/serato-dj-keyboard-shortcuts/',
      date: '2020-07-03',
    },
    RB_MANUEL,
  ],
};
