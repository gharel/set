// Parcours (spec 001) : ordre des 24 leçons, état d’une leçon, règle « faite », « Reprendre », séance du jour.
// Tout travaille sur des données simples (EtatLecon[], Essai[]) : aucune lecture de la base ici.

import type { Depart, Essai, IdExercice, Niveau } from './types';
import type { EtatLecon } from '@/donnees/db';
import { CATALOGUE, ORDRE_EXERCICES, rangNiveau, type VarianteTransition } from './exercices/catalogue';
import { dernierEssai, exerciceLePlusFaible } from './historique';
import { fr } from './format';

/** Les 24 leçons dans l’ordre du parcours : « 1.1 » à « 4.6 ». */
export const ORDRE_LECONS: readonly string[] = [1, 2, 3, 4].flatMap((niveau) =>
  [1, 2, 3, 4, 5, 6].map((n) => `${niveau}.${n}`),
);

export type NiveauParcours = 1 | 2 | 3 | 4;

/** Niveau d’une leçon (« 3.2 » → 3). */
export function niveauDeLecon(id: string): NiveauParcours {
  const n = Number(id.split('.')[0]);
  return (n >= 1 && n <= 4 ? n : 1) as NiveauParcours;
}

/** Lot d’une leçon : niveaux 1 à 3 au lot 1, niveau 4 au lot 2 (docs/PLAN.md § 15). */
export function lotDeLecon(id: string): 1 | 2 {
  return niveauDeLecon(id) === 4 ? 2 : 1;
}

/** Leçons disponibles jusqu’au lot donné, dans l’ordre du parcours. */
export function leconsDuLot(lot: 1 | 2): string[] {
  return ORDRE_LECONS.filter((id) => lotDeLecon(id) <= lot);
}

/** Point de départ du premier lancement (spec 001) : jamais mixé → 1.1, je cale avec Sync → 2.3, à l’oreille → 3.1. */
export const LECON_DE_DEPART: Record<Depart, string> = { jamais: '1.1', sync: '2.3', oreille: '3.1' };

export interface ExerciceLie {
  exercice: IdExercice;
  /** Niveau conseillé : l’exercice compte pour la leçon à partir de ce niveau. */
  niveau: Niveau;
  variante?: VarianteTransition;
}

/**
 * Exercices liés à chaque leçon (tableau de la spec 001), avec le niveau conseillé repris des fiches de leçon
 * (src/contenu/lecons). Les leçons absentes n’ont pas d’exercice (étapes dans le logiciel, démonstration, outil).
 */
export const EXERCICES_DES_LECONS: Readonly<Record<string, readonly ExerciceLie[]>> = {
  '1.1': [{ exercice: 'taper', niveau: 'facile' }],
  '1.4': [{ exercice: 'taper', niveau: 'moyen' }],
  '1.5': [{ exercice: 'phrases', niveau: 'facile' }],
  '1.6': [{ exercice: 'niveaux', niveau: 'facile' }],
  '2.1': [{ exercice: 'caler', niveau: 'facile' }],
  '2.2': [{ exercice: 'lancer', niveau: 'facile' }],
  '2.3': [
    { exercice: 'caler', niveau: 'moyen' },
    { exercice: 'plus-vite', niveau: 'facile' },
  ],
  '2.5': [{ exercice: 'lancer', niveau: 'moyen' }],
  '3.1': [{ exercice: 'lancer', niveau: 'moyen' }],
  '3.2': [{ exercice: 'basses', niveau: 'facile' }],
  '3.3': [
    { exercice: 'transition', niveau: 'moyen', variante: 'longue' },
    { exercice: 'garder', niveau: 'facile' },
  ],
  '3.4': [{ exercice: 'transition', niveau: 'moyen', variante: 'boucle' }],
  '3.5': [{ exercice: 'transition', niveau: 'moyen', variante: 'courte' }],
  '4.1': [{ exercice: 'compatible', niveau: 'moyen' }],
  '4.3': [{ exercice: 'transition', niveau: 'moyen', variante: 'genres' }],
};

/** Leçons sans étapes dans un logiciel (spec 001 : 1.1 et 3.6, démonstrations). */
export const LECONS_SANS_LOGICIEL: readonly string[] = ['1.1', '3.6'];

export interface OptionsParcours {
  /** Leçons disponibles (par défaut les 24). */
  lecons?: readonly string[];
  /** Exercices disponibles (par défaut les 10) : au lot 1, une leçon dont l’exercice n’existe pas encore n’en a pas. */
  exercicesDisponibles?: readonly IdExercice[];
  /** Correspondance leçon → exercices, si l’écran la tire du contenu (par défaut EXERCICES_DES_LECONS). */
  exercicesDesLecons?: Readonly<Record<string, readonly ExerciceLie[]>>;
}

/** Exercices disponibles liés à une leçon. */
export function exercicesDeLecon(id: string, options: OptionsParcours = {}): ExerciceLie[] {
  const table = options.exercicesDesLecons ?? EXERCICES_DES_LECONS;
  const disponibles = options.exercicesDisponibles ?? ORDRE_EXERCICES;
  return (table[id] ?? []).filter((e) => disponibles.includes(e.exercice));
}

// --- État d’une leçon ----------------------------------------------------------------------------------------

export type EtatAffiche = 'a-faire' | 'commencee' | 'faite';
export const LIBELLES_ETAT: Record<EtatAffiche, string> = { 'a-faire': 'À faire', commencee: 'Commencée', faite: 'Faite' };

/**
 * Règle « faite » (spec 001) : marquée faite (« Je sais déjà »), ou quiz réussi et exercice passé au seuil « bon »
 * (verdict réussi, au niveau conseillé ou plus) ; une leçon sans exercice disponible est faite par son quiz.
 */
export function estFaite(etat: EtatLecon | undefined, options: OptionsParcours = {}): boolean {
  if (!etat) return false;
  if (etat.marqueeFaite) return true;
  return etat.quizReussi && (etat.exerciceBon || exercicesDeLecon(etat.id, options).length === 0);
}

/** État affiché : à faire (jamais ouverte), commencée (ouverte au moins une fois), faite. */
export function etatDeLecon(etat: EtatLecon | undefined, options: OptionsParcours = {}): EtatAffiche {
  if (!etat) return 'a-faire';
  return estFaite(etat, options) ? 'faite' : 'commencee';
}

function etatVide(id: string, maintenant: number): EtatLecon {
  return { id, ouverteLe: maintenant, quizReussi: false, exerciceBon: false, marqueeFaite: false, faiteLe: null, etapes: [] };
}

/** Recalcule `faiteLe` après un changement : date du passage à « faite », null si elle ne l’est plus. */
function avecDate(avant: EtatLecon | undefined, apres: EtatLecon, maintenant: number, options: OptionsParcours): EtatLecon {
  const faite = estFaite(apres, options);
  if (!faite) return { ...apres, faiteLe: null };
  return { ...apres, faiteLe: estFaite(avant, options) && avant?.faiteLe ? avant.faiteLe : maintenant };
}

/** Ouverture d’une leçon : la crée (commencée) si elle n’existe pas. */
export function ouvrirLecon(etat: EtatLecon | undefined, id: string, maintenant: number): EtatLecon {
  return etat ?? etatVide(id, maintenant);
}

/** Quiz terminé : réussi quand toutes les réponses sont justes (en un ou plusieurs essais). Un échec n’efface rien. */
export function enregistrerQuiz(etat: EtatLecon | undefined, id: string, reussi: boolean, maintenant: number, options: OptionsParcours = {}): EtatLecon {
  const avant = etat ?? etatVide(id, maintenant);
  return avecDate(etat, { ...avant, quizReussi: avant.quizReussi || reussi }, maintenant, options);
}

/** « Je sais déjà » : faite sans quiz ni exercice. */
export function marquerFaite(etat: EtatLecon | undefined, id: string, maintenant: number, options: OptionsParcours = {}): EtatLecon {
  const avant = etat ?? etatVide(id, maintenant);
  return avecDate(etat, { ...avant, marqueeFaite: true }, maintenant, options);
}

/** « Remettre à faire » : efface quiz, exercice et marque ; la leçon reste commencée. */
export function remettreAFaire(etat: EtatLecon): EtatLecon {
  return { ...etat, quizReussi: false, exerciceBon: false, marqueeFaite: false, faiteLe: null };
}

/** Coche ou décoche une étape d’un onglet logiciel (« serato:2 », « rekordbox:0 »). */
export function basculerEtape(etat: EtatLecon, etape: string): EtatLecon {
  const etapes = etat.etapes.includes(etape) ? etat.etapes.filter((e) => e !== etape) : [...etat.etapes, etape];
  return { ...etat, etapes };
}

/** Leçons pour lesquelles un essai de cet exercice, à ce niveau, compte (niveau conseillé atteint). */
export function leconsDeLExercice(exercice: IdExercice, niveau: Niveau, options: OptionsParcours = {}): string[] {
  const lecons = options.lecons ?? ORDRE_LECONS;
  return lecons.filter((id) =>
    exercicesDeLecon(id, options).some((e) => e.exercice === exercice && rangNiveau(niveau) >= rangNiveau(e.niveau)),
  );
}

/**
 * Applique un essai terminé aux leçons : s’il est réussi, « exercice bon » passe à vrai pour chaque leçon liée
 * (au niveau conseillé ou plus). Renvoie seulement les états modifiés, à enregistrer.
 */
export function appliquerEssai(etats: readonly EtatLecon[], essai: Essai, options: OptionsParcours = {}): EtatLecon[] {
  if (essai.verdict !== 'reussi') return [];
  const modifies: EtatLecon[] = [];
  for (const id of leconsDeLExercice(essai.exercice, essai.niveau, options)) {
    const etat = etats.find((e) => e.id === id);
    if (etat?.exerciceBon) continue;
    const avant = etat ?? etatVide(id, essai.date);
    modifies.push(avecDate(etat, { ...avant, exerciceBon: true }, essai.date, options));
  }
  return modifies;
}

// --- Reprendre ---------------------------------------------------------------------------------------------------

/**
 * « Reprendre » (spec 001) : la première leçon pas encore faite dans l’ordre du parcours, à partir du point de
 * départ ; si toutes celles d’après sont faites, la première pas faite depuis le début ; null si tout est fait.
 * Sans point de départ (« Passer »), on part de 1.1.
 */
export function reprendre(etats: readonly EtatLecon[], depart: Depart | null, options: OptionsParcours = {}): string | null {
  const lecons = options.lecons ?? ORDRE_LECONS;
  const parId = new Map(etats.map((e) => [e.id, e]));
  const debut = Math.max(0, lecons.indexOf(LECON_DE_DEPART[depart ?? 'jamais']));
  const ordre = [...lecons.slice(debut), ...lecons.slice(0, debut)];
  return ordre.find((id) => !estFaite(parId.get(id), options)) ?? null;
}

// --- Séance du jour ----------------------------------------------------------------------------------------------

export type DureeSeance = 15 | 30 | 45;

export type TypeEtape = 'echauffement' | 'lecon' | 'exercice' | 'exercice-faible' | 'logiciel' | 'transition' | 'mix-libre';

export interface EtapeSeance {
  type: TypeEtape;
  dureeMin: number;
  libelle: string;
  leconId?: string;
  exercice?: IdExercice;
  niveau?: Niveau;
  variante?: VarianteTransition;
}

export interface SeanceDuJour {
  duree: DureeSeance;
  etapes: EtapeSeance[];
  /** Somme des durées des étapes. */
  dureeMin: number;
}

export interface DonneesSeance extends OptionsParcours {
  etats: readonly EtatLecon[];
  essais: readonly Essai[];
  depart: Depart | null;
  /** Leçons sans étapes dans un logiciel (par défaut LECONS_SANS_LOGICIEL). */
  leconsSansLogiciel?: readonly string[];
}

/** Durées des étapes, en minutes (choix de l’appli ; total 15, 30 ou 45 min). */
export const DUREES_ETAPES = {
  echauffement: 3,
  lecon: 7,
  exercice: 5,
  exerciceFaible: 5,
  logiciel: 10,
  /** « Transition complète » ou mix libre (spec 001 : 10 min de mix libre ; 15 ici pour tenir les 45 min). */
  fin: 15,
} as const;

/** Niveau à proposer pour un exercice : celui du dernier essai, ou facile. */
function niveauPropose(essais: readonly Essai[], exercice: IdExercice): Niveau {
  return dernierEssai(essais, exercice)?.niveau ?? 'facile';
}

/**
 * Séance du jour (spec 001), calculée sans hasard à partir de l’historique :
 * - 15 min : échauffement de l’oreille (3 min, « Qui va plus vite ? » ou « Taper les temps », celui des deux fait le
 *   moins récemment), la leçon à reprendre (7 min), son exercice (5 min) ;
 * - 30 min : la même chose, plus l’exercice dont le dernier résultat est le plus faible (5 min), plus 10 min dans son
 *   logiciel (étapes de la dernière leçon faite) ;
 * - 45 min : la même chose, plus une « Transition complète » (si elle est disponible et la leçon 3.3 faite) ou du mix
 *   libre (15 min).
 * Une leçon sans exercice est suivie de ses étapes dans le logiciel, ou à défaut de l’autre exercice d’échauffement.
 */
export function seanceDuJour(duree: DureeSeance, donnees: DonneesSeance): SeanceDuJour {
  const { etats, essais } = donnees;
  const disponibles = donnees.exercicesDisponibles ?? ORDRE_EXERCICES;
  const lecons = donnees.lecons ?? ORDRE_LECONS;
  const sansLogiciel = donnees.leconsSansLogiciel ?? LECONS_SANS_LOGICIEL;
  const parId = new Map(etats.map((e) => [e.id, e]));
  const etapes: EtapeSeance[] = [];
  const dejaPris = new Set<IdExercice>();
  const etapeExercice = (type: TypeEtape, exercice: IdExercice, dureeMin: number, extra: Partial<EtapeSeance> = {}): EtapeSeance => {
    dejaPris.add(exercice);
    const niveau = extra.niveau ?? niveauPropose(essais, exercice);
    return { type, dureeMin, libelle: CATALOGUE[exercice].titre, exercice, niveau, ...extra };
  };

  // 1. Échauffement : celui des deux exercices fait le moins récemment (jamais fait = le plus ancien).
  const echauffements = (['plus-vite', 'taper'] as const).filter((id) => disponibles.includes(id));
  const dateDernier = (id: IdExercice) => dernierEssai(essais, id)?.date ?? -Infinity;
  const echauffement = [...echauffements].sort((a, b) => (dateDernier(a) === dateDernier(b) ? 0 : dateDernier(a) < dateDernier(b) ? -1 : 1))[0];
  if (echauffement) etapes.push(etapeExercice('echauffement', echauffement, DUREES_ETAPES.echauffement, { libelle: fr(`Échauffement : ${CATALOGUE[echauffement].titre}`) }));

  // 2. La leçon à reprendre (ou, si tout est fait, la dernière faite).
  const derniereFaite = [...etats]
    .filter((e) => lecons.includes(e.id) && estFaite(e, donnees) && e.faiteLe !== null)
    .sort((a, b) => (b.faiteLe ?? 0) - (a.faiteLe ?? 0) || lecons.indexOf(a.id) - lecons.indexOf(b.id))[0]?.id;
  const lecon = reprendre(etats, donnees.depart, donnees) ?? derniereFaite ?? lecons[0];
  etapes.push({ type: 'lecon', dureeMin: DUREES_ETAPES.lecon, libelle: fr(`Leçon ${lecon}`), leconId: lecon });

  // 3. Son exercice ; à défaut, ses étapes dans le logiciel ; à défaut, l’autre exercice d’échauffement.
  const lie = exercicesDeLecon(lecon, donnees).find((e) => !dejaPris.has(e.exercice)) ?? exercicesDeLecon(lecon, donnees)[0];
  if (lie) {
    const niveauLecon = parId.get(lecon)?.exerciceBon ? niveauPropose(essais, lie.exercice) : lie.niveau;
    etapes.push(etapeExercice('exercice', lie.exercice, DUREES_ETAPES.exercice, { niveau: niveauLecon, variante: lie.variante, leconId: lecon }));
  } else if (!sansLogiciel.includes(lecon)) {
    etapes.push({ type: 'logiciel', dureeMin: DUREES_ETAPES.exercice, libelle: fr(`Leçon ${lecon} : étapes dans votre logiciel`), leconId: lecon });
  } else {
    const autre = echauffements.find((id) => !dejaPris.has(id)) ?? echauffements[0];
    if (autre) etapes.push(etapeExercice('exercice', autre, DUREES_ETAPES.exercice));
  }

  if (duree >= 30) {
    // 4. L’exercice dont le dernier résultat est le plus faible (hors ceux déjà dans la séance).
    const faible =
      exerciceLePlusFaible(essais, disponibles, [...dejaPris]) ??
      [...echauffements, ...ORDRE_EXERCICES].find((id) => disponibles.includes(id) && !dejaPris.has(id));
    if (faible) etapes.push(etapeExercice('exercice-faible', faible, DUREES_ETAPES.exerciceFaible));

    // 5. 10 min dans son logiciel : étapes de la dernière leçon faite qui en a.
    const avecLogiciel = (id: string | undefined): id is string => id !== undefined && !sansLogiciel.includes(id);
    const derniereAvecLogiciel = [...etats]
      .filter((e) => lecons.includes(e.id) && avecLogiciel(e.id) && estFaite(e, donnees) && e.faiteLe !== null)
      .sort((a, b) => (b.faiteLe ?? 0) - (a.faiteLe ?? 0) || lecons.indexOf(a.id) - lecons.indexOf(b.id))[0]?.id;
    const leconLogiciel = derniereAvecLogiciel ?? (avecLogiciel(lecon) ? lecon : lecons.find((id) => avecLogiciel(id)));
    if (leconLogiciel) {
      etapes.push({
        type: 'logiciel',
        dureeMin: DUREES_ETAPES.logiciel,
        libelle: fr(`Dans votre logiciel : étapes de la leçon ${leconLogiciel}`),
        leconId: leconLogiciel,
      });
    }
  }

  if (duree >= 45) {
    // 6. Transition complète si elle est disponible et la leçon 3.3 faite ; sinon mix libre.
    const transitionPossible = disponibles.includes('transition') && estFaite(parId.get('3.3'), donnees);
    etapes.push(
      transitionPossible
        ? etapeExercice('transition', 'transition', DUREES_ETAPES.fin, { variante: 'longue' })
        : { type: 'mix-libre', dureeMin: DUREES_ETAPES.fin, libelle: 'Mix libre sur les platines' },
    );
  }

  return { duree, etapes, dureeMin: etapes.reduce((s, e) => s + e.dureeMin, 0) };
}
