// Notation des exercices sur des cas construits (spec 004 § Tests).
import { describe, expect, it } from 'vitest';
import { ESPACE_INSECABLE as e, fr } from '../format';
import { lireTonalite } from '../harmonie';
import type { Tonalite } from '../types';
import {
  raisonTaper,
  analyserLancement,
  libelleVerdict,
  noterBasses,
  noterCaler,
  noterCompatible,
  noterGarder,
  noterLancer,
  noterNiveaux,
  noterPhrases,
  noterTaper,
  noterTransition,
  corrigerReponse,
  pireVerdict,
  sensDecalage,
  seuilsDe,
  type EntreeTransition,
  type PaireTonalites,
} from './index';

const temps16 = (debut = 10, bpm = 125) => Array.from({ length: 16 }, (_, i) => debut + (i * 60) / bpm);
const valeur = (r: { mesures: { cle: string; valeur: number }[] }, cle: string) => r.mesures.find((m) => m.cle === cle)?.valeur;
const sens = (r: { mesures: { cle: string; sens?: string }[] }, cle: string) => r.mesures.find((m) => m.cle === cle)?.sens ?? '';

describe('commun', () => {
  it('dit le sens d’un décalage', () => {
    expect(sensDecalage(6, { caleMs: 10, presqueMs: 25 })).toBe(`6${e}ms${e}: calé, on n’entend qu’un seul kick`);
    expect(sensDecalage(40, { caleMs: 10, presqueMs: 25 })).toContain('on entend deux kicks (effet de galop)');
    expect(pireVerdict('reussi', 'presque', 'reussi')).toBe('presque');
    expect(libelleVerdict('reussi', 'caler')).toBe('Calé');
    expect(libelleVerdict('retravailler')).toBe('À retravailler');
  });
});

describe('Taper les temps', () => {
  it('taps parfaits → 0 ms, réussi', () => {
    const t = temps16();
    const r = noterTaper({ taps: t, temps: t }, 'facile');
    expect(r.principal).toBe(0);
    expect(r.verdict).toBe('reussi');
    expect(valeur(r, 'oublies')).toBe(0);
  });

  it('taps décalés de 20 ms → 20 ms', () => {
    const t = temps16();
    const r = noterTaper({ taps: t.map((x) => x + 0.02), temps: t }, 'facile');
    expect(r.principal).toBeCloseTo(20, 1);
    expect(valeur(r, 'regularite')).toBeCloseTo(0, 1);
    expect(valeur(r, 'tendance')).toBeCloseTo(20, 1);
    expect(sens(r, 'tendance')).toContain('après le temps');
    expect(r.verdict).toBe('reussi');
  });

  it('au-delà de 50 ms → à retravailler ; oublis comptés', () => {
    const t = temps16();
    expect(noterTaper({ taps: t.map((x) => x - 0.07), temps: t }, 'facile').verdict).toBe('retravailler');
    // Un oubli est admis pour « réussi » (seuil fautesReussi), deux font tomber à « presque ».
    const un = noterTaper({ taps: t.slice(0, 15), temps: t }, 'facile');
    expect(valeur(un, 'oublies')).toBe(1);
    expect(un.verdict).toBe('reussi');
    expect(raisonTaper(un.mesures, un.verdict)).toBeNull();
    const r = noterTaper({ taps: t.slice(0, 14), temps: t }, 'facile');
    expect(valeur(r, 'oublies')).toBe(2);
    expect(r.verdict).toBe('presque');
    expect(raisonTaper(r.mesures, r.verdict)).toBe(fr('Pas encore réussi : 2 temps oubliés, pour 1 admis au plus.'));
    expect(noterTaper({ taps: [], temps: t }, 'facile').verdict).toBe('retravailler');
  });

  it('raison : l’écart moyen au-dessus du seuil est nommé', () => {
    const t = temps16();
    const r = noterTaper({ taps: t.map((x) => x + 0.03), temps: t }, 'facile');
    expect(r.verdict).toBe('presque');
    expect(raisonTaper(r.mesures, r.verdict)).toBe(fr('Pas encore réussi : l’écart moyen (30 ms) dépasse 25 ms.'));
  });

  it('mode « le 1 » : un tap sur le temps 3 est raté', () => {
    const t = temps16();
    const uns = [0, 4, 8, 12].map((i) => t[i]);
    const parfait = noterTaper({ taps: uns, temps: t }, 'moyen');
    expect(parfait.verdict).toBe('reussi');
    const r = noterTaper({ taps: [...uns, t[2]], temps: t }, 'moyen');
    expect(valeur(r, 'rates')).toBe(1);
    expect(r.verdict).not.toBe('reussi');
    expect(sens(r, 'rates')).toContain('raté');
    // Le premier temps de la fenêtre peut être un 3 : la numérotation suit `numeroPremier`.
    const decale = noterTaper({ taps: [t[2], t[6], t[10], t[14]], temps: t, numeroPremier: 3 }, 'difficile');
    expect(decale.verdict).toBe('reussi');
  });
});

describe('Repérer les phrases', () => {
  const attendus = [64, 96, 128, 160];
  it('4 sur 4 sans fausse alerte → réussi', () => {
    const r = noterPhrases({ touches: [64.2, 95.5, 128, 160.4], attendus });
    expect(r.principal).toBe(4);
    expect(valeur(r, 'ecart')).toBeCloseTo(0.28, 2);
    expect(r.verdict).toBe('reussi');
  });
  it('3 sur 4 → presque ; une fausse alerte empêche « réussi »', () => {
    expect(noterPhrases({ touches: [64, 96, 128, 150], attendus }).verdict).toBe('presque');
    const r = noterPhrases({ touches: [64, 80, 96, 128, 160], attendus });
    expect(valeur(r, 'fausses')).toBe(1);
    expect(r.verdict).toBe('presque');
  });
  it('2 sur 4 → à retravailler', () => {
    expect(noterPhrases({ touches: [64, 97.5, 128], attendus }).verdict).toBe('retravailler');
  });
});

describe('Caler le tempo', () => {
  it('0,03 BPM et 8 ms → calé', () => {
    const r = noterCaler({ bpmA: 125, bpmB: 125.03, decalagesMs: Array.from({ length: 32 }, () => 8), tempsMisS: 42 });
    expect(r.verdict).toBe('reussi');
    expect(r.principal).toBe(8);
    expect(sens(r, 'decalage')).toBe(`8${e}ms${e}: calé, on n’entend qu’un seul kick`);
    expect(libelleVerdict(r.verdict, 'caler')).toBe('Calé');
  });
  it('0,1 BPM et 20 ms → presque ; 40 ms → deux kicks', () => {
    expect(noterCaler({ bpmA: 125, bpmB: 125.1, decalagesMs: Array(32).fill(20), tempsMisS: 30 }).verdict).toBe('presque');
    const r = noterCaler({ bpmA: 125, bpmB: 125, decalagesMs: Array(32).fill(-40), tempsMisS: 30 });
    expect(r.verdict).toBe('retravailler');
    expect(sens(r, 'decalage')).toContain('on entend deux kicks (effet de galop)');
  });
  it('mesure la dérive', () => {
    const d = Array.from({ length: 32 }, (_, i) => i * 0.5);
    expect(valeur(noterCaler({ bpmA: 125, bpmB: 125.1, decalagesMs: d, tempsMisS: 10 }), 'derive')).toBeCloseTo(15.5, 1);
  });
});

describe('Lancer au bon moment', () => {
  it('lancement un temps trop tôt → phrase non respectée, « 1 temps trop tôt »', () => {
    const r = noterLancer({ positionA: 32 * 5 - 1, bpmA: 125 }, 'moyen');
    expect(valeur(r, 'respect')).toBe(0);
    expect(valeur(r, 'tempsDecales')).toBe(-1);
    expect(sens(r, 'respect')).toBe(`Non${e}: 1${e}temps trop tôt.`);
    expect(r.verdict).toBe('retravailler');
    expect(r.principal).toBeCloseTo(480, 0);
  });
  it('sur le 1 de la phrase à 2 ms près → réussi', () => {
    const r = noterLancer({ positionA: 160.005, bpmA: 125 }, 'difficile');
    expect(r.verdict).toBe('reussi');
    expect(r.principal).toBeCloseTo(2.4, 1);
  });
  it('facile : le 1 d’une mesure suffit ; 30 ms → presque', () => {
    expect(noterLancer({ positionA: 163.98, bpmA: 125 }, 'facile').verdict).toBe('reussi');
    expect(noterLancer({ positionA: 164 + 30 / 480, bpmA: 125 }, 'facile').verdict).toBe('presque');
    expect(noterLancer({ positionA: 166, bpmA: 125 }, 'facile').verdict).toBe('retravailler');
    expect(analyserLancement({ positionA: 162, bpmA: 125 }, 'mesure').tempsDecales).toBe(-2);
    expect(analyserLancement({ positionA: 33, bpmA: 125 }, 'phrase')).toMatchObject({ tempsDecales: 1, respectee: false });
  });
});

describe('Régler les niveaux', () => {
  const n = 256;
  it('0,5 dB sans crête → réussi', () => {
    const r = noterNiveaux({ rmsA: Array(n).fill(0.25), rmsB: Array(n).fill(0.25 * 10 ** (0.5 / 20)), cretesMaster: Array(n).fill(0.7) });
    expect(r.principal).toBe(0.5);
    expect(r.verdict).toBe('reussi');
    expect(sens(r, 'cretes')).toContain('hors du rouge');
  });
  it('une crête dans le rouge → presque ; 4 dB → à retravailler', () => {
    const cretes = Array(n).fill(0.7);
    cretes[10] = 1.2;
    const r = noterNiveaux({ rmsA: Array(n).fill(0.25), rmsB: Array(n).fill(0.25), cretesMaster: cretes });
    expect(valeur(r, 'cretes')).toBe(1);
    expect(r.verdict).toBe('presque');
    const fort = noterNiveaux({ rmsA: Array(n).fill(0.25), rmsB: Array(n).fill(0.25 * 10 ** (-4 / 20)), cretesMaster: Array(n).fill(0.5) });
    expect(fort.verdict).toBe('retravailler');
    expect(sens(fort, 'ecart')).toContain('plus faible');
  });
});

describe('Bascule des basses', () => {
  // Fenêtre de 32 temps qui commence 8 temps avant la phrase annoncée (temps 160), tranches de 1/16 de temps.
  const debutPhrase = 160;
  const debut = 152;
  const graves = (coupureA: number, ouvertureB: number) => {
    const n = 32 * 16;
    const indice = (tempsRelatif: number) => Math.round((tempsRelatif + 8) * 16);
    return {
      gravesDbA: Array.from({ length: n }, (_, i) => (i < indice(coupureA) ? 0 : -Infinity)),
      gravesDbB: Array.from({ length: n }, (_, i) => (i >= indice(ouvertureB) ? 0 : -26)),
      debut,
      debutPhrase,
    };
  };
  it('bascule franche sur le 1 → réussi', () => {
    const r = noterBasses(graves(0, 0), 'facile');
    expect(valeur(r, 'moment')).toBe(0);
    expect(r.verdict).toBe('reussi');
  });
  it('bascule en retard de 2 temps → presque', () => {
    const r = noterBasses(graves(2, 2), 'facile');
    expect(valeur(r, 'moment')).toBe(2);
    expect(valeur(r, 'chevauchement')).toBe(0);
    expect(r.verdict).toBe('presque');
  });
  it('chevauchement de graves de 3 temps → à retravailler en facile, réussi en moyen s’il est centré', () => {
    const r = noterBasses(graves(1.5, -1.5), 'facile');
    expect(valeur(r, 'chevauchement')).toBe(3);
    expect(valeur(r, 'moment')).toBe(0);
    expect(r.verdict).toBe('retravailler');
    expect(noterBasses(graves(1.5, -1.5), 'moyen').verdict).toBe('reussi');
  });
  it('trou d’un temps et demi → presque en facile', () => {
    const r = noterBasses(graves(-0.75, 0.75), 'facile');
    expect(valeur(r, 'trou')).toBe(1.5);
    expect(r.verdict).toBe('presque');
  });
  it('pas de bascule → à retravailler', () => {
    expect(noterBasses(graves(40, 40), 'facile').verdict).toBe('retravailler');
  });
});

describe('Garder le calage', () => {
  it('94 % sous 10 ms → réussi ; 78 % → presque', () => {
    const d = [...Array(120).fill(5), ...Array(8).fill(30)];
    const r = noterGarder({ decalagesMs: d, corrections: 6 });
    expect(r.principal).toBeCloseTo(93.8, 1);
    expect(r.verdict).toBe('reussi');
    expect(valeur(r, 'pire')).toBe(30);
    expect(noterGarder({ decalagesMs: [...Array(100).fill(-4), ...Array(28).fill(-18)], corrections: 2 }).verdict).toBe('presque');
    expect(noterGarder({ decalagesMs: [], corrections: 0 }).verdict).toBe('retravailler');
  });
});

describe('Compatible ou pas ?', () => {
  const t = (s: string) => lireTonalite(s) as Tonalite;
  const paires: PaireTonalites[] = [
    ['8A', '8A', 'meme'], ['8A', '9A', 'voisine'], ['8A', '7A', 'voisine'], ['8A', '8B', 'relative'], ['3B', '3B', 'meme'],
    ['8A', '2A', 'aucune'], ['1B', '7B', 'aucune'], ['5A', '10B', 'aucune'], ['12A', '6A', 'aucune'], ['4B', '9A', 'aucune'],
  ].map(([a, b, relation]) => ({ a: t(a), b: t(b), relation: relation as PaireTonalites['relation'] }));

  it('compte les bonnes réponses', () => {
    const justes = paires.map((p) => p.relation !== 'aucune');
    expect(noterCompatible({ paires, reponses: justes }, 'facile')).toMatchObject({ principal: 10, verdict: 'reussi' });
    const sept = justes.map((v, i) => (i < 3 ? !v : v));
    expect(noterCompatible({ paires, reponses: sept }, 'moyen')).toMatchObject({ principal: 7, verdict: 'presque' });
    expect(noterCompatible({ paires, reponses: [] }, 'facile').verdict).toBe('retravailler');
  });
  it('difficile : nommer la relation', () => {
    const r = noterCompatible({ paires, reponses: paires.map((p) => p.relation) }, 'difficile');
    expect(r.principal).toBe(10);
    const correction = corrigerReponse(paires[1], 'relative', 'camelot');
    expect(correction.juste).toBe(false);
    expect(correction.explication).toBe(`8A et 9A${e}: voisine (un numéro d’écart, même lettre), elles s’accordent.`);
    expect(corrigerReponse(paires[5], false, 'classique').explication).toContain('Am et Ebm');
  });
});

describe('Transition complète', () => {
  // 125 BPM, un échantillon par 1/16 de temps (64 par mesure). A joue depuis le temps 128 ; B entre sur un début de
  // phrase de A (échantillon 512), 0,01 temps en avance (4,8 ms) ; recouvrement de 16 mesures, bascule des basses au
  // milieu ; A coupée à l’échantillon 1536 ; puis 8 mesures de B seule.
  function construire(modifier?: (x: EntreeTransition) => void): EntreeTransition {
    const n = 2048;
    const i = Array.from({ length: n }, (_, k) => k);
    const entree: EntreeTransition = {
      pasS: 60 / 125 / 16,
      bpm: 125,
      positionA: i.map((k) => 128 + k / 16),
      positionB: i.map((k) => (k < 512 ? null : (k - 512) / 16 + 0.01)),
      gainA: i.map((k) => (k < 1536 ? 1 : 0)),
      gainB: i.map((k) => (k < 512 ? 0 : 1)),
      faderA: i.map((k) => (k < 1536 ? 1 : 0)),
      faderB: i.map((k) => (k < 512 ? 0 : 1)),
      crossfader: i.map(() => 0),
      gravesDbA: i.map((k) => (k < 1024 ? 0 : -Infinity)),
      gravesDbB: i.map((k) => (k < 1024 ? -Infinity : 0)),
      rmsMaster: i.map((k) => (Math.floor(k / 64) % 2 ? 0.3 * 10 ** (2 / 20) : 0.3)),
      creteMaster: i.map(() => 0.8),
      finPisteA: 2000,
      dureeMinMesures: 16,
      dureeMaxMesures: 32,
    };
    modifier?.(entree);
    return entree;
  }
  const critere = (r: ReturnType<typeof noterTransition>, cle: string) => r.criteres?.find((c) => c.cle === cle);

  it('transition propre, sans crête, variation de 2 dB → niveaux réussis et tout réussi', () => {
    const r = noterTransition(construire());
    expect(critere(r, 'niveaux')?.verdict).toBe('reussi');
    expect(valeur(r, 'variation')).toBeCloseTo(2, 1);
    expect(critere(r, 'calage')?.verdict).toBe('reussi');
    expect(valeur(r, 'calage')).toBeCloseTo(4.8, 1);
    expect(critere(r, 'phrase')?.verdict).toBe('reussi');
    expect(critere(r, 'basses')?.verdict).toBe('reussi');
    expect(critere(r, 'sortie')?.verdict).toBe('reussi');
    expect(valeur(r, 'duree')).toBe(16);
    expect(r.verdict).toBe('reussi');
    expect(r.principal).toBe(5);
    expect(r.frise).toHaveLength(32);
    expect(r.frise?.[0]).toMatchObject({ mesure: 1, faderA: 1, faderB: 0, gravesA: true, gravesB: false, decalageMs: null });
    expect(r.frise?.[10]).toMatchObject({ faderB: 1, decalageMs: 5 });
    expect(r.frise?.[20]).toMatchObject({ gravesA: false, gravesB: true });
  });

  it('crête, variation de 7 dB, B décalée d’une mesure, basses superposées : critères dégradés', () => {
    const r = noterTransition(
      construire((x) => {
        x.creteMaster = x.creteMaster.map((v, k) => (k === 700 ? 1.3 : v));
        x.rmsMaster = x.rmsMaster.map((_, k) => (k >= 900 && k < 1000 ? 0.3 * 10 ** (7 / 20) : 0.3));
        x.positionB = x.positionB.map((p) => (p === null ? null : p + 4));
        x.gravesDbB = x.gravesDbB.map((_, k) => (k < 900 ? -Infinity : 0));
      }),
    );
    expect(critere(r, 'niveaux')?.verdict).toBe('retravailler');
    expect(critere(r, 'phrase')?.verdict).toBe('presque');
    expect(critere(r, 'basses')?.verdict).toBe('retravailler');
    expect(r.verdict).toBe('retravailler');
    expect(r.principal).toBe(2.5);
  });

  it('A jamais coupée → sortie à retravailler ; B jamais entrée → tout à retravailler', () => {
    const r = noterTransition(construire((x) => (x.gainA = x.gainA.map(() => 1))));
    expect(critere(r, 'sortie')?.verdict).toBe('retravailler');
    const vide = noterTransition(construire((x) => (x.gainB = x.gainB.map(() => 0))));
    expect(vide.verdict).toBe('retravailler');
    expect(vide.criteres).toHaveLength(5);
  });

  it('transition trop courte pour la demande → sortie presque', () => {
    const r = noterTransition(construire((x) => (x.dureeMinMesures = 24)));
    expect(critere(r, 'sortie')?.verdict).toBe('presque');
  });

  it('les seuils réglés par l’utilisateur s’appliquent', () => {
    const r = noterTransition(construire(), seuilsDe('transition', { transition: { niveauxDb: 1 } }));
    expect(critere(r, 'niveaux')?.verdict).toBe('presque');
  });
});
