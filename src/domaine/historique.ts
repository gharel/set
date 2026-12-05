// Lecture de l’historique des essais (spec 004 et 008) : dernier essai, record, moyenne des derniers, exercice le plus
// faible. Utilisé par le parcours (séance du jour) et par le journal.

import type { Essai, IdExercice, Niveau } from './types';
import { CATALOGUE, meilleur, ORDRE_EXERCICES } from './exercices/catalogue';
import { rangVerdict } from './exercices/commun';

/** Essais d’un exercice (et d’un niveau, si donné), du plus ancien au plus récent. */
export function essaisDe(essais: readonly Essai[], exercice: IdExercice, niveau?: Niveau): Essai[] {
  return essais
    .filter((e) => e.exercice === exercice && (niveau === undefined || e.niveau === niveau))
    .sort((a, b) => a.date - b.date);
}

/** Dernier essai (d’un exercice, si donné). */
export function dernierEssai(essais: readonly Essai[], exercice?: IdExercice): Essai | null {
  let dernier: Essai | null = null;
  for (const e of essais) {
    if (exercice !== undefined && e.exercice !== exercice) continue;
    if (!dernier || e.date > dernier.date) dernier = e;
  }
  return dernier;
}

/** Record : l’essai dont la mesure principale est la meilleure (le plus ancien en cas d’égalité). */
export function record(essais: readonly Essai[], exercice: IdExercice, niveau?: Niveau): Essai | null {
  let meilleurEssai: Essai | null = null;
  for (const e of essaisDe(essais, exercice, niveau)) {
    if (!meilleurEssai || meilleur(exercice, e.principal, meilleurEssai.principal)) meilleurEssai = e;
  }
  return meilleurEssai;
}

/** Moyenne de la mesure principale des n derniers essais (5 par défaut) ; null sans essai. */
export function moyenneDerniers(essais: readonly Essai[], exercice: IdExercice, n = 5, niveau?: Niveau): number | null {
  const derniers = essaisDe(essais, exercice, niveau).slice(-n);
  if (!derniers.length) return null;
  return derniers.reduce((s, e) => s + e.principal, 0) / derniers.length;
}

/**
 * Exercice dont le dernier résultat est le plus faible (spec 001, séance de 30 min) : verdict du dernier essai le
 * moins bon ; à égalité, celui qui n’a pas été fait depuis le plus longtemps ; puis l’ordre de la spec 004.
 * Seuls les exercices déjà faits comptent ; null s’il n’y en a aucun.
 */
export function exerciceLePlusFaible(
  essais: readonly Essai[],
  disponibles: readonly IdExercice[] = ORDRE_EXERCICES,
  exclus: readonly IdExercice[] = [],
): IdExercice | null {
  const candidats = disponibles
    .filter((id) => !exclus.includes(id))
    .map((id) => ({ id, dernier: dernierEssai(essais, id) }))
    .filter((c): c is { id: IdExercice; dernier: Essai } => c.dernier !== null);
  candidats.sort(
    (a, b) =>
      rangVerdict(a.dernier.verdict) - rangVerdict(b.dernier.verdict) ||
      a.dernier.date - b.dernier.date ||
      ORDRE_EXERCICES.indexOf(a.id) - ORDRE_EXERCICES.indexOf(b.id),
  );
  return candidats[0]?.id ?? null;
}

/** Unité de la mesure principale d’un exercice (pour les courbes). */
export function unitePrincipale(exercice: IdExercice): string {
  return CATALOGUE[exercice].principale.unite;
}
