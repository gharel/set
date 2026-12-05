import { describe, expect, it } from 'vitest';
import { GENRES } from './genres';
import { PISTES, ecartTempo, nomPiste, pisteJumelle, pisteNumero, tonalitesCompatibles } from './catalogue';
import { dureeSecondes, genererPiste, sectionA, TEMPS_PAR_PHRASE } from './generateur';
import { toniqueDe, tonaliteDecalee } from './tonalites';
import type { Evenement, Piste } from './types';

/** Empreinte FNV-1a des événements (instantané compact d’une piste). */
function empreinte(evs: readonly Evenement[]): string {
  let h = 0x811c9dc5;
  const texte = JSON.stringify(evs);
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

const pistes: Piste[] = PISTES.map(genererPiste);
const MELODIQUES = new Set(['basse', 'accord', 'nappe', 'lead']);

describe('catalogue', () => {
  it('compte 24 pistes numérotées de 1 à 24, réparties par genre', () => {
    expect(PISTES.map((p) => p.numero)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    const genres = PISTES.map((p) => p.genre);
    expect(genres.slice(0, 4).every((g) => g === 'deep')).toBe(true);
    expect(genres.slice(4, 10).every((g) => g === 'house')).toBe(true);
    expect(genres.slice(10, 16).every((g) => g === 'tech')).toBe(true);
    expect(genres.slice(16, 21).every((g) => g === 'electro')).toBe(true);
    expect(genres.slice(21, 24).every((g) => g === 'bigroom')).toBe(true);
  });

  it('prend chaque tempo dans le cœur de la fourchette sourcée de son genre', () => {
    for (const p of PISTES) {
      const g = GENRES[p.genre];
      expect(p.bpm).toBeGreaterThanOrEqual(g.coeur[0]);
      expect(p.bpm).toBeLessThanOrEqual(g.coeur[1]);
      expect(g.coeur[0]).toBeGreaterThanOrEqual(g.fourchette[0]);
      expect(g.coeur[1]).toBeLessThanOrEqual(g.fourchette[1]);
    }
  });

  it('couvre les 24 tonalités de la roue, chacune une fois', () => {
    const cles = new Set(PISTES.map((p) => `${p.tonalite.num}${p.tonalite.lettre}`));
    expect(cles.size).toBe(24);
  });

  it('rend les pistes 2k-1 et 2k compatibles (relatives) et à moins de 6 % de tempo', () => {
    for (let k = 1; k <= 12; k++) {
      const a = pisteNumero(2 * k - 1);
      const b = pisteNumero(2 * k);
      expect(a.tonalite.num).toBe(b.tonalite.num);
      expect(a.tonalite.lettre).not.toBe(b.tonalite.lettre);
      expect(tonalitesCompatibles(a.tonalite, b.tonalite)).toBe(true);
      expect(ecartTempo(a, b)).toBeLessThan(0.06);
      expect(pisteJumelle(a.numero)).toBe(b);
      expect(pisteJumelle(b.numero)).toBe(a);
      // Relatives : mêmes notes, toniques à une tierce mineure.
      expect((toniqueDe(b.tonalite) - toniqueDe(a.tonalite) + 12) % 12).toBe(a.tonalite.lettre === 'A' ? 3 : 9);
    }
  });

  it('affiche « 07 · House · 125 · 5A » avec la notation passée', () => {
    expect(nomPiste(pisteNumero(7))).toBe('07 · House · 125 · 5A');
    expect(nomPiste(pisteNumero(11), (t) => `[${t.num}${t.lettre === 'A' ? 'm' : 'd'}]`)).toBe('11 · Tech house · 126 · [6m]');
  });

  it('suit la roue usuelle : 8A la mineur, 8B do majeur, +7 par demi-ton', () => {
    expect(toniqueDe({ num: 8, lettre: 'A' })).toBe(9);
    expect(toniqueDe({ num: 8, lettre: 'B' })).toBe(0);
    expect(toniqueDe({ num: 5, lettre: 'A' })).toBe(0);
    expect(tonaliteDecalee({ num: 8, lettre: 'A' }, 1)).toEqual({ num: 3, lettre: 'A' });
    expect(tonaliteDecalee({ num: 8, lettre: 'A' }, -1)).toEqual({ num: 1, lettre: 'A' });
  });
});

describe('générateur', () => {
  it('donne les mêmes événements pour la même graine (instantané)', () => {
    expect(genererPiste(PISTES[0])).toEqual(pistes[0]);
    expect(empreinte(pistes[0].evenements)).toBe(EMPREINTES.p1);
    expect(empreinte(pistes[16].evenements)).toBe(EMPREINTES.p17);
    expect(pistes[0].evenements.length).toBe(EMPREINTES.n1);
  });

  it('change de piste quand la graine change', () => {
    const autre = genererPiste({ ...PISTES[0], graine: PISTES[0].graine + 1 });
    expect(empreinte(autre.evenements)).not.toBe(empreinte(pistes[0].evenements));
  });

  it('construit des sections en phrases de 32 temps, jointives, dans l’ordre DJ', () => {
    for (const p of pistes) {
      expect(p.totalTemps % TEMPS_PAR_PHRASE).toBe(0);
      expect(p.sections[0].debut).toBe(0);
      expect(p.sections[p.sections.length - 1].fin).toBe(p.totalTemps);
      for (let i = 0; i < p.sections.length; i++) {
        const s = p.sections[i];
        expect(s.debut % TEMPS_PAR_PHRASE).toBe(0);
        expect(s.fin % TEMPS_PAR_PHRASE).toBe(0);
        if (i > 0) expect(s.debut).toBe(p.sections[i - 1].fin);
      }
      expect(p.sections.map((s) => s.type)).toEqual(['intro', 'groove', 'breakdown', 'montee', 'drop', 'groove', 'outro']);
    }
  });

  it('dure de 4 à 7 minutes au tempo d’origine', () => {
    for (const p of pistes) {
      expect(dureeSecondes(p)).toBeGreaterThanOrEqual(240);
      expect(dureeSecondes(p)).toBeLessThanOrEqual(420);
    }
  });

  it('a une intro et une outro rythmiques de 16 ou 32 mesures, grosse caisse sur chaque temps', () => {
    for (const p of pistes) {
      for (const type of ['intro', 'outro'] as const) {
        const s = p.sections.find((x) => x.type === type);
        expect(s).toBeDefined();
        if (!s) continue;
        expect([64, 128]).toContain(s.fin - s.debut);
        const dedans = p.evenements.filter((e) => e.temps >= s.debut && e.temps < s.fin && !e.repere);
        expect(dedans.some((e) => MELODIQUES.has(e.instrument))).toBe(false);
        const kicks = new Set(dedans.filter((e) => e.instrument === 'grosseCaisse').map((e) => e.temps));
        const manquants: number[] = [];
        for (let t = s.debut; t < s.fin; t++) if (!kicks.has(t)) manquants.push(t);
        expect(manquants, `piste ${p.def.numero}, ${type}`).toEqual([]);
      }
    }
  });

  it('n’a pas de grosse caisse dans le breakdown', () => {
    for (const p of pistes) {
      const s = p.sections.find((x) => x.type === 'breakdown');
      if (!s) throw new Error('breakdown absent');
      expect(p.evenements.some((e) => e.instrument === 'grosseCaisse' && e.temps >= s.debut && e.temps < s.fin)).toBe(false);
    }
  });

  it('marque chaque début de phrase d’un repère coupable, et rien d’autre', () => {
    for (const p of pistes) {
      const reperes = p.evenements.filter((e) => e.repere);
      for (let phrase = 0; phrase < p.totalTemps / 32; phrase++) {
        const debut = phrase * 32;
        // Cymbale sur le 1, roulement sur les 2 derniers temps, montée sur la dernière mesure.
        expect(reperes.some((e) => e.temps > debut - 4.01 && e.temps <= debut)).toBe(true);
      }
      for (const e of reperes) expect(['cymbale', 'caisseClaire', 'montee']).toContain(e.instrument);
    }
  });

  it('trie les événements et garde les valeurs dans leurs bornes', () => {
    // Une seule assertion par piste (des milliers d’événements) : on liste les fautes.
    for (const p of pistes) {
      const fautes: string[] = [];
      p.evenements.forEach((e, i) => {
        if (i > 0 && e.temps < p.evenements[i - 1].temps) fautes.push(`ordre ${i}`);
        if (!(e.temps >= 0 && e.temps < p.totalTemps)) fautes.push(`temps ${e.temps}`);
        if (!(e.velocite > 0 && e.velocite <= 1)) fautes.push(`vélocité ${e.velocite}`);
        if (!(e.duree > 0)) fautes.push(`durée ${e.duree}`);
        if (MELODIQUES.has(e.instrument) && !(e.notes && e.notes.length > 0)) fautes.push(`notes ${e.instrument}`);
      });
      expect(fautes, `piste ${p.def.numero}`).toEqual([]);
    }
  });

  it('joue les notes dans la gamme de la tonalité', () => {
    for (const p of pistes) {
      const tonique = toniqueDe(p.def.tonalite);
      const gamme = p.def.tonalite.lettre === 'A' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
      const horsGamme = p.evenements.flatMap((e) => (e.notes ?? []).filter((n) => !gamme.includes((((n - tonique) % 12) + 12) % 12)));
      expect(horsGamme, `piste ${p.def.numero}`).toEqual([]);
    }
  });

  it('varie d’une phrase à l’autre dans un même groove', () => {
    for (const p of pistes) {
      const groove = p.sections.find((s) => s.type === 'groove');
      if (!groove) throw new Error('groove absent');
      const signature = (debut: number) =>
        JSON.stringify(
          p.evenements
            .filter((e) => e.temps >= debut && e.temps < debut + 32 && !e.repere)
            .map((e) => [e.instrument, e.temps - debut, e.velocite, e.notes, e.variante]),
        );
      for (let d = groove.debut + 32; d < groove.fin; d += 32) expect(signature(d)).not.toBe(signature(d - 32));
    }
  });

  it('retrouve la section d’un temps', () => {
    const p = pistes[0];
    expect(sectionA(p, 0)?.type).toBe('intro');
    expect(sectionA(p, p.totalTemps - 1)?.type).toBe('outro');
    expect(sectionA(p, p.totalTemps)).toBeNull();
  });
});

/** Instantané du générateur (version 1) : à mettre à jour avec VERSION_GENERATEUR si les motifs changent. */
const EMPREINTES = { p1: '92cec03c', p17: '1a3dd1e2', n1: 5226 };
