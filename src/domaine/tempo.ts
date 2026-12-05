// Calculateur de tempo, tap tempo et compteur de temps et de phrases (spec 006).
// Pitch toujours en fraction (0.032 = +3,2 %), comme dans le moteur (spec 002).

import type { Tonalite } from './types';
import { demiTonsDuPitch, tonaliteSousPitch } from './harmonie';

/** Plages de pitch proposées par les platines d’entraînement (spec 003). */
export type PlagePitch = 8 | 16 | 50;
export const PLAGES_PITCH: readonly PlagePitch[] = [8, 16, 50];

/** Temps par mesure et mesures par phrase (docs/LOGICIELS.md § D2). */
export const TEMPS_PAR_MESURE = 4;
export const MESURES_PAR_PHRASE = 8;
export const TEMPS_PAR_PHRASE = TEMPS_PAR_MESURE * MESURES_PAR_PHRASE;

/** Pitch nécessaire pour jouer à `bpmVise` une piste dont le tempo est `bpmDepart` : 124 → 128 = +0,0323. */
export function pitchPour(bpmDepart: number, bpmVise: number): number {
  return bpmVise / bpmDepart - 1;
}

/** Tempo entendu d’une piste jouée avec ce pitch. */
export function bpmEffectif(bpmOrigine: number, pitch: number): number {
  return bpmOrigine * (1 + pitch);
}

/** Le pitch tient-il dans la plage (±8, ±16, ±50 %) ? Tolérance d’un millionième pour les arrondis. */
export function dansPlage(pitch: number, plage: number): boolean {
  return Math.abs(pitch) <= plage / 100 + 1e-6;
}

/** Durée d’un temps en millisecondes. */
export function dureeTempsMs(bpm: number): number {
  return 60000 / bpm;
}

export interface CalculTempo {
  /** Pitch en fraction. */
  pitch: number;
  /** Pitch en %, arrondi à deux décimales (« +3,23 % » à l’affichage). */
  pourcent: number;
  /** Dans la plage ±8, ±16, ±50 % ? */
  dansPlage: Record<PlagePitch, boolean>;
  /** Décalage de hauteur sans key lock, en demi-tons (exact). */
  demiTons: number;
  /** Tonalité entendue sans key lock, si la tonalité de départ est donnée. */
  tonalite?: Tonalite;
}

/** Calculateur de tempo : pitch pour passer de `bpmDepart` à `bpmVise`, plages, décalage de tonalité. */
export function calculerTempo(bpmDepart: number, bpmVise: number, tonalite?: Tonalite): CalculTempo {
  const pitch = pitchPour(bpmDepart, bpmVise);
  return {
    pitch,
    pourcent: (Math.sign(pitch) * Math.round(Math.abs(pitch) * 10000)) / 100 || 0,
    dansPlage: { 8: dansPlage(pitch, 8), 16: dansPlage(pitch, 16), 50: dansPlage(pitch, 50) },
    demiTons: demiTonsDuPitch(pitch),
    tonalite: tonalite ? tonaliteSousPitch(tonalite, pitch).tonalite : undefined,
  };
}

export interface TempoDoubleOuMoitie {
  /** 2 : la piste de départ se cale en tempo double ; 0.5 : en demi-tempo. */
  facteur: 2 | 0.5;
  /** Tempo de départ vu au double ou à la moitié (87 → 174). */
  bpmEquivalent: number;
  pitch: number;
}

/**
 * Variante « à moitié ou au double » (spec 006) : si le tempo visé est loin mais que le double ou la moitié du tempo
 * de départ tombe dans la plage, on le signale (87 BPM se cale à 174 en tempo double), sans l’imposer.
 */
export function tempoDoubleOuMoitie(bpmDepart: number, bpmVise: number, plage: number = 8): TempoDoubleOuMoitie | null {
  const direct = Math.abs(pitchPour(bpmDepart, bpmVise));
  if (dansPlage(direct, plage)) return null;
  for (const facteur of [2, 0.5] as const) {
    const bpmEquivalent = bpmDepart * facteur;
    const pitch = pitchPour(bpmEquivalent, bpmVise);
    if (dansPlage(pitch, plage)) return { facteur, bpmEquivalent, pitch };
  }
  return null;
}

// --- Tap tempo -------------------------------------------------------------------------------------------------

/** Remise à zéro après 2 s sans tap ; au moins 4 taps ; moyenne des 8 derniers intervalles (spec 006). */
export const PAUSE_TAP_MS = 2000;
export const TAPS_MINIMUM = 4;
export const INTERVALLES_RETENUS = 8;
/** Un intervalle qui s’écarte de plus de 25 % de la médiane (tap doublé ou oublié) est écarté : choix de l’appli. */
export const TOLERANCE_INTERVALLE = 0.25;

/**
 * Ajoute un tap (instant en ms, `performance.now()` ou `event.timeStamp`) à la série ;
 * repart d’une série neuve si le tap précédent date de plus de 2 s.
 */
export function ajouterTap(taps: readonly number[], t: number): number[] {
  const dernier = taps.at(-1);
  if (dernier === undefined || t - dernier > PAUSE_TAP_MS || t < dernier) return [t];
  return [...taps, t].slice(-(INTERVALLES_RETENUS + 1));
}

/** La série est-elle périmée (plus de 2 s sans tap) ? L’écran peut alors effacer le BPM affiché. */
export function tapsExpires(taps: readonly number[], maintenant: number): boolean {
  const dernier = taps.at(-1);
  return dernier === undefined || maintenant - dernier > PAUSE_TAP_MS;
}

/**
 * BPM estimé d’une série de taps (ms), à deux décimales ; null avant 4 taps.
 * Moyenne robuste : sur les 8 derniers intervalles, ceux à plus de 25 % de la médiane sont écartés.
 */
export function bpmDesTaps(taps: readonly number[]): number | null {
  if (taps.length < TAPS_MINIMUM) return null;
  const intervalles: number[] = [];
  for (let i = Math.max(1, taps.length - INTERVALLES_RETENUS); i < taps.length; i++) intervalles.push(taps[i] - taps[i - 1]);
  const tries = [...intervalles].sort((a, b) => a - b);
  const milieu = tries.length / 2;
  const mediane = tries.length % 2 ? tries[Math.floor(milieu)] : (tries[milieu - 1] + tries[milieu]) / 2;
  if (mediane <= 0) return null;
  const gardes = intervalles.filter((d) => Math.abs(d - mediane) <= TOLERANCE_INTERVALLE * mediane);
  const moyenne = gardes.reduce((s, d) => s + d, 0) / gardes.length;
  return Math.round((60000 / moyenne) * 100) / 100;
}

/** Petit état de tap tempo pour un écran : `taper(t)` renvoie le BPM courant (ou null). */
export function creerTapTempo() {
  let taps: number[] = [];
  return {
    taper(t: number): number | null {
      taps = ajouterTap(taps, t);
      return bpmDesTaps(taps);
    },
    bpm: (): number | null => bpmDesTaps(taps),
    nombre: (): number => taps.length,
    expire: (maintenant: number): boolean => tapsExpires(taps, maintenant),
    remettre(): void {
      taps = [];
    },
  };
}

// --- Compteur de temps, mesures et phrases -------------------------------------------------------------------

export interface PositionCompteur {
  /** Temps dans la mesure, 1 à 4. */
  temps: number;
  /** Mesure dans la phrase, 1 à 8. */
  mesure: number;
  /** Numéro de phrase, 1 pour la phrase qui commence à la référence (0 ou moins avant elle). */
  phrase: number;
  /** Nombre de temps entiers écoulés depuis la référence. */
  tempsEcoules: number;
  /** Avancement dans le temps en cours, de 0 à 1. */
  fraction: number;
}

/**
 * Position musicale à l’instant `t` (ms), la référence étant l’instant d’un 1 de début de phrase (« Recaler sur
 * le 1 » = prendre le tap comme nouvelle référence). Même horloge que les taps.
 */
export function positionCompteur(t: number, reference: number, bpm: number): PositionCompteur {
  const ecoule = (t - reference) / dureeTempsMs(bpm);
  const tempsEcoules = Math.floor(ecoule + 1e-9);
  const mod = (n: number, m: number) => ((n % m) + m) % m;
  return {
    temps: mod(tempsEcoules, TEMPS_PAR_MESURE) + 1,
    mesure: mod(Math.floor(tempsEcoules / TEMPS_PAR_MESURE), MESURES_PAR_PHRASE) + 1,
    phrase: Math.floor(tempsEcoules / TEMPS_PAR_PHRASE) + 1,
    tempsEcoules,
    fraction: Math.max(0, ecoule - tempsEcoules),
  };
}

export type TypeClic = 'phrase' | 'mesure' | 'temps';

/**
 * Clics à jouer dans l’intervalle [debut, fin[ (ms) : accent sur le début de phrase, aigu sur le 1,
 * grave sur les autres temps (spec 006). Pour l’ordonnanceur du compteur.
 */
export function clicsEntre(debut: number, fin: number, reference: number, bpm: number): { t: number; type: TypeClic }[] {
  const duree = dureeTempsMs(bpm);
  const clics: { t: number; type: TypeClic }[] = [];
  for (let n = Math.ceil((debut - reference) / duree - 1e-9); reference + n * duree < fin; n++) {
    const type: TypeClic = n % TEMPS_PAR_PHRASE === 0 ? 'phrase' : n % TEMPS_PAR_MESURE === 0 ? 'mesure' : 'temps';
    clics.push({ t: reference + n * duree, type });
  }
  return clics;
}

// --- Latence (spec 009) ------------------------------------------------------------------------------------------

/** Nombre de taps du test « tapez sur le clic ». */
export const TAPS_LATENCE = 16;
/** Les premiers taps servent à trouver le rythme : ils ne comptent pas. */
export const TAPS_LATENCE_IGNORES = 2;

/**
 * Latence mesurée (ms, arrondie) par le test « tapez sur le clic » : pour chaque tap, l’écart au clic le plus proche,
 * puis la médiane (un tap raté ne fausse pas la mesure). `taps` et `clics` sur la même horloge, en ms. Un écart
 * positif veut dire que les taps arrivent après le son. Null s’il n’y a pas assez de taps.
 */
export function mesurerLatence(taps: readonly number[], clics: readonly number[]): number | null {
  if (!clics.length) return null;
  const ecarts = taps.slice(TAPS_LATENCE_IGNORES).map((t) => {
    let proche = clics[0];
    for (const c of clics) if (Math.abs(t - c) < Math.abs(t - proche)) proche = c;
    return t - proche;
  });
  if (ecarts.length < 4) return null;
  const tries = [...ecarts].sort((a, b) => a - b);
  const milieu = tries.length >> 1;
  const mediane = tries.length % 2 ? tries[milieu] : (tries[milieu - 1] + tries[milieu]) / 2;
  return Math.round(mediane);
}

/** Instant d’un tap (s, horloge audio) une fois la latence retirée. */
export function retirerLatence(tapS: number, latenceMs: number): number {
  return tapS - latenceMs / 1000;
}
