// Les 24 pistes d’entraînement (spec 002) : graine, genre, tempo, tonalité.
// Règle sur laquelle comptent les leçons : les pistes 2k-1 et 2k (1 et 2, 3 et 4… 23 et 24) sont en harmonie
// (tonalités relatives nA et nB, mêmes notes) et à moins de 6 % de tempo. Les 24 cases de la roue sont prises une fois chacune.
import type { Genre, Tonalite } from '@/domaine/types';
import { GENRES } from './genres';
import { formaterCamelot, type FormateurTonalite } from './tonalites';
import type { DefPiste } from './types';

function piste(numero: number, graine: number, genre: Genre, bpm: number, num: number, lettre: 'A' | 'B'): DefPiste {
  return { numero, graine, genre, bpm, tonalite: { num, lettre } };
}

export const PISTES: readonly DefPiste[] = [
  // Deep house (cœur 118 à 123 BPM)
  piste(1, 0x2f6a1c03, 'deep', 120, 8, 'A'),
  piste(2, 0x51e0b7a9, 'deep', 122, 8, 'B'),
  piste(3, 0x0c94d215, 'deep', 118, 3, 'B'),
  piste(4, 0x7a3b5e41, 'deep', 121, 3, 'A'),
  // House (121 à 126)
  piste(5, 0x1d7f2c88, 'house', 124, 10, 'A'),
  piste(6, 0x64a09e37, 'house', 122, 10, 'B'),
  piste(7, 0x3b5c71d2, 'house', 125, 5, 'A'),
  piste(8, 0x48e2a6f0, 'house', 123, 5, 'B'),
  piste(9, 0x2a91c45b, 'house', 126, 12, 'B'),
  piste(10, 0x6f08d3e6, 'house', 121, 12, 'A'),
  // Tech house (124 à 128)
  piste(11, 0x13c6e9a4, 'tech', 126, 6, 'A'),
  piste(12, 0x5d24b071, 'tech', 125, 6, 'B'),
  piste(13, 0x09ab37ce, 'tech', 124, 1, 'A'),
  piste(14, 0x77f1405d, 'tech', 128, 1, 'B'),
  piste(15, 0x34e85b19, 'tech', 127, 9, 'B'),
  piste(16, 0x6b52cf83, 'tech', 126, 9, 'A'),
  // Electro house (126 à 130)
  piste(17, 0x22d97a60, 'electro', 128, 4, 'A'),
  piste(18, 0x4c6e13bf, 'electro', 130, 4, 'B'),
  piste(19, 0x1f30c8d4, 'electro', 126, 11, 'A'),
  piste(20, 0x58a7f612, 'electro', 129, 11, 'B'),
  piste(21, 0x3e146b9d, 'electro', 128, 2, 'A'),
  // Big room house (127 à 130)
  piste(22, 0x6a8d2e57, 'bigroom', 128, 2, 'B'),
  piste(23, 0x0f5b94a2, 'bigroom', 130, 7, 'A'),
  piste(24, 0x45c3e01b, 'bigroom', 127, 7, 'B'),
];

/** La piste du catalogue qui porte ce numéro (1 à 24). */
export function pisteNumero(numero: number): DefPiste {
  const def = PISTES[numero - 1];
  if (!def || def.numero !== numero) throw new Error(`Piste inconnue : ${numero}`);
  return def;
}

/** Piste jumelle (1 ↔ 2, 3 ↔ 4…) : en harmonie et à moins de 6 % de tempo. */
export function pisteJumelle(numero: number): DefPiste {
  return pisteNumero(numero % 2 === 1 ? numero + 1 : numero - 1);
}

/** Nom affiché : « 07 · Tech house · 126 · 8A » (tonalité dans la notation choisie). */
export function nomPiste(def: DefPiste, formater: FormateurTonalite = formaterCamelot): string {
  const numero = String(def.numero).padStart(2, '0');
  return `${numero} · ${GENRES[def.genre].libelle} · ${Math.round(def.bpm)} · ${formater(def.tonalite)}`;
}

/** Écart de tempo relatif entre deux pistes (0,05 = 5 %). */
export function ecartTempo(a: DefPiste, b: DefPiste): number {
  return Math.abs(a.bpm - b.bpm) / Math.min(a.bpm, b.bpm);
}

/** Compatibilité harmonique simple (même case, ±1 même lettre, même numéro autre lettre). */
export function tonalitesCompatibles(a: Tonalite, b: Tonalite): boolean {
  if (a.num === b.num) return true;
  if (a.lettre !== b.lettre) return false;
  const d = Math.abs(a.num - b.num);
  return d === 1 || d === 11;
}
