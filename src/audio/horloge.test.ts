import { describe, expect, it } from 'vitest';
import type { Evenement } from '@/pistes/types';
import { Horloge } from './horloge';
import { Ordonnanceur, type Joueur, type SourcePlanif } from './ordonnanceur';
import { Platine } from './platine';

/** Générateur pseudo-aléatoire fixe (gigue de la minuterie). */
function alea(graine: number): () => number {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Une grosse caisse par temps sur n temps. */
function kicks(n: number): SourcePlanif {
  const evenements: Evenement[] = Array.from({ length: n }, (_, i) => ({ instrument: 'grosseCaisse', temps: i, duree: 0.25, velocite: 1 }));
  return { evenements, longueurTemps: () => 0.5, longueurMax: 0.5 };
}

/** Joueur factice : retient l’heure de chaque grosse caisse planifiée. */
function joueurEnregistreur(heures: Map<number, number>): Joueur<number> {
  let id = 0;
  return {
    jouer(ev, heure, decalage) {
      if (decalage === 0) heures.set(ev.temps, heure);
      return id++;
    },
    couper() {},
    retablir() {},
    annuler() {},
    vitesse() {},
  };
}

const DIX_MINUTES = 600;

describe('horloge : deux platines au même tempo démarrées ensemble', () => {
  it('restent à moins de 1 ms l’une de l’autre pendant 10 minutes simulées', () => {
    // A : piste à 125 BPM sans pitch. B : piste à 122 BPM poussée à 125 BPM par le pitch, réancrée à chaque tic.
    const a = new Platine();
    const b = new Platine();
    a.options.plagePitch = 8;
    b.options.plagePitch = 8;
    a.charger(2000, 125, 0);
    b.charger(2000, 122, 0);
    b.reglerPitch(125 / 122 - 1, 0);
    expect(b.tempo()).toBeCloseTo(125, 6);
    const depart = 1.234;
    a.lire(depart);
    b.lire(depart);
    const hasard = alea(7);
    let t = depart;
    let pire = 0;
    while (t < depart + DIX_MINUTES) {
      // Minuterie irrégulière : 20 à 40 ms entre deux tics.
      t += 0.02 + hasard() * 0.02;
      b.horloge.reancrer(t);
      const ecartMs = ((a.position(t) - b.position(t)) * 60000) / 125;
      pire = Math.max(pire, Math.abs(ecartMs));
    }
    expect(a.position(t)).toBeGreaterThan(1240);
    expect(pire).toBeLessThan(1);
  });

  it('planifient chaque grosse caisse à la même heure audio, à moins de 1 ms près, pendant 10 minutes', () => {
    const ha = new Map<number, number>();
    const hb = new Map<number, number>();
    const a = new Horloge(124);
    const b = new Horloge(124);
    const oa = new Ordonnanceur(a, joueurEnregistreur(ha), () => 1);
    const ob = new Ordonnanceur(b, joueurEnregistreur(hb), () => 1);
    oa.changerSource(kicks(1400), 0);
    ob.changerSource(kicks(1400), 0);
    a.lire(0.5);
    b.lire(0.5);
    oa.appliquer('depart', 0.5, 0.48);
    ob.appliquer('depart', 0.5, 0.48);
    // Minuteries indépendantes et irrégulières pour chaque platine.
    const ga = alea(1);
    const gb = alea(2);
    let ta = 0.48;
    let tb = 0.48;
    while (ta < DIX_MINUTES + 0.5 || tb < DIX_MINUTES + 0.5) {
      ta += 0.015 + ga() * 0.03;
      tb += 0.015 + gb() * 0.03;
      oa.tic(ta);
      ob.tic(tb);
    }
    const nombre = Math.floor((DIX_MINUTES * 124) / 60);
    for (let i = 0; i < nombre; i++) {
      const x = ha.get(i);
      const y = hb.get(i);
      expect(x).toBeDefined();
      expect(y).toBeDefined();
      expect(Math.abs((x ?? 0) - (y ?? 0)) * 1000).toBeLessThan(1);
      // Et à l’heure théorique.
      expect(Math.abs((x ?? 0) - (0.5 + (i * 60) / 124)) * 1000).toBeLessThan(1);
    }
  });
});

describe('horloge : réancrage sans saut de position', () => {
  const EPS = 1e-9;

  function enLecture(tempo = 120): Platine {
    const p = new Platine();
    p.charger(1000, tempo, 0);
    p.lire(0);
    return p;
  }

  it('pitch : la position est continue et avance ensuite au nouveau tempo', () => {
    const p = enLecture(120);
    const t = 10;
    const avant = p.position(t - EPS);
    expect(p.reglerPitch(0.05, t)).toBe('reancrage');
    expect(Math.abs(p.position(t) - avant)).toBeLessThan(1e-6);
    expect(p.position(t)).toBeCloseTo(20, 9);
    expect(p.position(t + 6)).toBeCloseTo(20 + (6 * 126) / 60, 9);
  });

  it('nudge : continu à l’appui et au relâchement, avance de 4 % pendant l’appui', () => {
    const p = enLecture(120);
    expect(p.nudge(1, 5)).toBe('reancrage');
    expect(p.position(5)).toBeCloseTo(10, 9);
    expect(p.position(6)).toBeCloseTo(10 + 2 * 1.04, 9);
    expect(p.nudge(0, 6)).toBe('reancrage');
    expect(p.position(6)).toBeCloseTo(12.08, 9);
    expect(p.position(7)).toBeCloseTo(14.08, 9);
    expect(p.tempoBase()).toBe(120);
  });

  it('boucle : poser, diviser ou quitter la boucle ne déplace pas la lecture', () => {
    const p = enLecture(120);
    p.quantize = false;
    // Boucle de 4 temps posée à 21,5 temps.
    expect(p.boucleAuto(4, 10.75)).toBe('reancrage');
    expect(p.boucle).toEqual({ debut: 21.5, fin: 25.5 });
    expect(p.position(10.75)).toBeCloseTo(21.5, 9);
    // Deux tours plus tard, on est revenu au même endroit.
    expect(p.position(10.75 + 4)).toBeCloseTo(21.5, 9);
    expect(p.position(10.75 + 1.5)).toBeCloseTo(24.5, 9);
    // Sortie au milieu d’un tour : la lecture continue depuis la position du moment.
    const avant = p.position(13);
    expect(p.sortirBoucle(13)).toBe('reancrage');
    expect(p.position(13)).toBeCloseTo(avant, 9);
    expect(p.position(14)).toBeCloseTo(avant + 2, 9);
    expect(p.boucle).toBeNull();
  });

  it('boucle avec quantize : calée sur le temps le plus proche', () => {
    const p = enLecture(120);
    p.reglerQuantize(true);
    p.boucleAuto(8, 10.2); // position 20,4
    expect(p.boucle).toEqual({ debut: 20, fin: 28 });
    expect(p.position(10.2)).toBeCloseTo(20.4, 9);
  });

  it('diviser une boucle par deux ramène la lecture dans la nouvelle boucle', () => {
    const p = enLecture(120);
    p.boucleAuto(4, 10); // [20, 24[
    expect(p.diviserBoucle(11.5)).toBe('saut'); // position 23 hors de [20, 22[
    expect(p.boucle).toEqual({ debut: 20, fin: 22 });
    expect(p.position(11.5)).toBeCloseTo(21, 9);
    expect(p.doublerBoucle(11.5)).toBe('reancrage');
    expect(p.position(11.5)).toBeCloseTo(21, 9);
  });

  it('key lock et sync de tempo ne déplacent pas la lecture', () => {
    const p = enLecture(120);
    const autre = new Platine();
    autre.charger(1000, 126, 0);
    p.reglerKeylock(true, 4);
    expect(p.position(4)).toBeCloseTo(8, 9);
    p.reglerSync(true, autre, 5); // l’autre est à l’arrêt : tempo seulement
    expect(p.tempo()).toBeCloseTo(126, 6);
    expect(p.position(5)).toBeCloseTo(10, 9);
    expect(p.position(6)).toBeCloseTo(12.1, 6);
  });

  it('cue : poser le cue à l’arrêt ne bouge pas la lecture ; l’écoute maintenue revient exactement au cue', () => {
    const p = new Platine();
    p.charger(1000, 120, 0);
    p.allerA(37.3, 1);
    expect(p.cueAppui(2)).toBe('aucun');
    expect(p.cue).toBeCloseTo(37.3, 9);
    expect(p.position(2)).toBeCloseTo(37.3, 9);
    // À l’arrêt sur le cue : joue tant qu’on appuie, puis revient au cue.
    expect(p.cueAppui(3)).toBe('depart');
    expect(p.position(4)).toBeCloseTo(39.3, 9);
    expect(p.cueRelache(4)).toBe('arret');
    expect(p.lecture).toBe(false);
    expect(p.position(10)).toBeCloseTo(37.3, 9);
  });
});
