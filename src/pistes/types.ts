// Types des pistes générées (spec 002) : définition d’une piste, structure, événements, réglages de son.
import type { Genre, Tonalite } from '@/domaine/types';

/** Ce qui définit une piste : même définition et même version du moteur = même piste, note pour note. */
export interface DefPiste {
  /** Numéro dans le catalogue (1 à 24) ; 0 pour une piste hors catalogue (exercice). */
  numero: number;
  graine: number;
  genre: Genre;
  /** Tempo d’origine en BPM. */
  bpm: number;
  tonalite: Tonalite;
}

export type TypeSection = 'intro' | 'groove' | 'breakdown' | 'montee' | 'drop' | 'outro';

/** Une section, en temps : [debut, fin[. Les sections se suivent et couvrent toute la piste. */
export interface Section {
  type: TypeSection;
  debut: number;
  fin: number;
}

export type Instrument =
  | 'grosseCaisse'
  | 'clap'
  | 'caisseClaire'
  | 'charlestonFerme'
  | 'charlestonOuvert'
  | 'rimshot'
  | 'shaker'
  | 'conga'
  | 'basse'
  | 'accord'
  | 'nappe'
  | 'lead'
  | 'cymbale'
  | 'montee';

/** Un coup ou une note, daté en temps depuis le début de la piste. */
export interface Evenement {
  instrument: Instrument;
  /** Début, en temps (beats). */
  temps: number;
  /** Durée tenue, en temps (les sons percussifs ont leur propre déclin). */
  duree: number;
  /** Vélocité de 0 à 1. */
  velocite: number;
  /** Hauteurs MIDI (une pour la basse et le lead, plusieurs pour les accords et la nappe). */
  notes?: readonly number[];
  /** Variante de son : ouverture du filtre de la basse (0 à 2), conga aiguë (0) ou grave (1). */
  variante?: number;
  /** Repère audible de début de phrase (cymbale, roulement, montée de bruit), coupé par le réglage « Repères de phrase ». */
  repere?: boolean;
}

export type TimbreBasse = 'ronde' | 'orgue' | 'roulante' | 'sale' | 'sub';
export type TimbreAccord = 'piano' | 'orgue' | 'scie' | 'supersaw';
export type TimbreLead = 'supersaw' | 'carre';

/** Réglages de son tirés du genre et de la graine (la synthèse en dépend seule). */
export interface Timbre {
  grosseCaisse: {
    /** Fréquence finale (Hz) et fréquence d’attaque (Hz). */
    frequence: number;
    attaque: number;
    /** Constante de déclin du corps (s). */
    declin: number;
    /** Part du clic (0 à 1) et de la saturation (0 à 1). */
    clic: number;
    saturation: number;
  };
  clap: { ton: number; queue: number };
  charleston: { ton: number; declinFerme: number; declinOuvert: number };
  basse: { type: TimbreBasse; coupure: number; resonance: number };
  accord: { type: TimbreAccord; coupure: number };
  nappe: { coupure: number; desaccord: number };
  lead: { type: TimbreLead } | null;
  /** Retard des doubles croches impaires, en fraction de double croche (0 = droit). */
  swing: number;
  /** Part de réverbération (0 à 1). */
  reverbe: number;
}

/** Une piste générée : pure donnée, sans audio. */
export interface Piste {
  def: DefPiste;
  /** Longueur en temps (multiple de 32). */
  totalTemps: number;
  sections: Section[];
  /** Triés par temps croissant. */
  evenements: Evenement[];
  timbre: Timbre;
}
