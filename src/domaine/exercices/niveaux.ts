// Exercice 6 « Régler les niveaux » (spec 004) : écart de niveau RMS entre les voies sur 4 mesures (dB), crêtes du master.

import type { Verdict } from '../types';
import { arrondir, avecUnite, fr, quantite } from '../format';
import { mesure, niveauRmsDb, type ResultatEssai } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/**
 * Entrée de la notation, relevée par le moteur sur les 4 mesures qui suivent la fin du réglage
 * (une valeur par tranche de 1/16 de temps, amplitudes linéaires : 1 = 0 dBFS) :
 * - `rmsA`, `rmsB` : niveau RMS de chaque voie, après gain et fader ;
 * - `cretesMaster` : crête du master avant le limiteur ; une valeur au-dessus de 1 est une crête dans le rouge.
 */
export interface EntreeNiveaux {
  rmsA: readonly number[];
  rmsB: readonly number[];
  cretesMaster: readonly number[];
}

export function noterNiveaux(entree: EntreeNiveaux, seuils: Seuils<'niveaux'> = seuilsParDefaut('niveaux')): ResultatEssai {
  const ecartSigne = niveauRmsDb(entree.rmsB) - niveauRmsDb(entree.rmsA);
  const ecart = Math.abs(ecartSigne);
  const cretes = entree.cretesMaster.filter((c) => c > 1).length;

  let verdict: Verdict = 'retravailler';
  if (ecart <= seuils.reussiDb && cretes === 0) verdict = 'reussi';
  else if (ecart <= seuils.presqueDb) verdict = 'presque';

  const texte = avecUnite(ecart, 'dB', 1);
  const comparaison = ecartSigne > 0 ? 'plus forte' : 'plus faible';
  const sensEcart =
    ecart <= seuils.reussiDb
      ? fr(`${texte} : les deux voies sonnent au même niveau.`)
      : ecart <= seuils.presqueDb
        ? fr(`${texte} : B est un peu ${comparaison} que A.`)
        : fr(`${texte} : B est nettement ${comparaison} que A.`);
  const sensCretes = cretes
    ? fr(`${quantite(cretes, 'crête')} au-dessus de 0 dB : le master passe dans le rouge.`)
    : fr('Aucune crête au-dessus de 0 dB : vous restez hors du rouge.');

  return {
    mesures: [
      mesure('ecart', 'Écart de niveau', arrondir(ecart, 1), 'dB', sensEcart),
      mesure('ecartSigne', 'B par rapport à A', arrondir(ecartSigne, 1), 'dB'),
      mesure('cretes', 'Crêtes au master', cretes, 'crêtes', sensCretes),
    ],
    verdict,
    principal: arrondir(ecart, 1),
  };
}
