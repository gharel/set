// Exercice 1 « Taper les temps » (spec 004) : écart moyen au temps le plus proche, régularité, taps hors du bon temps.

import type { Niveau, Verdict } from '../types';
import { arrondir, avecUnite, fr, quantite } from '../format';
import { ecartType, mesure, moyenne, type ResultatEssai } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/**
 * Entrée de la notation, fournie par l’écran à partir du moteur :
 * - `taps` : instants des taps en secondes, sur l’horloge audio (`AudioContext.currentTime`), latence de Réglages
 *   déjà retirée (tap corrigé = instant de l’évènement converti en temps audio − latenceMs / 1000) ;
 * - `temps` : instants de chaque temps de la piste pendant la fenêtre de taps (16 temps pour 4 mesures), en secondes ;
 * - `numeroPremier` : place dans la mesure (1 à 4) du premier élément de `temps`, 1 par défaut.
 * Les taps plus loin qu’un demi-temps avant le premier temps ou après le dernier sont ignorés.
 */
export interface EntreeTaper {
  taps: readonly number[];
  temps: readonly number[];
  numeroPremier?: number;
}

/** Facile : chaque temps ; moyen et difficile : seulement le 1 (un tap sur un autre temps est raté). */
export function modeTaper(niveau: Niveau): 'tous' | 'un' {
  return niveau === 'facile' ? 'tous' : 'un';
}

export function noterTaper(entree: EntreeTaper, niveau: Niveau, seuils: Seuils<'taper'> = seuilsParDefaut('taper')): ResultatEssai {
  const mode = modeTaper(niveau);
  const temps = [...entree.temps].sort((a, b) => a - b);
  const premier = entree.numeroPremier ?? 1;
  const numero = (i: number) => ((premier - 1 + i) % 4) + 1;
  const demiTemps = temps.length > 1 ? (temps[temps.length - 1] - temps[0]) / (temps.length - 1) / 2 : 0.25;
  const cibles = temps.map((_, i) => i).filter((i) => mode === 'tous' || numero(i) === 1);

  const ecarts: number[] = []; // ms, signés (positif = tap après le temps)
  const touches = new Set<number>();
  let rates = 0;
  let enTrop = 0;
  if (temps.length) {
    for (const tap of [...entree.taps].sort((a, b) => a - b)) {
      if (tap < temps[0] - demiTemps || tap > temps[temps.length - 1] + demiTemps) continue;
      let j = 0;
      for (let i = 1; i < temps.length; i++) if (Math.abs(temps[i] - tap) < Math.abs(temps[j] - tap)) j = i;
      if (mode === 'un' && numero(j) !== 1) {
        rates++;
      } else if (touches.has(j)) {
        enTrop++;
      } else {
        touches.add(j);
        ecarts.push((tap - temps[j]) * 1000);
      }
    }
  }
  const oublies = cibles.filter((i) => !touches.has(i)).length;
  const fautes = rates + oublies + enTrop;

  const ecart = ecarts.length ? moyenne(ecarts.map(Math.abs)) : demiTemps * 1000;
  const tendance = moyenne(ecarts);
  const regularite = ecartType(ecarts);

  let verdict: Verdict = 'retravailler';
  if (ecarts.length && ecart <= seuils.reussiMs && rates === 0 && oublies + enTrop <= seuils.fautesReussi) verdict = 'reussi';
  else if (ecarts.length && ecart <= seuils.presqueMs && fautes <= seuils.fautesPresque) verdict = 'presque';

  const ms = (v: number) => avecUnite(Math.abs(v), 'ms');
  const mesures = [
    mesure(
      'ecart',
      'Écart moyen',
      arrondir(ecart, 1),
      'ms',
      !ecarts.length
        ? fr('Aucun tap sur les temps attendus.')
        : ecart <= seuils.reussiMs
          ? fr(`${ms(ecart)} : vos taps tombent sur les temps.`)
          : ecart <= seuils.presqueMs
            ? fr(`${ms(ecart)} : proche, mais l’écart s’entend.`)
            : fr(`${ms(ecart)} : vos taps s’écartent nettement des temps.`),
    ),
    mesure(
      'tendance',
      'Tendance',
      arrondir(tendance, 1),
      'ms',
      Math.abs(tendance) < 5
        ? fr('Ni en avance ni en retard en moyenne.')
        : fr(`Vous tapez en moyenne ${ms(tendance)} ${tendance > 0 ? 'après' : 'avant'} le temps.`),
    ),
    mesure(
      'regularite',
      'Régularité (écart type)',
      arrondir(regularite, 1),
      'ms',
      regularite <= 15
        ? fr(`${ms(regularite)} : frappe régulière.`)
        : fr(`${ms(regularite)} : frappe irrégulière, certains taps s’éloignent plus que d’autres.`),
    ),
  ];
  if (mode === 'un') {
    mesures.push(
      mesure(
        'rates',
        'Taps hors du 1',
        rates,
        'taps',
        rates ? fr(`${quantite(rates, 'tap')} sur un autre temps que le 1 : compté comme raté.`) : fr('Tous vos taps sont sur le 1.'),
      ),
    );
  }
  mesures.push(
    mesure('oublies', mode === 'un' ? 'Mesures sans tap sur le 1' : 'Temps oubliés', oublies, mode === 'un' ? 'mesures' : 'temps'),
    mesure('enTrop', 'Taps en trop', enTrop, 'taps'),
  );

  return { mesures, verdict, principal: arrondir(ecart, 1) };
}

/**
 * « Réussi » : écart moyen sous le seuil, aucun tap hors du 1 (moyen et difficile), et au plus `fautesReussi` temps
 * oubliés ou taps en trop.
 * Pourquoi un essai n’est pas « réussi », en une phrase, à partir de ses mesures : l’écart moyen, les taps ratés,
 * oubliés ou en trop. Null si l’essai est réussi ou si les mesures manquent.
 */
export function raisonTaper(
  mesures: readonly { cle: string; valeur: number }[],
  verdict: Verdict,
  seuils: Seuils<'taper'> = seuilsParDefaut('taper'),
): string | null {
  if (verdict === 'reussi') return null;
  const v = (cle: string) => mesures.find((m) => m.cle === cle)?.valeur ?? 0;
  const ecart = v('ecart');
  const oublisEtEnTrop = v('oublies') + v('enTrop');
  const raisons: string[] = [];
  if (ecart > seuils.reussiMs) raisons.push(`l’écart moyen (${avecUnite(ecart, 'ms', 1, { sansZerosInutiles: true })}) dépasse ${avecUnite(seuils.reussiMs, 'ms')}`);
  if (v('rates')) raisons.push(`${quantite(v('rates'), 'tap')} sur un autre temps que le 1`);
  if (oublisEtEnTrop > seuils.fautesReussi) {
    const detail = [
      v('oublies') ? (v('oublies') >= 2 ? `${quantite(v('oublies'), 'temps', 'temps')} oubliés` : '1 temps oublié') : '',
      v('enTrop') ? quantite(v('enTrop'), 'tap en trop', 'taps en trop') : '',
    ].filter(Boolean);
    raisons.push(`${detail.join(' et ')}, pour ${seuils.fautesReussi} admis au plus`);
  }
  if (!raisons.length) return null;
  return fr(`Pas encore réussi : ${raisons.join(' ; ')}.`);
}
