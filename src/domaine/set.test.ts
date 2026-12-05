import { describe, expect, it } from 'vitest';
import type { Morceau } from '@/donnees/db';
import { ESPACE_INSECABLE as NB } from './format';
import {
  cheminDepuisLocation,
  cibleEnergie,
  coutOrdre,
  dureeTotale,
  exporterCsv,
  exporterM3u8,
  exporterTexte,
  heureDeFin,
  niveauTempo,
  proposerOrdre,
  verifierEnchainement,
  verifierSet,
} from './set';

const m = (titre: string, bpm: number, tonalite: string, energie: number, modif: Partial<Morceau> = {}): Morceau => ({
  titre,
  artiste: 'Artiste fictif',
  bpm,
  tonalite,
  energie,
  dureeS: 300,
  ...modif,
});

describe('enchaînements', () => {
  it('124 → 128 = 3,2 % « confortable »', () => {
    const e = verifierEnchainement(m('Un', 124, '8A', 5), m('Deux', 128, '8A', 5));
    expect(e.tempo.ecartPct).toBeCloseTo(3.2258, 3);
    expect(e.tempo.niveau).toBe('confortable');
    expect(e.pastille).toBe('facile');
    expect(e.explication).toBe(`8A → 8A${NB}: même tonalité${NB}; tempo +3,2${NB}% (confortable)${NB}; énergie 0.`);
  });

  it('8A → 3A « incompatible »', () => {
    const e = verifierEnchainement(m('Un', 124, '8A', 5), m('Deux', 124, '3A', 5));
    expect(e.harmonie).toEqual({ niveau: 'incompatible', relation: 'aucune' });
    expect(e.pastille).toBe('risque');
    expect(e.explication).toContain('tonalités incompatibles');
  });

  it('énergie 4 → 8 signalée', () => {
    const e = verifierEnchainement(m('Un', 124, '8A', 4), m('Deux', 124, '9A', 8));
    expect(e.energie).toEqual({ saut: 4, signale: true });
    expect(e.pastille).toBe('attention');
    expect(e.explication).toContain('énergie +4, saut marqué.');
    expect(verifierEnchainement(m('Un', 124, '8A', 4), m('Deux', 124, '9A', 6)).energie.signale).toBe(false);
  });

  it('plus risqué (+2 même lettre), tonalité inconnue, tempo à changer, notation choisie', () => {
    const risque = verifierEnchainement(m('Un', 124, '8A', 5), m('Deux', 124, '10A', 5));
    expect(risque.harmonie.niveau).toBe('risque');
    expect(risque.pastille).toBe('attention');
    expect(verifierEnchainement(m('Un', 124, '', 5), m('Deux', 124, '8A', 5)).harmonie.niveau).toBe('inconnue');
    expect(niveauTempo(5.6)).toBe('possible');
    expect(niveauTempo(-6.4)).toBe('possible');
    expect(niveauTempo(6.6)).toBe('a-changer');
    expect(niveauTempo(null)).toBe('inconnu');
    expect(verifierEnchainement(m('Un', 120, '8A', 5), m('Deux', 130, '8A', 5)).pastille).toBe('risque');
    expect(verifierEnchainement(m('Un', 124, '8A', 5), m('Deux', 124, '8B', 5), 'classique').explication).toMatch(/^Am → C/);
    expect(verifierSet([m('a', 124, '8A', 5), m('b', 124, '8A', 5), m('c', 124, '8A', 5)])).toHaveLength(2);
  });
});

describe('ordre proposé', () => {
  // Huit morceaux fictifs, volontairement mal rangés.
  const morceaux = [
    m('Sommet', 128, '10A', 9),
    m('Ouverture', 120, '8A', 3),
    m('Hors ton', 126, '3B', 6),
    m('Montée', 124, '9A', 6),
    m('Chaud', 127, '10A', 8),
    m('Tiède', 122, '8B', 4),
    m('Pic', 128, '11A', 10),
    m('Milieu', 125, '9A', 7),
  ];

  it('stable, jamais plus coûteuse que l’ordre de départ', () => {
    for (const courbe of ['montee', 'plateau', 'montee-descente', 'libre'] as const) {
      const p = proposerOrdre(morceaux, courbe);
      expect(proposerOrdre(morceaux, courbe)).toEqual(p);
      expect([...p.ordre].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
      expect(p.cout).toBeLessThanOrEqual(p.coutInitial);
      expect(coutOrdre(p.morceaux, courbe)).toBeCloseTo(p.cout, 9);
      expect(p.coutInitial).toBeCloseTo(coutOrdre(morceaux, courbe), 9);
    }
    const montee = proposerOrdre(morceaux, 'montee');
    expect(montee.cout).toBeLessThan(montee.coutInitial);
    expect(montee.morceaux[0].titre).toBe('Ouverture');
    expect(montee.facilesApres).toBeGreaterThan(montee.facilesAvant);
  });

  it('garde le premier morceau épinglé', () => {
    const p = proposerOrdre(morceaux, 'montee', { premierEpingle: true });
    expect(p.ordre[0]).toBe(0);
    expect(p.cout).toBeLessThanOrEqual(p.coutInitial);
  });

  it('ne touche pas une liste de moins de trois morceaux', () => {
    expect(proposerOrdre(morceaux.slice(0, 2), 'montee').ordre).toEqual([0, 1]);
  });

  it('suit la courbe d’énergie choisie', () => {
    expect(cibleEnergie('montee', 0, 5, 2, 10)).toBe(2);
    expect(cibleEnergie('montee', 4, 5, 2, 10)).toBe(10);
    expect(cibleEnergie('plateau', 2, 5, 2, 10)).toBeNull();
    expect(cibleEnergie('libre', 2, 5, 2, 10)).toBeNull();
    expect(cibleEnergie('montee-descente', 7, 11, 2, 10)).toBeCloseTo(10, 9);
    expect(cibleEnergie('montee-descente', 10, 11, 2, 10)).toBeCloseTo(6, 9);
  });
});

describe('durée et exports', () => {
  const liste = [
    m('Titre un', 124, '8A', 5, { artiste: 'Artiste A', dureeS: 272 }),
    m('Titre; deux', 125.5, '9A', 6, { artiste: 'Artiste "B"', dureeS: 330, emplacement: 'file://localhost/C:/Musique/Mon%20morceau.mp3' }),
    m('Sans infos', 0, '', 5, { artiste: '', dureeS: 0 }),
  ];

  it('durée totale et heure de fin', () => {
    expect(dureeTotale(liste)).toBe(602);
    expect(heureDeFin(1000, liste)).toBe(603_000);
  });

  it('texte à copier', () => {
    expect(exporterTexte(liste)).toBe('1. Artiste A, Titre un (124, 8A)\n2. Artiste "B", Titre; deux (126, 9A)\n3. Sans infos');
    expect(exporterTexte(liste.slice(0, 1), 'openkey')).toBe('1. Artiste A, Titre un (124, 1m)');
    expect(exporterTexte(liste.slice(0, 1), 'classique')).toBe('1. Artiste A, Titre un (124, Am)');
  });

  it('CSV pour tableur : BOM, « ; », virgule décimale, champs protégés', () => {
    const csv = exporterCsv(liste);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const lignes = csv.slice(1).split('\r\n');
    expect(lignes[0]).toBe('N°;Artiste;Titre;BPM;Tonalité;Énergie;Durée');
    expect(lignes[1]).toBe('1;Artiste A;Titre un;124;8A;5;4:32');
    expect(lignes[2]).toBe('2;"Artiste ""B""";"Titre; deux";125,5;9A;6;5:30');
    expect(lignes[3]).toBe('3;;Sans infos;;;5;');
    expect(lignes[4]).toBe('');
  });

  it('M3U8 : chemins décodés, morceaux sans emplacement omis', () => {
    expect(exporterM3u8(liste)).toBe('#EXTM3U\n#EXTINF:330,Artiste "B" - Titre; deux\nC:\\Musique\\Mon morceau.mp3\n');
    expect(cheminDepuisLocation('file://localhost/Users/dj/Music/Caf%C3%A9.mp3')).toBe('/Users/dj/Music/Café.mp3');
    expect(cheminDepuisLocation('file:///Volumes/USB/a.wav')).toBe('/Volumes/USB/a.wav');
    expect(cheminDepuisLocation('D:\\Sons\\b.mp3')).toBe('D:\\Sons\\b.mp3');
    expect(cheminDepuisLocation('file://localhost/C:/Mal%E9encod%C3.mp3')).toBe('C:\\Mal%E9encod%C3.mp3');
  });
});
