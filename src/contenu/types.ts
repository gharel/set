// Types du contenu rédigé (spec 001, spec 005). Un fichier par leçon dans src/contenu/lecons/.
import type { Demo, IdExercice, Niveau } from '@/domaine/types';

export interface Source {
  titre: string;
  url: string;
  /** Date de consultation ou de publication, « 2026-12 » ou « 2026-12-05 ». */
  date?: string;
}

export interface Etape {
  /** Une action, avec le nom exact du bouton tel qu’affiché dans le logiciel (entre « »). */
  texte: string;
  /** Précision facultative : raccourci, emplacement, piège. */
  detail?: string;
}

/** Onglet « Dans Serato DJ » ou « Dans rekordbox » d’une leçon : faits tirés de docs/LOGICIELS.md seulement. */
export interface OngletLogiciel {
  /** Version vérifiée, « Serato DJ Pro 5.2.0 » ou « rekordbox 7.3.0 ». */
  version: string;
  etapes: Etape[];
  /** Remarque facultative : limite de la version gratuite, point non vérifié… */
  remarque?: string;
  sources: Source[];
}

export type TypeQuestion = 'unique' | 'multiple' | 'vrai-faux' | 'ecoute';

export interface Question {
  type: TypeQuestion;
  enonce: string;
  /** Pour vrai-faux : ['Vrai', 'Faux']. */
  choix: string[];
  /** Index des bonnes réponses (une seule pour unique, vrai-faux, ecoute). */
  bonnes: number[];
  /** Correction affichée après la réponse. */
  explication: string;
  /** Pour « écoutez et répondez » : la démonstration à jouer. */
  demo?: Demo;
}

/** Schémas dessinés en SVG par le code (src/ecrans/schemas). */
export type IdSchema =
  | 'grille-temps'
  | 'structure'
  | 'phrase'
  | 'vu-metre'
  | 'pitch-nudge'
  | 'cue-casque'
  | 'hot-cues'
  | 'egaliseur'
  | 'bascule-basses'
  | 'transition-longue'
  | 'boucle'
  | 'crossfader'
  | 'roue'
  | 'courbe-energie'
  | 'controleur';

export interface Lecon {
  /** « 1.1 » à « 4.6 ». */
  id: string;
  niveau: 1 | 2 | 3 | 4;
  lot: 1 | 2;
  titre: string;
  /** Une phrase. */
  objectif: string;
  /** Durée estimée, 5 à 15 min. */
  dureeMin: number;
  /** Notions : paragraphes courts (300 mots au plus en tout). Une ligne qui commence par « - » est une puce. */
  notions: string[];
  schema?: IdSchema;
  demo?: Demo;
  serato?: OngletLogiciel;
  rekordbox?: OngletLogiciel;
  /** Leçon sans étapes dans un logiciel (1.1, 3.6 démonstration…). */
  sansLogiciel?: boolean;
  /** Exercice lié (spec 004) et niveau conseillé ; outil lié pour 4.2 et 4.4, évaluation d’un mix pour 4.5. */
  exercice?: { id: IdExercice; niveau: Niveau; variante?: string; libelle?: string };
  /** Autres exercices liés (2.3 : « Qui va plus vite ? » en plus de « Caler le tempo » ; 3.3 : « Garder le calage »). */
  autresExercices?: { id: IdExercice; niveau: Niveau; variante?: string; libelle?: string }[];
  outil?: 'set' | 'mix' | 'roue' | 'tempo' | 'compteur';
  quiz: Question[];
  erreurs: string[];
  sources: Source[];
}

export interface EntreeLexique {
  terme: string;
  definition: string;
  /** Leçon où le terme est expliqué. */
  lecon?: string;
}

/** Une ligne du tableau des correspondances (spec 005) : case vide = non documenté. */
export interface Correspondance {
  notion: string;
  serato?: string;
  rekordbox?: string;
  /** Leçon qui explique la notion (« 1.2 »). */
  lecon?: string;
  note?: string;
}

/** Un raccourci clavier : touche de Set, puis équivalents documentés. */
export interface Raccourci {
  action: string;
  set: string;
  serato?: string;
  rekordboxP1?: string;
  rekordboxP2?: string;
}
