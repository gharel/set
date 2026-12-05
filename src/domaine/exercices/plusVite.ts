// Exercice 3 « Qui va plus vite ? » (spec 004) : escalier adaptatif « deux bonnes, une mauvaise »
// (Levitt, 1971, « Transformed up-down methods in psychoacoustics », JASA 49 ; seuil visé : 70,7 % de bonnes réponses).
//
// Règles de la spec : écart de départ 2 % ; deux bonnes réponses de suite réduisent l’écart, une erreur l’augmente ;
// pas de 0,1 %, puis de 0,05 % sous 0,5 % ; 14 essais ; seuil = moyenne des 6 derniers renversements.
// Ajout (choix de l’appli, voir le rapport) : une phase rapide avant la première erreur, où chaque bonne réponse divise
// l’écart par deux. Sans elle, 14 essais à pas de 0,1 % ne descendent pas sous 1,3 % : le seuil « réussi » (0,5 %)
// serait inatteignable. Le renversement qui clôt cette phase n’entre pas dans la moyenne (dépassement de la descente
// rapide, écarté comme dans la pratique courante).
//
// Les écarts sont tenus en centièmes de % (entiers) pour éviter les erreurs d’arrondi : 200 = 2 %.

import { avecUnite, ESPACE_INSECABLE, fr, nombre, pourcent } from '../format';
import { mesure, moyenne, type ResultatEssai, verdictMax } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

export const ESCALIER = {
  /** Écart de départ, en centièmes de %. */
  depart: 200,
  essais: 14,
  renversementsRetenus: 6,
  pasLarge: 10,
  pasFin: 5,
  /** Sous cette valeur (0,5 %), le pas est fin. */
  limitePasFin: 50,
  minimum: 5,
  maximum: 400,
} as const;

export interface ReponseEscalier {
  /** Écart de l’essai, en %. */
  ecart: number;
  juste: boolean;
}

export interface EtatEscalier {
  /** Écart du prochain essai, en centièmes de %. */
  ecartCentiemes: number;
  justesDeSuite: number;
  direction: 'descente' | 'montee' | null;
  /** Avant la première erreur : chaque bonne réponse divise l’écart par deux. */
  phaseRapide: boolean;
  /** Écarts (en centièmes de %) aux renversements retenus. */
  renversements: number[];
  reponses: ReponseEscalier[];
}

export function creerEscalier(): EtatEscalier {
  return { ecartCentiemes: ESCALIER.depart, justesDeSuite: 0, direction: null, phaseRapide: true, renversements: [], reponses: [] };
}

/** Écart à jouer pour le prochain essai, en fraction de tempo (0.02 = 2 %) : la platine rapide reçoit ce pitch de plus. */
export function ecartCourant(etat: EtatEscalier): number {
  return etat.ecartCentiemes / 10000;
}

export function escalierTermine(etat: EtatEscalier): boolean {
  return etat.reponses.length >= ESCALIER.essais;
}

const borner = (c: number) => Math.min(ESCALIER.maximum, Math.max(ESCALIER.minimum, c));
const pasDescente = (c: number) => (c > ESCALIER.limitePasFin ? ESCALIER.pasLarge : ESCALIER.pasFin);
const pasMontee = (c: number) => (c < ESCALIER.limitePasFin ? ESCALIER.pasFin : ESCALIER.pasLarge);

/** Enregistre une réponse et renvoie le nouvel état (l’état passé n’est pas modifié). */
export function repondreEscalier(etat: EtatEscalier, juste: boolean): EtatEscalier {
  const c = etat.ecartCentiemes;
  const suivant: EtatEscalier = {
    ...etat,
    renversements: [...etat.renversements],
    reponses: [...etat.reponses, { ecart: c / 100, juste }],
  };
  if (etat.phaseRapide) {
    if (juste) {
      suivant.ecartCentiemes = borner(Math.round(c / 2));
      suivant.direction = 'descente';
    } else {
      suivant.phaseRapide = false;
      suivant.direction = 'montee';
      suivant.justesDeSuite = 0;
      suivant.ecartCentiemes = borner(c + pasMontee(c));
    }
    return suivant;
  }
  if (juste) {
    suivant.justesDeSuite = etat.justesDeSuite + 1;
    if (suivant.justesDeSuite >= 2) {
      suivant.justesDeSuite = 0;
      if (etat.direction === 'montee') suivant.renversements.push(c);
      suivant.direction = 'descente';
      suivant.ecartCentiemes = borner(c - pasDescente(c));
    }
  } else {
    suivant.justesDeSuite = 0;
    if (etat.direction === 'descente') suivant.renversements.push(c);
    suivant.direction = 'montee';
    suivant.ecartCentiemes = borner(c + pasMontee(c));
  }
  return suivant;
}

/** Seuil estimé, en % : moyenne des 6 derniers renversements ; sans renversement, l’écart atteint. */
export function seuilEstime(etat: EtatEscalier): number {
  const derniers = etat.renversements.slice(-ESCALIER.renversementsRetenus);
  return (derniers.length ? moyenne(derniers) : etat.ecartCentiemes) / 100;
}

/** Rejoue l’escalier à partir des réponses (vrai = bonne réponse), dans l’ordre des essais. */
export function rejouerEscalier(justes: readonly boolean[]): EtatEscalier {
  return justes.reduce(repondreEscalier, creerEscalier());
}

/**
 * Entrée de la notation : `justes`, une valeur par essai dans l’ordre (vrai = bonne réponse), 14 en principe.
 * L’écran peut tenir l’état avec `creerEscalier` / `repondreEscalier` / `ecartCourant` pendant l’exercice.
 */
export interface EntreePlusVite {
  justes: readonly boolean[];
}

export function noterPlusVite(entree: EntreePlusVite, seuils: Seuils<'plus-vite'> = seuilsParDefaut('plus-vite')): ResultatEssai {
  const etat = rejouerEscalier(entree.justes);
  const seuil = Math.round(seuilEstime(etat) * 100) / 100;
  const bonnes = entree.justes.filter(Boolean).length;
  // Équivalent en BPM à 125 BPM, tempo moyen des pistes, pour donner une idée.
  const bpm = (seuil / 100) * 125;
  const valeur = pourcent(seuil, 2);
  const enBpm = avecUnite(bpm, 'BPM', bpm < 1 ? 2 : 1);
  const sens =
    seuil <= seuils.reussiPct
      ? fr(`${valeur} : environ ${enBpm} à 125 BPM ; vous entendez les petits écarts qui restent après un calage au pitch.`)
      : seuil <= seuils.presquePct
        ? fr(`${valeur} : environ ${enBpm} à 125 BPM ; encore un peu d’entraînement pour les plus petits écarts.`)
        : fr(`${valeur} : environ ${enBpm} à 125 BPM ; refaites l’exercice, l’oreille progresse vite.`);
  return {
    mesures: [
      mesure('seuil', 'Seuil estimé', seuil, '%', sens),
      mesure(
        'bonnes',
        'Bonnes réponses',
        bonnes,
        `sur${ESPACE_INSECABLE}${entree.justes.length}`,
        fr(`${nombre(bonnes)} sur ${nombre(entree.justes.length)} ; l’écart se resserre après deux bonnes réponses et s’élargit après une erreur.`),
      ),
    ],
    verdict: verdictMax(seuil, seuils.reussiPct, seuils.presquePct),
    principal: seuil,
  };
}
