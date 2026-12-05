import { describe, expect, it } from 'vitest';
import type { EtatLecon, Mix } from '@/donnees/db';
import type { Essai, IdExercice, Niveau, Verdict } from './types';
import { exercicesDuLot } from './exercices/catalogue';
import { leconsDuLot } from './parcours';
import {
  aTravaillerMix,
  cloreSeance,
  comparerMixes,
  debutSemaine,
  dernierEssai,
  exerciceLePlusFaible,
  INACTIVITE_MS,
  leconsFaitesParNiveau,
  minutesParSemaine,
  moyenneDerniers,
  noterActivite,
  progresExercice,
  record,
  recordsParNiveau,
  seanceExpiree,
} from './journal';

const MIN = 60_000;
const essai = (exercice: IdExercice, principal: number, date: number, niveau: Niveau = 'facile', verdict: Verdict = 'presque'): Essai => ({
  exercice,
  niveau,
  verdict,
  date,
  graine: 1,
  dureeS: 60,
  mesures: [],
  principal,
});
const notes = (n: Mix['notes']): Pick<Mix, 'notes'> => ({ notes: n });

describe('semaines du lundi au dimanche', () => {
  it('ramène un instant au lundi 0 h de sa semaine (heure locale)', () => {
    const dimanche = new Date(2026, 11, 6, 23, 30).getTime();
    expect(new Date(debutSemaine(dimanche)).getDay()).toBe(1);
    expect(debutSemaine(dimanche)).toBe(new Date(2026, 10, 30).getTime());
    const lundi = new Date(2026, 11, 7).getTime();
    expect(debutSemaine(lundi)).toBe(lundi);
    expect(debutSemaine(new Date(2026, 11, 13, 23, 59).getTime())).toBe(lundi);
  });

  it('additionne les minutes par semaine, la plus ancienne d’abord', () => {
    const seances = [
      { date: new Date(2026, 11, 6, 23).getTime(), dureeMin: 20, type: 'auto' as const, origine: 'exercice' as const, themes: [] },
      { date: new Date(2026, 11, 7, 0, 30).getTime(), dureeMin: 15, type: 'saisie' as const, origine: 'logiciel' as const, themes: [] },
      { date: new Date(2026, 11, 8, 18).getTime(), dureeMin: 10, type: 'auto' as const, origine: 'lecon' as const, themes: [] },
      { date: new Date(2026, 8, 1).getTime(), dureeMin: 99, type: 'auto' as const, origine: 'lecon' as const, themes: [] },
    ];
    const semaines = minutesParSemaine(seances, new Date(2026, 11, 9, 12).getTime());
    expect(semaines).toHaveLength(8);
    expect(semaines.at(-1)).toEqual({ debut: new Date(2026, 11, 7).getTime(), minutes: 25 });
    expect(semaines.at(-2)).toEqual({ debut: new Date(2026, 10, 30).getTime(), minutes: 20 });
    expect(semaines.slice(0, -2).every((s) => s.minutes === 0)).toBe(true);
    expect(semaines[0].debut).toBe(new Date(2026, 9, 19).getTime());
  });
});

describe('séance automatique', () => {
  it('s’ouvre à la première activité et se ferme après 20 min sans activité, avec la durée active', () => {
    let r = noterActivite(null, 0, 'exercice', 'Caler le tempo (facile)');
    expect(r.terminee).toBeNull();
    r = noterActivite(r.suivi, 1 * MIN, 'exercice', 'Caler le tempo (facile)');
    r = noterActivite(r.suivi, 2 * MIN, 'exercice', 'Leçon 2.3');
    r = noterActivite(r.suivi, 12 * MIN, 'exercice');
    expect(r.suivi).toMatchObject({ debut: 0, dernier: 12 * MIN, activeMs: 12 * MIN });
    expect(seanceExpiree(r.suivi, 12 * MIN + INACTIVITE_MS - 1)).toBe(false);
    expect(seanceExpiree(r.suivi, 12 * MIN + INACTIVITE_MS)).toBe(true);
    expect(seanceExpiree(null, 0)).toBe(false);

    const suite = noterActivite(r.suivi, 40 * MIN, 'mix-libre');
    expect(suite.terminee).toEqual({
      date: 0,
      dureeMin: 12,
      type: 'auto',
      origine: 'exercice',
      themes: ['Caler le tempo (facile)', 'Leçon 2.3'],
    });
    expect(suite.suivi).toMatchObject({ debut: 40 * MIN, activeMs: 0, origine: 'mix-libre', themes: [] });
  });

  it('compte au moins une minute', () => {
    expect(cloreSeance({ debut: 5, dernier: 5, activeMs: 0, origine: 'lecon', themes: [] }).dureeMin).toBe(1);
  });
});

describe('grille des mixes', () => {
  it('propose la leçon et l’exercice des deux critères les plus bas', () => {
    const mix = notes({ calage: 3, phrase: 2, niveaux: 4, basses: 3, selection: 5, energie: 1 });
    expect(aTravaillerMix(mix)).toEqual([
      { critere: 'energie', note: 1, lecon: '4.2' },
      { critere: 'phrase', note: 2, lecon: '3.1', exercice: 'lancer' },
    ]);
  });

  it('départage les égalités par l’ordre de la grille', () => {
    const mix = notes({ calage: 4, phrase: 4, niveaux: 2, basses: 2, selection: 2, energie: 5 });
    expect(aTravaillerMix(mix).map((a) => a.critere)).toEqual(['niveaux', 'basses']);
    expect(aTravaillerMix(notes({ calage: 3, phrase: 3, niveaux: 3, basses: 3, selection: 3, energie: 3 })).map((a) => a.critere)).toEqual([
      'calage',
      'phrase',
    ]);
  });

  it('compare au mix précédent', () => {
    const avant = notes({ calage: 3, phrase: 2, niveaux: 4, basses: 3, selection: 5, energie: 1 });
    const apres = notes({ calage: 4, phrase: 2, niveaux: 3, basses: 3, selection: 5, energie: 2 });
    expect(comparerMixes(apres, avant)).toEqual({
      calage: 'mieux',
      phrase: 'pareil',
      niveaux: 'moins-bien',
      basses: 'pareil',
      selection: 'pareil',
      energie: 'mieux',
    });
  });
});

describe('progrès des exercices', () => {
  // « Caler le tempo » : plus petit = mieux (décalage en ms).
  const essais = [
    essai('caler', 30, 1),
    essai('caler', 12, 2),
    essai('caler', 25, 3),
    essai('caler', 20, 4),
    essai('caler', 18, 5),
    essai('caler', 16, 6),
    essai('caler', 14, 7),
    essai('caler', 9, 8, 'moyen'),
    essai('caler', 11, 9, 'moyen'),
    essai('compatible', 7, 3),
    essai('compatible', 9, 4),
  ];

  it('moyenne des 5 derniers essais', () => {
    expect(moyenneDerniers(essais, 'caler', 5, 'facile')).toBeCloseTo((25 + 20 + 18 + 16 + 14) / 5, 10);
    expect(moyenneDerniers(essais, 'caler')).toBeCloseTo((18 + 16 + 14 + 9 + 11) / 5, 10);
    expect(moyenneDerniers(essais, 'taper')).toBeNull();
  });

  it('record par niveau, dans le bon sens', () => {
    expect(recordsParNiveau(essais, 'caler')).toEqual({ facile: 12, moyen: 9, difficile: null });
    expect(record(essais, 'compatible')?.principal).toBe(9);
    expect(dernierEssai(essais, 'caler')?.date).toBe(9);
    expect(dernierEssai(essais)?.date).toBe(9);
  });

  it('courbe d’un exercice', () => {
    const p = progresExercice(essais, 'caler', 'moyen');
    expect(p.points.map((x) => x.valeur)).toEqual([9, 11]);
    expect(p).toMatchObject({ record: 9, moyenne5: 10, dernier: 11, unite: 'ms', plusPetitMieux: true });
    expect(progresExercice([], 'taper')).toMatchObject({ points: [], record: null, moyenne5: null, dernier: null });
  });

  it('exercice le plus faible : pire dernier verdict, puis le moins récent, puis l’ordre de la spec 004', () => {
    const historique = [
      essai('taper', 10, 1, 'facile', 'retravailler'),
      essai('taper', 10, 5, 'facile', 'reussi'),
      essai('niveaux', 1, 3, 'facile', 'presque'),
      essai('caler', 10, 4, 'facile', 'presque'),
      essai('lancer', 10, 3, 'facile', 'presque'),
    ];
    expect(exerciceLePlusFaible(historique)).toBe('lancer');
    expect(exerciceLePlusFaible(historique, undefined, ['lancer', 'niveaux'])).toBe('caler');
    expect(exerciceLePlusFaible(historique, ['taper'])).toBe('taper');
    expect(exerciceLePlusFaible([])).toBeNull();
  });
});

describe('leçons faites par niveau', () => {
  it('applique la règle « faite » et le lot', () => {
    const etat = (id: string, modif: Partial<EtatLecon>): EtatLecon => ({
      id,
      ouverteLe: 1,
      quizReussi: false,
      exerciceBon: false,
      marqueeFaite: false,
      faiteLe: null,
      etapes: [],
      ...modif,
    });
    const etats = [
      etat('1.1', { quizReussi: true, exerciceBon: true }),
      etat('1.2', { quizReussi: true }),
      etat('1.4', { quizReussi: true }),
      etat('2.1', { marqueeFaite: true }),
      etat('3.4', { quizReussi: true }),
    ];
    expect(leconsFaitesParNiveau(etats)).toEqual([
      { niveau: 1, faites: 2, total: 6 },
      { niveau: 2, faites: 1, total: 6 },
      { niveau: 3, faites: 0, total: 6 },
      { niveau: 4, faites: 0, total: 6 },
    ]);
    const lot1 = leconsFaitesParNiveau(etats, { lecons: leconsDuLot(1), exercicesDisponibles: exercicesDuLot(1) });
    expect(lot1).toHaveLength(3);
    expect(lot1[2]).toEqual({ niveau: 3, faites: 1, total: 6 });
  });
});
