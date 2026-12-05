// Point d’entrée des exercices notés (spec 004) : catalogue, seuils, préparation d’un essai et notation.

import type { Essai } from '../types';
import type { ResultatEssai } from './commun';
import type { ConfigEssai } from './preparer';

export * from './catalogue';
export * from './seuils';
export * from './commun';
export * from './preparer';
export * from './taper';
export * from './phrases';
export * from './plusVite';
export * from './caler';
export * from './lancer';
export * from './niveaux';
export * from './basses';
export * from './garder';
export * from './compatible';
export * from './transition';

/** Essai à enregistrer dans le journal, à partir de la configuration et du résultat de la notation. */
export function versEssai(config: ConfigEssai, resultat: ResultatEssai, date: number, dureeS: number): Essai {
  const essai: Essai = {
    exercice: config.exercice,
    niveau: config.niveau,
    date,
    graine: config.graine,
    dureeS: Math.round(dureeS),
    mesures: resultat.mesures,
    verdict: resultat.verdict,
    principal: resultat.principal,
  };
  if (config.variante) essai.variante = config.variante;
  if (resultat.criteres) essai.criteres = resultat.criteres;
  if (resultat.frise) essai.frise = resultat.frise;
  return essai;
}
