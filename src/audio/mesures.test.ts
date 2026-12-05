import { describe, expect, it } from 'vitest';
import { combinerNiveaux, decalageMs, enDb, niveauDe, parSeizieme, SILENCE_DB, type Niveau, type Releve } from './mesures';

describe('décalage entre A et B', () => {
  it('positif quand B est en retard, négatif en avance, au temps le plus proche', () => {
    // 120 BPM : un temps = 500 ms ; B 0,04 temps derrière = 20 ms de retard.
    expect(decalageMs(10, 9.96, 120, 120)).toBeCloseTo(20, 9);
    expect(decalageMs(10, 10.04, 120, 120)).toBeCloseTo(-20, 9);
    // Au temps le plus proche : B une mesure plus loin, même décalage.
    expect(decalageMs(10, 13.96, 120, 120)).toBeCloseTo(20, 9);
    expect(decalageMs(10, 10, 120, 120)).toBe(0);
    // Ramené dans ±1/2 temps.
    expect(Math.abs(decalageMs(10, 10.6, 120, 120))).toBeLessThanOrEqual(250);
  });
});

describe('niveaux', () => {
  it('RMS et crête d’une sinusoïde pleine échelle', () => {
    const n = 48000;
    const x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = Math.sin((2 * Math.PI * 1000 * i) / 48000);
    const niveau = niveauDe(x);
    expect(niveau.rmsDb).toBeCloseTo(-3.01, 2);
    expect(niveau.creteDb).toBeCloseTo(0, 2);
  });

  it('silence au plancher', () => {
    expect(niveauDe(new Float32Array(128))).toEqual({ rmsDb: SILENCE_DB, creteDb: SILENCE_DB });
    expect(enDb(0)).toBe(SILENCE_DB);
    expect(combinerNiveaux([])).toEqual({ rmsDb: SILENCE_DB, creteDb: SILENCE_DB });
  });

  it('combine en puissance moyenne et crête maximale', () => {
    const c = combinerNiveaux([
      { rmsDb: -10, creteDb: -3 },
      { rmsDb: -10, creteDb: -1 },
    ]);
    expect(c.rmsDb).toBeCloseTo(-10, 9);
    expect(c.creteDb).toBe(-1);
  });

  it('regroupe les relevés par 1/16 de temps de la platine de référence', () => {
    const n = (db: number): Niveau => ({ rmsDb: db, creteDb: db });
    const releves: Releve[] = [
      { t: 0, positions: { A: 0.01, B: null }, A: n(-10), B: n(-100), master: n(-10) },
      { t: 0.025, positions: { A: 0.05, B: null }, A: n(-10), B: n(-100), master: n(-10) },
      { t: 0.05, positions: { A: 0.07, B: 1 }, A: n(-20), B: n(-6), master: n(-6) },
      { t: 0.075, positions: { A: null, B: 2 }, A: n(-100), B: n(-6), master: n(-6) },
    ];
    const s = parSeizieme(releves, 'A');
    expect(s.map((x) => x.indice)).toEqual([0, 1]);
    expect(s[0].temps).toBe(0);
    expect(s[0].A.rmsDb).toBeCloseTo(-10, 9);
    expect(s[1].temps).toBe(1 / 16);
    expect(s[1].A.rmsDb).toBeCloseTo(-20, 9);
    expect(s[1].B.rmsDb).toBeCloseTo(-6, 9);
  });
});
