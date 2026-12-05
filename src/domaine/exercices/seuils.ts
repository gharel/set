// Seuils des exercices (spec 004) : valeurs par défaut de la spec, réglables dans Réglages (spec 009).
// Ce sont des choix de Set, pas des valeurs tirées d’études : l’écran les présente comme « seuils de l’appli ».

import type { IdExercice } from '../types';
import type { Reglages } from '@/donnees/db';
import { ESPACE_INSECABLE, fr } from '../format';

/** Mention à afficher avec les seuils (bilan, réglages). */
export const MENTION_SEUILS = fr(
  'Seuils de l’appli : ce sont des choix de Set, pas des valeurs scientifiques. Vous pouvez les changer dans Réglages.',
);

/**
 * Valeurs par défaut. Celles qui ne sont pas écrites dans la spec 004 sont marquées « choix ajouté » :
 * elles complètent une règle de la spec qui ne donnait pas de chiffre.
 */
export const SEUILS_DEFAUT = {
  taper: {
    reussiMs: 25,
    presqueMs: 50,
    /** Choix ajouté (0.3.0) : temps oubliés ou taps en trop admis pour « réussi » (jamais de tap hors du 1). Un oubli ne fait plus échouer un essai juste. */
    fautesReussi: 1,
    /** Choix ajouté : taps ratés, oubliés ou en trop admis pour « presque ». */
    fautesPresque: 2,
  },
  phrases: {
    reussiTrouvees: 4,
    presqueTrouvees: 3,
    /** Une phrase est trouvée si l’on touche à ±1 temps de son début. */
    toleranceTemps: 1,
    /** Choix ajouté : fausses alertes admises pour « presque » (aucune pour « réussi »). */
    faussesPresque: 1,
  },
  'plus-vite': {
    reussiPct: 0.5,
    presquePct: 1,
  },
  caler: {
    caleBpm: 0.05,
    caleMs: 10,
    presqueBpm: 0.15,
    presqueMs: 25,
  },
  lancer: {
    reussiMs: 20,
    presqueMs: 50,
  },
  niveaux: {
    reussiDb: 1,
    presqueDb: 2,
  },
  basses: {
    momentReussi: 1,
    momentPresque: 2,
    chevauchementFacile: 1,
    /** Choix ajouté : chevauchement ou trou admis pour « presque » en facile. */
    chevauchementPresqueFacile: 2,
    chevauchement: 4,
    /** Choix ajouté : chevauchement ou trou admis pour « presque » en moyen et difficile. */
    chevauchementPresque: 6,
  },
  garder: {
    reussiPct: 90,
    presquePct: 75,
    fenetreMs: 10,
    fenetreLargeMs: 25,
  },
  compatible: {
    reussi: 8,
    presque: 6,
  },
  transition: {
    caleMs: 10,
    calePresqueMs: 25,
    niveauxDb: 3,
    niveauxPresqueDb: 6,
    gravesTemps: 1,
    gravesPresqueTemps: 4,
    /** Choix ajouté : écart admis entre les débuts de phrase de A et de B pendant le recouvrement. */
    phraseTemps: 0.5,
  },
} as const satisfies Record<IdExercice, Record<string, number>>;

export type Seuils<I extends IdExercice> = { -readonly [K in keyof (typeof SEUILS_DEFAUT)[I]]: number };

export interface DescriptionSeuil {
  libelle: string;
  unite: string;
  min: number;
  max: number;
  pas: number;
}

/** Libellés, unités et bornes de chaque seuil, pour l’écran Réglages. */
export const DESCRIPTIONS_SEUILS: { [I in IdExercice]: Record<keyof Seuils<I>, DescriptionSeuil> } = {
  taper: {
    reussiMs: { libelle: fr('Réussi si l’écart moyen est au plus de'), unite: 'ms', min: 5, max: 100, pas: 1 },
    presqueMs: { libelle: fr('Presque si l’écart moyen est au plus de'), unite: 'ms', min: 10, max: 200, pas: 1 },
    fautesReussi: { libelle: fr('Temps oubliés ou taps en trop admis pour « réussi »'), unite: 'taps', min: 0, max: 8, pas: 1 },
    fautesPresque: { libelle: fr('Taps ratés, oubliés ou en trop admis pour « presque »'), unite: 'taps', min: 0, max: 8, pas: 1 },
  },
  phrases: {
    reussiTrouvees: { libelle: fr('Réussi à partir de'), unite: `phrases sur${ESPACE_INSECABLE}4`, min: 1, max: 4, pas: 1 },
    presqueTrouvees: { libelle: fr('Presque à partir de'), unite: `phrases sur${ESPACE_INSECABLE}4`, min: 1, max: 4, pas: 1 },
    toleranceTemps: { libelle: fr('Phrase trouvée si l’on touche à moins de'), unite: 'temps', min: 0.5, max: 4, pas: 0.5 },
    faussesPresque: { libelle: fr('Fausses alertes admises pour « presque »'), unite: 'touches', min: 0, max: 4, pas: 1 },
  },
  'plus-vite': {
    reussiPct: { libelle: fr('Réussi si le seuil estimé est au plus de'), unite: '%', min: 0.05, max: 2, pas: 0.05 },
    presquePct: { libelle: fr('Presque si le seuil estimé est au plus de'), unite: '%', min: 0.1, max: 4, pas: 0.05 },
  },
  caler: {
    caleBpm: { libelle: fr('Calé si l’écart de tempo est au plus de'), unite: 'BPM', min: 0.01, max: 0.5, pas: 0.01 },
    caleMs: { libelle: fr('Calé si le décalage est au plus de'), unite: 'ms', min: 2, max: 50, pas: 1 },
    presqueBpm: { libelle: fr('Presque si l’écart de tempo est au plus de'), unite: 'BPM', min: 0.02, max: 1, pas: 0.01 },
    presqueMs: { libelle: fr('Presque si le décalage est au plus de'), unite: 'ms', min: 5, max: 100, pas: 1 },
  },
  lancer: {
    reussiMs: { libelle: fr('Réussi si l’écart est au plus de'), unite: 'ms', min: 5, max: 100, pas: 1 },
    presqueMs: { libelle: fr('Presque si l’écart est au plus de'), unite: 'ms', min: 10, max: 200, pas: 1 },
  },
  niveaux: {
    reussiDb: { libelle: fr('Réussi si l’écart de niveau est au plus de'), unite: 'dB', min: 0.25, max: 6, pas: 0.25 },
    presqueDb: { libelle: fr('Presque si l’écart de niveau est au plus de'), unite: 'dB', min: 0.5, max: 12, pas: 0.25 },
  },
  basses: {
    momentReussi: { libelle: fr('Réussi si la bascule tombe à moins de'), unite: 'temps du début de phrase', min: 0.25, max: 4, pas: 0.25 },
    momentPresque: { libelle: fr('Presque si la bascule tombe à moins de'), unite: 'temps du début de phrase', min: 0.5, max: 8, pas: 0.25 },
    chevauchementFacile: { libelle: fr('Facile : chevauchement ou trou de graves admis'), unite: 'temps', min: 0, max: 8, pas: 0.25 },
    chevauchementPresqueFacile: { libelle: fr('Facile : chevauchement ou trou admis pour « presque »'), unite: 'temps', min: 0, max: 16, pas: 0.25 },
    chevauchement: { libelle: fr('Moyen et difficile : chevauchement ou trou de graves admis'), unite: 'temps', min: 0, max: 16, pas: 0.25 },
    chevauchementPresque: { libelle: fr('Moyen et difficile : chevauchement ou trou admis pour « presque »'), unite: 'temps', min: 0, max: 32, pas: 0.25 },
  },
  garder: {
    reussiPct: { libelle: fr('Réussi si la part du temps sous la fenêtre atteint'), unite: '%', min: 10, max: 100, pas: 1 },
    presquePct: { libelle: fr('Presque si la part du temps sous la fenêtre atteint'), unite: '%', min: 5, max: 100, pas: 1 },
    fenetreMs: { libelle: fr('Fenêtre de calage'), unite: 'ms', min: 2, max: 50, pas: 1 },
    fenetreLargeMs: { libelle: fr('Fenêtre large'), unite: 'ms', min: 5, max: 100, pas: 1 },
  },
  compatible: {
    reussi: { libelle: fr('Réussi à partir de'), unite: `bonnes réponses sur${ESPACE_INSECABLE}10`, min: 1, max: 10, pas: 1 },
    presque: { libelle: fr('Presque à partir de'), unite: `bonnes réponses sur${ESPACE_INSECABLE}10`, min: 1, max: 10, pas: 1 },
  },
  transition: {
    caleMs: { libelle: fr('Calage réussi si le décalage est au plus de'), unite: 'ms', min: 2, max: 50, pas: 1 },
    calePresqueMs: { libelle: fr('Calage presque si le décalage est au plus de'), unite: 'ms', min: 5, max: 100, pas: 1 },
    niveauxDb: { libelle: fr('Niveaux réussis si le master varie au plus de'), unite: 'dB', min: 0.5, max: 12, pas: 0.5 },
    niveauxPresqueDb: { libelle: fr('Niveaux presque si le master varie au plus de'), unite: 'dB', min: 1, max: 24, pas: 0.5 },
    gravesTemps: { libelle: fr('Basses réussies si chevauchement et trou durent au plus'), unite: 'temps', min: 0, max: 8, pas: 0.25 },
    gravesPresqueTemps: { libelle: fr('Basses presque si chevauchement et trou durent au plus'), unite: 'temps', min: 0, max: 16, pas: 0.25 },
    phraseTemps: { libelle: fr('Phrasé : écart admis entre les débuts de phrase'), unite: 'temps', min: 0.25, max: 2, pas: 0.25 },
  },
};

/** Valeurs par défaut d’un exercice (copie modifiable). */
export function seuilsParDefaut<I extends IdExercice>(id: I): Seuils<I> {
  return { ...SEUILS_DEFAUT[id] } as Seuils<I>;
}

/**
 * Seuils d’un exercice : valeurs par défaut, remplacées par celles réglées dans Réglages.seuils.
 * Les clés inconnues et les valeurs non numériques sont ignorées ; les valeurs sont ramenées dans leurs bornes.
 */
export function seuilsDe<I extends IdExercice>(id: I, reglages?: Reglages['seuils'] | null): Seuils<I> {
  const resultat: Record<string, number> = { ...SEUILS_DEFAUT[id] };
  const choisis = reglages?.[id];
  const descriptions: Record<string, DescriptionSeuil> = DESCRIPTIONS_SEUILS[id];
  if (choisis) {
    for (const [cle, valeur] of Object.entries(choisis)) {
      const d = descriptions[cle];
      if (!d || typeof valeur !== 'number' || !Number.isFinite(valeur)) continue;
      resultat[cle] = Math.min(d.max, Math.max(d.min, valeur));
    }
  }
  return resultat as Seuils<I>;
}

/** Les seuils réglés diffèrent-ils des valeurs par défaut (pour « Revenir aux valeurs par défaut ») ? */
export function seuilsModifies(id: IdExercice, reglages?: Reglages['seuils'] | null): boolean {
  const effectifs: Record<string, number> = seuilsDe(id, reglages);
  const defauts: Record<string, number> = SEUILS_DEFAUT[id];
  return Object.keys(defauts).some((cle) => effectifs[cle] !== defauts[cle]);
}
