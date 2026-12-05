import { describe, expect, it } from 'vitest';
import { cle, lireTonalite } from './harmonie';
import {
  ajouterTap,
  bpmDesTaps,
  bpmEffectif,
  calculerTempo,
  clicsEntre,
  creerTapTempo,
  dansPlage,
  mesurerLatence,
  PAUSE_TAP_MS,
  pitchPour,
  positionCompteur,
  retirerLatence,
  tapsExpires,
  TAPS_LATENCE,
  tempoDoubleOuMoitie,
} from './tempo';

describe('calculateur de tempo', () => {
  it('124 → 128 demande +3,23 %', () => {
    const r = calculerTempo(124, 128);
    expect(r.pourcent).toBe(3.23);
    expect(r.dansPlage[8]).toBe(true);
  });

  it('120 → 132 demande +10 %, hors de ±8 %', () => {
    const r = calculerTempo(120, 132);
    expect(r.pourcent).toBe(10);
    expect(r.dansPlage[8]).toBe(false);
    expect(r.dansPlage[16]).toBe(true);
    expect(r.dansPlage[50]).toBe(true);
  });

  it('donne le décalage de tonalité sans key lock', () => {
    const r = calculerTempo(120, 127.2, lireTonalite('8A') ?? undefined);
    expect(r.demiTons).toBeCloseTo(1.0088, 3);
    expect(r.tonalite && cle(r.tonalite)).toBe('3A');
    expect(calculerTempo(128, 124).pourcent).toBe(-3.13);
  });

  it('calcule pitch et tempo effectif', () => {
    expect(pitchPour(100, 108)).toBeCloseTo(0.08, 10);
    expect(bpmEffectif(125, 0.02)).toBeCloseTo(127.5, 10);
    expect(dansPlage(0.08, 8)).toBe(true);
    expect(dansPlage(0.0801, 8)).toBe(false);
  });

  it('signale le tempo double ou moitié sans l’imposer', () => {
    expect(tempoDoubleOuMoitie(87, 174)).toEqual({ facteur: 2, bpmEquivalent: 174, pitch: 0 });
    expect(tempoDoubleOuMoitie(174, 88)?.facteur).toBe(0.5);
    expect(tempoDoubleOuMoitie(124, 128)).toBeNull();
    expect(tempoDoubleOuMoitie(100, 150)).toBeNull();
  });
});

describe('tap tempo', () => {
  it('taps réguliers à 500 ms → 120,00 BPM', () => {
    let taps: number[] = [];
    for (let i = 0; i < 10; i++) taps = ajouterTap(taps, 1000 + i * 500);
    expect(bpmDesTaps(taps)).toBe(120);
  });

  it('attend 4 taps', () => {
    const tap = creerTapTempo();
    expect(tap.taper(0)).toBeNull();
    expect(tap.taper(500)).toBeNull();
    expect(tap.taper(1000)).toBeNull();
    expect(tap.taper(1500)).toBe(120);
  });

  it('se remet à zéro après 2 s sans tap', () => {
    const tap = creerTapTempo();
    [0, 500, 1000, 1500].forEach((t) => tap.taper(t));
    expect(tap.bpm()).toBe(120);
    expect(tap.expire(1500 + PAUSE_TAP_MS + 1)).toBe(true);
    expect(tap.taper(1500 + PAUSE_TAP_MS + 1)).toBeNull();
    expect(tap.nombre()).toBe(1);
    expect(tapsExpires([], 0)).toBe(true);
  });

  it('écarte un tap doublé ou oublié (moyenne robuste) et garde les 8 derniers intervalles', () => {
    // 125 BPM = 480 ms ; un tap oublié donne un intervalle de 960 ms, écarté.
    const taps = [0, 480, 960, 1920, 2400, 2880, 3360];
    expect(bpmDesTaps(taps)).toBe(125);
    let serie: number[] = [];
    for (let i = 0; i < 6; i++) serie = ajouterTap(serie, i * 600); // 100 BPM
    for (let i = 1; i <= 8; i++) serie = ajouterTap(serie, 3000 + i * 500); // puis 120 BPM
    expect(serie).toHaveLength(9);
    expect(bpmDesTaps(serie)).toBe(120);
  });
});

describe('compteur de temps et de phrases', () => {
  it('avance temps, mesure et phrase au tempo trouvé', () => {
    // 120 BPM : un temps toutes les 500 ms.
    expect(positionCompteur(0, 0, 120)).toMatchObject({ temps: 1, mesure: 1, phrase: 1, tempsEcoules: 0 });
    expect(positionCompteur(750, 0, 120)).toMatchObject({ temps: 2, mesure: 1, phrase: 1, fraction: 0.5 });
    expect(positionCompteur(2000, 0, 120)).toMatchObject({ temps: 1, mesure: 2, phrase: 1 });
    expect(positionCompteur(16000, 0, 120)).toMatchObject({ temps: 1, mesure: 1, phrase: 2, tempsEcoules: 32 });
    expect(positionCompteur(-500, 0, 120)).toMatchObject({ temps: 4, mesure: 8, phrase: 0 });
  });

  it('« Recaler sur le 1 » : la référence devient le tap', () => {
    expect(positionCompteur(10_250, 10_000, 120)).toMatchObject({ temps: 1, mesure: 1, phrase: 1 });
  });

  it('donne les clics avec accent de phrase et de mesure', () => {
    const clics = clicsEntre(0, 16_500, 0, 120);
    expect(clics).toHaveLength(33);
    expect(clics[0]).toEqual({ t: 0, type: 'phrase' });
    expect(clics[1].type).toBe('temps');
    expect(clics[4].type).toBe('mesure');
    expect(clics[32]).toEqual({ t: 16_000, type: 'phrase' });
    expect(clicsEntre(250, 1000, 0, 120).map((c) => c.t)).toEqual([500]);
  });
});

describe('latence (spec 009)', () => {
  it('taps décalés de 40 ms → latence de 40 ms, retirée des mesures', () => {
    // Clic à 120 BPM ; taps 40 ms après chaque clic, avec un peu de jeu et un tap raté.
    const clics = Array.from({ length: TAPS_LATENCE }, (_, i) => 1000 + i * 500);
    const jeu = [3, -2, 1, -4, 2, 0, -1, 4, -3, 2, 1, -2, 0, -3, -1, 2];
    const taps = clics.map((c, i) => c + 40 + jeu[i]);
    taps[9] = clics[9] + 190;
    expect(mesurerLatence(taps, clics)).toBe(40);
    expect(retirerLatence(1.04, 40)).toBeCloseTo(1, 10);
    expect(mesurerLatence(taps.slice(0, 4), clics)).toBeNull();
    expect(mesurerLatence(taps, [])).toBeNull();
  });
});
