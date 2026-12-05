// Générateur de pistes (spec 002) : structure en phrases de 8 mesures, motifs de genre, variations tirées de la graine.
// Fonction pure : même définition = mêmes événements, note pour note.
import type { Genre } from '@/domaine/types';
import { choisir, entre, hasard, reel } from '@/domaine/hasard';
import { gammeDe, modulo, toniqueDe } from './tonalites';
import type { DefPiste, Evenement, Instrument, Piste, Section, Timbre, TypeSection } from './types';

/** Version du générateur : à augmenter dès qu’un changement modifie les événements ou le son (clé du cache des formes d’onde). */
export const VERSION_GENERATEUR = 1;

export const TEMPS_PAR_MESURE = 4;
export const TEMPS_PAR_PHRASE = 32;
/** Pas de la grille des motifs : la double croche (1/4 de temps). */
const PAS = 0.25;

// ---------------------------------------------------------------------------------------------
// Structure

type Bloc = 'intro' | 'groove1' | 'breakdown' | 'montee' | 'drop' | 'groove2' | 'outro';

const PLANS: Record<Genre, Record<Exclude<Bloc, 'montee'>, readonly number[]>> = {
  deep: { intro: [2, 4], groove1: [3, 4], breakdown: [1, 2], drop: [2, 3], groove2: [2, 3], outro: [2, 4] },
  house: { intro: [2, 4], groove1: [2, 3, 4], breakdown: [1, 2], drop: [3, 4], groove2: [1, 2], outro: [2, 4] },
  tech: { intro: [4], groove1: [3, 4], breakdown: [1], drop: [3, 4], groove2: [2, 3], outro: [4] },
  electro: { intro: [2, 4], groove1: [2, 3], breakdown: [1, 2], drop: [3, 4], groove2: [1, 2], outro: [2, 4] },
  bigroom: { intro: [2, 4], groove1: [2], breakdown: [2], drop: [3, 4], groove2: [1, 2], outro: [2, 4] },
};

const ORDRE_BLOCS: readonly Bloc[] = ['intro', 'groove1', 'breakdown', 'montee', 'drop', 'groove2', 'outro'];
const TYPE_BLOC: Record<Bloc, TypeSection> = {
  intro: 'intro',
  groove1: 'groove',
  breakdown: 'breakdown',
  montee: 'montee',
  drop: 'drop',
  groove2: 'groove',
  outro: 'outro',
};

/** Nombre de phrases par bloc, pour une durée de 4 à 7 min au tempo d’origine. */
function planifierStructure(def: DefPiste, alea: () => number): Record<Bloc, number> {
  const p = PLANS[def.genre];
  const plan: Record<Bloc, number> = {
    intro: choisir(alea, p.intro),
    groove1: choisir(alea, p.groove1),
    breakdown: choisir(alea, p.breakdown),
    montee: 1,
    drop: choisir(alea, p.drop),
    groove2: choisir(alea, p.groove2),
    outro: choisir(alea, p.outro),
  };
  // 4 min = 4 × bpm temps ; 7 min = 7 × bpm temps.
  const minPhrases = Math.ceil((4 * def.bpm) / TEMPS_PAR_PHRASE);
  const maxPhrases = Math.floor((7 * def.bpm) / TEMPS_PAR_PHRASE);
  const extensibles: readonly Bloc[] = ['groove1', 'drop', 'groove2'];
  const total = () => ORDRE_BLOCS.reduce((s, b) => s + plan[b], 0);
  let i = 0;
  while (total() < minPhrases) plan[extensibles[i++ % 3]] += 1;
  i = 0;
  let garde = 0;
  while (total() > maxPhrases && garde++ < 30) {
    const b = extensibles[i++ % 3];
    if (plan[b] > 1) plan[b] -= 1;
  }
  return plan;
}

// ---------------------------------------------------------------------------------------------
// Timbres

function timbreDe(genre: Genre, alea: () => number): Timbre {
  const r = (a: number, b: number) => Math.round(reel(alea, a, b) * 1000) / 1000;
  switch (genre) {
    case 'deep':
      return {
        grosseCaisse: { frequence: r(48, 54), attaque: r(140, 165), declin: r(0.2, 0.24), clic: 0.15, saturation: 0.1 },
        clap: { ton: r(1050, 1300), queue: 0.13 },
        charleston: { ton: 7600, declinFerme: 0.035, declinOuvert: 0.2 },
        basse: { type: 'ronde', coupure: r(300, 360), resonance: 0.15 },
        accord: { type: 'piano', coupure: 2400 },
        nappe: { coupure: r(1200, 1600), desaccord: 9 },
        lead: null,
        swing: r(0.2, 0.3),
        reverbe: 0.32,
      };
    case 'house':
      return {
        grosseCaisse: { frequence: r(50, 56), attaque: r(165, 190), declin: r(0.17, 0.2), clic: 0.25, saturation: 0.2 },
        clap: { ton: r(1250, 1500), queue: 0.1 },
        charleston: { ton: 8200, declinFerme: 0.03, declinOuvert: 0.24 },
        basse: { type: 'orgue', coupure: r(380, 460), resonance: 0.3 },
        accord: { type: choisir(alea, ['orgue', 'piano', 'scie'] as const), coupure: 2600 },
        nappe: { coupure: r(1500, 2000), desaccord: 10 },
        lead: null,
        swing: r(0.1, 0.18),
        reverbe: 0.24,
      };
    case 'tech':
      return {
        grosseCaisse: { frequence: r(52, 58), attaque: r(185, 220), declin: r(0.13, 0.16), clic: 0.35, saturation: 0.3 },
        clap: { ton: r(1500, 1800), queue: 0.08 },
        charleston: { ton: 9000, declinFerme: 0.025, declinOuvert: 0.2 },
        basse: { type: 'roulante', coupure: r(520, 680), resonance: 0.55 },
        accord: { type: 'scie', coupure: 2800 },
        nappe: { coupure: r(1400, 1800), desaccord: 8 },
        lead: null,
        swing: r(0.04, 0.1),
        reverbe: 0.18,
      };
    case 'electro':
      return {
        grosseCaisse: { frequence: r(50, 55), attaque: r(200, 230), declin: r(0.15, 0.17), clic: 0.4, saturation: 0.5 },
        clap: { ton: r(1400, 1650), queue: 0.1 },
        charleston: { ton: 9000, declinFerme: 0.03, declinOuvert: 0.24 },
        basse: { type: 'sale', coupure: r(700, 900), resonance: 0.4 },
        accord: { type: 'supersaw', coupure: 4200 },
        nappe: { coupure: r(2000, 2400), desaccord: 12 },
        lead: { type: choisir(alea, ['carre', 'supersaw'] as const) },
        swing: 0,
        reverbe: 0.2,
      };
    case 'bigroom':
      return {
        grosseCaisse: { frequence: r(46, 52), attaque: r(220, 260), declin: r(0.22, 0.26), clic: 0.45, saturation: 0.65 },
        clap: { ton: r(1200, 1400), queue: 0.14 },
        charleston: { ton: 8500, declinFerme: 0.03, declinOuvert: 0.25 },
        basse: { type: 'sub', coupure: 300, resonance: 0.1 },
        accord: { type: 'supersaw', coupure: 5000 },
        nappe: { coupure: r(2200, 2600), desaccord: 14 },
        lead: { type: 'supersaw' },
        swing: 0,
        reverbe: 0.3,
      };
  }
}

// ---------------------------------------------------------------------------------------------
// Motifs (16 doubles croches par mesure ; 0 = silence, sinon vélocité)

type Motif16 = readonly number[];
const repeter4 = (temps: readonly number[]): Motif16 => [...temps, ...temps, ...temps, ...temps];

const CHARLESTON_FERME: Record<Genre, readonly [Motif16, Motif16]> = {
  deep: [repeter4([0.22, 0, 0, 0.3]), repeter4([0, 0.18, 0, 0.3])],
  house: [repeter4([0.35, 0.18, 0, 0.25]), repeter4([0.3, 0, 0, 0.26])],
  tech: [repeter4([0.42, 0.22, 0, 0.3]), repeter4([0.4, 0.3, 0, 0.34])],
  electro: [repeter4([0.38, 0.2, 0, 0.26]), repeter4([0.4, 0, 0, 0.3])],
  bigroom: [repeter4([0.3, 0, 0, 0]), repeter4([0.3, 0, 0, 0.2])],
};
const VELOCITE_OUVERT: Record<Genre, number> = { deep: 0.36, house: 0.48, tech: 0.45, electro: 0.5, bigroom: 0.55 };

interface VoixPerc {
  instrument: Instrument;
  motif: Motif16;
  /** Variante par pas (conga aiguë 0, grave 1). */
  variantes?: readonly number[];
}

const PERCUSSIONS: Record<Genre, readonly VoixPerc[]> = {
  deep: [
    { instrument: 'conga', motif: [0, 0, 0, 0.32, 0, 0, 0.36, 0, 0, 0.28, 0, 0, 0, 0, 0.34, 0], variantes: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0] },
    { instrument: 'rimshot', motif: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.28, 0, 0, 0, 0] },
    { instrument: 'shaker', motif: repeter4([0.14, 0.07, 0.18, 0.07]) },
  ],
  house: [
    { instrument: 'conga', motif: [0, 0, 0.3, 0, 0, 0, 0, 0.34, 0, 0, 0.3, 0, 0, 0.3, 0, 0], variantes: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0] },
    { instrument: 'rimshot', motif: [0, 0, 0, 0, 0, 0, 0, 0.26, 0, 0, 0, 0, 0, 0, 0, 0.24] },
    { instrument: 'shaker', motif: repeter4([0.12, 0.06, 0.16, 0.06]) },
  ],
  tech: [
    { instrument: 'rimshot', motif: [0, 0, 0, 0.38, 0, 0, 0, 0, 0, 0, 0.34, 0, 0, 0, 0, 0] },
    { instrument: 'rimshot', motif: [0, 0, 0, 0, 0, 0, 0, 0.36, 0, 0, 0, 0, 0, 0.3, 0, 0] },
    { instrument: 'shaker', motif: repeter4([0.18, 0.09, 0.22, 0.09]) },
    { instrument: 'conga', motif: [0, 0, 0, 0, 0, 0.3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3], variantes: repeter4([1, 1, 1, 1]) },
  ],
  electro: [
    { instrument: 'rimshot', motif: [0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0, 0, 0, 0, 0, 0.3, 0] },
    { instrument: 'shaker', motif: repeter4([0.1, 0, 0.14, 0]) },
  ],
  bigroom: [{ instrument: 'rimshot', motif: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.26, 0, 0, 0, 0] }],
};

/** [pas, durée en pas, ton (0 fondamentale, 1 quinte, 2 octave), vélocité] */
type NoteBasse = readonly [number, number, number, number];
const BASSES: Record<Genre, readonly (readonly NoteBasse[])[]> = {
  deep: [
    [[2, 3, 0, 0.9], [7, 2, 0, 0.75], [10, 3, 2, 0.8], [14, 2, 0, 0.78]],
    [[3, 3, 0, 0.88], [10, 2, 0, 0.8], [14, 2, 1, 0.75]],
  ],
  house: [
    [[2, 2, 0, 0.95], [6, 2, 0, 0.9], [10, 2, 0, 0.95], [14, 2, 0, 0.9]],
    [[2, 1, 0, 0.95], [3, 1, 2, 0.7], [6, 2, 0, 0.9], [10, 1, 0, 0.95], [11, 1, 2, 0.7], [14, 2, 0, 0.9]],
  ],
  tech: [
    [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15].map((s): NoteBasse => [s, 1, s === 15 ? 2 : 0, s % 4 === 2 ? 1 : 0.68]),
    [[2, 1, 0, 1], [3, 1, 0, 0.7], [6, 1, 0, 1], [7, 1, 2, 0.7], [10, 1, 0, 1], [11, 1, 0, 0.7], [14, 1, 0, 1], [15, 1, 1, 0.7]],
  ],
  electro: [
    [[2, 1, 0, 1], [3, 1, 0, 0.8], [6, 1, 0, 1], [7, 1, 0, 0.8], [10, 1, 0, 1], [11, 1, 2, 0.8], [14, 1, 0, 1], [15, 1, 1, 0.8]],
    [[2, 2, 0, 1], [6, 2, 0, 1], [9, 1, 2, 0.8], [10, 2, 0, 1], [14, 2, 1, 0.9]],
  ],
  bigroom: [[[2, 2, 0, 1], [6, 2, 0, 1], [10, 2, 0, 1], [14, 2, 0, 1]]],
};

/** [pas, durée en pas, vélocité] */
type CoupAccord = readonly [number, number, number];
const ACCORDS: Record<Genre, readonly (readonly CoupAccord[])[]> = {
  deep: [
    [[3, 2, 0.8], [6, 2, 0.72], [11, 2, 0.78]],
    [[0, 3, 0.85], [6, 2, 0.72]],
    [[0, 6, 0.8], [10, 4, 0.68]],
  ],
  house: [
    [[2, 1, 0.8], [6, 1, 0.75], [10, 1, 0.8], [14, 1, 0.75]],
    [[3, 2, 0.8], [6, 2, 0.75], [11, 2, 0.8]],
    [[0, 3, 0.85], [6, 2, 0.75]],
  ],
  tech: [[[6, 1, 0.75]], [[3, 1, 0.7], [14, 1, 0.62]]],
  electro: [[[2, 1, 0.75], [6, 1, 0.7], [10, 1, 0.75], [14, 1, 0.7]]],
  bigroom: [[[2, 1, 0.8], [6, 1, 0.75], [10, 1, 0.8], [14, 1, 0.75]]],
};

/** Suites d’accords en degrés de la gamme (0 = tonique). */
const PROGRESSIONS_MINEUR: readonly (readonly number[])[] = [
  [0, 5, 2, 6],
  [0, 3, 6, 2],
  [0, 6, 5, 6],
  [0, 3, 0, 4],
  [0, 0, 3, 3],
];
const PROGRESSIONS_MAJEUR: readonly (readonly number[])[] = [
  [0, 4, 5, 3],
  [0, 3, 5, 4],
  [1, 4, 0, 0],
  [5, 3, 0, 4],
  [0, 0, 3, 3],
];

// ---------------------------------------------------------------------------------------------
// Couches actives par section

interface Couches {
  kick: boolean;
  clap: boolean;
  caisseClaire: boolean;
  ferme: boolean;
  ouvert: boolean;
  perc: boolean;
  basse: boolean;
  accord: boolean;
  nappe: boolean;
  lead: boolean;
}

function couchesDe(bloc: Bloc, i: number, n: number, genre: Genre): Couches {
  const aucune: Couches = {
    kick: false,
    clap: false,
    caisseClaire: false,
    ferme: false,
    ouvert: false,
    perc: false,
    basse: false,
    accord: false,
    nappe: false,
    lead: false,
  };
  const melodique = genre === 'electro' || genre === 'bigroom';
  const doux = genre === 'deep' || genre === 'house';
  switch (bloc) {
    case 'intro':
      return {
        ...aucune,
        kick: true,
        ferme: true,
        ouvert: i >= 1,
        clap: n === 4 ? i >= 2 : i >= 1,
        perc: n === 4 ? i >= 2 : i >= 1,
      };
    case 'groove1':
      return {
        ...aucune,
        kick: true,
        clap: true,
        ferme: true,
        ouvert: true,
        perc: true,
        basse: true,
        accord: i >= 1,
        nappe: genre === 'deep' ? i >= 1 : genre === 'house' && i === n - 1,
      };
    case 'breakdown':
      return {
        ...aucune,
        ferme: doux && i === n - 1,
        perc: genre !== 'bigroom' && genre !== 'electro',
        accord: !melodique,
        nappe: true,
        lead: melodique,
      };
    case 'montee':
      return { ...aucune, caisseClaire: true, nappe: true, accord: doux, lead: melodique };
    case 'drop':
      return {
        ...aucune,
        kick: true,
        clap: true,
        caisseClaire: genre === 'bigroom',
        ferme: true,
        ouvert: true,
        perc: true,
        basse: true,
        accord: true,
        nappe: genre === 'deep',
        lead: melodique,
      };
    case 'groove2':
      return {
        ...aucune,
        kick: true,
        clap: true,
        ferme: true,
        ouvert: true,
        perc: true,
        basse: true,
        accord: genre === 'tech' ? i % 2 === 0 : true,
        nappe: genre === 'deep',
      };
    case 'outro':
      return {
        ...aucune,
        kick: true,
        ferme: true,
        ouvert: i < n - 1,
        clap: n === 4 ? i < 2 : i < 1,
        perc: n === 4 ? i < 3 : i < 1,
      };
  }
}

// ---------------------------------------------------------------------------------------------
// Harmonie

interface Harmonie {
  /** Pour chaque accord : notes de l’accord (stab), de la nappe, fondamentale et quinte de basse. */
  accords: { stab: number[]; nappe: number[]; basse: number; quinte: number }[];
  /** Durée de chaque accord en temps (4 ou 8). */
  dureeAccord: number;
  /** Notes de la gamme pentatonique pour le lead (MIDI). */
  pentatonique: number[];
}

/** Place chaque classe de hauteur une fois dans la fenêtre [bas, bas + 12[ et trie (accord serré). */
function voicing(classes: readonly number[], bas: number): number[] {
  return [...new Set(classes.map((c) => bas + modulo(c - bas, 12)))].sort((a, b) => a - b);
}

function harmonieDe(def: DefPiste, alea: () => number): Harmonie {
  const tonique = toniqueDe(def.tonalite);
  const gamme = gammeDe(def.tonalite);
  const degre = (d: number) => tonique + gamme[modulo(d, 7)];
  const progression = choisir(alea, def.tonalite.lettre === 'A' ? PROGRESSIONS_MINEUR : PROGRESSIONS_MAJEUR);
  const septieme = def.genre === 'deep' || def.genre === 'house' || def.genre === 'tech';
  const neuvieme = def.genre === 'deep';
  const basBasse = def.genre === 'bigroom' || def.genre === 'deep' ? 28 : 31;
  const accords = progression.map((d) => {
    const classes = [degre(d), degre(d + 2), degre(d + 4)];
    if (septieme) classes.push(degre(d + 6));
    if (neuvieme) classes.push(degre(d + 8));
    const basse = basBasse + modulo(degre(d) - basBasse, 12);
    const quinte = basse + modulo(degre(d + 4) - degre(d), 12);
    return { stab: voicing(classes, 57), nappe: voicing(classes.slice(0, 4), 50), basse, quinte };
  });
  const penta = def.tonalite.lettre === 'A' ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5];
  const pentatonique: number[] = [];
  for (let n = 64; n <= 86; n++) {
    if (penta.some((d) => modulo(degre(d) - n, 12) === 0)) pentatonique.push(n);
  }
  return { accords, dureeAccord: def.genre === 'tech' || def.genre === 'deep' ? 8 : entre(alea, 0, 1) === 0 ? 4 : 8, pentatonique };
}

/** Riff de lead sur 2 mesures : [pas (0 à 31), durée en pas, note]. */
function riffDe(harmonie: Harmonie, genre: Genre, alea: () => number): [number, number, number][] {
  const notes = harmonie.pentatonique.filter((n) => n >= 67 && n <= 81);
  let indice = Math.floor(notes.length / 3);
  const riff: [number, number, number][] = [];
  const densite = genre === 'bigroom' ? 0.45 : 0.62;
  for (let pas = 0; pas < 32; pas += 2) {
    const fort = pas === 0 || pas === 16;
    if (!fort && alea() > densite) continue;
    indice = Math.max(0, Math.min(notes.length - 1, indice + entre(alea, -2, 2)));
    const longue = genre === 'bigroom' ? entre(alea, 1, 3) : entre(alea, 1, 2);
    riff.push([pas, Math.min(longue * 2, 32 - pas), notes[indice]]);
  }
  // Les notes ne se chevauchent pas : chacune s’arrête au plus à la suivante.
  for (let k = 0; k < riff.length - 1; k++) riff[k][1] = Math.min(riff[k][1], riff[k + 1][0] - riff[k][0]);
  return riff;
}

// ---------------------------------------------------------------------------------------------
// Génération

type Remplissage = 'aucun' | 'sansKick' | 'kickDouble' | 'percs';
type Repere = 'cymbale' | 'roulement' | 'montee';

/** Génère une piste complète à partir de sa définition. */
export function genererPiste(def: DefPiste): Piste {
  const aStructure = hasard(def.graine ^ 0x51a7c3e9);
  const aMotifs = hasard(def.graine ^ 0x6b1d2f47);
  const aVariations = hasard(def.graine ^ 0x2c3e8a15);
  const aSon = hasard(def.graine ^ 0x7f4a90d3);

  const plan = planifierStructure(def, aStructure);
  const timbre = timbreDe(def.genre, aSon);
  const harmonie = harmonieDe(def, aMotifs);
  const genre = def.genre;

  // Sections et blocs, phrase par phrase.
  const sections: Section[] = [];
  const phrases: { bloc: Bloc; i: number; n: number }[] = [];
  for (const bloc of ORDRE_BLOCS) {
    const n = plan[bloc];
    if (n <= 0) continue;
    const debut = phrases.length * TEMPS_PAR_PHRASE;
    for (let i = 0; i < n; i++) phrases.push({ bloc, i, n });
    sections.push({ type: TYPE_BLOC[bloc], debut, fin: debut + n * TEMPS_PAR_PHRASE });
  }
  const totalTemps = phrases.length * TEMPS_PAR_PHRASE;

  // Choix propres à la piste.
  const percs = PERCUSSIONS[genre];
  const percsPiste = [percs[0], ...(percs.length > 1 ? [choisir(aMotifs, percs.slice(1))] : [])];
  const basses = BASSES[genre];
  const motifBasse = choisir(aMotifs, basses);
  const motifBasseAlt = choisir(aMotifs, basses);
  const accords = ACCORDS[genre];
  const motifAccord = choisir(aMotifs, accords);
  const motifAccordAlt = choisir(aMotifs, accords);
  const riff = riffDe(harmonie, genre, aMotifs);
  const varianteCharleston = entre(aMotifs, 0, 1);

  const evenements: Evenement[] = [];
  const ajouter = (ev: Evenement) => {
    if (ev.temps >= 0 && ev.temps < totalTemps) evenements.push(ev);
  };
  const swing = (pas: number) => (pas % 2 === 1 ? timbre.swing * PAS : 0);
  const humain = (v: number, ecart = 0.04) => Math.max(0.05, Math.min(1, v + (aVariations() * 2 - 1) * ecart));

  phrases.forEach(({ bloc, i, n }, p) => {
    const debutPhrase = p * TEMPS_PAR_PHRASE;
    const c = couchesDe(bloc, i, n, genre);
    const rythmique = bloc === 'intro' || bloc === 'outro';
    // Variations de phrase : les deux motifs de charleston alternent, le reste est tiré.
    const motifFerme = CHARLESTON_FERME[genre][(varianteCharleston + p) % 2];
    const remplissage: Remplissage = rythmique
      ? aVariations() < 0.4
        ? 'percs'
        : 'aucun'
      : choisir(aVariations, ['aucun', 'aucun', 'sansKick', 'kickDouble', 'percs'] as const);
    const ouverture =
      bloc === 'drop' ? (i % 2 === 0 ? 2 : entre(aVariations, 1, 2)) : bloc === 'groove1' ? Math.min(2, i) : entre(aVariations, 0, 1);
    const basseAlt = aVariations() < 0.3;
    const accordAlt = aVariations() < 0.35;
    const percAbsente = !rythmique && aVariations() < 0.15;

    for (let mesure = 0; mesure < 8; mesure++) {
      const debutMesure = debutPhrase + mesure * TEMPS_PAR_MESURE;
      const derniere = mesure === 7;
      const indiceAccord = Math.floor(((mesure * TEMPS_PAR_MESURE) % (harmonie.dureeAccord * 4)) / harmonie.dureeAccord);
      const accord = harmonie.accords[indiceAccord];

      for (let pas = 0; pas < 16; pas++) {
        const t = debutMesure + pas * PAS;
        const ts = t + swing(pas);
        const finDeMesure = derniere && pas >= 8;

        // Grosse caisse : quatre temps.
        if (c.kick && pas % 4 === 0) {
          const coupee = derniere && remplissage === 'sansKick' && pas >= 8;
          if (!coupee) ajouter({ instrument: 'grosseCaisse', temps: t, duree: 1, velocite: pas === 0 ? 1 : 0.96 });
        }
        if (c.kick && derniere && remplissage === 'kickDouble' && pas === 14) {
          ajouter({ instrument: 'grosseCaisse', temps: t, duree: 0.5, velocite: 0.55 });
        }
        // Clap (et caisse claire superposée en big room) sur 2 et 4.
        if (c.clap && (pas === 4 || pas === 12)) ajouter({ instrument: 'clap', temps: t, duree: 1, velocite: humain(0.9, 0.03) });
        if (c.caisseClaire && bloc === 'drop' && (pas === 4 || pas === 12)) {
          ajouter({ instrument: 'caisseClaire', temps: t, duree: 1, velocite: 0.5 });
        }
        // Charlestons : ouvert sur les contretemps, fermé ailleurs.
        const contretemps = pas % 4 === 2;
        if (c.ouvert && contretemps) {
          ajouter({ instrument: 'charlestonOuvert', temps: ts, duree: 0.5, velocite: humain(VELOCITE_OUVERT[genre]) });
        } else if (c.ferme) {
          const v = contretemps ? 0.4 : motifFerme[pas];
          if (v > 0) ajouter({ instrument: 'charlestonFerme', temps: ts, duree: 0.25, velocite: humain(v) });
        }
        // Percussions.
        if (c.perc && !percAbsente) {
          for (const voix of percsPiste) {
            const v = voix.motif[pas];
            if (v > 0) {
              ajouter({ instrument: voix.instrument, temps: ts, duree: 0.25, velocite: humain(v), variante: voix.variantes?.[pas] ?? 0 });
            }
          }
        }
        if (finDeMesure && remplissage === 'percs' && pas >= 12 && (c.perc || c.kick)) {
          ajouter({ instrument: 'conga', temps: ts, duree: 0.25, velocite: 0.3 + (pas - 12) * 0.06, variante: pas % 2 });
        }
        // Basse.
        if (c.basse) {
          for (const [s, d, ton, v] of basseAlt ? motifBasseAlt : motifBasse) {
            if (s !== pas) continue;
            const note = ton === 2 ? accord.basse + 12 : ton === 1 ? accord.quinte : accord.basse;
            ajouter({ instrument: 'basse', temps: ts, duree: d * PAS, velocite: v, notes: [note], variante: ouverture });
          }
        }
        // Accords (stabs).
        if (c.accord) {
          const motif = accordAlt ? motifAccordAlt : motifAccord;
          const legere = genre === 'tech' && mesure % 2 === 1;
          for (const [s, d, v] of motif) {
            if (s !== pas || legere) continue;
            ajouter({ instrument: 'accord', temps: ts, duree: d * PAS, velocite: bloc === 'breakdown' ? v * 0.85 : v, notes: accord.stab });
          }
        }
        // Nappe : un accord tenu par accord de la suite.
        if (c.nappe && pas === 0 && (mesure * TEMPS_PAR_MESURE) % harmonie.dureeAccord === 0) {
          ajouter({ instrument: 'nappe', temps: t, duree: harmonie.dureeAccord, velocite: bloc === 'drop' ? 0.55 : 0.75, notes: accord.nappe });
        }
        // Lead : riff de 2 mesures, varié sur la dernière répétition de la phrase.
        if (c.lead) {
          const pasRiff = (mesure % 2) * 16 + pas;
          for (const [s, d, note] of riff) {
            if (s !== pasRiff) continue;
            const variee = mesure >= 6 && s >= 24 && aVariations() < 0.5;
            const hauteur = variee ? (harmonie.pentatonique.find((x) => x > note) ?? note) : note;
            const v = bloc === 'drop' ? 0.85 : bloc === 'montee' ? 0.5 + mesure * 0.05 : 0.6;
            ajouter({ instrument: 'lead', temps: t, duree: d * PAS, velocite: v, notes: [hauteur] });
          }
        }
      }

      // Montée : roulement de caisse claire de plus en plus serré et montée de bruit sur les 4 dernières mesures.
      if (bloc === 'montee') {
        const division = mesure < 4 ? 1 : mesure < 6 ? 0.5 : 0.25;
        for (let x = 0; x < TEMPS_PAR_MESURE; x += division) {
          const progres = (mesure * TEMPS_PAR_MESURE + x) / TEMPS_PAR_PHRASE;
          ajouter({ instrument: 'caisseClaire', temps: debutMesure + x, duree: division, velocite: 0.3 + 0.65 * progres });
        }
        if (mesure === 4) ajouter({ instrument: 'montee', temps: debutMesure, duree: 16, velocite: 0.85 });
      }
    }

    // Repère de début de phrase (coupable) : cymbale sur le 1, roulement ou montée de bruit juste avant.
    const precedent = p > 0 ? phrases[p - 1].bloc : null;
    const repere: Repere =
      p === 0 || precedent === 'montee' ? 'cymbale' : choisir(aVariations, ['cymbale', 'cymbale', 'roulement', 'montee'] as const);
    if (repere === 'cymbale') {
      ajouter({ instrument: 'cymbale', temps: debutPhrase, duree: 8, velocite: 0.75, repere: true });
    } else if (repere === 'roulement') {
      const pas = [-2, -1.5, -1, -0.75, -0.5, -0.25];
      pas.forEach((d, k) => {
        ajouter({ instrument: 'caisseClaire', temps: debutPhrase + d, duree: 0.25, velocite: 0.35 + k * 0.09, repere: true });
      });
    } else {
      ajouter({ instrument: 'montee', temps: debutPhrase - 4, duree: 4, velocite: 0.7, repere: true });
    }
  });

  evenements.sort((a, b) => a.temps - b.temps);
  return { def, totalTemps, sections, evenements, timbre };
}

// ---------------------------------------------------------------------------------------------
// Aides de lecture

/** Section qui contient le temps donné (null hors piste). */
export function sectionA(piste: Piste, temps: number): Section | null {
  return piste.sections.find((s) => temps >= s.debut && temps < s.fin) ?? null;
}

/** Durée de la piste au tempo d’origine, en secondes. */
export function dureeSecondes(piste: Piste): number {
  return (piste.totalTemps * 60) / piste.def.bpm;
}

/** Libellés des sections, pour la frise de la fiche piste. */
export const LIBELLES_SECTIONS: Readonly<Record<TypeSection, string>> = {
  intro: 'Intro',
  groove: 'Groove',
  breakdown: 'Breakdown',
  montee: 'Montée',
  drop: 'Drop',
  outro: 'Outro',
};
