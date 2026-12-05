// Mesures exposées aux exercices (spec 002 et 004) : niveaux RMS et crête, décalage entre les temps de A et B,
// regroupement par 1/16 de temps, journal horodaté des commandes. Tout est pur.
import type { Voie } from '@/domaine/types';
import { ecartReplie } from './platine';

/** Plancher des niveaux en dB (silence). */
export const SILENCE_DB = -100;

export interface Niveau {
  /** Niveau efficace (dBFS). */
  rmsDb: number;
  /** Crête (dBFS). */
  creteDb: number;
}

export const NIVEAU_SILENCE: Niveau = { rmsDb: SILENCE_DB, creteDb: SILENCE_DB };

export function enDb(amplitude: number): number {
  return amplitude > 0 ? Math.max(SILENCE_DB, 20 * Math.log10(amplitude)) : SILENCE_DB;
}

/** RMS et crête d’échantillons (les `n` derniers si précisé). */
export function niveauDe(echantillons: Float32Array, n = echantillons.length): Niveau {
  const debut = Math.max(0, echantillons.length - n);
  let somme = 0;
  let crete = 0;
  for (let i = debut; i < echantillons.length; i++) {
    const x = echantillons[i];
    somme += x * x;
    const a = Math.abs(x);
    if (a > crete) crete = a;
  }
  const compte = echantillons.length - debut;
  return { rmsDb: enDb(compte > 0 ? Math.sqrt(somme / compte) : 0), creteDb: enDb(crete) };
}

/** Moyenne de niveaux (puissance moyenne pour le RMS, maximum pour la crête). */
export function combinerNiveaux(niveaux: readonly Niveau[]): Niveau {
  if (niveaux.length === 0) return NIVEAU_SILENCE;
  let puissance = 0;
  let crete = SILENCE_DB;
  for (const n of niveaux) {
    puissance += Math.pow(10, n.rmsDb / 10);
    crete = Math.max(crete, n.creteDb);
  }
  return { rmsDb: Math.max(SILENCE_DB, 10 * Math.log10(puissance / niveaux.length)), creteDb: crete };
}

/**
 * Décalage entre les temps de B et ceux de A (ms), au temps le plus proche : positif = B en retard sur A
 * (ses temps arrivent après ceux de A), négatif = B en avance. Même convention que l’action de démonstration « decaler ».
 */
export function decalageMs(positionA: number, positionB: number, tempoA: number, tempoB: number): number {
  const ecartTemps = ecartReplie(positionA - positionB, 1);
  const tempoMoyen = (tempoA + tempoB) / 2;
  return (ecartTemps * 60000) / tempoMoyen;
}

/** Un relevé de niveaux, pris à chaque tic de la minuterie (environ toutes les 25 ms). */
export interface Releve {
  /** Heure audio (s). */
  t: number;
  /** Positions des platines à cette heure (null si vide ou à l’arrêt). */
  positions: Record<Voie, number | null>;
  A: Niveau;
  B: Niveau;
  master: Niveau;
}

export interface Seizieme {
  /** Indice de la tranche : floor(position × 16) sur la platine de référence. */
  indice: number;
  /** Début de la tranche, en temps. */
  temps: number;
  A: Niveau;
  B: Niveau;
  master: Niveau;
}

/** Regroupe des relevés par tranche de 1/16 de temps de la platine de référence (relevés où elle joue). */
export function parSeizieme(releves: readonly Releve[], reference: Voie): Seizieme[] {
  const groupes = new Map<number, Releve[]>();
  for (const r of releves) {
    const p = r.positions[reference];
    if (p === null) continue;
    const indice = Math.floor(p * 16 + 1e-9);
    const g = groupes.get(indice);
    if (g) g.push(r);
    else groupes.set(indice, [r]);
  }
  return [...groupes.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([indice, rs]) => ({
      indice,
      temps: indice / 16,
      A: combinerNiveaux(rs.map((r) => r.A)),
      B: combinerNiveaux(rs.map((r) => r.B)),
      master: combinerNiveaux(rs.map((r) => r.master)),
    }));
}

/** Instantané de la mixette joint à chaque entrée du journal (pour la frise des bilans). */
export interface InstantaneMixage {
  faders: Record<Voie, number>;
  crossfader: number;
  /** Niveau de graves effectif (dB) : égaliseur graves × fader × crossfader. */
  gravesDb: Record<Voie, number>;
  gainsDb: Record<Voie, number>;
  filtres: Record<Voie, number>;
  cues: Record<Voie, boolean>;
}

/** Une commande, datée en heure audio, avec les positions des deux platines et l’état de la mixette après elle. */
export interface EntreeJournal {
  t: number;
  commande: string;
  voie?: Voie;
  valeur?: number | boolean | string;
  positions: Record<Voie, number | null>;
  tempos: Record<Voie, number | null>;
  mixage: InstantaneMixage;
}
