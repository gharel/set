// Base locale (ADR 0003) : tout reste sur l’appareil. Toute nouvelle table passe par une nouvelle version.
import Dexie, { type EntityTable } from 'dexie';
import type { Depart, Essai, IdExercice, Logiciel, Materiel, Notation } from '@/domaine/types';

export interface Reglages {
  id: 'reglages';
  premierLancementFait: boolean;
  logiciel: Logiciel | null;
  materiel: Materiel | null;
  /** Modèle du contrôleur, en texte libre (facultatif). */
  modeleControleur: string;
  depart: Depart | null;
  notation: Notation;
  /** Aides visuelles par défaut en mix libre (formes d’onde, grille, BPM). */
  aidesVisuelles: boolean;
  modeCasque: 'melange' | 'split';
  /** Part du cue dans le casque en mode mélange : 0 = master seul, 1 = cue seul. */
  melangeCue: number;
  /** Volume master, 0 à 1. */
  volumeMaster: number;
  /** Courbe du crossfader : douce (puissance constante) ou franche (coupe nette). */
  courbeCrossfader: 'douce' | 'franche';
  /** Latence mesurée (ms), retirée des taps. */
  latenceMs: number;
  plagePitch: 8 | 16 | 50;
  /** Nudge en fraction (0.04 = 4 %). */
  forceNudge: number;
  reperesPhrase: boolean;
  /** Seuils réglés par l’utilisateur, par exercice et par clé (voir src/domaine/exercices/seuils.ts). */
  seuils: Partial<Record<IdExercice, Record<string, number>>>;
  derniereSauvegarde: number | null;
  rappelSauvegardeVu: number | null;
}

export const REGLAGES_DEFAUT: Reglages = {
  id: 'reglages',
  premierLancementFait: false,
  logiciel: null,
  materiel: null,
  modeleControleur: '',
  depart: null,
  notation: 'camelot',
  aidesVisuelles: true,
  modeCasque: 'melange',
  melangeCue: 0.5,
  volumeMaster: 0.8,
  courbeCrossfader: 'douce',
  latenceMs: 0,
  plagePitch: 8,
  forceNudge: 0.04,
  reperesPhrase: true,
  seuils: {},
  derniereSauvegarde: null,
  rappelSauvegardeVu: null,
};

/** État d’une leçon (spec 001). Absente de la table = à faire. */
export interface EtatLecon {
  id: string;
  ouverteLe: number;
  quizReussi: boolean;
  exerciceBon: boolean;
  /** « Je sais déjà » : faite sans quiz ni exercice. */
  marqueeFaite: boolean;
  faiteLe: number | null;
  /** Étapes cochées dans les onglets logiciels : « serato:2 », « rekordbox:0 ». */
  etapes: string[];
}

/** Une séance du journal (spec 008) : automatique (leçon, exercice, mix libre, séance du jour) ou saisie. */
export interface Seance {
  id?: number;
  date: number;
  dureeMin: number;
  type: 'auto' | 'saisie';
  origine: 'lecon' | 'exercice' | 'mix-libre' | 'seance-du-jour' | 'logiciel';
  /** Libellés courts : « Leçon 2.3 », « Caler le tempo (moyen) », « Pistes 03 et 07 ». */
  themes: string[];
  logiciel?: Logiciel;
  note?: string;
}

/** Un mix enregistré dans son logiciel et auto-évalué (spec 008). */
export interface Mix {
  id?: number;
  date: number;
  titre: string;
  dureeMin: number;
  logiciel: Logiciel | null;
  morceaux: string;
  /** Où est le fichier audio (on ne le stocke pas). */
  emplacement: string;
  /** Six critères notés de 1 à 4 : calage, phrasé, niveaux, basses, sélection, énergie. */
  notes: Record<'calage' | 'phrase' | 'niveaux' | 'basses' | 'selection' | 'energie', number>;
  aTravailler: string;
}

/** Un morceau d’un set à préparer (spec 007). */
export interface Morceau {
  titre: string;
  artiste: string;
  bpm: number;
  /** Tonalité en 1A-12B (« 8A »), vide si inconnue. */
  tonalite: string;
  /** Énergie de 1 à 10. */
  energie: number;
  dureeS: number;
  /** Emplacement du fichier (attribut Location d’un XML rekordbox), pour l’export M3U8 ; absent si saisi à la main. */
  emplacement?: string;
}

export interface SetPrepare {
  id?: number;
  nom: string;
  modifieLe: number;
  courbe: 'montee' | 'plateau' | 'montee-descente' | 'libre';
  /** Durée visée en minutes (facultative). */
  dureeViseeMin?: number;
  /** Heure de début « 22:30 » (facultative), pour l’heure de fin. */
  heureDebut?: string;
  morceaux: Morceau[];
}

/** Formes d’onde calculées (spec 002), gardées par graine et version du moteur. */
export interface FormeOnde {
  cle: string;
  donnees: Float32Array;
}

export class BaseSet extends Dexie {
  reglages!: EntityTable<Reglages, 'id'>;
  lecons!: EntityTable<EtatLecon, 'id'>;
  essais!: EntityTable<Essai, 'id'>;
  seances!: EntityTable<Seance, 'id'>;
  mixes!: EntityTable<Mix, 'id'>;
  sets!: EntityTable<SetPrepare, 'id'>;
  formes!: EntityTable<FormeOnde, 'cle'>;

  constructor(nom = 'set') {
    super(nom);
    this.version(1).stores({
      reglages: 'id',
      lecons: 'id',
      essais: '++id, exercice, date',
      seances: '++id, date',
      mixes: '++id, date',
      sets: '++id, modifieLe',
      formes: 'cle',
    });
  }
}

export const db = new BaseSet();

export async function lireReglages(): Promise<Reglages> {
  const r = await db.reglages.get('reglages');
  return { ...REGLAGES_DEFAUT, ...r };
}

export async function ecrireReglages(modif: Partial<Reglages>): Promise<void> {
  const r = await lireReglages();
  await db.reglages.put({ ...r, ...modif, id: 'reglages' });
}
