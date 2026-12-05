// Exercice 5 « Lancer au bon moment » (spec 004) : décalage du premier temps de B au temps de A le plus proche (ms),
// mesure (facile) ou phrase (moyen, difficile) respectée, et de combien de temps on s’est trompé.

import type { Niveau, Verdict } from '../types';
import { arrondir, avecUnite, fr, quantite } from '../format';
import { mesure, type ResultatEssai, sensDecalage } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';
import { TEMPS_PAR_MESURE, TEMPS_PAR_PHRASE } from '../tempo';

/**
 * Entrée de la notation :
 * - `positionA` : position de A, en temps de sa piste (réel, le temps 0 est le 1 de la première phrase), à l’instant
 *   où le premier temps de B a sonné (B part de son hot cue 1, posé sur son premier temps) ;
 * - `bpmA` : tempo effectif de A, pour convertir l’écart en ms.
 */
export interface EntreeLancer {
  positionA: number;
  bpmA: number;
}

/** Cible du lancement : le 1 de la prochaine mesure en facile, de la prochaine phrase en moyen et difficile. */
export function cibleLancer(niveau: Niveau): 'mesure' | 'phrase' {
  return niveau === 'facile' ? 'mesure' : 'phrase';
}

export interface AnalyseLancement {
  /** Écart au temps de A le plus proche, en ms (positif : B part après le temps). */
  ecartMs: number;
  /** Temps entiers d’écart avec le 1 de mesure ou de phrase le plus proche (négatif : trop tôt). */
  tempsDecales: number;
  respectee: boolean;
}

export function analyserLancement(entree: EntreeLancer, cible: 'mesure' | 'phrase'): AnalyseLancement {
  const periode = cible === 'mesure' ? TEMPS_PAR_MESURE : TEMPS_PAR_PHRASE;
  const proche = Math.round(entree.positionA);
  const ecartMs = ((entree.positionA - proche) * 60000) / entree.bpmA;
  const borne = Math.round(proche / periode) * periode;
  const tempsDecales = proche - borne || 0;
  return { ecartMs, tempsDecales, respectee: tempsDecales === 0 };
}

export function noterLancer(entree: EntreeLancer, niveau: Niveau, seuils: Seuils<'lancer'> = seuilsParDefaut('lancer')): ResultatEssai {
  const cible = cibleLancer(niveau);
  const { ecartMs, tempsDecales, respectee } = analyserLancement(entree, cible);
  const ecart = Math.abs(ecartMs);

  let verdict: Verdict = 'retravailler';
  if (respectee && ecart <= seuils.reussiMs) verdict = 'reussi';
  else if (respectee && ecart <= seuils.presqueMs) verdict = 'presque';

  const mot = cible === 'mesure' ? 'mesure' : 'phrase';
  const direction = Math.abs(ecartMs) < 1 ? '' : ecartMs > 0 ? ', B un peu en retard' : ', B un peu en avance';
  const sensEcart = sensDecalage(ecart, { caleMs: seuils.reussiMs, presqueMs: seuils.presqueMs }) + direction + '.';
  const sensRespect = respectee
    ? fr(`Oui : B part sur le 1 de la ${mot}.`)
    : fr(`Non : ${quantite(Math.abs(tempsDecales), 'temps', 'temps')} trop ${tempsDecales < 0 ? 'tôt' : 'tard'}.`);

  // Mesure principale : écart au 1 visé, qui compte aussi les temps de trop (un lancement un temps trop tôt n’est
  // pas un record, même tombé pile sur un temps).
  const ecartCible = Math.abs(ecartMs + (tempsDecales * 60000) / entree.bpmA);

  return {
    mesures: [
      mesure('ecartCible', `Écart au 1 de la ${mot}`, arrondir(ecartCible, 1), 'ms'),
      mesure('ecart', 'Écart au temps', arrondir(ecart, 1), 'ms', sensEcart),
      mesure('respect', cible === 'mesure' ? 'Mesure respectée' : 'Phrase respectée', respectee ? 1 : 0, '', sensRespect),
      mesure(
        'tempsDecales',
        'Temps d’écart',
        tempsDecales,
        'temps',
        respectee ? undefined : fr(`${avecUnite(Math.abs(tempsDecales), 'temps')} ${tempsDecales < 0 ? 'avant' : 'après'} le 1 de la ${mot}.`),
      ),
    ],
    verdict,
    principal: arrondir(ecartCible, 1),
  };
}
