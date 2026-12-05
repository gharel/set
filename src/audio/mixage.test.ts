import { describe, expect, it } from 'vitest';
import {
  bornerEq,
  dbVersGain,
  EQ_MAX_DB,
  EQ_MIN_DB,
  gainEntree,
  gainEq,
  gainFader,
  gainsCrossfader,
  gainVersDb,
  mixetteNeutre,
  niveauGravesDb,
  reglageFiltre,
  routageCasque,
} from './mixage';

describe('égaliseur', () => {
  it('coupe totalement la bande au minimum', () => {
    expect(gainEq(EQ_MIN_DB)).toBe(0);
    expect(gainEq(-Infinity)).toBe(0);
    expect(gainEq(-40)).toBe(0);
    expect(bornerEq(EQ_MIN_DB)).toBe(-Infinity);
  });

  it('est neutre à 0 dB, monte jusqu’à +6 dB et reste audible juste au-dessus du minimum', () => {
    expect(gainEq(0)).toBe(1);
    expect(gainEq(12)).toBeCloseTo(dbVersGain(EQ_MAX_DB), 12);
    expect(gainVersDb(gainEq(-25.9))).toBeCloseTo(-25.9, 9);
    expect(bornerEq(9)).toBe(EQ_MAX_DB);
  });

  it('graves coupés : niveau de graves effectif à −∞ ; fader à mi-course : −6 dB', () => {
    const m = mixetteNeutre();
    m.crossfader = -1;
    m.voies.A.eq.graves = -Infinity;
    expect(niveauGravesDb(m, 'A')).toBe(-Infinity);
    m.voies.A.eq.graves = 0;
    m.voies.A.fader = 0.5;
    expect(niveauGravesDb(m, 'A')).toBeCloseTo(-6.02, 2);
    // B coupée par le crossfader tout à gauche.
    expect(niveauGravesDb(m, 'B')).toBe(-Infinity);
  });
});

describe('crossfader', () => {
  it('courbe douce : −3 dB de chaque côté au centre, puissance constante sur toute la course', () => {
    const c = gainsCrossfader(0, 'douce');
    expect(gainVersDb(c.A)).toBeCloseTo(-3.01, 2);
    expect(gainVersDb(c.B)).toBeCloseTo(-3.01, 2);
    for (let x = -1; x <= 1.0001; x += 0.05) {
      const g = gainsCrossfader(x, 'douce');
      expect(g.A * g.A + g.B * g.B).toBeCloseTo(1, 12);
    }
  });

  it('courbe douce : A seule à gauche, B seule à droite, variation monotone', () => {
    expect(gainsCrossfader(-1)).toEqual({ A: 1, B: 0 });
    expect(gainsCrossfader(1)).toEqual({ A: 0, B: 1 });
    let precedent = gainsCrossfader(-1);
    for (let x = -0.95; x <= 1.0001; x += 0.05) {
      const g = gainsCrossfader(x);
      expect(g.A).toBeLessThanOrEqual(precedent.A + 1e-12);
      expect(g.B).toBeGreaterThanOrEqual(precedent.B - 1e-12);
      precedent = g;
    }
  });

  it('courbe franche : les deux voies pleines au centre, coupure sur les derniers 5 %', () => {
    expect(gainsCrossfader(0, 'franche')).toEqual({ A: 1, B: 1 });
    expect(gainsCrossfader(0.9, 'franche').A).toBeCloseTo(1, 9);
    expect(gainsCrossfader(-0.9, 'franche').B).toBeCloseTo(1, 9);
    expect(gainsCrossfader(1, 'franche')).toEqual({ A: 0, B: 1 });
    expect(gainsCrossfader(0.95, 'franche').A).toBeCloseTo(0.5, 12);
  });
});

describe('faders et gain', () => {
  it('suivent leurs courbes', () => {
    expect(gainFader(0.5, 'lineaire')).toBe(0.5);
    expect(gainVersDb(gainFader(0.5, 'douce'))).toBeCloseTo(-12.04, 2);
    expect(gainVersDb(gainFader(0.5, 'franche'))).toBeCloseTo(-0.56, 2);
    for (const c of ['douce', 'lineaire', 'franche'] as const) {
      expect(gainFader(0, c)).toBe(0);
      expect(gainFader(1, c)).toBe(1);
    }
    expect(gainVersDb(gainEntree(30))).toBeCloseTo(12, 9);
    expect(gainVersDb(gainEntree(-30))).toBeCloseTo(-24, 9);
  });
});

describe('filtre de voie', () => {
  it('neutre au centre, passe-bas à gauche, passe-haut à droite', () => {
    expect(reglageFiltre(0).actif).toBe('neutre');
    expect(reglageFiltre(0.01).actif).toBe('neutre');
    const pb = reglageFiltre(-1);
    expect(pb.actif).toBe('passe-bas');
    expect(pb.passeBas.frequence).toBeCloseTo(100, 6);
    const ph = reglageFiltre(1);
    expect(ph.actif).toBe('passe-haut');
    expect(ph.passeHaut.frequence).toBeCloseTo(8000, 6);
    expect(reglageFiltre(-0.5).passeBas.frequence).toBeLessThan(reglageFiltre(-0.2).passeBas.frequence);
    expect(reglageFiltre(0.5).passeHaut.frequence).toBeGreaterThan(reglageFiltre(0.2).passeHaut.frequence);
    // Neutre : le passe-bas reste sous Nyquist.
    expect(reglageFiltre(0, 44100).passeBas.frequence).toBeLessThan(22050);
  });
});

describe('casque', () => {
  it('split : cue à gauche, master à droite, sans mélange', () => {
    const r = routageCasque('split', 0.5, true);
    expect(r.gauche).toEqual({ master: 0, cue: 1 });
    expect(r.droite).toEqual({ master: 1, cue: 0 });
    expect(r.masterStereo).toBe(0);
    expect(r.cueStereo).toBe(0);
    expect(r.split).toBe(1);
    // Indépendant du dosage.
    expect(routageCasque('split', 0, false).gauche).toEqual({ master: 0, cue: 1 });
  });

  it('mélange : dosage cue et master dans les deux oreilles ; master seul sans pré-écoute', () => {
    const r = routageCasque('melange', 0.25, true);
    expect(r.gauche).toEqual({ master: 0.75, cue: 0.25 });
    expect(r.droite).toEqual(r.gauche);
    expect(r.split).toBe(0);
    const sans = routageCasque('melange', 0.25, false);
    expect(sans.gauche).toEqual({ master: 1, cue: 0 });
    expect(routageCasque('melange', 2, true).cueStereo).toBe(1);
  });
});
