import { describe, expect, it } from 'vitest';
import type { Evenement } from '@/pistes/types';
import { Horloge } from './horloge';
import { evenementsEnCours, Ordonnanceur, planifierFenetre, type Joueur, type SourcePlanif } from './ordonnanceur';
import { Platine } from './platine';

interface Trace {
  id: number;
  temps: number;
  heure: number;
  decalage: number;
  annule: boolean;
  coupeA: number | null;
}

/** Joueur factice qui trace tout. */
function traceur() {
  const traces: Trace[] = [];
  const joueur: Joueur<number> = {
    jouer(ev, heure, decalage) {
      traces.push({ id: traces.length, temps: ev.temps, heure, decalage, annule: false, coupeA: null });
      return traces.length - 1;
    },
    couper(h, heure) {
      traces[h].coupeA = heure;
    },
    retablir(h) {
      traces[h].coupeA = null;
    },
    annuler(h) {
      traces[h].annule = true;
    },
    vitesse() {},
  };
  return { traces, joueur, joues: () => traces.filter((t) => !t.annule) };
}

/** Un événement par temps, chacun audible 2 temps (pour tester les reprises en cours de son). */
function source(n: number, longueur = 2): SourcePlanif {
  const evenements: Evenement[] = Array.from({ length: n }, (_, i) => ({ instrument: 'grosseCaisse', temps: i, duree: 1, velocite: 1 }));
  return { evenements, longueurTemps: () => longueur, longueurMax: longueur };
}

/** Fait tourner la minuterie de t0 à t1, toutes les 25 ms. */
function tourner(o: Ordonnanceur<number>, t0: number, t1: number): number {
  let t = t0;
  while (t < t1) {
    t += 0.025;
    o.tic(t);
  }
  return t;
}

describe('ordonnanceur', () => {
  it('planifie chaque événement une seule fois, à son heure, au fil des tics', () => {
    const h = new Horloge(120);
    const { joueur, joues } = traceur();
    const o = new Ordonnanceur(h, joueur, () => 1);
    o.changerSource(source(64, 0.5), 0);
    h.lire(0.1);
    o.appliquer('depart', 0.1, 0.05);
    const fin = tourner(o, 0.05, 10);
    const j = joues();
    // Planifié jusqu’à la fin + 100 ms d’anticipation, une fois chacun.
    const attendus = Math.floor(((fin + 0.1 - 0.1) * 120) / 60) + 1;
    expect(j.map((x) => x.temps)).toEqual(Array.from({ length: attendus }, (_, i) => i));
    for (const x of j) expect(x.heure).toBeCloseTo(0.1 + x.temps * 0.5, 9);
  });

  it('ne planifie que dans la fenêtre d’anticipation (100 ms)', () => {
    const h = new Horloge(120);
    const { joueur, joues } = traceur();
    const o = new Ordonnanceur(h, joueur, () => 1);
    o.changerSource(source(64, 0.5), 0);
    h.lire(0);
    o.appliquer('depart', 0, 0);
    // Au départ, fenêtre jusqu’à 0,1 s : le temps 0 seulement.
    expect(joues().map((x) => x.temps)).toEqual([0]);
    o.tic(0.025);
    o.tic(0.41);
    // Fenêtre jusqu’à 0,51 s : le temps 1 (0,5 s), pas le temps 2 (1 s).
    expect(joues().map((x) => x.temps)).toEqual([0, 1]);
  });

  it('pitch (réancrage) : annule ce qui n’a pas commencé et replanifie au nouveau tempo', () => {
    const p = new Platine();
    p.charger(64, 120, 0);
    const { joueur, traces, joues } = traceur();
    const o = new Ordonnanceur(p.horloge, joueur, () => p.vitesseLecture());
    o.changerSource(source(64, 0.5), 0);
    p.lire(0);
    o.appliquer('depart', 0, 0);
    tourner(o, 0, 0.95); // planifié jusqu’à 1,05 s : le temps 2 (1,0 s) l’est déjà
    expect(traces.some((x) => x.temps === 2)).toBe(true);
    o.appliquer(p.reglerPitch(0.08, 0.95), 0.95, 0.95);
    tourner(o, 0.95, 3);
    const t2 = joues().filter((x) => x.temps === 2);
    expect(t2).toHaveLength(1);
    // Position 1,9 à 0,95 s, puis 129,6 BPM : le temps 2 arrive 0,1 temps plus tard.
    expect(t2[0].heure).toBeCloseTo(0.95 + (0.1 * 60) / 129.6, 9);
  });

  it('saut : coupe ce qui sonne et reprend les sons en cours à la nouvelle position', () => {
    const p = new Platine();
    p.charger(64, 120, 0);
    const { joueur, traces, joues } = traceur();
    const o = new Ordonnanceur(p.horloge, joueur, () => 1);
    o.changerSource(source(64, 2), 0);
    p.lire(0);
    o.appliquer('depart', 0, 0);
    tourner(o, 0, 2);
    const avant = traces.length;
    o.appliquer(p.allerA(20.5, 2.01), 2.01, 2.01);
    // Les sons commencés et encore audibles sont coupés à 2,01 s.
    expect(traces.slice(0, avant).filter((x) => !x.annule && x.heure < 2.01 && x.coupeA === 2.01).length).toBeGreaterThan(0);
    // Reprises : le son du temps 19 (1,5 temps dedans) et celui du temps 20 (0,5 temps dedans).
    const reprises = traces.slice(avant).filter((x) => x.decalage > 0);
    expect(reprises.map((x) => [x.temps, x.decalage])).toEqual([
      [19, 1.5],
      [20, 0.5],
    ]);
    tourner(o, 2.01, 3);
    expect(joues().some((x) => x.temps === 21 && Math.abs(x.heure - (2.01 + 0.25)) < 1e-9)).toBe(true);
  });

  it('boucle : à chaque tour, coupe ce qui sonne et rejoue depuis le début de la boucle', () => {
    const p = new Platine();
    p.charger(64, 120, 0);
    const { joueur, joues } = traceur();
    const o = new Ordonnanceur(p.horloge, joueur, () => 1);
    o.changerSource(source(64, 0.5), 0);
    p.lire(0);
    o.appliquer('depart', 0, 0);
    tourner(o, 0, 2);
    o.appliquer(p.boucleAuto(2, 2.25), 2.25, 2.25); // boucle [4,5 ; 6,5[
    expect(p.boucle).toEqual({ debut: 4.5, fin: 6.5 });
    tourner(o, 2.25, 5);
    // Après 2,25 s, temps joués : 5, 6, puis à chaque tour (1 s) 5 et 6 à nouveau.
    const apres = joues()
      .filter((x) => x.heure >= 2.25)
      .map((x) => [x.temps, Math.round(x.heure * 1000) / 1000]);
    expect(apres.slice(0, 6)).toEqual([
      [5, 2.5],
      [6, 3],
      [5, 3.5],
      [6, 4],
      [5, 4.5],
      [6, 5],
    ]);
  });

  it('réancrage : rétablit une coupure de tour de boucle annulée par la sortie de boucle', () => {
    const p = new Platine();
    p.charger(64, 120, 0);
    const { joueur, traces } = traceur();
    const o = new Ordonnanceur(p.horloge, joueur, () => 1);
    o.changerSource(source(64, 3), 0);
    p.lire(0);
    o.appliquer('depart', 0, 0);
    o.appliquer(p.boucleAuto(1, 0.5), 0.5, 0.5); // [1, 2[ : tour à 1,0 s
    o.tic(0.95); // planifie le tour de 1,0 s : coupure des sons en cours
    expect(traces.some((x) => x.coupeA === 1)).toBe(true);
    o.appliquer(p.sortirBoucle(0.96), 0.96, 0.96);
    expect(traces.some((x) => !x.annule && x.coupeA === 1)).toBe(false);
  });

  it('minuterie en retard : reprend un son en cours de route plutôt que de le jouer en retard', () => {
    const h = new Horloge(120);
    const { joueur, joues } = traceur();
    const o = new Ordonnanceur(h, joueur, () => 1);
    o.changerSource(source(64, 2), 0);
    h.lire(0);
    o.appliquer('depart', 0, 0);
    o.tic(1.2); // minuterie bloquée 1,2 s : les temps 1 (0,5 s) et 2 (1 s) sont en retard
    const t1 = joues().find((x) => x.temps === 1);
    expect(t1?.heure).toBe(1.2);
    expect(t1?.decalage).toBeCloseTo(1.4, 9);
    expect(joues().find((x) => x.temps === 2)?.decalage).toBeCloseTo(0.4, 9);
    o.tic(1.425);
    expect(joues().find((x) => x.temps === 3)?.heure).toBeCloseTo(1.5, 9);
    expect(joues().find((x) => x.temps === 3)?.decalage).toBe(0);
  });

  it('arrêt : coupe tout et ne planifie plus rien', () => {
    const p = new Platine();
    p.charger(64, 120, 0);
    const { joueur, joues } = traceur();
    const o = new Ordonnanceur(p.horloge, joueur, () => 1);
    o.changerSource(source(64, 0.5), 0);
    p.lire(0);
    o.appliquer('depart', 0, 0);
    tourner(o, 0, 1);
    o.appliquer(p.pause(1.01), 1.01, 1.01);
    expect(o.nombreActifs).toBe(0);
    const n = joues().length;
    tourner(o, 1.01, 3);
    expect(joues().length).toBe(n);
  });

  it('filtre les repères de phrase si on le demande', () => {
    const h = new Horloge(120);
    h.lire(0);
    const evenements: Evenement[] = [
      { instrument: 'grosseCaisse', temps: 0, duree: 1, velocite: 1 },
      { instrument: 'cymbale', temps: 0, duree: 1, velocite: 1, repere: true },
    ];
    const ordres = planifierFenetre(h, { evenements, longueurTemps: () => 1, longueurMax: 1, filtre: (e) => !e.repere }, 0, 4);
    expect(ordres).toHaveLength(1);
    expect(evenementsEnCours({ evenements, longueurTemps: () => 1, longueurMax: 1 }, 0.5)).toHaveLength(2);
  });
});
