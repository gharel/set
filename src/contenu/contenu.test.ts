// Contrôles du contenu (spec 001 et 005) : structure des leçons, liens, typographie.
import { describe, expect, it } from 'vitest';
import { CORRESPONDANCES } from './correspondances';
import { LEXIQUE } from './lexique';
import { LECONS, leconParId } from './lecons';
import { RACCOURCIS } from './raccourcis';

const EXERCICES = ['taper', 'phrases', 'plus-vite', 'caler', 'lancer', 'niveaux', 'basses', 'garder', 'compatible', 'transition'];
const textes = (l: (typeof LECONS)[number]) =>
  [l.titre, l.objectif, ...l.notions, ...l.erreurs, ...l.quiz.flatMap((q) => [q.enonce, ...q.choix, q.explication]), ...[l.serato, l.rekordbox].flatMap((o) => (o ? [...o.etapes.flatMap((e) => [e.texte, e.detail ?? '']), o.remarque ?? ''] : []))];

describe('leçons', () => {
  it('24 leçons dans l’ordre 1.1 à 4.6, niveaux 1 à 3 au lot 1, niveau 4 au lot 2', () => {
    expect(LECONS.map((l) => l.id)).toEqual([1, 2, 3, 4].flatMap((n) => [1, 2, 3, 4, 5, 6].map((k) => `${n}.${k}`)));
    for (const l of LECONS) expect(l.lot, l.id).toBe(l.niveau === 4 ? 2 : 1);
  });

  it.each(LECONS.map((l) => [l.id, l] as const))('%s : objectif, notions, quiz, erreurs, sources', (_, l) => {
    expect(l.objectif.length).toBeGreaterThan(10);
    expect(l.notions.length).toBeGreaterThan(0);
    expect(l.notions.join(' ').split(/\s+/).length).toBeLessThanOrEqual(300);
    expect(l.dureeMin).toBeGreaterThanOrEqual(5);
    expect(l.dureeMin).toBeLessThanOrEqual(15);
    expect(l.quiz.length).toBeGreaterThanOrEqual(3);
    expect(l.quiz.length).toBeLessThanOrEqual(5);
    for (const q of l.quiz) {
      expect(q.bonnes.length).toBeGreaterThan(0);
      for (const b of q.bonnes) expect(b).toBeLessThan(q.choix.length);
      if (q.type !== 'multiple') expect(q.bonnes).toHaveLength(1);
      if (q.type === 'ecoute') expect(q.demo, `${l.id} : question à écouter sans démo`).toBeDefined();
    }
    expect(l.erreurs.length).toBeGreaterThanOrEqual(2);
    expect(l.sources.length).toBeGreaterThanOrEqual(1);
    for (const e of [l.exercice, ...(l.autresExercices ?? [])]) if (e) expect(EXERCICES).toContain(e.id);
    if (!l.sansLogiciel && l.id !== '1.1' && l.id !== '3.6') {
      expect(l.serato, `${l.id} : onglet Serato DJ`).toBeDefined();
      expect(l.rekordbox, `${l.id} : onglet rekordbox`).toBeDefined();
    }
  });

  it('les démos n’utilisent que les pistes 1 à 24', () => {
    const demos = LECONS.flatMap((l) => [l.demo, ...l.quiz.map((q) => q.demo)]).filter((d) => d !== undefined);
    for (const d of demos) for (const n of Object.values(d.pistes)) {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(24);
    }
  });

  it('typographie : apostrophe courbe, pas de tiret cadratin, espace insécable avant : ; ! ?', () => {
    for (const l of LECONS)
      for (const t of textes(l)) {
        expect(t, l.id).not.toMatch(/'/);
        expect(t, l.id).not.toMatch(/—/);
        expect(t, l.id).not.toMatch(/ [:;!?]/);
      }
  });
});

describe('lexique, correspondances, raccourcis', () => {
  it('chaque renvoi pointe vers une leçon existante', () => {
    for (const e of LEXIQUE) if (e.lecon) expect(leconParId(e.lecon), e.terme).toBeDefined();
    for (const c of CORRESPONDANCES) if (c.lecon) expect(leconParId(c.lecon), c.notion).toBeDefined();
  });
  it('chaque raccourci a sa touche dans Set', () => {
    for (const r of RACCOURCIS) expect(r.set.length).toBeGreaterThan(0);
  });
});
