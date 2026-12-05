// Roue harmonique (spec 006) : les 24 tonalités en notation 1A-12B, leurs conversions, leurs compatibilités,
// l’effet du pitch sans key lock et les accords joués par le bouton « Écouter ».
//
// Sources (docs/LOGICIELS.md) :
// - § D3 : compatibles d’une case = même case, un numéro de plus ou de moins avec la même lettre, même numéro
//   avec l’autre lettre ; « Energy Boost » = +2 avec la même lettre, à utiliser avec modération ; A = mineur,
//   B = majeur ; un demi-ton vaut un rapport de vitesse de 2^(1/12) (« 6 % » est l’arrondi usuel).
// - § B4 : notations affichées par les logiciels (Camelot, Open Key, Musical Key chez Serato ; Classic ou
//   Alphanumeric chez rekordbox). Le format exact de rekordbox n’est pas vérifié : la lecture accepte plusieurs formes.
// Correspondance numéro ↔ note : convention de la roue (8A = la mineur, 8B = do majeur, un numéro de plus = une
// quinte au-dessus), la même que la maquette. Attention : § D3 écrit « 8A = do mineur, 8B = mi bémol majeur »,
// ce qui correspond en fait à 5A et 5B sur cette roue ; la paire relative est juste, le numéro non (à corriger dans
// docs/LOGICIELS.md).

import type { Notation, Tonalite } from './types';

export type Lettre = Tonalite['lettre'];

/** Relation entre deux tonalités, telle que nommée dans l’exercice « Compatible ou pas ? » (spec 004). */
export type Relation = 'meme' | 'voisine' | 'relative' | 'aucune';
export const RELATIONS: readonly Relation[] = ['meme', 'voisine', 'relative', 'aucune'];
export const LIBELLES_RELATION: Record<Relation, string> = {
  meme: 'même tonalité',
  voisine: 'voisine',
  relative: 'relative',
  aucune: 'aucune',
};
/** Pourquoi deux cases s’accordent (ou non), en une ligne. */
export const RAISONS_RELATION: Record<Relation, string> = {
  meme: 'même case de la roue',
  voisine: 'un numéro d’écart, même lettre',
  relative: 'même numéro, A ↔ B',
  aucune: 'ni même case, ni voisine, ni relative',
};

/** Les 24 tonalités : 1A à 12A (mineures, anneau intérieur), puis 1B à 12B (majeures, anneau extérieur). */
export const TONALITES: readonly Tonalite[] = (['A', 'B'] as const).flatMap((lettre) =>
  Array.from({ length: 12 }, (_, i) => ({ num: i + 1, lettre })),
);

// Noms par numéro (index 0 = numéro 1), orthographe de la roue : bémols sauf fa♯.
const CLASSIQUE_A = ['Abm', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm', 'Am', 'Em', 'Bm', 'F#m', 'Dbm'];
const CLASSIQUE_B = ['B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E'];
const FRANCAIS_A = ['la♭', 'mi♭', 'si♭', 'fa', 'do', 'sol', 'ré', 'la', 'mi', 'si', 'fa♯', 'ré♭'];
const FRANCAIS_B = ['si', 'fa♯', 'ré♭', 'la♭', 'mi♭', 'si♭', 'fa', 'do', 'sol', 'ré', 'la', 'mi'];

/** Modulo toujours positif. */
function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function estTonalite(t: unknown): t is Tonalite {
  if (typeof t !== 'object' || t === null) return false;
  const { num, lettre } = t as Record<string, unknown>;
  return typeof num === 'number' && Number.isInteger(num) && num >= 1 && num <= 12 && (lettre === 'A' || lettre === 'B');
}

/** Clé texte en notation 1A-12B (« 8A »), celle qu’on enregistre (Morceau.tonalite). */
export function cle(t: Tonalite): string {
  return `${t.num}${t.lettre}`;
}

export function egales(a: Tonalite, b: Tonalite): boolean {
  return a.num === b.num && a.lettre === b.lettre;
}

/** Classe de hauteur de la tonique (0 = do, 1 = do♯… 11 = si). */
export function classeHauteur(t: Tonalite): number {
  const majeure = mod(7 * (t.num - 8), 12); // 8B = do, chaque numéro de plus = une quinte au-dessus
  return t.lettre === 'B' ? majeure : mod(majeure - 3, 12); // la relative mineure est trois demi-tons plus bas
}

/** Tonalité dont la tonique a cette classe de hauteur (0 = do), mineure ou majeure. */
export function depuisClasse(classe: number, mineure: boolean): Tonalite {
  const majeure = mineure ? mod(classe + 3, 12) : mod(classe, 12);
  // 7 × 7 = 49 ≡ 1 (mod 12) : multiplier par 7 inverse « une quinte par numéro ».
  return { num: mod(7 * majeure + 7, 12) + 1, lettre: mineure ? 'A' : 'B' };
}

/** Open Key (proposée par Serato DJ) : 1d = do majeur = 8B, 1m = la mineur = 8A. */
export function versOpenKey(t: Tonalite): string {
  return `${mod(t.num + 4, 12) + 1}${t.lettre === 'A' ? 'm' : 'd'}`;
}

/** Nom classique avec les lettres internationales, comme l’affichage « Classic » : « Am », « F#m », « C ». */
export function nomClassique(t: Tonalite): string {
  return (t.lettre === 'A' ? CLASSIQUE_A : CLASSIQUE_B)[t.num - 1];
}

/** Nom français : « la mineur », « fa♯ majeur » ; en court (roue) : « lam », « fa♯ ». */
export function nomFrancais(t: Tonalite, court = false): string {
  const note = (t.lettre === 'A' ? FRANCAIS_A : FRANCAIS_B)[t.num - 1];
  if (court) return t.lettre === 'A' ? `${note}m` : note;
  return `${note} ${t.lettre === 'A' ? 'mineur' : 'majeur'}`;
}

/** Nom classique complet, comme la spec 006 le décrit : « la mineur (Am) ». */
export function nomClassiqueComplet(t: Tonalite): string {
  return `${nomFrancais(t)} (${nomClassique(t)})`;
}

/** Tonalité dans la notation choisie : « 8A », « 1m » ou « Am ». */
export function formater(t: Tonalite, notation: Notation): string {
  if (notation === 'openkey') return versOpenKey(t);
  if (notation === 'classique') return nomClassique(t);
  return cle(t);
}

/** Relit un texte de tonalité (« 8A », « Am »…) et le récrit dans la notation choisie ; texte vide si inconnu. */
export function formaterTexte(texte: string, notation: Notation): string {
  const t = lireTonalite(texte);
  return t ? formater(t, notation) : '';
}

const NOTES_INTER: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const NOTES_FR: Record<string, number> = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
const MOTS_MINEUR = new Set(['m', 'min', 'minor', 'mineur', 'moll']);
const MOTS_MAJEUR = new Set(['', 'maj', 'major', 'majeur', 'dur']);

function sansAccents(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Lit l’altération en tête de `reste` : renvoie [décalage, reste sans l’altération]. */
function lireAlteration(reste: string, francais: boolean): [number, string] {
  const formes: [RegExp, number][] = [
    [/^[\s-]*(#|♯)/, 1],
    [/^[\s-]*♭/, -1],
    [francais ? /^[\s-]*diese/i : /^[\s-]*sharp/i, 1],
    [francais ? /^[\s-]*bemol/i : /^[\s-]*flat/i, -1],
    // « b » minuscule après une note veut dire bémol (aucun mot de mode ne commence par b).
    [/^\s*b/, -1],
  ];
  for (const [motif, decalage] of formes) {
    const m = motif.exec(reste);
    if (m) return [decalage, reste.slice(m[0].length)];
  }
  return [0, reste];
}

/** Lit le mode : true = mineur, false = majeur, null = illisible. « M » seul veut dire majeur, « m » mineur. */
function lireMode(reste: string): boolean | null {
  const r = reste.trim();
  if (r === 'M') return false;
  if (r === 'm') return true;
  const mot = r.toLowerCase();
  if (MOTS_MINEUR.has(mot)) return true;
  if (MOTS_MAJEUR.has(mot)) return false;
  return null;
}

/**
 * Lit une tonalité écrite dans l’une des notations courantes ; null si le texte est vide ou illisible.
 * Formes acceptées : 1A-12B (« 8A », « 08a », Alphanumeric de rekordbox), Open Key (« 1m », « 12d »),
 * classique international (« Am », « A#m », « Abm », « A♭m », « A minor », « Amin », « C », « Cmaj », « F# »),
 * classique français (« la mineur », « lam », « fa♯ majeur », « mi bémol », « sib »).
 */
export function lireTonalite(texte: string): Tonalite | null {
  const s = texte.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!s) return null;

  let m = /^0?([1-9]|1[0-2]) ?([AaBb])$/.exec(s);
  if (m) return { num: Number(m[1]), lettre: m[2].toUpperCase() as Lettre };

  m = /^0?([1-9]|1[0-2]) ?([dDmM])$/.exec(s);
  if (m) {
    const ouvert = Number(m[1]);
    return { num: mod(ouvert + 6, 12) + 1, lettre: m[2].toLowerCase() === 'm' ? 'A' : 'B' };
  }

  // Français : do, ré, mi, fa, sol, la, si.
  const simple = sansAccents(s);
  m = /^(do|re|mi|fa|sol|la|si)(.*)$/i.exec(simple);
  if (m) {
    const [decalage, reste] = lireAlteration(m[2], true);
    const mineure = lireMode(reste);
    if (mineure !== null) return depuisClasse(NOTES_FR[m[1].toLowerCase()] + decalage, mineure);
  }

  // International : A à G.
  m = /^([A-Ga-g])(.*)$/.exec(s);
  if (m) {
    const [decalage, reste] = lireAlteration(m[2], false);
    const mineure = lireMode(reste);
    if (mineure !== null) return depuisClasse(NOTES_INTER[m[1].toLowerCase()] + decalage, mineure);
  }
  return null;
}

/** Écart de numéro sur la roue, de 0 à 6, quelles que soient les lettres. */
export function distanceRoue(a: Tonalite, b: Tonalite): number {
  const d = mod(a.num - b.num, 12);
  return Math.min(d, 12 - d);
}

/** Relation entre deux tonalités (§ D3) : même tonalité, voisine (±1, même lettre), relative (A ↔ B, même numéro), aucune. */
export function relation(a: Tonalite, b: Tonalite): Relation {
  if (egales(a, b)) return 'meme';
  if (a.lettre === b.lettre && distanceRoue(a, b) === 1) return 'voisine';
  if (a.num === b.num) return 'relative';
  return 'aucune';
}

export function estCompatible(a: Tonalite, b: Tonalite): boolean {
  return relation(a, b) !== 'aucune';
}

/** « Energy Boost » (§ D3, Mixed In Key) : de `a` vers `b`, deux numéros de plus avec la même lettre. Plus risqué. */
export function estMonteeEnergie(a: Tonalite, b: Tonalite): boolean {
  return a.lettre === b.lettre && mod(b.num - a.num, 12) === 2;
}

/** Les quatre cases compatibles d’une tonalité, dans l’ordre : elle-même, −1, +1, relative. */
export function compatibles(t: Tonalite): { tonalite: Tonalite; relation: Exclude<Relation, 'aucune'> }[] {
  return [
    { tonalite: t, relation: 'meme' },
    { tonalite: { num: mod(t.num - 2, 12) + 1, lettre: t.lettre }, relation: 'voisine' },
    { tonalite: { num: mod(t.num, 12) + 1, lettre: t.lettre }, relation: 'voisine' },
    { tonalite: { num: t.num, lettre: t.lettre === 'A' ? 'B' : 'A' }, relation: 'relative' },
  ];
}

/** Transpose de n demi-tons (entier) : +1 demi-ton = +7 sur la roue. */
export function decaler(t: Tonalite, demiTons: number): Tonalite {
  return { num: mod(t.num - 1 + 7 * Math.round(demiTons), 12) + 1, lettre: t.lettre };
}

/** Décalage de hauteur, en demi-tons, d’un pitch sans key lock : 12 × log2(1 + pitch). Pitch en fraction (0.06 = +6 %). */
export function demiTonsDuPitch(pitch: number): number {
  return 12 * Math.log2(1 + pitch);
}

export interface TonaliteSousPitch {
  /** Tonalité entendue, arrondie au demi-ton le plus proche. */
  tonalite: Tonalite;
  /** Décalage exact en demi-tons (1,0088 pour +6 %). */
  demiTons: number;
  /** Décalage arrondi au demi-ton le plus proche. */
  demiTonsArrondis: number;
  /** Écart restant au demi-ton arrondi, en centièmes de demi-ton (cents), de −50 à +50. */
  cents: number;
}

/** Tonalité entendue quand on joue une piste avec ce pitch, key lock désactivé (spec 006). */
export function tonaliteSousPitch(t: Tonalite, pitch: number): TonaliteSousPitch {
  const demiTons = demiTonsDuPitch(pitch);
  const demiTonsArrondis = Math.round(demiTons) || 0;
  return {
    tonalite: decaler(t, demiTonsArrondis),
    demiTons,
    demiTonsArrondis,
    cents: Math.round((demiTons - demiTonsArrondis) * 100) || 0,
  };
}

/** Un accord à jouer : notes MIDI, de la plus grave à la plus aiguë (la première est la basse). */
export interface Accord {
  /** Classe de hauteur de la fondamentale (0 = do). */
  fondamentale: number;
  mineur: boolean;
  notes: number[];
}

/** Accord parfait sur une fondamentale : basse à l’octave 2, triade entre fa 3 (53) et mi 4 (64) pour sa fondamentale. */
export function accord(fondamentale: number, mineur: boolean): Accord {
  const f = mod(fondamentale, 12);
  let racine = 48 + f;
  if (racine < 53) racine += 12;
  return { fondamentale: f, mineur, notes: [36 + f, racine, racine + (mineur ? 3 : 4), racine + 7] };
}

/** Accord de la tonique d’une case, pour le bouton « Écouter » de la roue. */
export function accordDeTonalite(t: Tonalite): Accord {
  return accord(classeHauteur(t), t.lettre === 'A');
}

/**
 * Suite de quatre accords de la tonalité (un par demi-mesure, deux mesures en tout), pour « Compatible ou pas ? » :
 * en mineur i–VI–III–VII (la m, fa, do, sol en 8A), en majeur I–V–vi–IV (do, sol, la m, fa en 8B).
 * Tous les accords restent dans la gamme de la tonalité.
 */
export function suiteAccords(t: Tonalite): Accord[] {
  const r = classeHauteur(t);
  if (t.lettre === 'A') return [accord(r, true), accord(r + 8, false), accord(r + 3, false), accord(r + 10, false)];
  return [accord(r, false), accord(r + 7, false), accord(r + 9, true), accord(r + 5, false)];
}

/** Fréquence d’une note MIDI (la 4 = 69 = 440 Hz). */
export function frequenceMidi(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}
