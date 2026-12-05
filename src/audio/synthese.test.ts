import { describe, expect, it } from 'vitest';
import { pisteNumero } from '@/pistes/catalogue';
import { genererPiste } from '@/pistes/generateur';
import { decoderForme, encoderForme, formeApprochee, VALEURS_PAR_TEMPS } from './formeOnde';
import { gainNormalisation, mesurerSonieDb, rendreSegment, SONIE_CIBLE_DB } from './rendu';
import { cleSon, longueurTemps, preparerBanqueSync, sonsDistincts } from './sons';

const piste = genererPiste(pisteNumero(17));
const banque = preparerBanqueSync(piste, 24000);

describe('synthèse', () => {
  it('calcule chaque son distinct une fois, fini et borné', () => {
    expect(banque.sons.size).toBe(sonsDistincts(piste).size);
    for (const son of banque.sons.values()) {
      expect(son.canaux.length === 1 || son.canaux.length === 2).toBe(true);
      for (const c of son.canaux) {
        expect(c.length).toBeGreaterThan(0);
        let crete = 0;
        let finis = true;
        for (let i = 0; i < c.length; i++) {
          if (!Number.isFinite(c[i])) finis = false;
          crete = Math.max(crete, Math.abs(c[i]));
        }
        expect(finis).toBe(true);
        expect(crete).toBeLessThanOrEqual(1);
      }
    }
    for (const ev of piste.evenements) expect(banque.sons.has(cleSon(ev))).toBe(true);
  });

  it('les sons tenus durent au moins leur durée', () => {
    for (const ev of piste.evenements) {
      if (ev.instrument === 'nappe' || ev.instrument === 'accord') expect(longueurTemps(banque, ev, piste.def.bpm)).toBeGreaterThanOrEqual(ev.duree * 0.9);
    }
  });

  it('le drop sonne plus fort que l’intro et la sonie se ramène à −14 dBFS', () => {
    const intro = piste.sections[0];
    const drop = piste.sections.find((s) => s.type === 'drop');
    if (!drop) throw new Error('drop absent');
    const rms = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
    const rIntro = rms(rendreSegment(piste, banque, intro.debut, intro.debut + 32));
    const rDrop = rms(rendreSegment(piste, banque, drop.debut, drop.debut + 32));
    expect(rDrop).toBeGreaterThan(rIntro);
    const sonie = mesurerSonieDb(piste, banque);
    expect(sonie).toBeGreaterThan(-30);
    expect(sonie).toBeLessThan(0);
    expect(20 * Math.log10(gainNormalisation(sonie)) + sonie).toBeCloseTo(SONIE_CIBLE_DB, 9);
  });
});

describe('forme d’onde', () => {
  it('forme approchée : 32 valeurs par temps, trois bandes entre 0 et 1, graves absents du breakdown', () => {
    const f = formeApprochee(piste);
    expect(f.resolution).toBe(VALEURS_PAR_TEMPS);
    expect(f.longueur).toBe(piste.totalTemps * 32);
    for (const b of [f.graves, f.mediums, f.aigus]) {
      expect(b.length).toBe(f.longueur);
      expect(Math.max(...b)).toBeCloseTo(1, 6);
      expect(Math.min(...b)).toBeGreaterThanOrEqual(0);
    }
    const bd = piste.sections.find((s) => s.type === 'breakdown');
    if (!bd) throw new Error('breakdown absent');
    const gravesBd = f.graves.subarray((bd.debut + 8) * 32, bd.fin * 32);
    const groove = piste.sections.find((s) => s.type === 'groove');
    if (!groove) throw new Error('groove absent');
    const gravesGroove = f.graves.subarray(groove.debut * 32, groove.fin * 32);
    const moyenne = (x: Float32Array) => x.reduce((s, v) => s + v, 0) / x.length;
    expect(moyenne(gravesBd)).toBeLessThan(moyenne(gravesGroove) * 0.5);
  });

  it('s’encode et se décode à l’identique (cache IndexedDB)', () => {
    const f = formeApprochee(piste);
    const g = decoderForme(encoderForme(f));
    expect(g.longueur).toBe(f.longueur);
    expect(g.graves).toEqual(f.graves);
    expect(g.aigus).toEqual(f.aigus);
  });
});
