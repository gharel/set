// Exercice 10 « Transition complète » (spec 004) : cinq critères (calage, phrasé, niveaux, basses, sortie), chacun
// réussi, presque ou à retravailler, et une frise d’une ligne par mesure.
//
// Choix de l’appli (non chiffrés dans la spec) :
// - une voie « s’entend » quand son gain effectif vers le master dépasse −20 dB (0,1 en linéaire) ;
// - phrasé : on compare, pendant les 8 premières mesures où B s’entend, la place de B dans sa phrase à celle de A ;
//   réussi si les débuts de phrase coïncident (à ±0,5 temps), presque si seules les mesures coïncident ;
// - niveaux : variation du niveau RMS du master, mesure par mesure, de la mesure qui précède l’entrée de B à celle
//   qui suit la sortie de A ;
// - sortie : A doit cesser de s’entendre au moins un temps avant la fin de sa piste ; la durée va de l’entrée de B
//   à la sortie de A ;
// - verdict de l’essai : le moins bon des cinq critères ; mesure principale : 1 point par critère réussi, 0,5 par
//   critère presque (sur 5).

import type { Critere, LigneFrise, Verdict } from '../types';
import { arrondir, avecUnite, ESPACE_INSECABLE, fr, nombre, quantite } from '../format';
import { enroule, mediane, mesure, moyenne, niveauRmsDb, pireVerdict, type ResultatEssai, verdictMax } from './commun';
import { analyserBascule, SEUIL_GRAVES_DB } from './basses';
import { seuilsParDefaut, type Seuils } from './seuils';
import { TEMPS_PAR_MESURE, TEMPS_PAR_PHRASE } from '../tempo';

/** Gain effectif au-dessus duquel une voie s’entend (−20 dB). */
export const SEUIL_AUDIBLE = 0.1;

/**
 * Entrée de la notation : le moteur échantillonne l’essai à pas de temps fixe `pasS` (par exemple 1/16 de temps de A,
 * soit 0,03 s à 125 BPM), de l’entrée en scène jusqu’à la fin des 8 mesures de B seule. Toutes les suites ont une
 * valeur par échantillon :
 * - `positionA`, `positionB` : position de chaque platine en temps de sa piste (réel), null si elle est arrêtée ;
 * - `gainA`, `gainB` : gain effectif de la voie vers le master (fader × crossfader × filtre éventuel), linéaire 0 à 1 ;
 * - `faderA`, `faderB` (0 à 1) et `crossfader` (−1 = A, 1 = B) : positions des commandes, pour la frise ;
 * - `gravesDbA`, `gravesDbB` : graves qui passent (égaliseur grave + fader + crossfader), en dB, −Infinity si coupé ;
 * - `rmsMaster`, `creteMaster` : niveau RMS et crête du master avant le limiteur, linéaires (1 = 0 dBFS).
 * Et pour tout l’essai :
 * - `bpm` : tempo effectif de A (conversion des temps en ms et en mesures) ;
 * - `finPisteA` : longueur de la piste A, en temps ;
 * - `dureeMinMesures`, `dureeMaxMesures` : durée demandée (`ConfigEssai.details`).
 */
export interface EntreeTransition {
  pasS: number;
  bpm: number;
  positionA: readonly (number | null)[];
  positionB: readonly (number | null)[];
  gainA: readonly number[];
  gainB: readonly number[];
  faderA: readonly number[];
  faderB: readonly number[];
  crossfader: readonly number[];
  gravesDbA: readonly number[];
  gravesDbB: readonly number[];
  rmsMaster: readonly number[];
  creteMaster: readonly number[];
  finPisteA: number;
  dureeMinMesures: number;
  dureeMaxMesures: number;
}

const POINTS: Record<Verdict, number> = { reussi: 1, presque: 0.5, retravailler: 0 };

export function noterTransition(entree: EntreeTransition, seuils: Seuils<'transition'> = seuilsParDefaut('transition')): ResultatEssai {
  const n = Math.min(
    entree.positionA.length,
    entree.positionB.length,
    entree.gainA.length,
    entree.gainB.length,
    entree.gravesDbA.length,
    entree.gravesDbB.length,
    entree.rmsMaster.length,
    entree.creteMaster.length,
  );
  const tempsParPas = (entree.pasS * entree.bpm) / 60;
  const msParTemps = 60000 / entree.bpm;
  const pasParMesure = Math.max(1, Math.round(TEMPS_PAR_MESURE / tempsParPas));
  const posA = (i: number) => entree.positionA[i];
  const posB = (i: number) => entree.positionB[i];
  const entendA = Array.from({ length: n }, (_, i) => posA(i) !== null && entree.gainA[i] > SEUIL_AUDIBLE);
  const entendB = Array.from({ length: n }, (_, i) => posB(i) !== null && entree.gainB[i] > SEUIL_AUDIBLE);
  const ecartPhase = (i: number): number | null => {
    const a = posA(i);
    const b = posB(i);
    return a === null || b === null ? null : enroule(b - a, 1) * msParTemps;
  };

  const premierB = entendB.indexOf(true);
  const dernierA = entendA.lastIndexOf(true);
  const criteres: Critere[] = [];

  if (premierB < 0) {
    for (const [cle, libelle] of [
      ['calage', 'Calage'],
      ['phrase', 'Phrasé'],
      ['niveaux', 'Niveaux'],
      ['basses', 'Basses'],
      ['sortie', 'Sortie'],
    ] as const) {
      criteres.push({ cle, libelle, verdict: 'retravailler', detail: fr('B ne s’est jamais fait entendre.') });
    }
    return { mesures: [], verdict: 'retravailler', principal: 0, criteres, frise: frise(entree, n, pasParMesure, entendA, entendB, ecartPhase) };
  }

  // Calage : décalage moyen quand les deux voies s’entendent ; sans recouvrement, au moment où B entre.
  let indicesCalage = entendA.map((a, i) => (a && entendB[i] ? i : -1)).filter((i) => i >= 0);
  const recouvrement = indicesCalage.length > 0;
  if (!recouvrement) indicesCalage = posA(premierB) !== null ? [premierB] : [];
  const ecarts = indicesCalage.map(ecartPhase).filter((e): e is number => e !== null);
  const calageMs = moyenne(ecarts.map(Math.abs));
  if (!ecarts.length) {
    criteres.push({ cle: 'calage', libelle: 'Calage', verdict: 'reussi', detail: fr('A et B ne jouent jamais ensemble : calage non mesuré.') });
  } else {
    const v = verdictMax(calageMs, seuils.caleMs, seuils.calePresqueMs);
    const texte = avecUnite(calageMs, 'ms');
    criteres.push({
      cle: 'calage',
      libelle: 'Calage',
      verdict: v,
      detail:
        v === 'reussi'
          ? fr(`${texte} en moyenne : un seul kick pendant le recouvrement.`)
          : v === 'presque'
            ? fr(`${texte} en moyenne : le kick s’épaissit par moments.`)
            : fr(`${texte} en moyenne : on entend deux kicks (effet de galop).`),
    });
  }

  // Phrasé : place de B dans sa phrase comparée à celle de A, pendant les 8 premières mesures où B s’entend.
  const finFenetrePhrase = premierB + Math.round((8 * TEMPS_PAR_MESURE) / tempsParPas);
  const ecartsPhrase: number[] = [];
  for (let i = premierB; i < Math.min(n, finFenetrePhrase); i++) {
    const a = posA(i);
    const b = posB(i);
    if (entendB[i] && a !== null && b !== null) ecartsPhrase.push(enroule(b - a, TEMPS_PAR_PHRASE));
  }
  if (!ecartsPhrase.length) {
    criteres.push({ cle: 'phrase', libelle: 'Phrasé', verdict: 'reussi', detail: fr('A était arrêtée quand B est entrée : phrasé non mesuré.') });
  } else {
    const d = mediane(ecartsPhrase);
    const surMesure = Math.abs(d - TEMPS_PAR_MESURE * Math.round(d / TEMPS_PAR_MESURE)) <= seuils.phraseTemps;
    const v: Verdict = Math.abs(d) <= seuils.phraseTemps ? 'reussi' : surMesure ? 'presque' : 'retravailler';
    const mesures = Math.round(Math.abs(d) / TEMPS_PAR_MESURE);
    const sens = d > 0 ? 'en avance' : 'en retard';
    criteres.push({
      cle: 'phrase',
      libelle: 'Phrasé',
      verdict: v,
      detail:
        v === 'reussi'
          ? fr('Les débuts de phrase de B tombent sur ceux de A.')
          : v === 'presque'
            ? fr(`B est ${sens} de ${quantite(mesures, 'mesure')} : les mesures tombent juste, pas les phrases.`)
            : fr(`B est décalée de ${avecUnite(Math.abs(d), 'temps', 1, { sansZerosInutiles: true })} : ni les mesures ni les phrases ne tombent juste.`),
    });
  }

  // Niveaux : variation du master mesure par mesure autour de la transition, et crêtes sur tout l’essai.
  const debutNiveaux = Math.max(0, premierB - pasParMesure);
  const finNiveaux = Math.min(n, Math.max(dernierA, premierB) + 1 + pasParMesure);
  const niveauxParMesure: number[] = [];
  for (let i = debutNiveaux; i < finNiveaux; i += pasParMesure) {
    const tranche = entree.rmsMaster.slice(i, Math.min(finNiveaux, i + pasParMesure));
    if (tranche.length >= pasParMesure / 2) niveauxParMesure.push(niveauRmsDb(tranche));
  }
  const variation = niveauxParMesure.length > 1 ? Math.max(...niveauxParMesure) - Math.min(...niveauxParMesure) : 0;
  const cretes = entree.creteMaster.slice(0, n).filter((c) => c > 1).length;
  {
    let v = verdictMax(variation, seuils.niveauxDb, seuils.niveauxPresqueDb);
    if (cretes && v === 'reussi') v = 'presque';
    const texte = avecUnite(variation, 'dB', 1);
    const crete = cretes ? `${quantite(cretes, 'crête')} dans le rouge` : 'aucune crête';
    criteres.push({
      cle: 'niveaux',
      libelle: 'Niveaux',
      verdict: v,
      detail:
        v === 'retravailler'
          ? fr(`Le master varie de ${texte} pendant la transition, ${crete} : le volume saute.`)
          : fr(`Le master varie de ${texte} pendant la transition, ${crete}.`),
    });
  }

  // Basses : chevauchement et trou de graves sur tout l’essai (une platine arrêtée n’a pas de graves).
  const gravesA = Array.from({ length: n }, (_, i) => (posA(i) === null ? -Infinity : entree.gravesDbA[i]));
  const gravesB = Array.from({ length: n }, (_, i) => (posB(i) === null ? -Infinity : entree.gravesDbB[i]));
  const { chevauchement, trou } = analyserBascule(gravesA, gravesB, tempsParPas, 0);
  {
    const v = verdictMax(Math.max(chevauchement, trou), seuils.gravesTemps, seuils.gravesPresqueTemps);
    const t = (x: number) => avecUnite(x, 'temps', 1, { sansZerosInutiles: true });
    criteres.push({
      cle: 'basses',
      libelle: 'Basses',
      verdict: v,
      detail: fr(`${t(chevauchement)} avec les deux basses ensemble, ${t(trou)} sans aucune basse.`),
    });
  }

  // Sortie : A coupée avant la fin de sa piste, transition dans la durée demandée.
  const dureeMesures = (Math.max(0, dernierA - premierB + 1) * tempsParPas) / TEMPS_PAR_MESURE;
  const finA = dernierA >= 0 ? posA(dernierA) : null;
  const aCoupee = dernierA < n - 1 && (finA === null || finA < entree.finPisteA - 1);
  const dansDuree = dureeMesures >= entree.dureeMinMesures - 0.5 && dureeMesures <= entree.dureeMaxMesures + 0.5;
  {
    const v: Verdict = aCoupee ? (dansDuree ? 'reussi' : 'presque') : 'retravailler';
    const duree = quantite(Math.round(dureeMesures), 'mesure');
    const demande =
      entree.dureeMinMesures > 0 ? `${nombre(entree.dureeMinMesures)} à ${nombre(entree.dureeMaxMesures)}` : `${nombre(entree.dureeMaxMesures)} au plus`;
    criteres.push({
      cle: 'sortie',
      libelle: 'Sortie',
      verdict: v,
      detail: !aCoupee
        ? fr('A n’a pas été coupée avant la fin de sa piste.')
        : dansDuree
          ? fr(`A coupée à temps, transition de ${duree} (demandé : ${demande}).`)
          : fr(`A coupée à temps, mais la transition dure ${duree} (demandé : ${demande}).`),
    });
  }

  const verdict = pireVerdict(...criteres.map((c) => c.verdict));
  const points = criteres.reduce((s, c) => s + POINTS[c.verdict], 0);
  return {
    mesures: [
      mesure('points', 'Critères réussis', points, `sur${ESPACE_INSECABLE}5`, fr('Un point par critère réussi, un demi-point par critère presque.')),
      mesure('calage', 'Décalage moyen', arrondir(calageMs, 1), 'ms'),
      mesure('variation', 'Variation du master', arrondir(variation, 1), 'dB'),
      mesure('cretes', 'Crêtes au master', cretes, 'crêtes'),
      mesure('chevauchement', 'Deux basses ensemble', arrondir(chevauchement, 2), 'temps'),
      mesure('trou', 'Sans aucune basse', arrondir(trou, 2), 'temps'),
      mesure('duree', 'Durée de la transition', arrondir(dureeMesures, 1), 'mesures'),
    ],
    verdict,
    principal: points,
    criteres,
    frise: frise(entree, n, pasParMesure, entendA, entendB, ecartPhase),
  };
}

/** Frise du bilan : une ligne par mesure de l’essai (moyennes des commandes, graves présents plus de la moitié de la mesure). */
function frise(
  entree: EntreeTransition,
  n: number,
  pasParMesure: number,
  entendA: boolean[],
  entendB: boolean[],
  ecartPhase: (i: number) => number | null,
): LigneFrise[] {
  const lignes: LigneFrise[] = [];
  const val = (suite: readonly number[], i: number) => (Number.isFinite(suite[i]) ? suite[i] : 0);
  for (let debut = 0, m = 1; debut < n; debut += pasParMesure, m++) {
    const fin = Math.min(n, debut + pasParMesure);
    const indices = Array.from({ length: fin - debut }, (_, k) => debut + k);
    const graves = (dbs: readonly number[], positions: readonly (number | null)[]) =>
      indices.filter((i) => positions[i] !== null && dbs[i] > SEUIL_GRAVES_DB).length * 2 > indices.length;
    const ecarts = indices
      .filter((i) => entendA[i] && entendB[i])
      .map(ecartPhase)
      .filter((e): e is number => e !== null);
    lignes.push({
      mesure: m,
      faderA: arrondir(moyenne(indices.map((i) => val(entree.faderA, i))), 2),
      faderB: arrondir(moyenne(indices.map((i) => val(entree.faderB, i))), 2),
      crossfader: arrondir(moyenne(indices.map((i) => val(entree.crossfader, i))), 2),
      gravesA: graves(entree.gravesDbA, entree.positionA),
      gravesB: graves(entree.gravesDbB, entree.positionB),
      decalageMs: ecarts.length ? Math.round(moyenne(ecarts.map(Math.abs))) : null,
    });
  }
  return lignes;
}
