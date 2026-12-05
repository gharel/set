// Catalogue, seuils et préparation des essais (spec 004).
import { describe, expect, it } from 'vitest';
import { NIVEAUX, type IdExercice } from '../types';
import { estCompatible } from '../harmonie';
import { ESPACE_INSECABLE } from '../format';
import {
  CATALOGUE,
  DESCRIPTIONS_SEUILS,
  exercicesDuLot,
  genreDePiste,
  meilleur,
  MENTION_SEUILS,
  niveauSuivant,
  ORDRE_EXERCICES,
  phrasesSuivantes,
  pitchPourCaler,
  pitchsDeDepart,
  pitchsPlusVite,
  pitchAvecDerive,
  preparerEssai,
  SEUILS_DEFAUT,
  seuilsDe,
  seuilsModifies,
  VARIANTES_TRANSITION,
  versEssai,
  noterLancer,
} from './index';

describe('catalogue', () => {
  it('a les dix exercices, huit au lot 1', () => {
    expect(ORDRE_EXERCICES).toHaveLength(10);
    expect(Object.keys(CATALOGUE).sort()).toEqual([...ORDRE_EXERCICES].sort());
    expect(exercicesDuLot(1)).toEqual(['taper', 'phrases', 'plus-vite', 'caler', 'lancer', 'niveaux', 'basses', 'garder']);
    expect(exercicesDuLot(2)).toHaveLength(10);
  });

  it('relie chaque exercice à ses leçons (spec 001 et 004)', () => {
    const attendu: Record<IdExercice, string[]> = {
      taper: ['1.1', '1.4'],
      phrases: ['1.5'],
      'plus-vite': ['2.3'],
      caler: ['2.1', '2.3'],
      lancer: ['2.2', '2.5', '3.1'],
      niveaux: ['1.6'],
      basses: ['3.2'],
      garder: ['3.3'],
      compatible: ['4.1'],
      transition: ['3.3', '3.4', '3.5', '4.3'],
    };
    for (const id of ORDRE_EXERCICES) expect(CATALOGUE[id].lecons).toEqual(attendu[id]);
  });

  it('a une consigne d’une phrase par niveau, en typographie française', () => {
    for (const id of ORDRE_EXERCICES) {
      for (const niveau of NIVEAUX) {
        const consigne = CATALOGUE[id].consignes[niveau];
        expect(consigne.endsWith('.'), `${id} ${niveau}`).toBe(true);
        expect(consigne).not.toMatch(/ [:;!?»]|« /);
      }
      expect(CATALOGUE[id].titre).not.toMatch(/ [:;!?]/);
    }
    expect(CATALOGUE['plus-vite'].titre).toBe(`Qui va plus vite${ESPACE_INSECABLE}?`);
  });

  it('sait quel résultat est meilleur', () => {
    expect(meilleur('taper', 10, 20)).toBe(true);
    expect(meilleur('garder', 80, 95)).toBe(false);
    expect(niveauSuivant('moyen')).toBe('difficile');
    expect(niveauSuivant('difficile')).toBeNull();
  });
});

describe('seuils', () => {
  it('reprend les valeurs par défaut de la spec 004', () => {
    expect(SEUILS_DEFAUT.taper).toMatchObject({ reussiMs: 25, presqueMs: 50 });
    expect(SEUILS_DEFAUT.phrases).toMatchObject({ reussiTrouvees: 4, presqueTrouvees: 3, toleranceTemps: 1 });
    expect(SEUILS_DEFAUT['plus-vite']).toEqual({ reussiPct: 0.5, presquePct: 1 });
    expect(SEUILS_DEFAUT.caler).toEqual({ caleBpm: 0.05, caleMs: 10, presqueBpm: 0.15, presqueMs: 25 });
    expect(SEUILS_DEFAUT.lancer).toEqual({ reussiMs: 20, presqueMs: 50 });
    expect(SEUILS_DEFAUT.niveaux).toEqual({ reussiDb: 1, presqueDb: 2 });
    expect(SEUILS_DEFAUT.basses).toMatchObject({ momentReussi: 1, momentPresque: 2, chevauchementFacile: 1, chevauchement: 4 });
    expect(SEUILS_DEFAUT.garder).toMatchObject({ reussiPct: 90, presquePct: 75, fenetreMs: 10, fenetreLargeMs: 25 });
    expect(SEUILS_DEFAUT.compatible).toEqual({ reussi: 8, presque: 6 });
    expect(SEUILS_DEFAUT.transition).toMatchObject({ caleMs: 10, calePresqueMs: 25, niveauxDb: 3, niveauxPresqueDb: 6, gravesTemps: 1, gravesPresqueTemps: 4 });
    expect(MENTION_SEUILS).toContain('choix de Set');
  });

  it('décrit chaque seuil pour l’écran Réglages', () => {
    for (const id of ORDRE_EXERCICES) {
      expect(Object.keys(DESCRIPTIONS_SEUILS[id]).sort()).toEqual(Object.keys(SEUILS_DEFAUT[id]).sort());
      for (const [cle, d] of Object.entries(DESCRIPTIONS_SEUILS[id])) {
        const defaut = (SEUILS_DEFAUT[id] as Record<string, number>)[cle];
        expect(defaut, `${id}.${cle}`).toBeGreaterThanOrEqual(d.min);
        expect(defaut, `${id}.${cle}`).toBeLessThanOrEqual(d.max);
      }
    }
  });

  it('fusionne les seuils réglés, en ignorant l’inconnu et en bornant', () => {
    const reglages = { lancer: { reussiMs: 15, inconnu: 3 }, taper: { reussiMs: 1000, presqueMs: Number.NaN } };
    expect(seuilsDe('lancer', reglages)).toEqual({ reussiMs: 15, presqueMs: 50 });
    expect(seuilsDe('taper', reglages)).toEqual({ reussiMs: 100, presqueMs: 50, fautesReussi: 1, fautesPresque: 2 });
    expect(seuilsDe('niveaux', undefined)).toEqual(SEUILS_DEFAUT.niveaux);
    expect(seuilsModifies('lancer', reglages)).toBe(true);
    expect(seuilsModifies('niveaux', reglages)).toBe(false);
    // Un seuil réglé change le verdict.
    expect(noterLancer({ positionA: 160 + 18 / 480, bpmA: 125 }, 'moyen', seuilsDe('lancer', reglages)).verdict).toBe('presque');
  });
});

describe('préparer un essai', () => {
  it('même graine → même essai ; autre graine → autre tirage', () => {
    for (const id of ORDRE_EXERCICES) {
      for (const niveau of NIVEAUX) {
        expect(preparerEssai(id, niveau, 1234)).toEqual(preparerEssai(id, niveau, 1234));
      }
    }
    const differents = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((g) => JSON.stringify(preparerEssai('caler', 'moyen', g))));
    expect(differents.size).toBeGreaterThan(1);
  });

  it('charge des pistes du catalogue : paires 2k-1 / 2k, ou house vers électro', () => {
    for (let graine = 1; graine <= 50; graine++) {
      for (const id of ['caler', 'lancer', 'niveaux', 'basses', 'garder', 'plus-vite'] as const) {
        const { A, B } = preparerEssai(id, 'moyen', graine).pistes;
        expect(A && B && Math.ceil(A / 2) === Math.ceil(B / 2) && A !== B, `${id} ${graine}`).toBe(true);
      }
      const taper = preparerEssai('taper', 'facile', graine).pistes.A ?? 0;
      expect(taper).toBeGreaterThanOrEqual(1);
      expect(taper).toBeLessThanOrEqual(24);
      const genres = preparerEssai('transition', 'facile', graine, 'genres').pistes;
      expect(genreDePiste(genres.A ?? 0)).toBe('house');
      expect(genreDePiste(genres.B ?? 0)).toBe('electro');
    }
    expect([1, 5, 11, 17, 22].map(genreDePiste)).toEqual(['deep', 'house', 'tech', 'electro', 'bigroom']);
  });

  it('Taper les temps : chaque temps en facile, le 1 ensuite, sans repères en difficile', () => {
    expect(preparerEssai('taper', 'facile', 1).details).toMatchObject({ mode: 'tous', tapsAttendus: 16 });
    expect(preparerEssai('taper', 'moyen', 1).details).toMatchObject({ mode: 'un', tapsAttendus: 4 });
    const difficile = preparerEssai('taper', 'difficile', 1);
    expect(difficile.reperesPhrase).toBe('coupes');
    expect(difficile.aides.grille).toBe(false);
  });

  it('Repérer les phrases : départ jamais sur un début de phrase, les 4 suivantes attendues', () => {
    for (let graine = 1; graine <= 100; graine++) {
      const c = preparerEssai('phrases', 'facile', graine);
      const depart = c.departs.A ?? 0;
      expect(depart % 32).not.toBe(0);
      if (c.details.exercice !== 'phrases') throw new Error('détails');
      expect(c.details.phrasesAttendues).toEqual(phrasesSuivantes(depart, 4));
      expect(c.details.phrasesAttendues[0] - depart).toBeGreaterThanOrEqual(8);
    }
    expect(preparerEssai('phrases', 'facile', 1).reperesPhrase).toBe('actifs');
    expect(preparerEssai('phrases', 'moyen', 1).reperesPhrase).toBe('coupes');
    expect(phrasesSuivantes(70, 2)).toEqual([96, 128]);
    expect(phrasesSuivantes(64, 1)).toEqual([96]);
  });

  it('Caler le tempo : écart de départ selon le niveau, B hors phase, sync seulement en facile', () => {
    const bornes = { facile: [1, 3], moyen: [2, 5], difficile: [3, 8] } as const;
    for (const niveau of NIVEAUX) {
      for (let graine = 1; graine <= 40; graine++) {
        const c = preparerEssai('caler', niveau, graine);
        if (c.details.exercice !== 'caler') throw new Error('détails');
        const ecart = Math.abs(c.details.ecartTempo) * 100;
        expect(ecart).toBeGreaterThanOrEqual(bornes[niveau][0] - 0.01);
        expect(ecart).toBeLessThanOrEqual(bornes[niveau][1] + 0.01);
        expect(Math.abs(c.details.decalagePhaseTemps)).toBeGreaterThanOrEqual(0.25);
        expect(c.commandes.B.includes('sync')).toBe(niveau === 'facile');
      }
    }
    expect(preparerEssai('caler', 'facile', 1).aides.bpm).toBe(true);
    expect(preparerEssai('caler', 'moyen', 1).aides).toMatchObject({ bpm: false, formesOnde: true });
    expect(preparerEssai('caler', 'difficile', 1).aides.formesOnde).toBe(false);
  });

  it('Lancer, Niveaux, Basses : cible, gain et phrase annoncée', () => {
    expect(preparerEssai('lancer', 'facile', 3).details).toMatchObject({ cible: 'mesure', quantize: false });
    expect(preparerEssai('lancer', 'moyen', 3).details).toMatchObject({ cible: 'phrase' });
    expect(preparerEssai('lancer', 'difficile', 3).aides.compteurPhrase).toBe(false);
    for (let graine = 1; graine <= 40; graine++) {
      const n = preparerEssai('niveaux', 'moyen', graine);
      const gain = Math.abs(n.gainsDb.B ?? 0);
      expect(gain).toBeGreaterThanOrEqual(3);
      expect(gain).toBeLessThanOrEqual(9);
      expect(n.aides.vuMetreB).toBe(false);
      const b = preparerEssai('basses', 'facile', graine);
      if (b.details.exercice !== 'basses') throw new Error('détails');
      expect(b.consigne).toContain(`phrase ${b.details.phraseAnnoncee}`);
      expect(b.details.debutPhraseTemps - (b.departs.A ?? 0)).toBeGreaterThanOrEqual(16);
      expect(b.departs.A).toBe(b.departs.B);
    }
    expect(preparerEssai('niveaux', 'difficile', 1).aides.vuMetreA).toBe(false);
    expect(preparerEssai('basses', 'difficile', 1).details).toMatchObject({ annonce: 'oreille', mode: 'progressive' });
  });

  it('Compatible ou pas ? : 10 paires, moitié compatibles', () => {
    for (const niveau of NIVEAUX) {
      for (let graine = 1; graine <= 30; graine++) {
        const c = preparerEssai('compatible', niveau, graine);
        if (c.details.exercice !== 'compatible') throw new Error('détails');
        const paires = c.details.paires;
        expect(paires).toHaveLength(10);
        expect(paires.filter((p) => estCompatible(p.a, p.b))).toHaveLength(5);
        expect(c.details.nommerRelation).toBe(niveau === 'difficile');
      }
    }
  });

  it('Transition complète : variantes, durée demandée, pas de sync', () => {
    for (const variante of VARIANTES_TRANSITION) {
      const c = preparerEssai('transition', 'moyen', 9, variante);
      expect(c.variante).toBe(variante);
      expect(c.commandes.A).not.toContain('sync');
      expect(c.commandes.crossfader).toBe(true);
      expect(c.consigne).toContain('BPM masqué');
    }
    expect(preparerEssai('transition', 'facile', 9, 'boucle').departs.A).toBeLessThan(0);
    expect(preparerEssai('transition', 'facile', 9, 'courte').details).toMatchObject({ dureeMinMesures: 0, dureeMaxMesures: 8 });
    expect(preparerEssai('transition', 'facile', 9).details).toMatchObject({ variante: 'longue', dureeMinMesures: 16, dureeMaxMesures: 32 });
  });

  it('Garder le calage et Qui va plus vite ? : dérive et escalier tirés d’avance', () => {
    const g = preparerEssai('garder', 'difficile', 5);
    if (g.details.exercice !== 'garder') throw new Error('détails');
    expect(Math.abs(g.details.deriveTempo)).toBeGreaterThanOrEqual(0.0004);
    expect(Math.abs(g.details.deriveTempo)).toBeLessThanOrEqual(0.0005);
    const p = preparerEssai('plus-vite', 'facile', 5);
    if (p.details.exercice !== 'plus-vite') throw new Error('détails');
    expect(p.details.plusRapide).toHaveLength(14);
    expect(p.details).toMatchObject({ ecartDepartPct: 2, reecoutes: 1, mesuresEcoute: 4 });
    expect(p.aides.bpm).toBe(false);
  });

  it('calcule les pitchs qui dépendent des tempos des pistes', () => {
    expect(pitchPourCaler(125, 120)).toBeCloseTo(125 / 120 - 1, 10);
    expect(pitchPourCaler(125, 125, 0.01)).toBeCloseTo(0.01, 10);
    expect(pitchAvecDerive(124, 124, 0.0003)).toBeCloseTo(0.0003, 10);
    const simple = pitchsDeDepart(124, 126, 0.02, 8);
    expect(simple.A).toBe(0);
    expect(126 * (1 + simple.B)).toBeCloseTo(124 * 1.02, 6);
    // Écart de 8 % sur une piste déjà 4 % plus lente : B sortirait de ±8 %, A est décalée aussi.
    const borne = pitchsDeDepart(130, 125, 0.08, 8);
    expect(Math.abs(borne.B)).toBeLessThanOrEqual(0.08);
    expect(Math.abs(borne.A)).toBeLessThanOrEqual(0.08);
    expect((125 * (1 + borne.B)) / (130 * (1 + borne.A))).toBeCloseTo(1.08, 6);
    const pv = pitchsPlusVite(125, 120, 'B', 0.01);
    expect(120 * (1 + pv.B)).toBeCloseTo(125 * 1.01, 6);
    expect(pitchsPlusVite(125, 120, 'A', 0.01).A).toBe(0.01);
  });

  it('fait un essai du journal', () => {
    const config = preparerEssai('transition', 'moyen', 77, 'boucle');
    const essai = versEssai(config, { mesures: [], verdict: 'presque', principal: 3.5, criteres: [] }, 1000, 61.6);
    expect(essai).toMatchObject({ exercice: 'transition', niveau: 'moyen', graine: 77, variante: 'boucle', dureeS: 62, principal: 3.5 });
  });
});
