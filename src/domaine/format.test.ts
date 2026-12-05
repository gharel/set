import { describe, expect, it } from 'vitest';
import { arrondir, avecUnite, duree, ESPACE_INSECABLE as e, fr, guillemets, minutage, MOINS, nombre, pourcent, quantite } from './format';

describe('format', () => {
  it('écrit les nombres à la française', () => {
    expect(nombre(0.05, 2)).toBe('0,05');
    expect(nombre(-3.2, 1)).toBe(`${MOINS}3,2`);
    expect(nombre(3.2258, 2, { signe: true })).toBe('+3,23');
    expect(nombre(-0.001, 2, { signe: true })).toBe('0,00');
    expect(nombre(124, 2, { sansZerosInutiles: true })).toBe('124');
    expect(nombre(123.5, 2, { sansZerosInutiles: true })).toBe('123,5');
    expect(nombre(12500)).toBe(`12${e}500`);
    expect(nombre(1200)).toBe('1200');
  });

  it('sépare nombre et unité par une espace insécable', () => {
    expect(avecUnite(12, 'ms')).toBe(`12${e}ms`);
    expect(avecUnite(0.05, 'BPM', 2)).toBe(`0,05${e}BPM`);
    expect(pourcent(3.2258, 2, { signe: true })).toBe(`+3,23${e}%`);
  });

  it('applique la typographie française', () => {
    expect(fr('6 ms : calé')).toBe(`6${e}ms${e}: calé`);
    expect(fr('Touchez « Nouvelle phrase » ; puis ?')).toBe(`Touchez «${e}Nouvelle phrase${e}»${e}; puis${e}?`);
    expect(guillemets('effacer')).toBe(`«${e}effacer${e}»`);
  });

  it('accorde les quantités', () => {
    expect(quantite(1, 'phrase')).toBe(`1${e}phrase`);
    expect(quantite(3, 'phrase')).toBe(`3${e}phrases`);
    expect(quantite(2, 'temps', 'temps')).toBe(`2${e}temps`);
  });

  it('écrit les durées', () => {
    expect(duree(45)).toBe(`45${e}s`);
    expect(duree(272)).toBe(`4${e}min${e}32${e}s`);
    expect(duree(3900)).toBe(`1${e}h${e}05${e}min`);
    expect(minutage(272)).toBe('4:32');
    expect(minutage(3723)).toBe('1:02:03');
  });

  it('arrondit sans zéro négatif', () => {
    expect(arrondir(-0.0001, 2)).toBe(0);
    expect(Object.is(arrondir(-0.0001, 2), -0)).toBe(false);
    expect(arrondir(3.14159, 2)).toBe(3.14);
  });
});
