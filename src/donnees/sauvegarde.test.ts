import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ESPACE_INSECABLE as NB } from '@/domaine/format';
import { BaseSet, REGLAGES_DEFAUT, type Reglages } from './db';
import {
  doitRappelerSauvegarde,
  effacerTout,
  exporterDonnees,
  FORMAT_SAUVEGARDE,
  importerDonnees,
  lireSauvegarde,
  nomFichierSauvegarde,
  RAPPEL_JOURS,
  sauvegardeEnTexte,
  SCHEMA_ACTUEL,
  validerSauvegarde,
  viderCacheFormes,
} from './sauvegarde';

const JOUR = 24 * 60 * 60 * 1000;
let numero = 0;
let base: BaseSet;

async function remplir(b: BaseSet): Promise<void> {
  await b.reglages.put({ ...REGLAGES_DEFAUT, premierLancementFait: true, depart: 'sync', latenceMs: 40, seuils: { caler: { caleMs: 12 } } });
  await b.lecons.bulkPut([
    { id: '1.1', ouverteLe: 10, quizReussi: true, exerciceBon: true, marqueeFaite: false, faiteLe: 20, etapes: [] },
    { id: '2.3', ouverteLe: 30, quizReussi: false, exerciceBon: false, marqueeFaite: false, faiteLe: null, etapes: ['serato:1'] },
  ]);
  await b.essais.bulkAdd([
    { exercice: 'taper', niveau: 'facile', date: 15, graine: 7, dureeS: 40, verdict: 'reussi', principal: 18, mesures: [{ cle: 'ecart', libelle: 'Écart', valeur: 18, unite: 'ms' }] },
    { exercice: 'caler', niveau: 'moyen', date: 35, graine: 9, dureeS: 90, verdict: 'presque', principal: 21, mesures: [] },
  ]);
  await b.seances.add({ date: 10, dureeMin: 25, type: 'auto', origine: 'lecon', themes: ['Leçon 1.1'] });
  await b.mixes.add({
    date: 40,
    titre: 'Premier mix',
    dureeMin: 30,
    logiciel: 'rekordbox',
    morceaux: 'Aube, Béton',
    emplacement: 'C:\\Mixes\\premier.wav',
    notes: { calage: 3, phrase: 2, niveaux: 4, basses: 3, selection: 4, energie: 3 },
    aTravailler: '',
  });
  await b.sets.add({
    nom: 'Samedi',
    modifieLe: 50,
    courbe: 'montee',
    morceaux: [{ titre: 'Aube', artiste: 'Fictif', bpm: 122, tonalite: '8A', energie: 4, dureeS: 372, emplacement: 'file://localhost/C:/Aube.mp3' }],
  });
  await b.formes.put({ cle: 'piste-03-v1', donnees: new Float32Array([0.1, 0.5, 0.2]) });
}

beforeEach(() => {
  numero += 1;
  base = new BaseSet(`test-sauvegarde-${numero}`);
});
afterEach(async () => {
  await base.delete();
});

describe('export puis import', () => {
  it('rend les mêmes données, cache des formes d’onde gardé', async () => {
    await remplir(base);
    const sauvegarde = await exporterDonnees(base, 1_000);
    expect(sauvegarde).toMatchObject({ format: FORMAT_SAUVEGARDE, schema: SCHEMA_ACTUEL, exporteLe: 1_000 });
    expect(Object.keys(sauvegarde.tables)).not.toContain('formes');

    const lu = lireSauvegarde(sauvegardeEnTexte(sauvegarde));
    if (!lu.ok) throw new Error(lu.erreur);
    expect(lu.apercu).toEqual({ exporteLe: 1_000, lecons: 2, essais: 2, seances: 1, mixes: 1, sets: 1 });
    expect(lu.sauvegarde.tables).toEqual(sauvegarde.tables);

    const autre = new BaseSet(`test-sauvegarde-${numero}-cible`);
    try {
      await autre.essais.add({ exercice: 'niveaux', niveau: 'facile', date: 1, graine: 1, dureeS: 1, verdict: 'reussi', principal: 1, mesures: [] });
      await autre.formes.put({ cle: 'garde', donnees: new Float32Array([1]) });
      await importerDonnees(lu.sauvegarde, autre);
      expect((await exporterDonnees(autre, 1_000)).tables).toEqual(sauvegarde.tables);
      expect(await autre.formes.count()).toBe(1);
    } finally {
      await autre.delete();
    }
  });

  it('complète des réglages exportés avant l’ajout d’un champ', () => {
    const { latenceMs: _oubli, ...anciens } = { ...REGLAGES_DEFAUT, latenceMs: 5, notation: 'openkey' as const };
    void _oubli;
    const lu = validerSauvegarde({ format: FORMAT_SAUVEGARDE, schema: 1, exporteLe: 5, version: '0.1.0', tables: { reglages: [anciens] } });
    if (!lu.ok) throw new Error(lu.erreur);
    expect(lu.sauvegarde.tables.reglages[0]).toEqual({ ...REGLAGES_DEFAUT, notation: 'openkey' } satisfies Reglages);
    expect(lu.sauvegarde.tables.essais).toEqual([]);
  });
});

describe('fichier refusé avec un message', () => {
  it('schéma plus récent', () => {
    const lu = lireSauvegarde(JSON.stringify({ format: FORMAT_SAUVEGARDE, schema: SCHEMA_ACTUEL + 1, exporteLe: 1, version: '9.0.0', tables: {} }));
    expect(lu).toEqual({
      ok: false,
      erreur: `Cette sauvegarde vient d’une version plus récente de Set (schéma ${SCHEMA_ACTUEL + 1}). Mettez l’appli à jour avant de l’importer.`,
    });
  });

  it('mauvais format, JSON illisible, schéma absent, table abîmée', () => {
    expect(lireSauvegarde('{"format":"autre-appli","schema":1}')).toEqual({ ok: false, erreur: 'Ce fichier n’est pas une sauvegarde de Set.' });
    expect(lireSauvegarde('[1, 2]')).toMatchObject({ ok: false, erreur: 'Ce fichier n’est pas une sauvegarde de Set.' });
    expect(lireSauvegarde('pas du json')).toEqual({ ok: false, erreur: 'Ce fichier n’est pas un JSON lisible.' });
    expect(lireSauvegarde(`{"format":"${FORMAT_SAUVEGARDE}"}`)).toMatchObject({ ok: false, erreur: 'Cette sauvegarde n’indique pas de numéro de schéma valide.' });
    expect(lireSauvegarde(`{"format":"${FORMAT_SAUVEGARDE}","schema":1}`)).toMatchObject({ ok: false, erreur: 'Cette sauvegarde ne contient pas de données.' });
    const abimee = lireSauvegarde(
      JSON.stringify({ format: FORMAT_SAUVEGARDE, schema: 1, tables: { essais: [{ exercice: 'taper', date: 1, principal: 2, mesures: [], verdict: 'reussi' }, { exercice: 'inconnu' }] } }),
    );
    expect(abimee).toEqual({ ok: false, erreur: `La partie «${NB}essais d’exercice${NB}» de la sauvegarde est abîmée (élément 2).` });
    expect(lireSauvegarde(JSON.stringify({ format: FORMAT_SAUVEGARDE, schema: 1, tables: { sets: 'non' } }))).toEqual({
      ok: false,
      erreur: `La partie «${NB}sets${NB}» de la sauvegarde est illisible.`,
    });
  });
});

describe('effacement et cache', () => {
  it('« Tout effacer » vide toutes les tables, formes d’onde comprises', async () => {
    await remplir(base);
    await effacerTout(base);
    const comptes = await Promise.all(base.tables.map((t) => t.count()));
    expect(comptes.every((n) => n === 0)).toBe(true);
  });

  it('le cache des formes d’onde s’efface seul', async () => {
    await remplir(base);
    await viderCacheFormes(base);
    expect(await base.formes.count()).toBe(0);
    expect(await base.essais.count()).toBe(2);
  });
});

describe('divers', () => {
  it('le schéma exporté suit la version de la base', () => {
    expect(new BaseSet('test-version').verno).toBe(SCHEMA_ACTUEL);
  });

  it('nomme le fichier avec la date locale', () => {
    expect(nomFichierSauvegarde(new Date(2026, 11, 5, 23, 59).getTime())).toBe('set-sauvegarde-2026-12-05.json');
  });

  it('rappelle d’exporter après 30 jours et 5 séances, puis se tait 30 jours', () => {
    const t = 100 * JOUR;
    const jamais = { derniereSauvegarde: null, rappelSauvegardeVu: null };
    expect(doitRappelerSauvegarde(jamais, 5, t)).toBe(true);
    expect(doitRappelerSauvegarde(jamais, 4, t)).toBe(false);
    expect(doitRappelerSauvegarde({ derniereSauvegarde: t - 29 * JOUR, rappelSauvegardeVu: null }, 9, t)).toBe(false);
    expect(doitRappelerSauvegarde({ derniereSauvegarde: t - RAPPEL_JOURS * JOUR, rappelSauvegardeVu: null }, 9, t)).toBe(true);
    expect(doitRappelerSauvegarde({ derniereSauvegarde: null, rappelSauvegardeVu: t - 2 * JOUR }, 9, t)).toBe(false);
  });
});
