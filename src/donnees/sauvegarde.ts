// Sauvegarde des données (spec 009) : export JSON daté et versionné, validation et import (remplace tout), effacement,
// rappel mensuel. Le cache des formes d’onde (table `formes`) n’est pas exporté : il se recalcule.

import { BaseSet, db, REGLAGES_DEFAUT, type EtatLecon, type Mix, type Reglages, type Seance, type SetPrepare } from './db';
import type { Essai, IdExercice } from '@/domaine/types';
import { ORDRE_EXERCICES } from '@/domaine/exercices/catalogue';
import { fr, guillemets } from '@/domaine/format';

/** Marque du fichier, pour reconnaître une sauvegarde de Set. */
export const FORMAT_SAUVEGARDE = 'set-sauvegarde';
/** Numéro de schéma de la base (version Dexie de db.ts) ; l’export le porte. */
export const SCHEMA_ACTUEL = 1;
/** Rappel d’exporter : rien depuis 30 jours et au moins 5 séances (spec 009). */
export const RAPPEL_JOURS = 30;
export const RAPPEL_SEANCES_MIN = 5;

export interface TablesSauvegarde {
  reglages: Reglages[];
  lecons: EtatLecon[];
  essais: Essai[];
  seances: Seance[];
  mixes: Mix[];
  sets: SetPrepare[];
}

export interface Sauvegarde {
  format: typeof FORMAT_SAUVEGARDE;
  schema: number;
  /** Date de l’export (ms). */
  exporteLe: number;
  /** Version de l’appli qui a exporté. */
  version: string;
  tables: TablesSauvegarde;
}

export interface ApercuSauvegarde {
  exporteLe: number;
  lecons: number;
  essais: number;
  seances: number;
  mixes: number;
  sets: number;
}

export type ResultatLecture = { ok: true; sauvegarde: Sauvegarde; apercu: ApercuSauvegarde } | { ok: false; erreur: string };

const NOMS_TABLES = ['reglages', 'lecons', 'essais', 'seances', 'mixes', 'sets'] as const;

function versionAppli(): string {
  return typeof __VERSION__ === 'string' ? __VERSION__ : '';
}

/** Exporte toutes les tables (sauf le cache des formes d’onde) dans un objet prêt pour JSON.stringify. */
export async function exporterDonnees(base: BaseSet = db, maintenant = Date.now()): Promise<Sauvegarde> {
  const [reglages, lecons, essais, seances, mixes, sets] = await Promise.all([
    base.reglages.toArray(),
    base.lecons.toArray(),
    base.essais.toArray(),
    base.seances.toArray(),
    base.mixes.toArray(),
    base.sets.toArray(),
  ]);
  return { format: FORMAT_SAUVEGARDE, schema: SCHEMA_ACTUEL, exporteLe: maintenant, version: versionAppli(), tables: { reglages, lecons, essais, seances, mixes, sets } };
}

/** Nom du fichier d’export : « set-sauvegarde-2026-12-05.json » (date locale). */
export function nomFichierSauvegarde(maintenant = Date.now()): string {
  const d = new Date(maintenant);
  const deux = (n: number) => String(n).padStart(2, '0');
  return `set-sauvegarde-${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}.json`;
}

/** Texte JSON de la sauvegarde (indenté, lisible). */
export function sauvegardeEnTexte(sauvegarde: Sauvegarde): string {
  return JSON.stringify(sauvegarde, null, 2);
}

// --- Validation ----------------------------------------------------------------------------------------------

type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => typeof v === 'object' && v !== null && !Array.isArray(v);
const estNombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const estTexte = (v: unknown): v is string => typeof v === 'string';

/** Contrôle d’une ligne de chaque table : les champs dont dépendent les écrans et les index. */
const CONTROLES: Record<(typeof NOMS_TABLES)[number], (l: Objet) => boolean> = {
  reglages: (l) => l.id === 'reglages',
  lecons: (l) => estTexte(l.id) && estNombre(l.ouverteLe) && Array.isArray(l.etapes),
  essais: (l) =>
    ORDRE_EXERCICES.includes(l.exercice as IdExercice) &&
    estNombre(l.date) &&
    estNombre(l.principal) &&
    Array.isArray(l.mesures) &&
    (l.verdict === 'reussi' || l.verdict === 'presque' || l.verdict === 'retravailler'),
  seances: (l) => estNombre(l.date) && estNombre(l.dureeMin) && Array.isArray(l.themes),
  mixes: (l) => estNombre(l.date) && estTexte(l.titre) && estObjet(l.notes),
  sets: (l) => estTexte(l.nom) && Array.isArray(l.morceaux),
};

const LIBELLES_TABLES: Record<(typeof NOMS_TABLES)[number], string> = {
  reglages: 'réglages',
  lecons: 'leçons',
  essais: 'essais d’exercice',
  seances: 'séances',
  mixes: 'mixes',
  sets: 'sets',
};

/**
 * Migrations d’un schéma vers le suivant : `MIGRATIONS[n]` passe une sauvegarde du schéma n au schéma n + 1.
 * Aucune pour l’instant (schéma 1).
 */
const MIGRATIONS: Record<number, (tables: TablesSauvegarde) => TablesSauvegarde> = {};

/** Valide un objet lu dans un fichier : format, schéma (migré si plus ancien, refusé si plus récent), tables. */
export function validerSauvegarde(donnees: unknown): ResultatLecture {
  if (!estObjet(donnees) || donnees.format !== FORMAT_SAUVEGARDE) {
    return { ok: false, erreur: 'Ce fichier n’est pas une sauvegarde de Set.' };
  }
  const schema = donnees.schema;
  if (!estNombre(schema) || !Number.isInteger(schema) || schema < 1) {
    return { ok: false, erreur: 'Cette sauvegarde n’indique pas de numéro de schéma valide.' };
  }
  if (schema > SCHEMA_ACTUEL) {
    return {
      ok: false,
      erreur: fr(`Cette sauvegarde vient d’une version plus récente de Set (schéma ${schema}). Mettez l’appli à jour avant de l’importer.`),
    };
  }
  if (!estObjet(donnees.tables)) return { ok: false, erreur: 'Cette sauvegarde ne contient pas de données.' };
  const brutes = donnees.tables;
  for (const nom of NOMS_TABLES) {
    const table = brutes[nom] ?? [];
    if (!Array.isArray(table)) return { ok: false, erreur: `La partie ${guillemets(LIBELLES_TABLES[nom])} de la sauvegarde est illisible.` };
    const fautive = table.findIndex((ligne) => !estObjet(ligne) || !CONTROLES[nom](ligne));
    if (fautive >= 0) {
      return { ok: false, erreur: `La partie ${guillemets(LIBELLES_TABLES[nom])} de la sauvegarde est abîmée (élément ${fautive + 1}).` };
    }
  }
  let tables: TablesSauvegarde = {
    reglages: (brutes.reglages ?? []) as Reglages[],
    lecons: (brutes.lecons ?? []) as EtatLecon[],
    essais: (brutes.essais ?? []) as Essai[],
    seances: (brutes.seances ?? []) as Seance[],
    mixes: (brutes.mixes ?? []) as Mix[],
    sets: (brutes.sets ?? []) as SetPrepare[],
  };
  for (let n = schema; n < SCHEMA_ACTUEL; n++) {
    const migrer = MIGRATIONS[n];
    if (!migrer) return { ok: false, erreur: `Cette sauvegarde (schéma ${schema}) ne peut pas être convertie.` };
    tables = migrer(tables);
  }
  // Réglages : les champs ajoutés depuis l’export prennent leur valeur par défaut.
  tables.reglages = tables.reglages.slice(0, 1).map((r) => ({ ...REGLAGES_DEFAUT, ...r, id: 'reglages' }));
  const exporteLe = estNombre(donnees.exporteLe) ? donnees.exporteLe : 0;
  const sauvegarde: Sauvegarde = {
    format: FORMAT_SAUVEGARDE,
    schema: SCHEMA_ACTUEL,
    exporteLe,
    version: estTexte(donnees.version) ? donnees.version : '',
    tables,
  };
  return {
    ok: true,
    sauvegarde,
    apercu: {
      exporteLe,
      lecons: tables.lecons.length,
      essais: tables.essais.length,
      seances: tables.seances.length,
      mixes: tables.mixes.length,
      sets: tables.sets.length,
    },
  };
}

/** Lit le texte d’un fichier JSON puis le valide. */
export function lireSauvegarde(texte: string): ResultatLecture {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return { ok: false, erreur: 'Ce fichier n’est pas un JSON lisible.' };
  }
  return validerSauvegarde(donnees);
}

// --- Import, effacement ----------------------------------------------------------------------------------------

/** Importe une sauvegarde validée : remplace toutes les tables exportées (le cache des formes d’onde est gardé). */
export async function importerDonnees(sauvegarde: Sauvegarde, base: BaseSet = db): Promise<void> {
  const t = sauvegarde.tables;
  await base.transaction('rw', [base.reglages, base.lecons, base.essais, base.seances, base.mixes, base.sets], async () => {
    await Promise.all([base.reglages.clear(), base.lecons.clear(), base.essais.clear(), base.seances.clear(), base.mixes.clear(), base.sets.clear()]);
    await base.reglages.bulkPut(t.reglages);
    await base.lecons.bulkPut(t.lecons);
    await base.essais.bulkPut(t.essais);
    await base.seances.bulkPut(t.seances);
    await base.mixes.bulkPut(t.mixes);
    await base.sets.bulkPut(t.sets);
  });
}

/** « Tout effacer » (après confirmation) : vide toutes les tables, cache des formes d’onde compris. */
export async function effacerTout(base: BaseSet = db): Promise<void> {
  await base.transaction('rw', base.tables, async () => {
    await Promise.all(base.tables.map((table) => table.clear()));
  });
}

/** Vide seulement le cache des formes d’onde (« effaçable seul », spec 009). */
export async function viderCacheFormes(base: BaseSet = db): Promise<void> {
  await base.formes.clear();
}

/**
 * Rappel discret d’exporter (spec 009) : rien exporté depuis 30 jours (ou jamais) et au moins 5 séances ;
 * une fois le rappel vu (`rappelSauvegardeVu`), il ne revient pas avant 30 jours.
 */
export function doitRappelerSauvegarde(
  reglages: Pick<Reglages, 'derniereSauvegarde' | 'rappelSauvegardeVu'>,
  nombreSeances: number,
  maintenant = Date.now(),
): boolean {
  const delai = RAPPEL_JOURS * 24 * 60 * 60 * 1000;
  if (nombreSeances < RAPPEL_SEANCES_MIN) return false;
  if (reglages.derniereSauvegarde !== null && maintenant - reglages.derniereSauvegarde < delai) return false;
  if (reglages.rappelSauvegardeVu !== null && maintenant - reglages.rappelSauvegardeVu < delai) return false;
  return true;
}
