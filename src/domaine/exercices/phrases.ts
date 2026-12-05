// Exercice 2 « Repérer les phrases » (spec 004) : phrases trouvées à ±1 temps, écart moyen en temps, fausses alertes.

import type { Verdict } from '../types';
import { arrondir, avecUnite, ESPACE_INSECABLE, fr, quantite } from '../format';
import { mesure, moyenne, type ResultatEssai } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/**
 * Entrée de la notation :
 * - `touches` : positions des appuis sur « Nouvelle phrase », en temps de la piste (réels : 160,3 = 0,3 temps après
 *   le temps 160), latence de Réglages déjà retirée ;
 * - `attendus` : débuts des phrases attendues, en temps de la piste (`ConfigEssai.details.phrasesAttendues`).
 */
export interface EntreePhrases {
  touches: readonly number[];
  attendus: readonly number[];
}

export function noterPhrases(entree: EntreePhrases, seuils: Seuils<'phrases'> = seuilsParDefaut('phrases')): ResultatEssai {
  // Appariement glouton par écart croissant : chaque début attendu prend au plus une touche, à ±tolérance.
  const couples: { a: number; t: number; ecart: number }[] = [];
  entree.attendus.forEach((attendu, a) =>
    entree.touches.forEach((touche, t) => {
      const ecart = touche - attendu;
      if (Math.abs(ecart) <= seuils.toleranceTemps) couples.push({ a, t, ecart });
    }),
  );
  couples.sort((x, y) => Math.abs(x.ecart) - Math.abs(y.ecart) || x.a - y.a || x.t - y.t);
  const attendusPris = new Set<number>();
  const touchesPrises = new Set<number>();
  const ecarts: number[] = [];
  for (const c of couples) {
    if (attendusPris.has(c.a) || touchesPrises.has(c.t)) continue;
    attendusPris.add(c.a);
    touchesPrises.add(c.t);
    ecarts.push(c.ecart);
  }
  const total = entree.attendus.length;
  const trouvees = ecarts.length;
  const fausses = entree.touches.length - touchesPrises.size;
  const ecartMoyen = moyenne(ecarts.map(Math.abs));
  const tendance = moyenne(ecarts);

  let verdict: Verdict = 'retravailler';
  if (trouvees >= seuils.reussiTrouvees && fausses === 0) verdict = 'reussi';
  else if (trouvees >= seuils.presqueTrouvees && fausses <= seuils.faussesPresque) verdict = 'presque';

  const mesures = [
    mesure(
      'trouvees',
      'Phrases trouvées',
      trouvees,
      `sur${ESPACE_INSECABLE}${total}`,
      trouvees === total
        ? fr(`Vous avez trouvé les ${total} débuts de phrase.`)
        : fr(`${trouvees} sur ${total} : ${quantite(total - trouvees, 'début')} de phrase manqué${total - trouvees > 1 ? 's' : ''}.`),
    ),
    mesure(
      'ecart',
      'Écart moyen',
      arrondir(ecartMoyen, 2),
      'temps',
      !trouvees
        ? undefined
        : ecartMoyen <= 0.25
          ? fr(`${avecUnite(ecartMoyen, 'temps', 2)} : vous touchez au moment même du changement.`)
          : fr(`${avecUnite(ecartMoyen, 'temps', 2)} : vous touchez un peu ${tendance > 0 ? 'après' : 'avant'} le changement.`),
    ),
    mesure(
      'fausses',
      'Fausses alertes',
      fausses,
      'touches',
      fausses ? fr(`${quantite(fausses, 'touche')} loin d’un début de phrase.`) : fr('Aucune fausse alerte.'),
    ),
  ];
  return { mesures, verdict, principal: trouvees };
}
