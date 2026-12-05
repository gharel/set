import { describe, expect, it } from 'vitest';
import { Platine, positionMusicale, rapportLecture, textePosition } from './platine';

function chargee(tempo = 120, total = 1000): Platine {
  const p = new Platine();
  p.charger(total, tempo, 0);
  return p;
}

describe('platine : Cue', () => {
  it('en lecture, Cue revient au point de cue et s’arrête', () => {
    const p = chargee();
    p.allerA(16, 0);
    p.cueAppui(0); // à l’arrêt sur 16 : cue déjà à 0, donc pose du cue à 16
    expect(p.cue).toBe(16);
    p.lire(1);
    expect(p.position(3)).toBeCloseTo(20, 9);
    expect(p.cueAppui(3)).toBe('arret');
    expect(p.lecture).toBe(false);
    expect(p.position(5)).toBe(16);
  });

  it('avec quantize, le cue posé à l’arrêt tombe sur le temps le plus proche', () => {
    const p = chargee();
    p.reglerQuantize(true);
    p.allerA(16.4, 0);
    p.cueAppui(0);
    expect(p.cue).toBe(16);
    expect(p.position(0)).toBe(16);
  });

  it('Lecture pendant un Cue maintenu : la lecture continue au relâchement', () => {
    const p = chargee();
    expect(p.cueAppui(0)).toBe('depart'); // position 0 = cue
    expect(p.lire(1)).toBe('aucun');
    expect(p.cueRelache(2)).toBe('aucun');
    expect(p.lecture).toBe(true);
    expect(p.position(2)).toBeCloseTo(4, 9);
  });

  it('Cue en lecture quitte une boucle qui ne contient pas le cue', () => {
    const p = chargee();
    p.lire(0);
    p.boucleAuto(4, 5); // [10, 14[
    expect(p.cueAppui(6)).toBe('arret');
    expect(p.boucle).toBeNull();
    expect(p.position(6)).toBe(0);
  });
});

describe('platine : hot cues', () => {
  it('le hot cue 1 est sur le premier temps au chargement, les autres sont libres', () => {
    const p = chargee();
    expect(p.hotCues).toEqual([0, null, null, null]);
  });

  it('un hot cue libre se pose à la position, un hot cue posé y saute', () => {
    const p = chargee();
    p.lire(0);
    expect(p.hotCue(1, 4)).toBe('aucun'); // pose à 8
    expect(p.hotCues[1]).toBeCloseTo(8, 9);
    expect(p.hotCue(0, 6)).toBe('saut');
    expect(p.position(6)).toBe(0);
    expect(p.position(7)).toBeCloseTo(2, 9);
    expect(p.hotCue(1, 7)).toBe('saut');
    expect(p.position(7)).toBeCloseTo(8, 9);
  });

  it('avec quantize en lecture, le saut garde la phase dans le temps', () => {
    const p = chargee();
    p.reglerQuantize(true);
    p.poserHotCue(2, 64);
    p.lire(0);
    // Position 10,25 : 0,25 temps après le temps.
    p.hotCue(2, 5.125);
    expect(p.position(5.125)).toBeCloseTo(64.25, 9);
  });

  it('à l’arrêt, un hot cue déplace la lecture sans démarrer', () => {
    const p = chargee();
    p.poserHotCue(3, 96);
    expect(p.hotCue(3, 1)).toBe('aucun');
    expect(p.lecture).toBe(false);
    expect(p.position(1)).toBe(96);
    p.effacerHotCue(3);
    expect(p.hotCues[3]).toBeNull();
  });
});

describe('platine : sauts et boucles', () => {
  it('saute de ±1 temps, d’une mesure, d’une phrase, borné à la piste', () => {
    const p = chargee(120, 256);
    p.lire(0);
    expect(p.sauter(32, 1)).toBe('saut');
    expect(p.position(1)).toBeCloseTo(34, 9);
    p.sauter(-4, 1);
    expect(p.position(1)).toBeCloseTo(30, 9);
    p.sauter(-100, 1);
    expect(p.position(1)).toBe(-32);
    p.sauter(1000, 1);
    expect(p.position(1)).toBe(256);
  });

  it('un saut en boucle déplace la boucle avec la lecture', () => {
    const p = chargee();
    p.lire(0);
    p.boucleAuto(4, 5); // [10, 14[
    p.sauter(32, 6); // position 12 → 44
    expect(p.boucle).toEqual({ debut: 42, fin: 46 });
    expect(p.position(6)).toBeCloseTo(44, 9);
    expect(p.position(7)).toBeCloseTo(42, 9);
  });

  it('la même taille de boucle une deuxième fois quitte la boucle', () => {
    const p = chargee();
    p.lire(0);
    p.boucleAuto(8, 2);
    expect(p.boucle).not.toBeNull();
    expect(p.boucleAuto(8, 3)).toBe('reancrage');
    expect(p.boucle).toBeNull();
  });

  it('aller à une position hors de la boucle la quitte', () => {
    const p = chargee();
    p.lire(0);
    p.boucleAuto(4, 5);
    expect(p.allerA(100, 6)).toBe('saut');
    expect(p.boucle).toBeNull();
    expect(p.position(7)).toBeCloseTo(102, 9);
  });

  it('s’arrête en fin de piste', () => {
    const p = chargee(120, 64);
    p.lire(0);
    expect(p.heureFin()).toBeCloseTo(32, 9);
    expect(p.arreterEnFin(31)).toBe('aucun');
    expect(p.arreterEnFin(33)).toBe('arret');
    expect(p.position(40)).toBe(64);
    expect(p.lire(41)).toBe('aucun');
  });
});

describe('platine : pitch, sync, décalage', () => {
  it('borne le pitch à la plage et arrondit au pas imposé', () => {
    const p = chargee(120);
    p.reglerPitch(0.2, 0);
    expect(p.horloge.pitch).toBe(0.08);
    p.reglerPlage(50, 0);
    p.reglerPitch(0.2, 0);
    expect(p.horloge.pitch).toBe(0.2);
    p.reglerPlage(8, 0);
    expect(p.horloge.pitch).toBe(0.08);
    p.options.arrondirPitch = true;
    p.options.pasPitch = 0.001;
    p.reglerPitch(0.01234, 0);
    expect(p.horloge.pitch).toBeCloseTo(0.012, 12);
    p.pitchPas(1, 0);
    expect(p.horloge.pitch).toBeCloseTo(0.013, 12);
  });

  it('sync prend le tempo de l’autre platine et cale la phase si les deux jouent', () => {
    const a = chargee(128);
    const b = chargee(124);
    a.lire(0);
    b.allerA(0.3, 0);
    b.lire(0);
    expect(b.reglerSync(true, a, 2)).toBe('saut');
    expect(b.tempo()).toBeCloseTo(128, 6);
    expect(b.position(2) - a.position(2)).toBeCloseTo(Math.round(b.position(2) - a.position(2)), 6);
    expect(b.position(5) - a.position(5)).toBeCloseTo(b.position(2) - a.position(2), 6);
  });

  it('sync interdit par l’exercice reste coupé', () => {
    const a = chargee(128);
    const b = chargee(124);
    b.restreindre({ sync: 'Calez à l’oreille.' }, 0);
    b.reglerSync(true, a, 0);
    expect(b.sync).toBe(false);
    expect(b.tempo()).toBe(124);
  });

  it('décaler de 20 ms met la platine en retard de 20 ms sur la référence', () => {
    const b = chargee(120);
    b.lire(0);
    b.decaler(20, 10.02, 5); // référence à 10,02 temps, B à 10 : alignée sur 10,02 puis 20 ms de retard
    expect(b.position(5)).toBeCloseTo(10.02 - 0.04, 9);
    b.decaler(0, 10.02, 5);
    expect(b.position(5)).toBeCloseTo(10.02, 9);
  });
});

describe('key lock', () => {
  it('sans key lock, la vitesse de lecture suit le tempo ; avec, elle reste à 1', () => {
    expect(rapportLecture(126, 120, false)).toBeCloseTo(1.05, 12);
    expect(rapportLecture(126, 120, true)).toBe(1);
    const p = chargee(120);
    p.reglerPitch(0.06, 0);
    expect(p.vitesseLecture()).toBeCloseTo(1.06, 12);
    p.reglerKeylock(true, 0);
    expect(p.vitesseLecture()).toBe(1);
    expect(p.tempo()).toBeCloseTo(127.2, 9);
    p.nudge(1, 0);
    expect(p.vitesseLecture()).toBe(1);
    p.restreindre({ keylock: 'Écoutez la tonalité monter.' }, 0);
    expect(p.keylock).toBe(false);
    expect(p.vitesseLecture()).toBeCloseTo(1.06 * 1.04, 12);
  });
});

describe('position lisible', () => {
  it('compte phrase, mesure et temps à partir de 1', () => {
    expect(positionMusicale(0)).toEqual({ phrase: 1, mesure: 1, temps: 1 });
    expect(textePosition(4 * 32 + 2 * 4 + 1)).toBe('Phrase 5 · mesure 3 · temps 2');
    expect(textePosition(31.99)).toBe('Phrase 1 · mesure 8 · temps 4');
    expect(textePosition(-0.5)).toBe('Avant le début');
  });
});
