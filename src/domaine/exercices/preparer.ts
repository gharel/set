// Préparation d’un essai (spec 004) : tout ce qui est tiré au hasard vient de la graine, pour rejouer l’essai à
// l’identique (même graine, même essai). Aucune dépendance au moteur : les tempos des pistes ne sont pas connus ici,
// les fonctions `pitch…` en bas du fichier font les calculs qui en ont besoin.
//
// Pistes du catalogue (spec 002) : numérotées de 1 à 24 ; 1-4 deep house, 5-10 house, 11-16 tech house,
// 17-21 electro house, 22-24 big room ; les paires 2k-1 / 2k sont compatibles et à moins de 6 % de tempo.
// Positions en temps de la piste (0 = le 1 de la première phrase, une phrase = 32 temps) ; une position négative
// se compte depuis la fin de la piste (−128 = 32 mesures avant la fin).

import type { Genre, IdExercice, Niveau, Voie } from '../types';
import { choisir, entre, hasard, reel } from '../hasard';
import { relation, TONALITES, type Relation } from '../harmonie';
import { fr } from '../format';
import { CATALOGUE, type VarianteTransition } from './catalogue';
import type { PaireTonalites } from './compatible';
import { TEMPS_PAR_PHRASE } from '../tempo';

export type Commande =
  | 'lecture'
  | 'cue'
  | 'hotCues'
  | 'pitch'
  | 'nudge'
  | 'sync'
  | 'keyLock'
  | 'quantize'
  | 'gain'
  | 'egaliseur'
  | 'filtre'
  | 'fader'
  | 'boucles'
  | 'saut'
  | 'preEcoute';

/** Aides visuelles montrées (vrai) ou masquées (faux) pendant l’essai. */
export interface AidesVisuelles {
  formesOnde: boolean;
  grille: boolean;
  bpm: boolean;
  /** Compteur « phrase, mesure, temps ». */
  compteurPhrase: boolean;
  vuMetreA: boolean;
  vuMetreB: boolean;
}

/** Repères de phrase audibles : selon le réglage de l’utilisateur, forcés ou coupés par l’exercice. */
export type ReperesPhrase = 'reglage' | 'actifs' | 'coupes';

export type DetailsEssai =
  | {
      exercice: 'taper';
      /** « tous » : chaque temps ; « un » : seulement le 1. */
      mode: 'tous' | 'un';
      /** Échauffement : la piste joue, les taps ont un retour mais ne comptent pas (environ 5 s). */
      mesuresEchauffement: number;
      /** Décompte « 4, 3, 2, 1 » juste avant les taps notés. */
      mesuresDecompte: number;
      mesuresTaps: number;
      tapsAttendus: number;
    }
  | {
      exercice: 'phrases';
      /** Débuts des 4 phrases à trouver, en temps de la piste. */
      phrasesAttendues: number[];
      /** Difficile : l’écran peut déplacer le départ vers la section la plus répétitive (avec `phrasesSuivantes`). */
      sectionRepetitive: boolean;
    }
  | {
      exercice: 'plus-vite';
      /** Écart du premier essai, en % (l’escalier de plusVite.ts prend la suite). */
      ecartDepartPct: number;
      essais: number;
      mesuresEcoute: number;
      reecoutes: number;
      /** Longueur des boucles, en temps. */
      boucleTemps: number;
      /** Platine la plus rapide à chaque essai, tirée d’avance. */
      plusRapide: Voie[];
    }
  | {
      exercice: 'caler';
      /** Écart de tempo de départ de B par rapport à A, en fraction signée (0.025 = B 2,5 % plus rapide). */
      ecartTempo: number;
      /** B est lancée hors phase de cette fraction de temps (déjà comptée dans `departs.B`). */
      decalagePhaseTemps: number;
      mesuresMesure: number;
      syncPermis: boolean;
    }
  | {
      exercice: 'lancer';
      cible: 'mesure' | 'phrase';
      /** Quantize désactivé (spec 004). */
      quantize: false;
    }
  | {
      exercice: 'niveaux';
      /** Décalage du gain de B, en dB, que l’utilisateur doit compenser. */
      gainDecalageDb: number;
      mesuresMesure: number;
    }
  | {
      exercice: 'basses';
      /** Numéro de la phrase annoncée (1 = la phrase qui commence au temps 0). */
      phraseAnnoncee: number;
      debutPhraseTemps: number;
      mode: 'franche' | 'progressive';
      /** « affichee » : « au début de la phrase 9 » ; « oreille » : « à la prochaine phrase ». */
      annonce: 'affichee' | 'oreille';
    }
  | {
      exercice: 'garder';
      mesures: number;
      /** Pas du pitch de B (0.001 = 0,1 %). */
      pasPitch: number;
      /** Écart de tempo résiduel de B, en fraction signée : B dérive de lui-même. */
      deriveTempo: number;
    }
  | {
      exercice: 'compatible';
      paires: PaireTonalites[];
      /** Difficile : nommer la relation au lieu de dire « ça s’accorde » ou « ça frotte ». */
      nommerRelation: boolean;
      /** Mesures de chaque suite d’accords, jouées l’une après l’autre puis ensemble. */
      mesuresParSuite: number;
    }
  | {
      exercice: 'transition';
      variante: VarianteTransition;
      dureeMinMesures: number;
      dureeMaxMesures: number;
      mesuresBSeule: number;
    };

export interface ConfigEssai {
  exercice: IdExercice;
  niveau: Niveau;
  graine: number;
  /** Variante de la Transition complète (à recopier dans `Essai.variante`). */
  variante?: VarianteTransition;
  consigne: string;
  /** Numéros de pistes du catalogue (1 à 24) chargées sur A et B. */
  pistes: { A?: number; B?: number };
  /** Position de départ de chaque platine, en temps (négatif : depuis la fin de la piste). */
  departs: { A?: number; B?: number };
  /** Décalage de gain de départ, en dB. */
  gainsDb: { A?: number; B?: number };
  aides: AidesVisuelles;
  reperesPhrase: ReperesPhrase;
  /** Commandes permises par platine ; tout le reste est grisé avec la raison. */
  commandes: { A: Commande[]; B: Commande[]; crossfader: boolean };
  details: DetailsEssai;
}

/** Genre d’une piste du catalogue (1 à 24). */
export function genreDePiste(numero: number): Genre {
  if (numero <= 4) return 'deep';
  if (numero <= 10) return 'house';
  if (numero <= 16) return 'tech';
  if (numero <= 21) return 'electro';
  return 'bigroom';
}

/** Débuts des n phrases qui suivent une position (en temps). */
export function phrasesSuivantes(position: number, n = 4): number[] {
  const premiere = Math.floor(position / TEMPS_PAR_PHRASE + 1e-9) * TEMPS_PAR_PHRASE + TEMPS_PAR_PHRASE;
  return Array.from({ length: n }, (_, i) => premiere + i * TEMPS_PAR_PHRASE);
}

const TOUTES = (): AidesVisuelles => ({ formesOnde: true, grille: true, bpm: true, compteurPhrase: true, vuMetreA: true, vuMetreB: true });
const AUCUNE = (): AidesVisuelles => ({ formesOnde: false, grille: false, bpm: false, compteurPhrase: false, vuMetreA: false, vuMetreB: false });
/** Aides du calage : tout en facile, BPM masqué en moyen, tout masqué en difficile (spec 004, « Caler le tempo »). */
function aidesCalage(niveau: Niveau): AidesVisuelles {
  if (niveau === 'facile') return TOUTES();
  if (niveau === 'moyen') return { ...TOUTES(), bpm: false };
  return AUCUNE();
}

const arrondi = (v: number, pas: number) => Math.round(v / pas) * pas;

/** Paire compatible tirée au hasard ; la piste chargée sur A est elle aussi tirée. */
function paire(alea: () => number): { A: number; B: number } {
  const k = entre(alea, 1, 12);
  return alea() < 0.5 ? { A: 2 * k - 1, B: 2 * k } : { A: 2 * k, B: 2 * k - 1 };
}

const signe = (alea: () => number) => (alea() < 0.5 ? -1 : 1);

function melanger<T>(alea: () => number, liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/**
 * Paires de « Compatible ou pas ? » : 5 compatibles (même case, voisine −1, voisine +1, relative, puis une au hasard),
 * 5 incompatibles dont l’écart sur la roue dépend du niveau (choix de l’appli) : 5 ou 6 numéros en facile (frottement
 * net), 3 ou 4 en moyen, 3 à 6 en difficile. L’écart de 2 (« Energy Boost ») n’est jamais tiré : il n’est ni
 * compatible ni franchement incompatible.
 */
function tirerPaires(alea: () => number, niveau: Niveau): PaireTonalites[] {
  const mod12 = (n: number) => ((n - 1 + 12 * 4) % 12) + 1;
  const relationsCompatibles: Relation[] = ['meme', 'voisine', 'voisine', 'relative', choisir(alea, ['meme', 'voisine', 'relative'] as const)];
  const paires: PaireTonalites[] = [];
  relationsCompatibles.forEach((rel, i) => {
    const a = choisir(alea, TONALITES);
    let b = a;
    if (rel === 'voisine') b = { num: mod12(a.num + (i === 1 ? -1 : i === 2 ? 1 : signe(alea))), lettre: a.lettre };
    if (rel === 'relative') b = { num: a.num, lettre: a.lettre === 'A' ? 'B' : 'A' };
    paires.push({ a, b, relation: relation(a, b) });
  });
  const [dMin, dMax] = niveau === 'facile' ? [5, 6] : niveau === 'moyen' ? [3, 4] : [3, 6];
  for (let i = 0; i < 5; i++) {
    const a = choisir(alea, TONALITES);
    const d = entre(alea, dMin, dMax);
    const lettre = alea() < 0.5 ? 'A' : 'B';
    const b = { num: mod12(a.num + signe(alea) * d), lettre } as const;
    paires.push({ a, b, relation: relation(a, b) });
  }
  return melanger(alea, paires);
}

function consigneTransition(variante: VarianteTransition, niveau: Niveau, min: number, max: number): string {
  const duree = min > 0 ? `en ${min} à ${max} mesures` : `en ${max} mesures au plus`;
  const debut =
    variante === 'boucle'
      ? `Prolongez la fin de A avec une boucle et passez à B ${duree}`
      : variante === 'courte'
        ? `Passez de A à B ${duree}, par une coupe, un echo ou le filtre`
        : variante === 'genres'
          ? `Passez de la house de A à l’électro de B ${duree}, en ramenant les tempos l’un vers l’autre`
          : `Passez de A à B ${duree}`;
  const aides = niveau === 'moyen' ? ', BPM masqué' : niveau === 'difficile' ? ', à l’oreille seulement' : '';
  return fr(`${debut}${aides}, puis laissez B jouer seule 8 mesures.`);
}

/**
 * Prépare un essai : pistes, départs, écarts, aides, commandes et consigne, tirés de la graine.
 * `variante` ne sert qu’à la Transition complète (longue par défaut).
 */
export function preparerEssai(id: IdExercice, niveau: Niveau, graine: number, variante: VarianteTransition = 'longue'): ConfigEssai {
  const alea = hasard(graine);
  const base = {
    exercice: id,
    niveau,
    graine,
    consigne: CATALOGUE[id].consignes[niveau],
    gainsDb: {},
    reperesPhrase: 'reglage' as ReperesPhrase,
  };
  const sans = { A: [] as Commande[], B: [] as Commande[], crossfader: false };

  switch (id) {
    case 'taper': {
      const piste = entre(alea, 1, 24);
      const mode = niveau === 'facile' ? 'tous' : 'un';
      return {
        ...base,
        pistes: { A: piste },
        departs: { A: TEMPS_PAR_PHRASE * entre(alea, 1, 4) },
        aides: niveau === 'facile' ? TOUTES() : niveau === 'moyen' ? { ...AUCUNE(), bpm: true } : AUCUNE(),
        reperesPhrase: niveau === 'difficile' ? 'coupes' : 'reglage',
        commandes: sans,
        details: { exercice: 'taper', mode, mesuresEchauffement: 3, mesuresDecompte: 1, mesuresTaps: 4, tapsAttendus: mode === 'tous' ? 16 : 4 },
      };
    }
    case 'phrases': {
      const piste = entre(alea, 1, 24);
      const phrase = entre(alea, 2, 6);
      const depart = TEMPS_PAR_PHRASE * (phrase - 1) + entre(alea, 4, 24); // jamais sur un début de phrase
      return {
        ...base,
        pistes: { A: piste },
        departs: { A: depart },
        aides: { ...AUCUNE(), bpm: niveau === 'facile' },
        reperesPhrase: niveau === 'facile' ? 'actifs' : 'coupes',
        commandes: sans,
        details: { exercice: 'phrases', phrasesAttendues: phrasesSuivantes(depart, 4), sectionRepetitive: niveau === 'difficile' },
      };
    }
    case 'plus-vite': {
      const pistes = paire(alea);
      const depart = TEMPS_PAR_PHRASE * entre(alea, 1, 4);
      const plusRapide = Array.from({ length: 14 }, (): Voie => (alea() < 0.5 ? 'A' : 'B'));
      return {
        ...base,
        pistes,
        departs: { A: depart, B: depart },
        aides: AUCUNE(),
        commandes: sans,
        details: {
          exercice: 'plus-vite',
          ecartDepartPct: 2,
          essais: 14,
          mesuresEcoute: niveau === 'difficile' ? 2 : 4,
          reecoutes: niveau === 'facile' ? 1 : 0,
          boucleTemps: 4,
          plusRapide,
        },
      };
    }
    case 'caler': {
      const pistes = paire(alea);
      const [min, max] = niveau === 'facile' ? [1, 3] : niveau === 'moyen' ? [2, 5] : [3, 8];
      const ecartTempo = arrondi((signe(alea) * reel(alea, min, max)) / 100, 0.0001);
      const decalagePhaseTemps = arrondi(signe(alea) * reel(alea, 0.25, 0.5), 0.01);
      const B: Commande[] = ['pitch', 'nudge', 'preEcoute'];
      if (niveau === 'facile') B.push('sync');
      return {
        ...base,
        pistes,
        departs: { A: 4 * TEMPS_PAR_PHRASE, B: 2 * TEMPS_PAR_PHRASE + decalagePhaseTemps },
        aides: aidesCalage(niveau),
        commandes: { A: ['preEcoute'], B, crossfader: false },
        details: { exercice: 'caler', ecartTempo, decalagePhaseTemps, mesuresMesure: 8, syncPermis: niveau === 'facile' },
      };
    }
    case 'lancer': {
      const pistes = paire(alea);
      const cible = niveau === 'facile' ? 'mesure' : 'phrase';
      const phrase = entre(alea, 2, 4);
      const decalage = cible === 'mesure' ? entre(alea, 5, 27) : entre(alea, 8, 20);
      return {
        ...base,
        pistes,
        departs: { A: TEMPS_PAR_PHRASE * phrase + decalage, B: 0 },
        aides: niveau === 'difficile' ? AUCUNE() : TOUTES(),
        commandes: { A: ['preEcoute'], B: ['lecture', 'cue', 'hotCues', 'preEcoute'], crossfader: false },
        details: { exercice: 'lancer', cible, quantize: false },
      };
    }
    case 'niveaux': {
      const pistes = paire(alea);
      const gainDecalageDb = signe(alea) * entre(alea, 3, 9);
      const aides = niveau === 'facile' ? TOUTES() : niveau === 'moyen' ? { ...TOUTES(), vuMetreB: false } : AUCUNE();
      return {
        ...base,
        pistes,
        departs: { A: 4 * TEMPS_PAR_PHRASE, B: 4 * TEMPS_PAR_PHRASE },
        gainsDb: { B: gainDecalageDb },
        aides,
        commandes: { A: ['preEcoute'], B: ['gain', 'preEcoute'], crossfader: false },
        details: { exercice: 'niveaux', gainDecalageDb, mesuresMesure: 4 },
      };
    }
    case 'basses': {
      const pistes = paire(alea);
      const phraseAnnoncee = entre(alea, 5, 9);
      const debutPhraseTemps = TEMPS_PAR_PHRASE * (phraseAnnoncee - 1);
      // Départ dans la phrase d’avant, au moins 16 temps d’écoute avant la bascule.
      const depart = debutPhraseTemps - TEMPS_PAR_PHRASE + entre(alea, 4, 16);
      const consigne =
        niveau === 'facile'
          ? fr(`Au début de la phrase ${phraseAnnoncee}, coupez les graves de A et ouvrez ceux de B, sur le 1.`)
          : niveau === 'moyen'
            ? fr(`Échangez les graves de A et B au début de la phrase ${phraseAnnoncee}, en une mesure au plus.`)
            : base.consigne;
      return {
        ...base,
        consigne,
        pistes,
        departs: { A: depart, B: depart },
        aides: niveau === 'difficile' ? AUCUNE() : TOUTES(),
        commandes: { A: ['egaliseur'], B: ['egaliseur'], crossfader: false },
        details: {
          exercice: 'basses',
          phraseAnnoncee,
          debutPhraseTemps,
          mode: niveau === 'facile' ? 'franche' : 'progressive',
          annonce: niveau === 'difficile' ? 'oreille' : 'affichee',
        },
      };
    }
    case 'garder': {
      const pistes = paire(alea);
      const [min, max] = niveau === 'facile' ? [0.02, 0.03] : niveau === 'moyen' ? [0.03, 0.04] : [0.04, 0.05];
      const deriveTempo = arrondi((signe(alea) * reel(alea, min, max)) / 100, 0.00001);
      return {
        ...base,
        pistes,
        departs: { A: 4 * TEMPS_PAR_PHRASE, B: 4 * TEMPS_PAR_PHRASE },
        aides: aidesCalage(niveau),
        commandes: { A: ['preEcoute'], B: ['nudge', 'pitch', 'preEcoute'], crossfader: false },
        details: { exercice: 'garder', mesures: 32, pasPitch: 0.001, deriveTempo },
      };
    }
    case 'compatible':
      return {
        ...base,
        pistes: {},
        departs: {},
        aides: AUCUNE(),
        commandes: sans,
        details: { exercice: 'compatible', paires: tirerPaires(alea, niveau), nommerRelation: niveau === 'difficile', mesuresParSuite: 2 },
      };
    case 'transition': {
      const pistes = variante === 'genres' ? { A: entre(alea, 5, 10), B: entre(alea, 17, 21) } : paire(alea);
      const [dureeMinMesures, dureeMaxMesures] = variante === 'courte' ? [0, 8] : [16, 32];
      const toutes: Commande[] = ['lecture', 'cue', 'hotCues', 'pitch', 'nudge', 'keyLock', 'quantize', 'gain', 'egaliseur', 'filtre', 'fader', 'boucles', 'saut', 'preEcoute'];
      return {
        ...base,
        variante,
        consigne: consigneTransition(variante, niveau, dureeMinMesures, dureeMaxMesures),
        pistes,
        departs: { A: variante === 'boucle' ? -4 * TEMPS_PAR_PHRASE : 4 * TEMPS_PAR_PHRASE, B: 0 },
        aides: aidesCalage(niveau),
        commandes: { A: [...toutes], B: [...toutes], crossfader: true },
        details: { exercice: 'transition', variante, dureeMinMesures, dureeMaxMesures, mesuresBSeule: 8 },
      };
    }
  }
}

// --- Calculs qui demandent le tempo d’origine des pistes (connu du générateur, src/pistes) ---------------------

/** Pitch de B pour qu’elle joue au tempo de A (A au tempo d’origine `bpmA` et au pitch `pitchA`). */
export function pitchPourCaler(bpmA: number, bpmB: number, pitchA = 0): number {
  return (bpmA * (1 + pitchA)) / bpmB - 1;
}

/**
 * Pitchs de départ de « Caler le tempo » : B joue à (1 + ecartTempo) fois le tempo de A. Si le pitch de B sortait de
 * la plage (en %), A est décalée elle aussi pour que les deux restent dans la plage.
 */
export function pitchsDeDepart(bpmA: number, bpmB: number, ecartTempo: number, plagePct: number): { A: number; B: number } {
  const limite = plagePct / 100;
  const pitchB = pitchPourCaler(bpmA, bpmB, ecartTempo);
  if (Math.abs(pitchB) <= limite) return { A: 0, B: pitchB };
  const B = Math.sign(pitchB) * (limite - 0.005);
  const A = (bpmB * (1 + B)) / (bpmA * (1 + ecartTempo)) - 1;
  return { A, B };
}

/** Pitchs d’un essai de « Qui va plus vite ? » : la platine lente joue au tempo de A, la rapide `ecart` (fraction) plus vite. */
export function pitchsPlusVite(bpmA: number, bpmB: number, rapide: Voie, ecart: number): { A: number; B: number } {
  const calage = pitchPourCaler(bpmA, bpmB);
  return rapide === 'A' ? { A: ecart, B: calage } : { A: 0, B: pitchPourCaler(bpmA, bpmB, ecart) };
}

/** Pitch de B pour « Garder le calage » : au tempo de A, plus la dérive tirée. */
export function pitchAvecDerive(bpmA: number, bpmB: number, deriveTempo: number): number {
  return pitchPourCaler(bpmA, bpmB, deriveTempo);
}
