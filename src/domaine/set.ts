// Préparer un set (spec 007) : contrôle des enchaînements, ordre proposé selon une courbe d’énergie, durée, exports.

import type { Notation, Tonalite } from './types';
import type { Morceau, SetPrepare } from '@/donnees/db';
import { estMonteeEnergie, formater, lireTonalite, relation, type Relation } from './harmonie';
import { pitchPour } from './tempo';
import { fr, minutage, nombre, pourcent } from './format';

export type Courbe = SetPrepare['courbe'];
export const COURBES: readonly Courbe[] = ['montee', 'plateau', 'montee-descente', 'libre'];
export const LIBELLES_COURBE: Record<Courbe, string> = { montee: 'Montée', plateau: 'Plateau', 'montee-descente': 'Montée puis descente', libre: 'Libre' };

/** Repères de la spec 007 : ≤ 3 % confortable, ≤ 6 % possible ; saut d’énergie signalé à partir de 3 points. */
export const REPERES_SET = { tempoConfortablePct: 3, tempoPossiblePct: 6, sautEnergie: 3 } as const;

export type NiveauHarmonie = 'compatible' | 'risque' | 'incompatible' | 'inconnue';
export type NiveauTempo = 'confortable' | 'possible' | 'a-changer' | 'inconnu';
export type Pastille = 'facile' | 'attention' | 'risque';
/** Mot affiché avec la couleur de la pastille (jamais la couleur seule). */
export const LIBELLES_PASTILLE: Record<Pastille, string> = { facile: 'facile', attention: 'attention', risque: 'risqué' };

export interface Enchainement {
  harmonie: { niveau: NiveauHarmonie; relation: Relation | null };
  /** Écart de tempo en % (pitch qu’il faudrait pour passer du premier au second), null si un BPM manque. */
  tempo: { ecartPct: number | null; niveau: NiveauTempo };
  energie: { saut: number; signale: boolean };
  pastille: Pastille;
  /** Explication en une ligne. */
  explication: string;
}

const RELATIONS_TEXTE: Record<Exclude<Relation, 'aucune'>, string> = {
  meme: 'même tonalité',
  voisine: 'tonalités voisines',
  relative: 'tonalités relatives',
};

function tonaliteDe(m: Morceau): Tonalite | null {
  return lireTonalite(m.tonalite ?? '');
}

/** Harmonie d’un enchaînement : compatible (§ D3), plus risqué (+2 même lettre, « Energy Boost »), incompatible. */
export function harmonieEnchainement(a: Morceau, b: Morceau): Enchainement['harmonie'] {
  const ta = tonaliteDe(a);
  const tb = tonaliteDe(b);
  if (!ta || !tb) return { niveau: 'inconnue', relation: null };
  const r = relation(ta, tb);
  if (r !== 'aucune') return { niveau: 'compatible', relation: r };
  return { niveau: estMonteeEnergie(ta, tb) ? 'risque' : 'incompatible', relation: r };
}

/**
 * Niveau d’un écart de tempo. L’écart est comparé arrondi au pour cent près : la spec 007 classe 124 → 128
 * (3,2 %) en « confortable » avec un repère de 3 %.
 */
export function niveauTempo(ecartPct: number | null): NiveauTempo {
  if (ecartPct === null) return 'inconnu';
  const e = Math.round(Math.abs(ecartPct));
  if (e <= REPERES_SET.tempoConfortablePct) return 'confortable';
  if (e <= REPERES_SET.tempoPossiblePct) return 'possible';
  return 'a-changer';
}

/** Contrôle d’un enchaînement (de `a` vers `b`), tonalités écrites dans la notation choisie. */
export function verifierEnchainement(a: Morceau, b: Morceau, notation: Notation = 'camelot'): Enchainement {
  const harmonie = harmonieEnchainement(a, b);
  const ecartPct = a.bpm > 0 && b.bpm > 0 ? pitchPour(a.bpm, b.bpm) * 100 : null;
  const tempo = { ecartPct, niveau: niveauTempo(ecartPct) };
  const saut = b.energie - a.energie;
  const energie = { saut, signale: Math.abs(saut) >= REPERES_SET.sautEnergie };

  let pastille: Pastille = 'attention';
  if (harmonie.niveau === 'incompatible' || tempo.niveau === 'a-changer') pastille = 'risque';
  else if ((harmonie.niveau === 'compatible' || harmonie.niveau === 'inconnue') && (tempo.niveau === 'confortable' || tempo.niveau === 'inconnu') && !energie.signale)
    pastille = 'facile';

  const ta = tonaliteDe(a);
  const tb = tonaliteDe(b);
  const cles = ta && tb ? `${formater(ta, notation)} → ${formater(tb, notation)} : ` : '';
  const texteHarmonie =
    harmonie.niveau === 'inconnue'
      ? 'tonalité inconnue'
      : harmonie.niveau === 'compatible' && harmonie.relation && harmonie.relation !== 'aucune'
        ? `${cles}${RELATIONS_TEXTE[harmonie.relation]}`
        : harmonie.niveau === 'risque'
          ? `${cles}montée d’énergie (+2), plus risqué`
          : `${cles}tonalités incompatibles`;
  const texteTempo =
    ecartPct === null
      ? 'tempo inconnu'
      : `tempo ${pourcent(ecartPct, 1, { signe: true })} (${
          tempo.niveau === 'confortable' ? 'confortable' : tempo.niveau === 'possible' ? 'possible' : 'à changer de tempo progressivement ou à couper'
        })`;
  const texteEnergie = `énergie ${nombre(saut, 0, { signe: true })}${energie.signale ? ', saut marqué' : ''}`;
  const ligne = `${texteHarmonie} ; ${texteTempo} ; ${texteEnergie}.`;
  return { harmonie, tempo, energie, pastille, explication: fr(ligne.charAt(0).toUpperCase() + ligne.slice(1)) };
}

/** Contrôle de tous les enchaînements d’un set (n − 1 pour n morceaux). */
export function verifierSet(morceaux: readonly Morceau[], notation: Notation = 'camelot'): Enchainement[] {
  return morceaux.slice(1).map((b, i) => verifierEnchainement(morceaux[i], b, notation));
}

// --- Ordre proposé -------------------------------------------------------------------------------------------------
//
// Heuristique déterministe (spec 007) : coût total = somme des coûts d’enchaînement + écart à la courbe d’énergie.
// - harmonie : incompatible 4, plus risqué 1,5, inconnue 0,5, compatible 0 ;
// - tempo : 0,5 par point de % d’écart, plus 4 au-delà de 6 % ; BPM inconnu 0,5 ;
// - énergie : 0,2 par point d’écart entre voisins, plus 1 pour un saut de 3 points ou plus ;
// - tempo qui redescend pendant une montée (toute la courbe « montée », la partie montante de « montée et
//   descente ») : 1, plus 0,5 par point de % ;
// - courbe : 0,5 par point d’écart entre l’énergie d’un morceau et la cible à sa place (montée : de l’énergie la plus
//   basse à la plus haute ; montée et descente : sommet aux 7/10 du set, puis retour à mi-hauteur ; plateau : cible
//   constante, seul l’écart entre voisins compte).
// Recherche : pour chaque premier morceau possible (ou le premier épinglé), un glouton qui prend à chaque place le
// morceau le moins coûteux ; le meilleur passe par des inversions de segments (2-opt) jusqu’à ne plus rien gagner.
// L’ordre de départ passe par le même 2-opt, et le moins coûteux des deux est gardé : la proposition n’est jamais plus
// coûteuse que l’ordre de départ. Égalités départagées par la position dans la liste : même liste, même proposition.

const SOMMET_MONTEE_DESCENTE = 0.7;

interface ContexteCourbe {
  courbe: Courbe;
  n: number;
  eMin: number;
  eMax: number;
}

function contexte(morceaux: readonly Morceau[], courbe: Courbe): ContexteCourbe {
  const energies = morceaux.map((m) => m.energie);
  return { courbe, n: morceaux.length, eMin: Math.min(...energies), eMax: Math.max(...energies) };
}

/** Énergie visée à la place i (0 à n − 1) ; null pour le plateau et la courbe libre (pas de cible). */
export function cibleEnergie(courbe: Courbe, i: number, n: number, eMin: number, eMax: number): number | null {
  if (courbe === 'plateau' || courbe === 'libre') return null;
  const x = n > 1 ? i / (n - 1) : 0;
  if (courbe === 'montee') return eMin + (eMax - eMin) * x;
  if (x <= SOMMET_MONTEE_DESCENTE) return eMin + ((eMax - eMin) * x) / SOMMET_MONTEE_DESCENTE;
  return eMax - ((eMax - eMin) * 0.5 * (x - SOMMET_MONTEE_DESCENTE)) / (1 - SOMMET_MONTEE_DESCENTE);
}

function partieMontante(ctx: ContexteCourbe, i: number): boolean {
  if (ctx.courbe === 'montee') return true;
  if (ctx.courbe === 'plateau' || ctx.courbe === 'libre') return false;
  return ctx.n <= 1 || i / (ctx.n - 1) < SOMMET_MONTEE_DESCENTE;
}

/** Coût de l’enchaînement de `a` (à la place i) vers `b` (à la place i + 1). */
function coutPaire(a: Morceau, b: Morceau, ctx: ContexteCourbe, i: number): number {
  const h = harmonieEnchainement(a, b).niveau;
  let cout = h === 'incompatible' ? 4 : h === 'risque' ? 1.5 : h === 'inconnue' ? 0.5 : 0;
  if (a.bpm > 0 && b.bpm > 0) {
    const ecart = pitchPour(a.bpm, b.bpm) * 100;
    cout += 0.5 * Math.abs(ecart) + (Math.abs(ecart) > REPERES_SET.tempoPossiblePct ? 4 : 0);
    if (ecart < -0.01 && partieMontante(ctx, i)) cout += 1 + 0.5 * Math.abs(ecart);
  } else {
    cout += 0.5;
  }
  const saut = Math.abs(b.energie - a.energie);
  cout += 0.2 * saut + (saut >= REPERES_SET.sautEnergie ? 1 : 0);
  return cout;
}

function coutPlace(m: Morceau, ctx: ContexteCourbe, i: number): number {
  const cible = cibleEnergie(ctx.courbe, i, ctx.n, ctx.eMin, ctx.eMax);
  return cible === null ? 0 : 0.5 * Math.abs(m.energie - cible);
}

function coutIndices(ordre: readonly number[], morceaux: readonly Morceau[], ctx: ContexteCourbe): number {
  let cout = 0;
  ordre.forEach((k, i) => {
    cout += coutPlace(morceaux[k], ctx, i);
    if (i > 0) cout += coutPaire(morceaux[ordre[i - 1]], morceaux[k], ctx, i - 1);
  });
  return cout;
}

/** Coût total d’un ordre pour une courbe (plus petit = mieux). */
export function coutOrdre(morceaux: readonly Morceau[], courbe: Courbe): number {
  if (!morceaux.length) return 0;
  return coutIndices(
    morceaux.map((_, i) => i),
    morceaux,
    contexte(morceaux, courbe),
  );
}

function glouton(premier: number, morceaux: readonly Morceau[], ctx: ContexteCourbe): number[] {
  const ordre = [premier];
  const libres = new Set(morceaux.map((_, i) => i).filter((i) => i !== premier));
  while (libres.size) {
    const place = ordre.length;
    const dernier = morceaux[ordre[place - 1]];
    let choix = -1;
    let meilleur = Infinity;
    for (const k of libres) {
      const c = coutPaire(dernier, morceaux[k], ctx, place - 1) + coutPlace(morceaux[k], ctx, place);
      if (c < meilleur - 1e-9) {
        meilleur = c;
        choix = k;
      }
    }
    ordre.push(choix);
    libres.delete(choix);
  }
  return ordre;
}

function deuxOpt(depart: readonly number[], morceaux: readonly Morceau[], ctx: ContexteCourbe, fixe: number): number[] {
  let ordre = [...depart];
  let cout = coutIndices(ordre, morceaux, ctx);
  for (let passe = 0; passe < 100; passe++) {
    let ameliore = false;
    for (let i = fixe; i < ordre.length - 1; i++) {
      for (let k = i + 1; k < ordre.length; k++) {
        const essai = [...ordre.slice(0, i), ...ordre.slice(i, k + 1).reverse(), ...ordre.slice(k + 1)];
        const c = coutIndices(essai, morceaux, ctx);
        if (c < cout - 1e-9) {
          ordre = essai;
          cout = c;
          ameliore = true;
        }
      }
    }
    if (!ameliore) break;
  }
  return ordre;
}

export interface PropositionOrdre {
  /** Indices des morceaux de départ, dans l’ordre proposé. */
  ordre: number[];
  morceaux: Morceau[];
  cout: number;
  coutInitial: number;
  /** Enchaînements « facile » avant et après. */
  facilesAvant: number;
  facilesApres: number;
}

/** « Proposer un ordre » (spec 007) ; le premier morceau reste en tête s’il est épinglé. */
export function proposerOrdre(morceaux: readonly Morceau[], courbe: Courbe, options: { premierEpingle?: boolean } = {}): PropositionOrdre {
  const initial = morceaux.map((_, i) => i);
  const faciles = (liste: readonly Morceau[]) => verifierSet(liste).filter((e) => e.pastille === 'facile').length;
  if (morceaux.length < 3) {
    const cout = coutOrdre(morceaux, courbe);
    return { ordre: initial, morceaux: [...morceaux], cout, coutInitial: cout, facilesAvant: faciles(morceaux), facilesApres: faciles(morceaux) };
  }
  const ctx = contexte(morceaux, courbe);
  const fixe = options.premierEpingle ? 1 : 0;
  const premiers = options.premierEpingle ? [0] : initial;

  let meilleurGlouton: number[] = initial;
  let coutGlouton = Infinity;
  for (const p of premiers) {
    const ordre = glouton(p, morceaux, ctx);
    const c = coutIndices(ordre, morceaux, ctx);
    if (c < coutGlouton - 1e-9) {
      coutGlouton = c;
      meilleurGlouton = ordre;
    }
  }
  const depuisGlouton = deuxOpt(meilleurGlouton, morceaux, ctx, fixe);
  const depuisInitial = deuxOpt(initial, morceaux, ctx, fixe);
  const cG = coutIndices(depuisGlouton, morceaux, ctx);
  const cI = coutIndices(depuisInitial, morceaux, ctx);
  const ordre = cG < cI - 1e-9 ? depuisGlouton : depuisInitial;
  const liste = ordre.map((k) => morceaux[k]);
  return {
    ordre,
    morceaux: liste,
    cout: Math.min(cG, cI),
    coutInitial: coutIndices(initial, morceaux, ctx),
    facilesAvant: faciles(morceaux),
    facilesApres: faciles(liste),
  };
}

// --- Durée et exports ------------------------------------------------------------------------------------------

/** Durée totale en secondes (somme des durées, sans retirer les recouvrements). */
export function dureeTotale(morceaux: readonly Morceau[]): number {
  return morceaux.reduce((s, m) => s + (Number.isFinite(m.dureeS) ? m.dureeS : 0), 0);
}

/** Heure de fin (ms) si l’on commence à `debut` (ms). */
export function heureDeFin(debut: number, morceaux: readonly Morceau[]): number {
  return debut + dureeTotale(morceaux) * 1000;
}

function bpmTexte(bpm: number): string {
  return nombre(bpm, 0);
}

/** Export texte à copier (spec 007) : « 1. Artiste, Titre (124, 8A) ». BPM arrondi à l’unité. */
export function exporterTexte(morceaux: readonly Morceau[], notation: Notation = 'camelot'): string {
  return morceaux
    .map((m, i) => {
      const nom = m.artiste ? `${m.artiste}, ${m.titre}` : m.titre;
      const t = tonaliteDe(m);
      const infos = [m.bpm > 0 ? bpmTexte(m.bpm) : '', t ? formater(t, notation) : ''].filter(Boolean);
      return `${i + 1}. ${nom}${infos.length ? ` (${infos.join(', ')})` : ''}`;
    })
    .join('\n');
}

function champCsv(valeur: string): string {
  return /[;"\n\r]/.test(valeur) ? `"${valeur.replace(/"/g, '""')}"` : valeur;
}

/** Export CSV pour un tableur (séparateur « ; », virgule décimale, UTF-8 avec BOM pour Excel). */
export function exporterCsv(morceaux: readonly Morceau[], notation: Notation = 'camelot'): string {
  const lignes = [['N°', 'Artiste', 'Titre', 'BPM', 'Tonalité', 'Énergie', 'Durée'].join(';')];
  morceaux.forEach((m, i) => {
    const t = tonaliteDe(m);
    lignes.push(
      [
        String(i + 1),
        m.artiste,
        m.titre,
        m.bpm > 0 ? nombre(m.bpm, 2, { sansZerosInutiles: true }) : '',
        t ? formater(t, notation) : '',
        String(m.energie),
        m.dureeS > 0 ? minutage(m.dureeS) : '',
      ]
        .map(champCsv)
        .join(';'),
    );
  });
  return `\ufeff${lignes.join('\r\n')}\r\n`;
}

/**
 * Chemin local d’un attribut Location de rekordbox (« file://localhost/C:/Music/My%20Track.mp3 ») :
 * « C:\Music\My Track.mp3 » sous Windows, « /Users/… » sur Mac. Un texte qui n’est pas une URI est rendu tel quel.
 */
export function cheminDepuisLocation(location: string): string {
  let chemin = location.trim();
  const uri = /^file:\/\/(localhost)?/i.exec(chemin);
  if (!uri) return chemin;
  chemin = chemin.slice(uri[0].length);
  try {
    chemin = decodeURIComponent(chemin);
  } catch {
    // Location mal encodée : on garde le texte brut.
  }
  if (/^\/[A-Za-z]:\//.test(chemin)) return chemin.slice(1).replace(/\//g, '\\');
  return chemin;
}

/** Morceaux exportables en M3U8 (ceux dont l’emplacement est connu, venus d’un XML rekordbox). */
export function morceauxAvecEmplacement(morceaux: readonly Morceau[]): Morceau[] {
  return morceaux.filter((m) => !!m.emplacement);
}

/**
 * Export M3U8 (spec 007) pour réimporter l’ordre comme playlist dans le logiciel : chemins repris du XML, texte UTF-8
 * (à enregistrer tel quel, sans BOM). Les morceaux sans emplacement sont omis.
 */
export function exporterM3u8(morceaux: readonly Morceau[]): string {
  const lignes = ['#EXTM3U'];
  for (const m of morceauxAvecEmplacement(morceaux)) {
    const nom = m.artiste ? `${m.artiste} - ${m.titre}` : m.titre;
    lignes.push(`#EXTINF:${Math.max(-1, Math.round(m.dureeS || -1))},${nom}`);
    lignes.push(cheminDepuisLocation(m.emplacement ?? ''));
  }
  return `${lignes.join('\n')}\n`;
}
