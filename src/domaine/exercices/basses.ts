// Exercice 7 « Bascule des basses » (spec 004) : moment de la bascule par rapport au début de la phrase (temps),
// durée avec les deux basses ensemble, durée sans aucune basse.

import type { Niveau, Verdict } from '../types';
import { arrondir, avecUnite, fr, nombre } from '../format';
import { mesure, type ResultatEssai } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/** Une voie « a ses basses » quand égaliseur grave et fader laissent passer plus que −6 dB de graves (spec 004). */
export const SEUIL_GRAVES_DB = -6;
/** Tranche de mesure du moteur : 1/16 de temps (spec 002). */
export const PAS_TRANCHE = 1 / 16;

/**
 * Entrée de la notation, relevée par le moteur pendant l’essai (A et B calées, en phase de phrase) :
 * - `gravesDbA`, `gravesDbB` : graves qui passent pour chaque voie, en dB (gain de l’égaliseur grave + gain du fader,
 *   −Infinity si coupé), une valeur par tranche ;
 * - `debut` : position de A (en temps) au début de la première tranche ;
 * - `pas` : durée d’une tranche en temps (1/16 par défaut) ;
 * - `debutPhrase` : début de la phrase annoncée, en temps de A (`ConfigEssai.details.debutPhraseTemps`).
 */
export interface EntreeBasses {
  gravesDbA: readonly number[];
  gravesDbB: readonly number[];
  debut: number;
  pas?: number;
  debutPhrase: number;
}

export interface AnalyseBascule {
  /** Moment de la bascule (milieu entre la coupure de A et l’ouverture de B) moins le début de phrase, en temps ; null sans bascule. */
  moment: number | null;
  /** Temps avec les deux basses ensemble. */
  chevauchement: number;
  /** Temps sans aucune basse. */
  trou: number;
}

/** Analyse les deux suites de graves (utilisée aussi par la Transition complète). */
export function analyserBascule(gravesDbA: readonly number[], gravesDbB: readonly number[], pas: number, decalage: number): AnalyseBascule {
  const n = Math.min(gravesDbA.length, gravesDbB.length);
  const a = Array.from({ length: n }, (_, i) => gravesDbA[i] > SEUIL_GRAVES_DB);
  const b = Array.from({ length: n }, (_, i) => gravesDbB[i] > SEUIL_GRAVES_DB);
  let deux = 0;
  let aucune = 0;
  for (let i = 0; i < n; i++) {
    if (a[i] && b[i]) deux++;
    else if (!a[i] && !b[i]) aucune++;
  }
  // Coupure de A : début de la dernière série sans graves de A ; ouverture de B : début de la dernière série avec.
  const coupureA = a.lastIndexOf(true) + 1;
  const ouvertureB = b.lastIndexOf(false) + 1;
  const bascule = n > 0 && coupureA < n && ouvertureB < n && coupureA > 0 && b.includes(false);
  return {
    moment: bascule ? ((coupureA + ouvertureB) / 2) * pas + decalage : null,
    chevauchement: deux * pas,
    trou: aucune * pas,
  };
}

/** Tolérances de chevauchement et de trou selon le niveau : franche en facile, progressive permise ensuite. */
export function tolerancesBasses(niveau: Niveau, seuils: Seuils<'basses'>): { reussi: number; presque: number } {
  return niveau === 'facile'
    ? { reussi: seuils.chevauchementFacile, presque: seuils.chevauchementPresqueFacile }
    : { reussi: seuils.chevauchement, presque: seuils.chevauchementPresque };
}

export function noterBasses(entree: EntreeBasses, niveau: Niveau, seuils: Seuils<'basses'> = seuilsParDefaut('basses')): ResultatEssai {
  const pas = entree.pas ?? PAS_TRANCHE;
  const { moment, chevauchement, trou } = analyserBascule(entree.gravesDbA, entree.gravesDbB, pas, entree.debut - entree.debutPhrase);
  const tol = tolerancesBasses(niveau, seuils);

  if (moment === null) {
    return {
      mesures: [mesure('moment', 'Moment de la bascule', 0, 'temps', fr('Les graves n’ont pas été échangés : A garde ses basses ou B ne les reçoit pas.'))],
      verdict: 'retravailler',
      principal: 32,
    };
  }

  const m = Math.abs(moment);
  let verdict: Verdict = 'retravailler';
  if (m <= seuils.momentReussi && chevauchement <= tol.reussi && trou <= tol.reussi) verdict = 'reussi';
  else if (m <= seuils.momentPresque && chevauchement <= tol.presque && trou <= tol.presque) verdict = 'presque';

  const t = (v: number) => avecUnite(v, 'temps', 2, { sansZerosInutiles: true });
  const sensMoment =
    m < 0.125
      ? fr('Pile sur le début de la phrase.')
      : fr(`${t(m)} ${moment > 0 ? 'après' : 'avant'} le début de la phrase.`);
  const sensChevauchement =
    chevauchement < pas
      ? fr('Jamais les deux basses ensemble.')
      : fr(`${t(chevauchement)} avec les deux basses ensemble : ${chevauchement <= tol.reussi ? 'à peine audible' : 'le bas du mix devient boueux'}.`);
  const sensTrou =
    trou < pas ? fr('Aucun trou dans les basses.') : fr(`${t(trou)} sans aucune basse : ${trou <= tol.reussi ? 'à peine audible' : 'un creux s’entend'}.`);

  return {
    mesures: [
      mesure('moment', 'Moment de la bascule', arrondir(moment, 2), 'temps', sensMoment),
      mesure('chevauchement', 'Deux basses ensemble', arrondir(chevauchement, 2), 'temps', sensChevauchement),
      mesure('trou', 'Sans aucune basse', arrondir(trou, 2), 'temps', sensTrou),
      mesure(
        'tolerance',
        'Chevauchement admis à ce niveau',
        tol.reussi,
        'temps',
        fr(niveau === 'facile' ? `Bascule franche : ${nombre(tol.reussi)} temps au plus.` : `Bascule progressive permise : ${nombre(tol.reussi)} temps au plus.`),
      ),
    ],
    verdict,
    principal: arrondir(Math.max(m, chevauchement, trou), 2),
  };
}
