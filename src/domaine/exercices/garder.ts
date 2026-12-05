// Exercice 8 « Garder le calage » (spec 004) : part du temps à moins de 10 ms (et de 25 ms), corrections, plus grand écart.

import { arrondir, avecUnite, fr, pourcent, quantite } from '../format';
import { mesure, type ResultatEssai, sensDecalage, verdictMin } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/**
 * Entrée de la notation :
 * - `decalagesMs` : décalage entre les temps de A et de B, en ms (positif = B en avance), relevé à intervalles
 *   réguliers pendant les 32 mesures (à chaque temps de A : 128 valeurs) ;
 * - `corrections` : nombre d’appuis sur le nudge (et de changements de pitch) pendant l’essai.
 */
export interface EntreeGarder {
  decalagesMs: readonly number[];
  corrections: number;
}

export function noterGarder(entree: EntreeGarder, seuils: Seuils<'garder'> = seuilsParDefaut('garder')): ResultatEssai {
  const d = entree.decalagesMs.map(Math.abs);
  const n = d.length || 1;
  const part10 = (100 * d.filter((v) => v <= seuils.fenetreMs).length) / n;
  const part25 = (100 * d.filter((v) => v <= seuils.fenetreLargeMs).length) / n;
  const pire = d.length ? Math.max(...d) : 0;
  const verdict = d.length ? verdictMin(part10, seuils.reussiPct, seuils.presquePct) : 'retravailler';

  const fenetre = avecUnite(seuils.fenetreMs, 'ms');
  const sensPart =
    verdict === 'reussi'
      ? fr(`${pourcent(part10, 0)} du temps sous ${fenetre} : B est restée calée.`)
      : verdict === 'presque'
        ? fr(`${pourcent(part10, 0)} du temps sous ${fenetre} : quelques passages décalés.`)
        : fr(`${pourcent(part10, 0)} du temps sous ${fenetre} : B a souvent dérivé avant d’être corrigée.`);

  return {
    mesures: [
      mesure('part10', `Temps à moins de ${fenetre}`, arrondir(part10, 1), '%', sensPart),
      mesure('part25', `Temps à moins de ${avecUnite(seuils.fenetreLargeMs, 'ms')}`, arrondir(part25, 1), '%'),
      mesure(
        'corrections',
        'Corrections',
        entree.corrections,
        'corrections',
        entree.corrections ? fr(`${quantite(entree.corrections, 'correction')} au nudge ou au pitch.`) : fr('Aucune correction.'),
      ),
      mesure('pire', 'Plus grand écart', arrondir(pire, 1), 'ms', sensDecalage(pire, { caleMs: seuils.fenetreMs, presqueMs: seuils.fenetreLargeMs })),
    ],
    verdict,
    principal: arrondir(part10, 1),
  };
}
