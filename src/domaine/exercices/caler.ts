// Exercice 4 « Caler le tempo » (spec 004) : sur les 8 mesures qui suivent « C’est calé », écart de tempo final (BPM),
// décalage moyen entre les temps de A et B (ms) et sa dérive, temps mis.

import type { Verdict } from '../types';
import { arrondir, avecUnite, duree, fr } from '../format';
import { mesure, moyenne, type ResultatEssai, sensDecalage } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/**
 * Entrée de la notation :
 * - `bpmA`, `bpmB` : tempos effectifs (tempo d’origine × (1 + pitch)) pendant les 8 mesures mesurées ;
 * - `decalagesMs` : décalage entre les temps de A et de B, en ms, relevé à chaque temps de A pendant les 8 mesures
 *   (32 valeurs ; positif = B en avance), sans toucher à rien ;
 * - `tempsMisS` : secondes entre le départ de l’essai et l’appui sur « C’est calé ».
 */
export interface EntreeCaler {
  bpmA: number;
  bpmB: number;
  decalagesMs: readonly number[];
  tempsMisS: number;
}

/** Dérive en ms sur 8 mesures (32 temps) due à un écart de tempo. */
export function deriveSur8Mesures(bpmA: number, bpmB: number): number {
  return (32 * 60000 * Math.abs(bpmB - bpmA)) / (bpmA * bpmA);
}

export function noterCaler(entree: EntreeCaler, seuils: Seuils<'caler'> = seuilsParDefaut('caler')): ResultatEssai {
  const ecartBpm = Math.abs(entree.bpmB - entree.bpmA);
  const d = entree.decalagesMs;
  const decalage = moyenne(d.map(Math.abs));
  const derive = d.length > 1 ? d[d.length - 1] - d[0] : 0;
  const deriveTheorique = deriveSur8Mesures(entree.bpmA, entree.bpmB);

  let verdict: Verdict = 'retravailler';
  if (ecartBpm <= seuils.caleBpm && decalage <= seuils.caleMs) verdict = 'reussi';
  else if (ecartBpm <= seuils.presqueBpm && decalage <= seuils.presqueMs) verdict = 'presque';

  const bpmTexte = avecUnite(ecartBpm, 'BPM', 2);
  const deriveTexte = avecUnite(Math.round(deriveTheorique), 'ms');
  const sensBpm =
    ecartBpm <= seuils.caleBpm
      ? fr(`${bpmTexte} : même tempo, le calage tient.`)
      : ecartBpm <= seuils.presqueBpm
        ? fr(`${bpmTexte} : B s’écarte d’environ ${deriveTexte} toutes les 8 mesures.`)
        : fr(`${bpmTexte} : B s’écarte d’environ ${deriveTexte} toutes les 8 mesures, le calage ne tient pas.`);
  const deriveAbs = avecUnite(Math.abs(Math.round(derive)), 'ms');
  const sensDerive =
    Math.abs(derive) <= seuils.caleMs
      ? fr(`B a bougé de ${deriveAbs} en 8 mesures : le tempo tient.`)
      : fr(`B a ${derive > 0 ? 'pris de l’avance' : 'pris du retard'} : ${deriveAbs} en 8 mesures.`);

  return {
    mesures: [
      mesure('ecartBpm', 'Écart de tempo', arrondir(ecartBpm, 3), 'BPM', sensBpm),
      mesure('decalage', 'Décalage moyen', arrondir(decalage, 1), 'ms', sensDecalage(decalage, { caleMs: seuils.caleMs, presqueMs: seuils.presqueMs })),
      mesure('derive', 'Dérive sur 8 mesures', arrondir(derive, 1), 'ms', sensDerive),
      mesure('tempsMis', 'Temps mis', arrondir(entree.tempsMisS, 1), 's', fr(`${duree(entree.tempsMisS)} pour caler.`)),
    ],
    verdict,
    principal: arrondir(decalage, 1),
  };
}
