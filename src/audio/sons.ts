// Banque de sons d’une piste : chaque son distinct (instrument, hauteurs, durée tenue, variante) est calculé une fois.
import type { Evenement, Instrument, Piste } from '@/pistes/types';
import { frequenceInstrument, synthetiser, type DemandeSon } from './synthese/instruments';

/** Un son calculé : un ou deux canaux, à sa propre fréquence d’échantillonnage. */
export interface Son {
  canaux: Float32Array[];
  fe: number;
}

export interface Banque {
  /** Fréquence d’échantillonnage de référence (la batterie ; les sons tonals sont à la moitié). */
  fe: number;
  sons: Map<string, Son>;
  /** Plus grande durée d’un son, en secondes. */
  dureeMaxS: number;
}

/** Instruments dont le son dépend de la durée tenue. */
const TENUS: ReadonlySet<Instrument> = new Set<Instrument>(['basse', 'accord', 'nappe', 'lead', 'montee']);
/** Instruments dont le son dépend des hauteurs. */
const HAUTEURS: ReadonlySet<Instrument> = new Set<Instrument>(['basse', 'accord', 'nappe', 'lead']);
/** Instruments dont la variante change le son. */
const VARIANTES: ReadonlySet<Instrument> = new Set<Instrument>(['basse', 'conga']);

/** Clé du son d’un événement dans la banque. */
export function cleSon(ev: Evenement): string {
  const notes = HAUTEURS.has(ev.instrument) && ev.notes ? ev.notes.join('.') : '';
  const duree = TENUS.has(ev.instrument) ? ev.duree : '';
  const variante = VARIANTES.has(ev.instrument) ? (ev.variante ?? 0) : '';
  return `${ev.instrument}|${notes}|${duree}|${variante}`;
}

/** Demande de synthèse d’un événement, au tempo d’origine de la piste. */
export function demandeDe(ev: Evenement, bpm: number): DemandeSon {
  return {
    instrument: ev.instrument,
    notes: ev.notes ?? [],
    dureeS: (ev.duree * 60) / bpm,
    variante: ev.variante ?? 0,
  };
}

function hacher(texte: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Sons distincts d’une piste, dans l’ordre de première apparition. */
export function sonsDistincts(piste: Piste): Map<string, Evenement> {
  const distincts = new Map<string, Evenement>();
  for (const ev of piste.evenements) {
    const cle = cleSon(ev);
    if (!distincts.has(cle)) distincts.set(cle, ev);
  }
  return distincts;
}

function calculerSon(piste: Piste, cle: string, ev: Evenement, fe: number): Son {
  const feSon = frequenceInstrument(ev.instrument, fe);
  const canaux = synthetiser(demandeDe(ev, piste.def.bpm), piste.timbre, feSon, (piste.def.graine ^ hacher(cle)) >>> 0);
  return { canaux, fe: feSon };
}

/**
 * Calcule tous les sons d’une piste. `pause` est appelée régulièrement pour rendre la main au navigateur
 * (le calcul prend de quelques dizaines à quelques centaines de millisecondes) ; `signal` permet d’abandonner.
 */
export async function preparerBanque(
  piste: Piste,
  fe: number,
  options: { pause?: () => Promise<void>; signal?: AbortSignal } = {},
): Promise<Banque> {
  const sons = new Map<string, Son>();
  let dureeMaxS = 0;
  let depuisPause = 0;
  for (const [cle, ev] of sonsDistincts(piste)) {
    if (options.signal?.aborted) throw new DOMException('Chargement abandonné', 'AbortError');
    const debut = typeof performance !== 'undefined' ? performance.now() : 0;
    const son = calculerSon(piste, cle, ev, fe);
    sons.set(cle, son);
    dureeMaxS = Math.max(dureeMaxS, son.canaux[0].length / son.fe);
    depuisPause += (typeof performance !== 'undefined' ? performance.now() : 0) - debut;
    if (options.pause && depuisPause > 12) {
      depuisPause = 0;
      await options.pause();
    }
  }
  return { fe, sons, dureeMaxS };
}

/** Version synchrone (tests, rendu hors ligne). */
export function preparerBanqueSync(piste: Piste, fe: number): Banque {
  const sons = new Map<string, Son>();
  let dureeMaxS = 0;
  for (const [cle, ev] of sonsDistincts(piste)) {
    const son = calculerSon(piste, cle, ev, fe);
    sons.set(cle, son);
    dureeMaxS = Math.max(dureeMaxS, son.canaux[0].length / son.fe);
  }
  return { fe, sons, dureeMaxS };
}

/** Durée audible d’un événement en temps, au tempo d’origine (pour l’ordonnanceur). */
export function longueurTemps(banque: Banque, ev: Evenement, bpm: number): number {
  const son = banque.sons.get(cleSon(ev));
  if (!son) return ev.duree;
  return ((son.canaux[0].length / son.fe) * bpm) / 60;
}

/** Mémoire occupée par la banque (octets), pour la mise au point. */
export function tailleBanque(banque: Banque): number {
  let total = 0;
  for (const son of banque.sons.values()) for (const c of son.canaux) total += c.byteLength;
  return total;
}

/** Rend la main au navigateur (entre deux calculs). */
export function rendreLaMain(): Promise<void> {
  return new Promise((r) => setTimeout(r, 0));
}
