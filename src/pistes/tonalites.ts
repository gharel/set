// Tonalités côté son : hauteur de la tonique d’une case 1A-12B, gammes, décalage sans key lock.
import type { Tonalite } from '@/domaine/types';

export type FormateurTonalite = (t: Tonalite) => string;

/** Notation 1A-12B (« 8A ») : formateur par défaut, les écrans passent celui de la notation choisie. */
export const formaterCamelot: FormateurTonalite = (t) => `${t.num}${t.lettre}`;

export function modulo(a: number, n: number): number {
  return ((a % n) + n) % n;
}

/**
 * Classe de hauteur de la tonique (0 = do, 9 = la) d’une case de la roue.
 * Convention de la roue usuelle : 8A = la mineur, 8B = do majeur ; un numéro de plus = une quinte au-dessus ;
 * nA et nB sont relatives (mêmes notes). À vérifier contre la source retenue par docs/LOGICIELS.md § D3.
 */
export function toniqueDe(t: Tonalite): number {
  const mineur = modulo(9 + 7 * (t.num - 8), 12);
  return t.lettre === 'A' ? mineur : modulo(mineur + 3, 12);
}

/** Intervalles de la gamme (mineur naturel pour A, majeur pour B), en demi-tons depuis la tonique. */
export function gammeDe(t: Tonalite): readonly number[] {
  return t.lettre === 'A' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
}

/** Décalage en demi-tons d’une lecture au rapport de vitesse donné (6 % ≈ un demi-ton ; exact : 2^(1/12)). */
export function demiTonsDe(rapport: number): number {
  return 12 * Math.log2(rapport);
}

/** Tonalité entendue après un décalage d’un nombre entier de demi-tons : +7 sur la roue par demi-ton montant. */
export function tonaliteDecalee(t: Tonalite, demiTons: number): Tonalite {
  const n = Math.round(demiTons);
  return { num: modulo(t.num - 1 + 7 * n, 12) + 1, lettre: t.lettre };
}

/** Fréquence (Hz) d’une note MIDI (69 = la 440 Hz). */
export function frequenceMidi(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}
