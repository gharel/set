// Les dix exercices notés (spec 004) : titre, consigne par niveau, lot, leçons liées, mesure principale.

import type { IdExercice, Niveau } from '../types';
import { ESPACE_INSECABLE, fr } from '../format';

export type VarianteTransition = 'longue' | 'boucle' | 'courte' | 'genres';
export const VARIANTES_TRANSITION: readonly VarianteTransition[] = ['longue', 'boucle', 'courte', 'genres'];
export const LIBELLES_VARIANTE: Record<VarianteTransition, string> = {
  longue: 'Longue (blend)',
  boucle: 'Avec boucle',
  courte: 'Courte (coupe, filtre)',
  genres: 'Entre deux genres',
};

export interface MesurePrincipale {
  /** Clé de la mesure dans `Essai.mesures`. */
  cle: string;
  libelle: string;
  unite: string;
  /** Décimales à l’affichage. */
  decimales: number;
  /** Vrai quand une valeur plus petite est meilleure (écart en ms) ; faux pour un score (bonnes réponses). */
  plusPetitMieux: boolean;
}

export interface FicheExercice {
  id: IdExercice;
  titre: string;
  /** Ce qu’on fait, en une phrase (liste des exercices). */
  resume: string;
  /** Consigne affichée à l’écran, une phrase par niveau. */
  consignes: Record<Niveau, string>;
  lot: 1 | 2;
  /** Leçons qui expliquent l’exercice (spec 001 et 004). */
  lecons: readonly string[];
  principale: MesurePrincipale;
}

export const CATALOGUE: Record<IdExercice, FicheExercice> = {
  taper: {
    id: 'taper',
    titre: 'Taper les temps',
    resume: fr('Taper sur chaque temps, puis seulement sur le 1.'),
    consignes: {
      facile: fr('Échauffez-vous quelques secondes, puis, après le décompte, tapez sur chaque temps pendant quatre mesures.'),
      moyen: fr('Échauffez-vous quelques secondes, puis, après le décompte, tapez seulement sur le 1 de chaque mesure pendant quatre mesures.'),
      difficile: fr('Après l’échauffement et le décompte, tapez seulement sur le 1 de chaque mesure pendant quatre mesures, sans repères de phrase.'),
    },
    lot: 1,
    lecons: ['1.1', '1.4'],
    principale: { cle: 'ecart', libelle: 'Écart moyen', unite: 'ms', decimales: 0, plusPetitMieux: true },
  },
  phrases: {
    id: 'phrases',
    titre: 'Repérer les phrases',
    resume: fr('Toucher au début de chaque nouvelle phrase.'),
    consignes: {
      facile: fr('Touchez « Nouvelle phrase » au début de chacune des quatre phrases suivantes, repères audibles compris.'),
      moyen: fr('Touchez « Nouvelle phrase » au début de chacune des quatre phrases suivantes, sans repères audibles.'),
      difficile: fr('Touchez « Nouvelle phrase » au début des quatre phrases suivantes, dans un passage très répétitif et sans repères.'),
    },
    lot: 1,
    lecons: ['1.5'],
    principale: { cle: 'trouvees', libelle: 'Phrases trouvées', unite: `sur${ESPACE_INSECABLE}4`, decimales: 0, plusPetitMieux: false },
  },
  'plus-vite': {
    id: 'plus-vite',
    titre: fr('Qui va plus vite ?'),
    resume: fr('Deux boucles légèrement décalées : dire laquelle est en avance.'),
    consignes: {
      facile: fr('Écoutez les deux boucles et dites laquelle va plus vite ; vous pouvez réécouter une fois.'),
      moyen: fr('Écoutez les deux boucles et dites laquelle va plus vite, sans réécoute.'),
      difficile: fr('Après deux mesures d’écoute seulement, dites laquelle des deux boucles va plus vite.'),
    },
    lot: 1,
    lecons: ['2.3'],
    principale: { cle: 'seuil', libelle: 'Seuil estimé', unite: '%', decimales: 2, plusPetitMieux: true },
  },
  caler: {
    id: 'caler',
    titre: 'Caler le tempo',
    resume: fr('Ramener B au tempo de A au pitch, puis la garder calée 8 mesures.'),
    consignes: {
      facile: fr('Ramenez B au tempo de A avec le pitch et le nudge, puis touchez « C’est calé » ; Sync est permis pour comparer.'),
      moyen: fr('Ramenez B au tempo de A avec le pitch et le nudge, BPM masqué, puis touchez « C’est calé ».'),
      difficile: fr('Ramenez B au tempo de A à l’oreille seulement, puis touchez « C’est calé ».'),
    },
    lot: 1,
    lecons: ['2.1', '2.3'],
    principale: { cle: 'decalage', libelle: 'Décalage moyen', unite: 'ms', decimales: 0, plusPetitMieux: true },
  },
  lancer: {
    id: 'lancer',
    titre: 'Lancer au bon moment',
    resume: fr('Lancer B sur le 1 de la prochaine phrase de A.'),
    consignes: {
      facile: fr('Lancez B sur le 1 de la prochaine mesure de A.'),
      moyen: fr('Lancez B sur le 1 de la prochaine phrase de A.'),
      difficile: fr('Lancez B sur le 1 de la prochaine phrase de A, sans aides visuelles ni compteur.'),
    },
    lot: 1,
    lecons: ['2.2', '2.5', '3.1'],
    principale: { cle: 'ecartCible', libelle: 'Écart au 1 visé', unite: 'ms', decimales: 0, plusPetitMieux: true },
  },
  niveaux: {
    id: 'niveaux',
    titre: 'Régler les niveaux',
    resume: fr('Égaliser le volume de B sur A au gain, sans rouge.'),
    consignes: {
      facile: fr('Réglez le gain de B pour qu’elle sonne au même niveau que A, sans passer dans le rouge.'),
      moyen: fr('Réglez le gain de B avec la pré-écoute, VU-mètre de B masqué, sans passer dans le rouge.'),
      difficile: fr('Réglez le gain de B à l’oreille, les deux VU-mètres masqués, sans passer dans le rouge.'),
    },
    lot: 1,
    lecons: ['1.6'],
    principale: { cle: 'ecart', libelle: 'Écart de niveau', unite: 'dB', decimales: 1, plusPetitMieux: true },
  },
  basses: {
    id: 'basses',
    titre: 'Bascule des basses',
    resume: fr('Échanger les graves de A et B au début d’une phrase.'),
    consignes: {
      facile: fr('Au début de la phrase annoncée, coupez les graves de A et ouvrez ceux de B, sur le 1.'),
      moyen: fr('Échangez les graves de A et B au début de la phrase annoncée, en une mesure au plus.'),
      difficile: fr('Échangez les graves de A et B au début de la prochaine phrase, repérée à l’oreille.'),
    },
    lot: 1,
    lecons: ['3.2'],
    principale: { cle: 'pire', libelle: 'Plus grand écart', unite: 'temps', decimales: 1, plusPetitMieux: true },
  },
  garder: {
    id: 'garder',
    titre: 'Garder le calage',
    resume: fr('B dérive lentement : la garder calée au nudge pendant 32 mesures.'),
    consignes: {
      facile: fr('B dérive lentement : gardez-la calée sur A avec le nudge pendant 32 mesures.'),
      moyen: fr('B dérive lentement : gardez-la calée sur A avec le nudge pendant 32 mesures, BPM masqué.'),
      difficile: fr('B dérive lentement : gardez-la calée sur A à l’oreille seulement, pendant 32 mesures.'),
    },
    lot: 1,
    lecons: ['3.3'],
    principale: { cle: 'part10', libelle: 'Temps à moins de 10 ms', unite: '%', decimales: 0, plusPetitMieux: false },
  },
  compatible: {
    id: 'compatible',
    titre: fr('Compatible ou pas ?'),
    resume: fr('Deux suites d’accords : s’accordent-elles ?'),
    consignes: {
      facile: fr('Écoutez les deux suites d’accords et dites si elles s’accordent ou si elles frottent.'),
      moyen: fr('Écoutez deux suites d’accords plus proches et dites si elles s’accordent ou si elles frottent.'),
      difficile: fr('Écoutez les deux suites d’accords et nommez leur relation : même tonalité, voisine, relative ou aucune.'),
    },
    lot: 2,
    lecons: ['4.1'],
    principale: { cle: 'bonnes', libelle: 'Bonnes réponses', unite: `sur${ESPACE_INSECABLE}10`, decimales: 0, plusPetitMieux: false },
  },
  transition: {
    id: 'transition',
    titre: 'Transition complète',
    resume: fr('Passer de A à B en 16 à 32 mesures.'),
    consignes: {
      facile: fr('Passez de A à B dans la durée demandée, puis laissez B jouer seule 8 mesures.'),
      moyen: fr('Passez de A à B dans la durée demandée, BPM masqué, puis laissez B jouer seule 8 mesures.'),
      difficile: fr('Passez de A à B à l’oreille seulement, dans la durée demandée, puis laissez B jouer seule 8 mesures.'),
    },
    lot: 2,
    lecons: ['3.3', '3.4', '3.5', '4.3'],
    principale: { cle: 'points', libelle: 'Critères réussis', unite: `sur${ESPACE_INSECABLE}5`, decimales: 1, plusPetitMieux: false },
  },
};

/** Ordre d’affichage des exercices (celui de la spec 004). */
export const ORDRE_EXERCICES: readonly IdExercice[] = [
  'taper',
  'phrases',
  'plus-vite',
  'caler',
  'lancer',
  'niveaux',
  'basses',
  'garder',
  'compatible',
  'transition',
];

/** Exercices disponibles jusqu’au lot donné (lot 1 : les huit premiers ; lot 2 : les dix). */
export function exercicesDuLot(lot: 1 | 2): IdExercice[] {
  return ORDRE_EXERCICES.filter((id) => CATALOGUE[id].lot <= lot);
}

/** Vrai si `a` est meilleur que `b` pour la mesure principale de l’exercice. */
export function meilleur(id: IdExercice, a: number, b: number): boolean {
  return CATALOGUE[id].principale.plusPetitMieux ? a < b : a > b;
}

/** Rang d’un niveau : facile 0, moyen 1, difficile 2. */
export function rangNiveau(niveau: Niveau): number {
  return niveau === 'facile' ? 0 : niveau === 'moyen' ? 1 : 2;
}

/** Niveau suivant (bouton « Niveau suivant » du bilan), null après difficile. */
export function niveauSuivant(niveau: Niveau): Niveau | null {
  return niveau === 'facile' ? 'moyen' : niveau === 'moyen' ? 'difficile' : null;
}
