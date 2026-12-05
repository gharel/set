// Outils communs à la notation des exercices : résultat, verdicts, statistiques, phrases de sens.

import type { Critere, IdExercice, LigneFrise, Mesure, Verdict } from '../types';
import { avecUnite, fr } from '../format';

/** Ce que rend chaque fonction de notation ; l’écran y ajoute exercice, niveau, date, graine et durée (voir `versEssai`). */
export interface ResultatEssai {
  mesures: Mesure[];
  verdict: Verdict;
  /** Valeur de la mesure principale (catalogue), pour les records et les courbes. */
  principal: number;
  criteres?: Critere[];
  frise?: LigneFrise[];
}

export const LIBELLES_VERDICT: Record<Verdict, string> = {
  reussi: 'Réussi',
  presque: 'Presque',
  retravailler: 'À retravailler',
};

/** Libellé du verdict : « Calé » pour les exercices de calage, « Réussi » pour les autres (spec 004). */
export function libelleVerdict(verdict: Verdict, exercice?: IdExercice): string {
  if (verdict === 'reussi' && (exercice === 'caler' || exercice === 'garder')) return 'Calé';
  return LIBELLES_VERDICT[verdict];
}

const RANG_VERDICT: Record<Verdict, number> = { retravailler: 0, presque: 1, reussi: 2 };

/** Rang d’un verdict : à retravailler 0, presque 1, réussi 2. */
export function rangVerdict(v: Verdict): number {
  return RANG_VERDICT[v];
}

/** Le moins bon des verdicts. */
export function pireVerdict(...verdicts: Verdict[]): Verdict {
  return verdicts.reduce<Verdict>((pire, v) => (RANG_VERDICT[v] < RANG_VERDICT[pire] ? v : pire), 'reussi');
}

/** Verdict d’une valeur où plus petit est mieux. */
export function verdictMax(valeur: number, reussi: number, presque: number): Verdict {
  return valeur <= reussi ? 'reussi' : valeur <= presque ? 'presque' : 'retravailler';
}

/** Verdict d’une valeur où plus grand est mieux. */
export function verdictMin(valeur: number, reussi: number, presque: number): Verdict {
  return valeur >= reussi ? 'reussi' : valeur >= presque ? 'presque' : 'retravailler';
}

export function moyenne(valeurs: readonly number[]): number {
  return valeurs.length ? valeurs.reduce((s, v) => s + v, 0) / valeurs.length : 0;
}

/** Écart type (population). */
export function ecartType(valeurs: readonly number[]): number {
  if (valeurs.length < 2) return 0;
  const m = moyenne(valeurs);
  return Math.sqrt(moyenne(valeurs.map((v) => (v - m) ** 2)));
}

export function mediane(valeurs: readonly number[]): number {
  if (!valeurs.length) return 0;
  const tries = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(tries.length / 2);
  return tries.length % 2 ? tries[milieu] : (tries[milieu - 1] + tries[milieu]) / 2;
}

/** Ramène x dans [−periode/2, periode/2[ (écart de phase). */
export function enroule(x: number, periode: number): number {
  const r = (((x + periode / 2) % periode) + periode) % periode - periode / 2;
  return r === 0 ? 0 : r;
}

/** Décibels d’une amplitude linéaire (1 = 0 dBFS) ; −120 dB pour le silence. */
export function versDb(lineaire: number): number {
  return lineaire > 1e-6 ? 20 * Math.log10(lineaire) : -120;
}

/** Amplitude linéaire de décibels. */
export function depuisDb(db: number): number {
  return 10 ** (db / 20);
}

/** Niveau RMS global (dB) d’une suite de valeurs RMS linéaires : moyenne des puissances, pas des dB. */
export function niveauRmsDb(rms: readonly number[]): number {
  if (!rms.length) return -120;
  const puissance = moyenne(rms.map((r) => r * r));
  return puissance > 1e-12 ? 10 * Math.log10(puissance) : -120;
}

export interface SeuilsDecalage {
  /** Au plus : calé. */
  caleMs: number;
  /** Au plus : presque ; au-delà, deux kicks. */
  presqueMs: number;
}

/**
 * Sens d’un décalage entre deux kicks (spec 004) :
 * « 6 ms : calé, on n’entend qu’un seul kick » ; au-delà du seuil « presque », « on entend deux kicks (effet de galop) ».
 */
export function sensDecalage(ms: number, seuils: SeuilsDecalage): string {
  const valeur = avecUnite(Math.abs(ms), 'ms');
  if (Math.abs(ms) <= seuils.caleMs) return fr(`${valeur} : calé, on n’entend qu’un seul kick`);
  if (Math.abs(ms) <= seuils.presqueMs) return fr(`${valeur} : presque, le kick s’épaissit, on devine le décalage`);
  return fr(`${valeur} : on entend deux kicks (effet de galop)`);
}

/** Mesure prête à afficher. */
export function mesure(cle: string, libelle: string, valeur: number, unite: string, sens?: string): Mesure {
  return sens === undefined ? { cle, libelle, valeur, unite } : { cle, libelle, valeur, unite, sens };
}
