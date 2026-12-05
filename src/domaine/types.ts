// Types partagés par le moteur, le domaine, le contenu et les écrans. Toute modification se fait ici, une seule fois.

export type Voie = 'A' | 'B';
export const VOIES: readonly Voie[] = ['A', 'B'];

/** Genres dont la fourchette de tempo est sourcée (docs/LOGICIELS.md § D1, spec 002). */
export type Genre = 'deep' | 'house' | 'tech' | 'electro' | 'bigroom';

/** Tonalité en notation 1A-12B : num de 1 à 12, A = mineur, B = majeur. */
export interface Tonalite {
  num: number;
  lettre: 'A' | 'B';
}
export type Notation = 'camelot' | 'openkey' | 'classique';

export type Logiciel = 'serato-lite' | 'serato-pro' | 'rekordbox' | 'les-deux';
export type Materiel = 'sans' | 'controleur' | 'club';
/** Point de départ du premier lancement (spec 001) : jamais mixé → 1.1, je cale avec Sync → 2.3, à l’oreille → 3.1. */
export type Depart = 'jamais' | 'sync' | 'oreille';

export type Niveau = 'facile' | 'moyen' | 'difficile';
export const NIVEAUX: readonly Niveau[] = ['facile', 'moyen', 'difficile'];
/** Verdict d’un essai : calé ou réussi, presque, à retravailler (spec 004). */
export type Verdict = 'reussi' | 'presque' | 'retravailler';

export type IdExercice =
  | 'taper'
  | 'phrases'
  | 'plus-vite'
  | 'caler'
  | 'lancer'
  | 'niveaux'
  | 'basses'
  | 'garder'
  | 'compatible'
  | 'transition';

/** Une mesure affichée au bilan : « Écart moyen : 12 ms », avec ce qu’elle veut dire. */
export interface Mesure {
  cle: string;
  libelle: string;
  valeur: number;
  unite: string;
  /** Phrase qui dit ce que la valeur veut dire (« 6 ms : calé, on n’entend qu’un seul kick »). */
  sens?: string;
}

/** Note d’un critère (Transition complète) ou d’un essai entier. */
export interface Critere {
  cle: string;
  libelle: string;
  verdict: Verdict;
  detail: string;
}

/** Un essai terminé (spec 004) : il va dans le journal. */
export interface Essai {
  id?: number;
  exercice: IdExercice;
  niveau: Niveau;
  /** Variante de la Transition complète (longue, boucle, courte, genres). */
  variante?: string;
  date: number;
  graine: number;
  dureeS: number;
  mesures: Mesure[];
  criteres?: Critere[];
  verdict: Verdict;
  /** Valeur de la mesure principale de l’exercice, pour les records et les courbes. */
  principal: number;
  /** Frise de la Transition complète : une ligne par mesure. */
  frise?: LigneFrise[];
}

export interface LigneFrise {
  mesure: number;
  faderA: number;
  faderB: number;
  crossfader: number;
  gravesA: boolean;
  gravesB: boolean;
  /** Décalage A-B en ms quand les deux s’entendent, sinon null. */
  decalageMs: number | null;
}

// --- Démonstrations (spec 002) : petits scénarios joués dans le lecteur compact des leçons. ---

export type Bande = 'graves' | 'mediums' | 'aigus';

export type ActionDemo =
  | { temps: number; action: 'lire' | 'pause' | 'sortirBoucle' | 'sync'; voie: Voie; libelle?: string }
  | { temps: number; action: 'pitch'; voie: Voie; valeur: number; libelle?: string } // pitch en fraction (0.02 = +2 %)
  | { temps: number; action: 'keylock' | 'cueCasque'; voie: Voie; valeur: boolean; libelle?: string }
  | { temps: number; action: 'gain'; voie: Voie; valeur: number; libelle?: string } // dB
  | { temps: number; action: 'eq'; voie: Voie; bande: Bande; valeur: number; libelle?: string } // dB, -Infinity = coupé
  | { temps: number; action: 'filtre'; voie: Voie; valeur: number; libelle?: string } // -1 passe-bas … 0 neutre … 1 passe-haut
  | { temps: number; action: 'fader'; voie: Voie; valeur: number; libelle?: string } // 0 à 1
  | { temps: number; action: 'crossfader'; valeur: number; libelle?: string } // -1 (A) à 1 (B)
  | { temps: number; action: 'boucle'; voie: Voie; valeur: number; libelle?: string } // longueur en temps
  | { temps: number; action: 'decaler'; voie: Voie; valeur: number; libelle?: string } // décalage de phase en ms
  | { temps: number; action: 'echo'; voie: Voie; valeur: number; libelle?: string } // effet préparé : echo d’une durée en temps
  | { temps: number; action: 'texte'; libelle: string }
  | { temps: number; action: 'clic'; aigu?: boolean; libelle?: string }; // tap montré par Set (aigu sur le 1)

export interface Demo {
  titre: string;
  /** Ce qu’il faut écouter, en une ou deux phrases. */
  description: string;
  /** Numéros de pistes du catalogue (1 à 24) chargées sur A et B. */
  pistes: { A?: number; B?: number };
  /** Point de départ dans chaque piste, en temps (par défaut 0). */
  departs?: { A?: number; B?: number };
  /** Pitch de départ (fraction) de chaque platine. */
  pitchs?: { A?: number; B?: number };
  /** Repères de phrase audibles (par défaut oui). */
  reperesPhrase?: boolean;
  /** Actions datées en temps musicaux de la platine A (ou de B si A est absente). */
  actions: ActionDemo[];
  /** Durée totale en temps. */
  dureeTemps: number;
}
