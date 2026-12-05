// Formes d’onde à trois bandes (spec 002 et 003) : rendu hors ligne de la piste à 22 050 Hz, séparé en graves,
// médiums et aigus (mêmes fréquences que l’égaliseur), une valeur par 1/32 de temps, gardé dans IndexedDB par graine
// et version du moteur. En attendant, une forme approchée tirée des événements.
import { db } from '@/donnees/db';
import { VERSION_GENERATEUR } from '@/pistes/generateur';
import type { DefPiste, Instrument, Piste } from '@/pistes/types';
import { FREQ_GRAVES_MEDIUMS, FREQ_MEDIUMS_AIGUS } from './mixage';
import { rendreSegment } from './rendu';
import { preparerBanque, rendreLaMain } from './sons';
import { Biquad } from './synthese/dsp';

/** Version du moteur (générateur et synthèse) : la changer invalide le cache des formes d’onde. */
export const VERSION_MOTEUR = `${VERSION_GENERATEUR}.1`;
/** Valeurs par temps. */
export const VALEURS_PAR_TEMPS = 32;
/** Fréquence d’échantillonnage du rendu des formes d’onde. */
export const FE_FORME = 22050;

export interface FormeOnde {
  /** Valeurs par temps (32) : la valeur i couvre [i/32, (i+1)/32[ temps. */
  resolution: number;
  /** Nombre de valeurs par bande. */
  longueur: number;
  /** Crête de chaque bande, de 0 à 1 (chaque bande ramenée à son maximum). */
  graves: Float32Array;
  mediums: Float32Array;
  aigus: Float32Array;
  /** Vrai pour la forme approchée, tirée des événements. */
  approchee: boolean;
}

export function cleForme(def: DefPiste): string {
  return `forme:${VERSION_MOTEUR}:${def.graine}:${def.genre}:${def.bpm}:${def.tonalite.num}${def.tonalite.lettre}`;
}

function normaliserBande(b: Float32Array): void {
  let max = 0;
  for (let i = 0; i < b.length; i++) max = Math.max(max, b[i]);
  if (max > 0) for (let i = 0; i < b.length; i++) b[i] /= max;
}

// --- Forme approchée ----------------------------------------------------------------------------

/** Poids de chaque instrument dans les trois bandes et déclin (en temps). */
const PROFILS: Record<Instrument, { g: number; m: number; a: number; declin: number }> = {
  grosseCaisse: { g: 1, m: 0.25, a: 0.05, declin: 0.3 },
  clap: { g: 0.05, m: 0.6, a: 0.4, declin: 0.25 },
  caisseClaire: { g: 0.1, m: 0.5, a: 0.4, declin: 0.2 },
  charlestonFerme: { g: 0, m: 0.05, a: 0.45, declin: 0.06 },
  charlestonOuvert: { g: 0, m: 0.05, a: 0.45, declin: 0.4 },
  rimshot: { g: 0, m: 0.4, a: 0.2, declin: 0.06 },
  shaker: { g: 0, m: 0.05, a: 0.25, declin: 0.06 },
  conga: { g: 0.1, m: 0.4, a: 0.05, declin: 0.2 },
  basse: { g: 0.8, m: 0.2, a: 0, declin: 0.15 },
  accord: { g: 0.05, m: 0.5, a: 0.15, declin: 0.3 },
  nappe: { g: 0.05, m: 0.35, a: 0.1, declin: 0.5 },
  lead: { g: 0, m: 0.5, a: 0.2, declin: 0.2 },
  cymbale: { g: 0, m: 0.1, a: 0.55, declin: 2 },
  montee: { g: 0, m: 0.3, a: 0.3, declin: 0.1 },
};

/** Forme tirée des événements : instantanée, assez juste pour voir kicks, breakdowns et montées. */
export function formeApprochee(piste: Piste): FormeOnde {
  const r = VALEURS_PAR_TEMPS;
  const n = piste.totalTemps * r;
  const bandes = { graves: new Float32Array(n), mediums: new Float32Array(n), aigus: new Float32Array(n) };
  for (const ev of piste.evenements) {
    const p = PROFILS[ev.instrument];
    const debut = Math.floor(ev.temps * r);
    const tenu = ev.instrument === 'basse' || ev.instrument === 'accord' || ev.instrument === 'nappe' || ev.instrument === 'lead';
    const longueur = Math.ceil(((tenu ? ev.duree : 0) + p.declin * 3) * r);
    for (let k = 0; k < longueur && debut + k < n; k++) {
      if (debut + k < 0) continue;
      const x = k / r;
      let env: number;
      if (ev.instrument === 'montee') env = Math.min(1, x / ev.duree) ** 2;
      else env = tenu && x < ev.duree ? 1 : Math.exp(-Math.max(0, x - (tenu ? ev.duree : 0)) / p.declin);
      const v = ev.velocite * env;
      bandes.graves[debut + k] += p.g * v;
      bandes.mediums[debut + k] += p.m * v;
      bandes.aigus[debut + k] += p.a * v;
    }
  }
  normaliserBande(bandes.graves);
  normaliserBande(bandes.mediums);
  normaliserBande(bandes.aigus);
  return { resolution: r, longueur: n, ...bandes, approchee: true };
}

// --- Forme calculée -----------------------------------------------------------------------------

/** Séparateur trois bandes (Linkwitz-Riley d’ordre 4 : deux Butterworth en série). */
class Separateur {
  private readonly pb = [Biquad.passeBas(FE_FORME, FREQ_GRAVES_MEDIUMS), Biquad.passeBas(FE_FORME, FREQ_GRAVES_MEDIUMS)];
  private readonly ph = [Biquad.passeHaut(FE_FORME, FREQ_GRAVES_MEDIUMS), Biquad.passeHaut(FE_FORME, FREQ_GRAVES_MEDIUMS)];
  private readonly pbM = [Biquad.passeBas(FE_FORME, FREQ_MEDIUMS_AIGUS), Biquad.passeBas(FE_FORME, FREQ_MEDIUMS_AIGUS)];
  private readonly phA = [Biquad.passeHaut(FE_FORME, FREQ_MEDIUMS_AIGUS), Biquad.passeHaut(FE_FORME, FREQ_MEDIUMS_AIGUS)];
  graves = 0;
  mediums = 0;
  aigus = 0;

  traiter(x: number): void {
    this.graves = this.pb[1].traiter(this.pb[0].traiter(x));
    const reste = this.ph[1].traiter(this.ph[0].traiter(x));
    this.mediums = this.pbM[1].traiter(this.pbM[0].traiter(reste));
    this.aigus = this.phA[1].traiter(this.phA[0].traiter(reste));
  }
}

/** Calcule la forme d’onde exacte (rendu à 22 050 Hz). */
export async function calculerForme(piste: Piste, options: { pause?: () => Promise<void>; signal?: AbortSignal } = {}): Promise<FormeOnde> {
  const pause = options.pause ?? rendreLaMain;
  const banque = await preparerBanque(piste, FE_FORME, { pause, signal: options.signal });
  const r = VALEURS_PAR_TEMPS;
  const n = piste.totalTemps * r;
  const graves = new Float32Array(n);
  const mediums = new Float32Array(n);
  const aigus = new Float32Array(n);
  const echParValeur = ((60 / piste.def.bpm) * FE_FORME) / r;
  const sep = new Separateur();
  let indiceEch = 0;
  for (let debut = 0; debut < piste.totalTemps; debut += 32) {
    if (options.signal?.aborted) throw new DOMException('Calcul abandonné', 'AbortError');
    const rendu = rendreSegment(piste, banque, debut, Math.min(piste.totalTemps, debut + 32));
    for (let i = 0; i < rendu.length; i++, indiceEch++) {
      sep.traiter(rendu[i]);
      const v = Math.min(n - 1, Math.floor(indiceEch / echParValeur));
      const g = Math.abs(sep.graves);
      const m = Math.abs(sep.mediums);
      const a = Math.abs(sep.aigus);
      if (g > graves[v]) graves[v] = g;
      if (m > mediums[v]) mediums[v] = m;
      if (a > aigus[v]) aigus[v] = a;
    }
    await pause();
  }
  normaliserBande(graves);
  normaliserBande(mediums);
  normaliserBande(aigus);
  return { resolution: r, longueur: n, graves, mediums, aigus, approchee: false };
}

/** Données gardées en base : graves, puis médiums, puis aigus, bout à bout. */
export function encoderForme(f: FormeOnde): Float32Array {
  const donnees = new Float32Array(f.longueur * 3);
  donnees.set(f.graves, 0);
  donnees.set(f.mediums, f.longueur);
  donnees.set(f.aigus, f.longueur * 2);
  return donnees;
}

export function decoderForme(donnees: Float32Array): FormeOnde {
  const n = Math.floor(donnees.length / 3);
  return {
    resolution: VALEURS_PAR_TEMPS,
    longueur: n,
    graves: donnees.slice(0, n),
    mediums: donnees.slice(n, 2 * n),
    aigus: donnees.slice(2 * n, 3 * n),
    approchee: false,
  };
}

const enCours = new Map<string, Promise<FormeOnde>>();

/** Forme d’onde exacte d’une piste : depuis le cache, sinon calculée puis gardée. */
export function formeOnde(piste: Piste, options: { signal?: AbortSignal } = {}): Promise<FormeOnde> {
  const cle = cleForme(piste.def);
  const deja = enCours.get(cle);
  if (deja) return deja;
  const promesse = (async () => {
    try {
      const gardee = await db.formes.get(cle);
      if (gardee && gardee.donnees.length === piste.totalTemps * VALEURS_PAR_TEMPS * 3) return decoderForme(gardee.donnees);
    } catch {
      // Base indisponible (navigation privée) : on calcule sans cache.
    }
    const forme = await calculerForme(piste, options);
    try {
      await db.formes.put({ cle, donnees: encoderForme(forme) });
    } catch {
      // Écriture impossible : la forme reste utilisable pour cette session.
    }
    return forme;
  })();
  enCours.set(cle, promesse);
  promesse.finally(() => enCours.delete(cle)).catch(() => undefined);
  return promesse;
}
