// Calculs de la mixette (spec 002 et 003), sans audio : gains, égaliseur, filtre, courbes des faders, crossfader,
// routage du casque, niveau de graves effectif. La couche Web Audio (graphe.ts) ne fait qu’appliquer ces valeurs.
import type { Bande, Voie } from '@/domaine/types';

export const GAIN_MIN_DB = -24;
export const GAIN_MAX_DB = 12;
export const EQ_MIN_DB = -26;
export const EQ_MAX_DB = 6;

/**
 * Égaliseur à trois bandes séparées (« isolateur » à filtres de Linkwitz-Riley d’ordre 4, 24 dB par octave) :
 * chaque bande a son propre gain, donc le minimum coupe vraiment la bande.
 * - 300 Hz : sous cette fréquence vivent le corps de la grosse caisse (45 à 60 Hz, attaque jusqu’à 150 Hz) et la basse
 *   (fondamentales de 41 à 110 Hz, filtrée sous 400 à 900 Hz) ; couper les graves les retire vraiment, il ne reste
 *   que le clic de la grosse caisse et quelques harmoniques de basse dans les médiums.
 * - 3 200 Hz : au-dessus, charlestons, cymbales, shaker et brillance des claps.
 * Fréquences choisies pour les sons générés ; à confirmer à l’oreille sur casque et sur téléphone.
 */
export const FREQ_GRAVES_MEDIUMS = 300;
export const FREQ_MEDIUMS_AIGUS = 3200;

/** Filtre de voie : passe-bas de 20 kHz à 100 Hz à gauche, passe-haut de 20 Hz à 8 kHz à droite, neutre au centre. */
export const FILTRE_ZONE_NEUTRE = 0.02;
const FILTRE_PB_HAUT = 20000;
const FILTRE_PB_BAS = 100;
const FILTRE_PH_BAS = 20;
const FILTRE_PH_HAUT = 8000;
/** Résonance du filtre engagé (Q en dB, comme l’attend BiquadFilterNode pour passe-bas et passe-haut). */
const FILTRE_Q_DB = 3;
/** Q de Butterworth en dB (1/√2 = −3,01 dB) : réponse plate, utilisée pour les filtres de répartition. */
export const Q_BUTTERWORTH_DB = 20 * Math.log10(Math.SQRT1_2);

export type CourbeFader = 'douce' | 'lineaire' | 'franche';
export type CourbeCrossfader = 'douce' | 'franche';
export type ModeCasque = 'melange' | 'split';

export function dbVersGain(db: number): number {
  if (db === -Infinity) return 0;
  return Math.pow(10, db / 20);
}

export function gainVersDb(gain: number): number {
  return gain <= 0 ? -Infinity : 20 * Math.log10(gain);
}

export function borner(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Gain d’entrée de voie : −24 à +12 dB. */
export function gainEntree(db: number): number {
  return dbVersGain(borner(db, GAIN_MIN_DB, GAIN_MAX_DB));
}

/** Gain d’une bande d’égaliseur : −26 à +6 dB, et coupure totale (0) au minimum. */
export function gainEq(db: number): number {
  if (!(db > EQ_MIN_DB)) return 0;
  return dbVersGain(Math.min(EQ_MAX_DB, db));
}

/** Réglage d’égaliseur borné ; le minimum vaut −Infinity (coupé). */
export function bornerEq(db: number): number {
  return db > EQ_MIN_DB ? Math.min(EQ_MAX_DB, db) : -Infinity;
}

export interface ReglageFiltre {
  /** Fréquence de coupure (Hz) et Q (dB) du passe-bas et du passe-haut placés en série. */
  passeBas: { frequence: number; qDb: number };
  passeHaut: { frequence: number; qDb: number };
  /** Ce qui est engagé : rien, le passe-bas ou le passe-haut. */
  actif: 'neutre' | 'passe-bas' | 'passe-haut';
}

/** Filtre de voie pour une position de −1 (passe-bas) à +1 (passe-haut), 0 = neutre. */
export function reglageFiltre(position: number, frequenceEchantillonnage = 48000): ReglageFiltre {
  const v = borner(position, -1, 1);
  const pbNeutre = Math.min(FILTRE_PB_HAUT * 1.1, frequenceEchantillonnage * 0.45);
  const neutre: ReglageFiltre = {
    passeBas: { frequence: pbNeutre, qDb: Q_BUTTERWORTH_DB },
    passeHaut: { frequence: 10, qDb: Q_BUTTERWORTH_DB },
    actif: 'neutre',
  };
  if (Math.abs(v) <= FILTRE_ZONE_NEUTRE) return neutre;
  if (v < 0) {
    const f = FILTRE_PB_HAUT * Math.pow(FILTRE_PB_BAS / FILTRE_PB_HAUT, -v);
    return { ...neutre, passeBas: { frequence: Math.min(f, pbNeutre), qDb: FILTRE_Q_DB }, actif: 'passe-bas' };
  }
  const f = FILTRE_PH_BAS * Math.pow(FILTRE_PH_HAUT / FILTRE_PH_BAS, v);
  return { ...neutre, passeHaut: { frequence: f, qDb: FILTRE_Q_DB }, actif: 'passe-haut' };
}

/**
 * Fader de voie (position 0 à 1) :
 * - « douce » : gain = position² (−12 dB à mi-course), montée progressive ;
 * - « lineaire » : gain = position (−6 dB à mi-course) ;
 * - « franche » : gain = 1 − (1 − position)⁴ (−0,6 dB à mi-course), pour les coupes.
 */
export function gainFader(position: number, courbe: CourbeFader = 'lineaire'): number {
  const p = borner(position, 0, 1);
  switch (courbe) {
    case 'douce':
      return p * p;
    case 'lineaire':
      return p;
    case 'franche':
      return 1 - Math.pow(1 - p, 4);
  }
}

/** Largeur (sur la course de −1 à 1) où la courbe franche fait passer une voie de coupée à pleine. */
const LARGEUR_FRANCHE = 0.1;

/**
 * Crossfader de −1 (A seule) à +1 (B seule) :
 * - « douce » : puissance constante, cos et sin ; au centre, chaque voie à −3 dB ;
 * - « franche » : les deux voies pleines sur presque toute la course, coupure sur les derniers 5 %.
 */
export function gainsCrossfader(position: number, courbe: CourbeCrossfader = 'douce'): Record<Voie, number> {
  const x = borner(position, -1, 1);
  if (courbe === 'franche') {
    return {
      A: borner((1 - x) / LARGEUR_FRANCHE, 0, 1),
      B: borner((1 + x) / LARGEUR_FRANCHE, 0, 1),
    };
  }
  const angle = ((x + 1) / 2) * (Math.PI / 2);
  // Arrondi aux extrémités : cos(π/2) n’est pas exactement 0 en flottant.
  const nettoyer = (g: number) => (Math.abs(g) < 1e-12 ? 0 : g);
  return { A: nettoyer(Math.cos(angle)), B: nettoyer(Math.sin(angle)) };
}

/** Gains de sortie du casque. Le navigateur n’a qu’une sortie stéréo : c’est elle qu’on règle. */
export interface RoutageCasque {
  /** Gain du master en stéréo (gauche → gauche, droite → droite). */
  masterStereo: number;
  /** Gain du bus cue en stéréo. */
  cueStereo: number;
  /** Split cue : cue en mono à gauche, master en mono à droite (gain de la branche split). */
  split: number;
  /** Matrice résultante pour les tests : part de master et de cue dans chaque oreille. */
  gauche: { master: number; cue: number };
  droite: { master: number; cue: number };
}

/**
 * Routage du casque.
 * - « melange » : sortie = (1 − m) × master + m × cue, m = part du cue de 0 à 1. Sans aucune voie en pré-écoute,
 *   on entend le master seul (le casque est ici la seule sortie).
 * - « split » : cue (mono) à gauche, master (mono) à droite.
 */
export function routageCasque(mode: ModeCasque, melangeCue: number, cueActif: boolean): RoutageCasque {
  if (mode === 'split') {
    return {
      masterStereo: 0,
      cueStereo: 0,
      split: 1,
      gauche: { master: 0, cue: 1 },
      droite: { master: 1, cue: 0 },
    };
  }
  const m = cueActif ? borner(melangeCue, 0, 1) : 0;
  return {
    masterStereo: 1 - m,
    cueStereo: m,
    split: 0,
    gauche: { master: 1 - m, cue: m },
    droite: { master: 1 - m, cue: m },
  };
}

/** Réglages d’une voie de la mixette. */
export interface EtatVoie {
  /** Gain d’entrée (dB, −24 à +12). */
  gainDb: number;
  /** Égaliseur (dB, −26 à +6 ; −Infinity = coupé). */
  eq: Record<Bande, number>;
  /** Filtre : −1 passe-bas … 0 neutre … +1 passe-haut. */
  filtre: number;
  /** Fader de voie, 0 à 1. */
  fader: number;
  /** Bouton de pré-écoute. */
  cue: boolean;
  /** Echo : durée en temps (0 = coupé). */
  echo: number;
}

export const VOIE_NEUTRE: EtatVoie = {
  gainDb: 0,
  eq: { graves: 0, mediums: 0, aigus: 0 },
  filtre: 0,
  fader: 1,
  cue: false,
  echo: 0,
};

export interface EtatMixette {
  voies: Record<Voie, EtatVoie>;
  /** −1 (A) à +1 (B). */
  crossfader: number;
  courbeCrossfader: CourbeCrossfader;
  courbeFader: CourbeFader;
  /** Volume master, 0 à 1. */
  volumeMaster: number;
  modeCasque: ModeCasque;
  /** Part du cue dans le casque en mode mélange (0 = master seul, 1 = cue seul). */
  melangeCue: number;
  /** Volume du casque (la sortie), 0 à 1. */
  volumeCasque: number;
}

export function mixetteNeutre(): EtatMixette {
  return {
    voies: { A: structuredCloneVoie(VOIE_NEUTRE), B: structuredCloneVoie(VOIE_NEUTRE) },
    crossfader: 0,
    courbeCrossfader: 'douce',
    courbeFader: 'lineaire',
    volumeMaster: 0.8,
    modeCasque: 'melange',
    melangeCue: 0.5,
    volumeCasque: 1,
  };
}

function structuredCloneVoie(v: EtatVoie): EtatVoie {
  return { ...v, eq: { ...v.eq } };
}

/** Gain total d’une voie vers le master (fader × crossfader), sans le gain d’entrée ni l’égaliseur. */
export function gainVersMaster(m: EtatMixette, voie: Voie): number {
  return gainFader(m.voies[voie].fader, m.courbeFader) * gainsCrossfader(m.crossfader, m.courbeCrossfader)[voie];
}

/**
 * Niveau de graves effectif d’une voie (dB) : égaliseur graves × fader × crossfader (exercice « Bascule des basses » :
 * une voie « a ses basses » au-dessus de −6 dB).
 */
export function niveauGravesDb(m: EtatMixette, voie: Voie): number {
  return gainVersDb(gainEq(m.voies[voie].eq.graves) * gainVersMaster(m, voie));
}
