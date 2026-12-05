import { describe, expect, it } from 'vitest';
import type { Tonalite } from './types';
import {
  accordDeTonalite,
  classeHauteur,
  cle,
  compatibles,
  decaler,
  demiTonsDuPitch,
  depuisClasse,
  distanceRoue,
  estCompatible,
  estMonteeEnergie,
  formater,
  formaterTexte,
  frequenceMidi,
  lireTonalite,
  nomClassique,
  nomClassiqueComplet,
  nomFrancais,
  relation,
  suiteAccords,
  TONALITES,
  tonaliteSousPitch,
  versOpenKey,
} from './harmonie';

const t = (texte: string): Tonalite => {
  const r = lireTonalite(texte);
  if (!r) throw new Error(`illisible : ${texte}`);
  return r;
};

// Roue 1A-12B ↔ noms classiques (convention de la roue : 8A = la mineur, 8B = do majeur).
const CLASSIQUES: Record<string, string> = {
  '1A': 'Abm', '2A': 'Ebm', '3A': 'Bbm', '4A': 'Fm', '5A': 'Cm', '6A': 'Gm',
  '7A': 'Dm', '8A': 'Am', '9A': 'Em', '10A': 'Bm', '11A': 'F#m', '12A': 'Dbm',
  '1B': 'B', '2B': 'F#', '3B': 'Db', '4B': 'Ab', '5B': 'Eb', '6B': 'Bb',
  '7B': 'F', '8B': 'C', '9B': 'G', '10B': 'D', '11B': 'A', '12B': 'E',
};

describe('roue harmonique', () => {
  it('a 24 cases distinctes', () => {
    expect(TONALITES).toHaveLength(24);
    expect(new Set(TONALITES.map(cle)).size).toBe(24);
  });

  it('convertit 1A-12B ↔ classique pour les 24 cases', () => {
    for (const ton of TONALITES) {
      const nom = CLASSIQUES[cle(ton)];
      expect(nomClassique(ton)).toBe(nom);
      expect(lireTonalite(nom)).toEqual(ton);
      expect(formater(ton, 'classique')).toBe(nom);
      expect(lireTonalite(formater(ton, 'openkey'))).toEqual(ton);
      expect(lireTonalite(nomFrancais(ton))).toEqual(ton);
      expect(lireTonalite(nomFrancais(ton, true))).toEqual(ton);
      expect(depuisClasse(classeHauteur(ton), ton.lettre === 'A')).toEqual(ton);
    }
  });

  it('écrit Open Key et les noms français', () => {
    expect(versOpenKey(t('8A'))).toBe('1m');
    expect(versOpenKey(t('8B'))).toBe('1d');
    expect(versOpenKey(t('1B'))).toBe('6d');
    expect(versOpenKey(t('7A'))).toBe('12m');
    expect(nomFrancais(t('8A'))).toBe('la mineur');
    expect(nomFrancais(t('2B'))).toBe('fa♯ majeur');
    expect(nomFrancais(t('8A'), true)).toBe('lam');
    expect(nomClassiqueComplet(t('8B'))).toBe('do majeur (C)');
    expect(formater(t('8A'), 'camelot')).toBe('8A');
  });

  it('lit les notations courantes, y compris les enharmonies', () => {
    const cas: [string, string][] = [
      ['8A', '8A'], ['08A', '8A'], ['8a', '8A'], ['12B', '12B'], ['1m', '8A'], ['1d', '8B'], ['12d', '7B'], ['06m', '1A'],
      ['Am', '8A'], ['A minor', '8A'], ['Amin', '8A'], ['A-flat minor', '1A'], ['Ab minor', '1A'], ['G#m', '1A'], ['A♭m', '1A'],
      ['C#m', '12A'], ['D#m', '2A'], ['A#m', '3A'], ['Gb', '2B'], ['C#', '3B'], ['Cmaj', '8B'], ['C major', '8B'], ['CM', '8B'],
      ['bbm', '3A'], ['Bb', '6B'], ['B', '1B'], ['Bm', '10A'],
      ['la mineur', '8A'], ['lam', '8A'], ['fa♯ mineur', '11A'], ['fa dièse mineur', '11A'], ['mi bémol', '5B'], ['sib', '6B'],
      ['ré majeur', '10B'], ['Do', '8B'], ['sol m', '6A'],
    ];
    for (const [texte, attendu] of cas) expect(lireTonalite(texte), texte).toEqual(t(attendu));
  });

  it('refuse le vide et l’illisible', () => {
    for (const texte of ['', '   ', '13A', '0A', 'X', 'Am7', 'H', 'do mineur septième', '8C']) expect(lireTonalite(texte), texte).toBeNull();
    expect(formaterTexte('rien', 'camelot')).toBe('');
    expect(formaterTexte('Am', 'openkey')).toBe('1m');
  });

  it('donne les compatibles de 8A et de 12B', () => {
    expect(compatibles(t('8A')).map((c) => cle(c.tonalite))).toEqual(['8A', '7A', '9A', '8B']);
    expect(compatibles(t('12B')).map((c) => cle(c.tonalite))).toEqual(['12B', '11B', '1B', '12A']);
    expect(compatibles(t('1A')).map((c) => cle(c.tonalite))).toEqual(['1A', '12A', '2A', '1B']);
  });

  it('nomme les relations', () => {
    expect(relation(t('8A'), t('8A'))).toBe('meme');
    expect(relation(t('8A'), t('9A'))).toBe('voisine');
    expect(relation(t('1B'), t('12B'))).toBe('voisine');
    expect(relation(t('8A'), t('8B'))).toBe('relative');
    expect(relation(t('8A'), t('3A'))).toBe('aucune');
    expect(relation(t('8A'), t('9B'))).toBe('aucune');
    expect(estCompatible(t('8A'), t('7A'))).toBe(true);
    expect(estCompatible(t('8A'), t('10A'))).toBe(false);
    expect(estMonteeEnergie(t('8A'), t('10A'))).toBe(true);
    expect(estMonteeEnergie(t('11B'), t('1B'))).toBe(true);
    expect(estMonteeEnergie(t('10A'), t('8A'))).toBe(false);
    expect(distanceRoue(t('1A'), t('12B'))).toBe(1);
    expect(distanceRoue(t('1A'), t('7A'))).toBe(6);
  });

  it('décale la tonalité avec le pitch sans key lock', () => {
    expect(demiTonsDuPitch(0.06)).toBeCloseTo(1.0088, 4);
    const plus6 = tonaliteSousPitch(t('8A'), 0.06);
    expect(plus6.demiTonsArrondis).toBe(1);
    expect(cle(plus6.tonalite)).toBe('3A');
    expect(plus6.cents).toBe(1);
    expect(cle(tonaliteSousPitch(t('8A'), -0.06).tonalite)).toBe('1A');
    expect(cle(tonaliteSousPitch(t('8A'), 0.02).tonalite)).toBe('8A');
    expect(tonaliteSousPitch(t('8A'), 0).cents).toBe(0);
    expect(cle(decaler(t('8B'), 2))).toBe('10B');
    expect(cle(decaler(t('8B'), -1))).toBe('1B');
  });

  it('donne des accords jouables dans la tonalité', () => {
    expect(accordDeTonalite(t('8A')).notes).toEqual([45, 57, 60, 64]);
    expect(accordDeTonalite(t('8B')).notes).toEqual([36, 60, 64, 67]);
    expect(suiteAccords(t('8A')).map((a) => [a.fondamentale, a.mineur])).toEqual([[9, true], [5, false], [0, false], [7, false]]);
    expect(suiteAccords(t('8B')).map((a) => [a.fondamentale, a.mineur])).toEqual([[0, false], [7, false], [9, true], [5, false]]);
    for (const ton of TONALITES) {
      const majeure = (classeHauteur(ton) + (ton.lettre === 'A' ? 3 : 0)) % 12;
      const gamme = new Set([0, 2, 4, 5, 7, 9, 11].map((d) => (majeure + d) % 12));
      for (const accord of suiteAccords(ton)) {
        expect(accord.notes).toHaveLength(4);
        for (const note of accord.notes) expect(gamme.has(note % 12), `${cle(ton)} ${note}`).toBe(true);
        expect(Math.max(...accord.notes)).toBeLessThanOrEqual(72);
      }
    }
    expect(frequenceMidi(69)).toBe(440);
    expect(frequenceMidi(57)).toBeCloseTo(220, 6);
  });
});
