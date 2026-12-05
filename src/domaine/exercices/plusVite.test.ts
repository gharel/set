// Escalier adaptatif de « Qui va plus vite ? » (spec 004).
import { describe, expect, it } from 'vitest';
import { hasard } from '../hasard';
import {
  creerEscalier,
  ecartCourant,
  ESCALIER,
  escalierTermine,
  noterPlusVite,
  rejouerEscalier,
  repondreEscalier,
  seuilEstime,
  type EtatEscalier,
} from './plusVite';

/** Fait passer l’escalier à un répondant : `repond(ecartPct)` dit s’il a bien répondu. */
function simuler(repond: (ecartPct: number) => boolean): EtatEscalier {
  let etat = creerEscalier();
  while (!escalierTermine(etat)) etat = repondreEscalier(etat, repond(ecartCourant(etat) * 100));
  return etat;
}

describe('escalier « deux bonnes, une mauvaise »', () => {
  it('part de 2 % et compte 14 essais', () => {
    const etat = creerEscalier();
    expect(ecartCourant(etat)).toBe(0.02);
    expect(simuler(() => true).reponses).toHaveLength(ESCALIER.essais);
  });

  it('réduit l’écart après deux bonnes réponses, l’augmente après une erreur, par pas de 0,1 % puis 0,05 % sous 0,5 %', () => {
    // Fin de la phase rapide à 1 % (erreur), puis règle classique.
    let etat = rejouerEscalier([true, false]);
    expect(etat.ecartCentiemes).toBe(110);
    etat = repondreEscalier(etat, true);
    expect(etat.ecartCentiemes).toBe(110);
    etat = repondreEscalier(etat, true);
    expect(etat.ecartCentiemes).toBe(100);
    etat = repondreEscalier(etat, false);
    expect(etat.ecartCentiemes).toBe(110);
    // Sous 0,5 % : pas de 0,05 %.
    let fin = rejouerEscalier([true, true, true, false]); // 2 → 1 → 0,5 → 0,25 (erreur)
    expect(fin.ecartCentiemes).toBe(30);
    fin = rejouerEscalier([true, true, true, false, true, true]);
    expect(fin.ecartCentiemes).toBe(25);
    // Autour de 0,5 % : 0,5 → 0,45 en descendant, 0,5 → 0,6 en montant.
    expect(rejouerEscalier([true, true, false, true, true]).ecartCentiemes).toBe(50);
  });

  it('ne modifie pas l’état reçu', () => {
    const etat = creerEscalier();
    repondreEscalier(etat, true);
    expect(etat.ecartCentiemes).toBe(200);
    expect(etat.reponses).toHaveLength(0);
  });

  it('converge vers le seuil d’un répondant simulé', () => {
    for (const seuil of [0.1, 0.4, 0.7, 1, 1.5]) {
      const etat = simuler((ecart) => ecart >= seuil - 1e-9);
      expect(etat.renversements.length).toBeGreaterThanOrEqual(4);
      expect(Math.abs(seuilEstime(etat) - seuil), `seuil ${seuil}`).toBeLessThanOrEqual(0.1);
    }
  });

  it('suit en moyenne un répondant qui se trompe parfois', () => {
    // Fonction psychométrique de Weibull, à choix forcé entre deux : 70,7 % de bonnes réponses vers 0,6 %.
    const alpha = 0.8;
    const point707 = alpha * Math.sqrt(-Math.log(0.586));
    const estimations: number[] = [];
    for (let graine = 1; graine <= 300; graine++) {
      const alea = hasard(graine);
      const etat = simuler((ecart) => alea() < 0.5 + 0.5 * (1 - Math.exp(-((ecart / alpha) ** 2))));
      estimations.push(seuilEstime(etat));
    }
    const moyenne = estimations.reduce((s, v) => s + v, 0) / estimations.length;
    expect(moyenne).toBeGreaterThan(point707 * 0.6);
    expect(moyenne).toBeLessThan(point707 * 1.4);
  });

  it('sans renversement, le seuil est l’écart atteint', () => {
    const etat = simuler(() => true);
    expect(etat.renversements).toHaveLength(0);
    expect(seuilEstime(etat)).toBe(0.05);
  });
});

describe('notation de « Qui va plus vite ? »', () => {
  it('rend le seuil estimé, les bonnes réponses et le verdict', () => {
    const justes = simuler((ecart) => ecart >= 0.4 - 1e-9).reponses.map((r) => r.juste);
    const r = noterPlusVite({ justes });
    expect(r.principal).toBeCloseTo(0.38, 2);
    expect(r.verdict).toBe('reussi');
    expect(r.mesures.find((m) => m.cle === 'bonnes')?.valeur).toBe(justes.filter(Boolean).length);
    expect(noterPlusVite({ justes: simuler((ecart) => ecart >= 0.8).reponses.map((x) => x.juste) }).verdict).toBe('presque');
    expect(noterPlusVite({ justes: simuler((ecart) => ecart >= 1.6).reponses.map((x) => x.juste) }).verdict).toBe('retravailler');
  });
});
