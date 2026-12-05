// Journal et progrès (spec 008) : minutes par semaine, records et moyennes des exercices, leçons faites par niveau,
// exercice le plus faible, grille des mixes, séance automatique.

import type { Essai, IdExercice, Niveau, Verdict } from './types';
import type { EtatLecon, Mix, Seance } from '@/donnees/db';
import { CATALOGUE } from './exercices/catalogue';
import { essaisDe, moyenneDerniers, record } from './historique';
import { estFaite, niveauDeLecon, ORDRE_LECONS, type NiveauParcours, type OptionsParcours } from './parcours';

export { dernierEssai, essaisDe, exerciceLePlusFaible, moyenneDerniers, record } from './historique';

// --- Semaines --------------------------------------------------------------------------------------------------

/** Lundi 0 h (heure locale) de la semaine qui contient l’instant t. */
export function debutSemaine(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** Ajoute n semaines à un lundi 0 h, en heure locale (les changements d’heure sont respectés). */
function semainesPlus(lundi: number, n: number): number {
  const d = new Date(lundi);
  d.setDate(d.getDate() + 7 * n);
  return d.getTime();
}

export interface MinutesSemaine {
  /** Lundi 0 h (heure locale) de la semaine. */
  debut: number;
  minutes: number;
}

/** Minutes d’entraînement par semaine (lundi à dimanche, heure locale), les `semaines` dernières, la plus ancienne d’abord. */
export function minutesParSemaine(seances: readonly Seance[], maintenant: number, semaines = 8): MinutesSemaine[] {
  const courante = debutSemaine(maintenant);
  return Array.from({ length: semaines }, (_, i) => {
    const debut = semainesPlus(courante, i - semaines + 1);
    const fin = semainesPlus(debut, 1);
    const minutes = seances.filter((s) => s.date >= debut && s.date < fin).reduce((total, s) => total + s.dureeMin, 0);
    return { debut, minutes };
  });
}

// --- Exercices ---------------------------------------------------------------------------------------------------

export interface PointCourbe {
  date: number;
  valeur: number;
  verdict: Verdict;
  niveau: Niveau;
}

export interface ProgresExercice {
  exercice: IdExercice;
  /** Mesure principale de chaque essai, du plus ancien au plus récent. */
  points: PointCourbe[];
  record: number | null;
  /** Moyenne des 5 derniers essais. */
  moyenne5: number | null;
  dernier: number | null;
  unite: string;
  plusPetitMieux: boolean;
}

/** Courbe d’un exercice (spec 008, lot 2) : points, record, moyenne des 5 derniers, dernier résultat ; par niveau si donné. */
export function progresExercice(essais: readonly Essai[], exercice: IdExercice, niveau?: Niveau): ProgresExercice {
  const liste = essaisDe(essais, exercice, niveau);
  const principale = CATALOGUE[exercice].principale;
  return {
    exercice,
    points: liste.map((e) => ({ date: e.date, valeur: e.principal, verdict: e.verdict, niveau: e.niveau })),
    record: record(essais, exercice, niveau)?.principal ?? null,
    moyenne5: moyenneDerniers(essais, exercice, 5, niveau),
    dernier: liste.at(-1)?.principal ?? null,
    unite: principale.unite,
    plusPetitMieux: principale.plusPetitMieux,
  };
}

/** Record d’un exercice pour chaque niveau (null si aucun essai à ce niveau). */
export function recordsParNiveau(essais: readonly Essai[], exercice: IdExercice): Record<Niveau, number | null> {
  return {
    facile: record(essais, exercice, 'facile')?.principal ?? null,
    moyen: record(essais, exercice, 'moyen')?.principal ?? null,
    difficile: record(essais, exercice, 'difficile')?.principal ?? null,
  };
}

// --- Leçons ------------------------------------------------------------------------------------------------------

export interface LeconsNiveau {
  niveau: NiveauParcours;
  faites: number;
  total: number;
}

/** Leçons faites par niveau (règle « faite » de la spec 001). */
export function leconsFaitesParNiveau(etats: readonly EtatLecon[], options: OptionsParcours = {}): LeconsNiveau[] {
  const lecons = options.lecons ?? ORDRE_LECONS;
  const parId = new Map(etats.map((e) => [e.id, e]));
  return ([1, 2, 3, 4] as const)
    .map((niveau) => {
      const duNiveau = lecons.filter((id) => niveauDeLecon(id) === niveau);
      return { niveau, faites: duNiveau.filter((id) => estFaite(parId.get(id), options)).length, total: duNiveau.length };
    })
    .filter((n) => n.total > 0);
}

// --- Mixes auto-évalués (lot 2) ------------------------------------------------------------------------------

export type CritereMix = keyof Mix['notes'];
/** Ordre de la grille (spec 008), qui départage aussi les égalités. */
export const CRITERES_MIX: readonly CritereMix[] = ['calage', 'phrase', 'niveaux', 'basses', 'selection', 'energie'];
export const LIBELLES_CRITERES_MIX: Record<CritereMix, string> = {
  calage: 'Calage',
  phrase: 'Phrasé',
  niveaux: 'Niveaux',
  basses: 'Basses et égaliseur',
  selection: 'Sélection et harmonie',
  energie: 'Énergie et déroulé',
};
/** Leçon et exercice à travailler pour chaque critère de la grille (spec 001 et 004). */
export const TRAVAIL_PAR_CRITERE: Record<CritereMix, { lecon: string; exercice?: IdExercice }> = {
  calage: { lecon: '2.3', exercice: 'caler' },
  phrase: { lecon: '3.1', exercice: 'lancer' },
  niveaux: { lecon: '1.6', exercice: 'niveaux' },
  basses: { lecon: '3.2', exercice: 'basses' },
  selection: { lecon: '4.1', exercice: 'compatible' },
  energie: { lecon: '4.2' },
};

export interface ATravailler {
  critere: CritereMix;
  note: number;
  lecon: string;
  exercice?: IdExercice;
}

/** « À travailler » : les deux critères les plus bas du mix, égalités départagées par l’ordre de la grille. */
export function aTravaillerMix(mix: Pick<Mix, 'notes'>, nombre = 2): ATravailler[] {
  return [...CRITERES_MIX]
    .sort((a, b) => mix.notes[a] - mix.notes[b] || CRITERES_MIX.indexOf(a) - CRITERES_MIX.indexOf(b))
    .slice(0, nombre)
    .map((critere) => ({ critere, note: mix.notes[critere], ...TRAVAIL_PAR_CRITERE[critere] }));
}

export type Evolution = 'mieux' | 'pareil' | 'moins-bien';
export const LIBELLES_EVOLUTION: Record<Evolution, string> = { mieux: 'En mieux', pareil: 'Pareil', 'moins-bien': 'Moins bien' };

/** Comparaison avec le mix précédent, critère par critère. */
export function comparerMixes(mix: Pick<Mix, 'notes'>, precedent: Pick<Mix, 'notes'>): Record<CritereMix, Evolution> {
  const resultat = {} as Record<CritereMix, Evolution>;
  for (const c of CRITERES_MIX) {
    const d = mix.notes[c] - precedent.notes[c];
    resultat[c] = d > 0 ? 'mieux' : d < 0 ? 'moins-bien' : 'pareil';
  }
  return resultat;
}

// --- Séance automatique (lot 1) ------------------------------------------------------------------------------

/** Une séance automatique se ferme après 20 min sans activité (spec 008). */
export const INACTIVITE_MS = 20 * 60 * 1000;

export interface SuiviSeance {
  debut: number;
  dernier: number;
  /** Durée active : somme des intervalles de moins de 20 min entre deux activités. */
  activeMs: number;
  origine: Seance['origine'];
  themes: string[];
}

/** La séance en cours est-elle close (plus de 20 min sans activité) ? */
export function seanceExpiree(suivi: SuiviSeance | null, maintenant: number): boolean {
  return suivi !== null && maintenant - suivi.dernier >= INACTIVITE_MS;
}

/** Séance à enregistrer à partir d’un suivi (au moins 1 min). */
export function cloreSeance(suivi: SuiviSeance): Seance {
  return {
    date: suivi.debut,
    dureeMin: Math.max(1, Math.round(suivi.activeMs / 60000)),
    type: 'auto',
    origine: suivi.origine,
    themes: [...suivi.themes],
  };
}

/**
 * Note une activité (leçon ouverte, essai, minute de mix libre…). Ouvre une séance s’il n’y en a pas ; ferme la
 * précédente et en ouvre une neuve après 20 min sans activité. L’écran envoie une activité au moins chaque minute
 * pendant un exercice ou un mix libre, et enregistre `terminee` quand elle n’est pas nulle.
 */
export function noterActivite(
  suivi: SuiviSeance | null,
  maintenant: number,
  origine: Seance['origine'],
  theme?: string,
): { suivi: SuiviSeance; terminee: Seance | null } {
  const ajouterTheme = (themes: string[]) => (theme && !themes.includes(theme) ? [...themes, theme] : themes);
  if (!suivi || seanceExpiree(suivi, maintenant)) {
    return {
      suivi: { debut: maintenant, dernier: maintenant, activeMs: 0, origine, themes: ajouterTheme([]) },
      terminee: suivi ? cloreSeance(suivi) : null,
    };
  }
  return {
    suivi: { ...suivi, dernier: maintenant, activeMs: suivi.activeMs + Math.max(0, maintenant - suivi.dernier), themes: ajouterTheme(suivi.themes) },
    terminee: null,
  };
}
