import type { Raccourci } from '@/contenu/types';

/**
 * Touches de Set (spec 003, § Clavier) et leurs équivalents documentés (docs/LOGICIELS.md § B8).
 * Serato DJ : liste officielle du blog Serato, 2020, clavier américain.
 * rekordbox : PDF officiel des raccourcis (version 7.0.5), préréglages « Performance 1 » et « Performance 2 ».
 * « ctrl/cmd » = Ctrl sous Windows, Commande sous Mac. Une case absente = non documenté, jamais deviné.
 * Quand deux touches sont données (A / B), la première est celle de la platine A (ou 1), la seconde celle de la platine B (ou 2).
 */
export const RACCOURCIS: Raccourci[] = [
  {
    action: 'Lecture / pause (platine A / B)',
    set: 'W / S',
    serato: 'W / S (Practice Mode : Espace / Entrée)',
    rekordboxP1: 'Z / N',
    rekordboxP2: 'W / S',
  },
  {
    action: 'Cue (platine A / B)',
    set: 'I / K ou C / N',
    serato: 'I / K (cue temporaire)',
    rekordboxP1: 'A / H',
    rekordboxP2: 'I / K',
  },
  {
    action: 'Hot cues 1 à 4 (platine A)',
    set: '1 à 4',
    serato: '1 à 5 (Pro), 1 à 4 (Lite)',
    rekordboxP1: '1 à 4 (hot cues A à D)',
    rekordboxP2: '1 à 5 (hot cues A à E)',
  },
  {
    action: 'Hot cues 1 à 4 (platine B)',
    set: '6 à 9',
    serato: '6 à 0 (Pro), 6 à 9 (Lite)',
    rekordboxP1: '6 à 9 (hot cues A à D)',
    rekordboxP2: '6 à 0 (hot cues A à E)',
  },
  {
    action: 'Nudge, freiner / accélérer (platine A)',
    set: 'T / Y (maintenues)',
    serato: 'T / Y (pitch bend)',
    rekordboxP1: 'W / E (Pitch Bend)',
    rekordboxP2: 'T / Y (Pitch Bend)',
  },
  {
    action: 'Nudge, freiner / accélérer (platine B)',
    set: 'G / H (maintenues)',
    serato: 'G / H (pitch bend)',
    rekordboxP1: 'U / I (Pitch Bend)',
    rekordboxP2: 'G / H (Pitch Bend)',
  },
  {
    action: 'Pitch en pas fin, moins / plus (platine A)',
    set: 'E / R',
    rekordboxP1: 'maj + W / maj + E (pas moyen)',
    rekordboxP2: 'E / R',
  },
  {
    action: 'Pitch en pas fin, moins / plus (platine B)',
    set: 'D / F',
    rekordboxP1: 'maj + U / maj + I (pas moyen)',
    rekordboxP2: 'D / F',
  },
  {
    action: 'Key lock (platine A / B)',
    set: 'F5 / F10',
    serato: 'F5 / F10 (Keylock)',
    rekordboxP1: 'maj + 5 / maj + O (Master Tempo)',
    rekordboxP2: 'F5 / F10 (Master Tempo)',
  },
  {
    action: 'Charger le morceau choisi (platine A / B)',
    set: 'Maj + ← / Maj + →',
    serato: 'Maj + ← / Maj + →',
    rekordboxP1: 'maj + ← / maj + →',
    rekordboxP2: 'maj + ← / maj + →',
  },
  {
    action: 'Crossfader, vers A / vers B (Alt + flèche : rapide)',
    set: '← / →',
  },
  {
    action: 'Boucle automatique (platine A)',
    set: 'Alt + 1 à 5',
    serato: 'Alt + 1 à 5 (Autoloop)',
    rekordboxP1: 'ctrl/cmd + 1 à 5 (1/2, 1, 2, 4, 8 temps)',
  },
  {
    action: 'Boucle automatique (platine B)',
    set: 'Alt + 6 à 0',
    serato: 'Alt + 6 à 0 (Autoloop)',
    rekordboxP1: 'ctrl/cmd + 6 à 9 puis 0 (1/2, 1, 2, 4, 8 temps)',
  },
];
