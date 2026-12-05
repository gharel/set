// Rendu hors ligne en calcul direct : mixage mono d’un passage de piste à partir de sa banque de sons,
// au tempo d’origine. Sert aux formes d’onde et à la mesure de sonie (normalisation des pistes).
import type { Piste } from '@/pistes/types';
import { enDb } from './mesures';
import { indiceDepuis } from './ordonnanceur';
import { cleSon, type Banque } from './sons';

/** Sonie de référence des pistes, mesurée sur le drop (RMS, dBFS) : laisse de la marge pour deux voies et l’égaliseur. */
export const SONIE_CIBLE_DB = -14;

/** Mixage mono du passage [debutTemps, finTemps[ ; les repères de phrase sont inclus sauf avis contraire. */
export function rendreSegment(
  piste: Piste,
  banque: Banque,
  debutTemps: number,
  finTemps: number,
  options: { reperes?: boolean } = {},
): Float32Array {
  const reperes = options.reperes ?? true;
  const fe = banque.fe;
  const sParTemps = 60 / piste.def.bpm;
  const n = Math.max(0, Math.round((finTemps - debutTemps) * sParTemps * fe));
  const out = new Float32Array(n);
  const evs = piste.evenements;
  const maxTemps = (banque.dureeMaxS * piste.def.bpm) / 60;
  for (let i = indiceDepuis(evs, debutTemps - maxTemps); i < evs.length && evs[i].temps < finTemps; i++) {
    const ev = evs[i];
    if (!reperes && ev.repere) continue;
    const son = banque.sons.get(cleSon(ev));
    if (!son) continue;
    const depart = Math.round((ev.temps - debutTemps) * sParTemps * fe);
    const g = ev.velocite / son.canaux.length;
    const pas = son.fe / fe;
    const longueur = Math.floor((son.canaux[0].length - 1) / pas) + 1;
    const de = Math.max(0, -depart);
    const a = Math.min(longueur, n - depart);
    if (a <= de) continue;
    for (const canal of son.canaux) {
      if (pas === 1) {
        for (let k = de; k < a; k++) out[depart + k] += canal[k] * g;
      } else {
        // Rééchantillonnage linéaire d’un son calculé à une autre fréquence.
        for (let k = de; k < a; k++) {
          const s = k * pas;
          const i0 = Math.floor(s);
          const x0 = canal[i0];
          const x1 = i0 + 1 < canal.length ? canal[i0 + 1] : 0;
          out[depart + k] += (x0 + (x1 - x0) * (s - i0)) * g;
        }
      }
    }
  }
  return out;
}

/** RMS (dBFS) du premier passage de drop (une phrase), ou du milieu de la piste à défaut. */
export function mesurerSonieDb(piste: Piste, banque: Banque): number {
  const drop = piste.sections.find((s) => s.type === 'drop');
  const debut = drop ? drop.debut : Math.floor(piste.totalTemps / 64) * 32;
  const rendu = rendreSegment(piste, banque, debut, Math.min(piste.totalTemps, debut + 32));
  let somme = 0;
  for (let i = 0; i < rendu.length; i++) somme += rendu[i] * rendu[i];
  return enDb(Math.sqrt(somme / Math.max(1, rendu.length)));
}

/** Gain de normalisation d’une piste pour atteindre la sonie de référence. */
export function gainNormalisation(sonieDb: number): number {
  return Math.pow(10, (SONIE_CIBLE_DB - sonieDb) / 20);
}
