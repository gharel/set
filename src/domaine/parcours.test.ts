import { describe, expect, it } from 'vitest';
import type { EtatLecon } from '@/donnees/db';
import type { Essai, IdExercice, Niveau, Verdict } from './types';
import { exercicesDuLot } from './exercices/catalogue';
import {
  appliquerEssai,
  basculerEtape,
  enregistrerQuiz,
  estFaite,
  etatDeLecon,
  EXERCICES_DES_LECONS,
  leconsDeLExercice,
  leconsDuLot,
  lotDeLecon,
  marquerFaite,
  niveauDeLecon,
  ORDRE_LECONS,
  ouvrirLecon,
  remettreAFaire,
  reprendre,
  seanceDuJour,
} from './parcours';

const etat = (id: string, modif: Partial<EtatLecon> = {}): EtatLecon => ({
  id,
  ouverteLe: 1,
  quizReussi: false,
  exerciceBon: false,
  marqueeFaite: false,
  faiteLe: null,
  etapes: [],
  ...modif,
});
const faite = (id: string, le = 10) => etat(id, { marqueeFaite: true, faiteLe: le });
const essai = (exercice: IdExercice, verdict: Verdict, date: number, niveau: Niveau = 'facile'): Essai => ({
  exercice,
  niveau,
  verdict,
  date,
  graine: 1,
  dureeS: 60,
  mesures: [],
  principal: 0,
});

describe('ordre et lots', () => {
  it('a 24 leçons de 1.1 à 4.6', () => {
    expect(ORDRE_LECONS).toHaveLength(24);
    expect(ORDRE_LECONS[0]).toBe('1.1');
    expect(ORDRE_LECONS[6]).toBe('2.1');
    expect(ORDRE_LECONS[23]).toBe('4.6');
    expect(niveauDeLecon('3.2')).toBe(3);
    expect(lotDeLecon('3.6')).toBe(1);
    expect(lotDeLecon('4.1')).toBe(2);
    expect(leconsDuLot(1)).toHaveLength(18);
    expect(leconsDuLot(2)).toHaveLength(24);
  });

  it('relie les leçons aux exercices du tableau de la spec 001', () => {
    expect(Object.keys(EXERCICES_DES_LECONS).every((id) => ORDRE_LECONS.includes(id))).toBe(true);
    expect(leconsDeLExercice('taper', 'facile')).toEqual(['1.1']);
    expect(leconsDeLExercice('taper', 'moyen')).toEqual(['1.1', '1.4']);
    expect(leconsDeLExercice('lancer', 'difficile')).toEqual(['2.2', '2.5', '3.1']);
    expect(leconsDeLExercice('transition', 'moyen')).toEqual(['3.3', '3.4', '3.5', '4.3']);
    expect(leconsDeLExercice('transition', 'moyen', { exercicesDisponibles: exercicesDuLot(1) })).toEqual([]);
  });
});

describe('règle « faite »', () => {
  it('quiz réussi et exercice bon, ou marquée', () => {
    expect(etatDeLecon(undefined)).toBe('a-faire');
    expect(etatDeLecon(etat('1.1'))).toBe('commencee');
    expect(etatDeLecon(etat('1.1', { quizReussi: true }))).toBe('commencee');
    expect(etatDeLecon(etat('1.1', { exerciceBon: true }))).toBe('commencee');
    expect(etatDeLecon(etat('1.1', { quizReussi: true, exerciceBon: true }))).toBe('faite');
    expect(etatDeLecon(etat('1.1', { marqueeFaite: true }))).toBe('faite');
  });

  it('une leçon sans exercice (disponible) est faite par son quiz', () => {
    expect(estFaite(etat('1.2', { quizReussi: true }))).toBe(true);
    expect(estFaite(etat('3.4', { quizReussi: true }))).toBe(false);
    expect(estFaite(etat('3.4', { quizReussi: true }), { exercicesDisponibles: exercicesDuLot(1) })).toBe(true);
  });

  it('date le passage à « faite » et sait revenir en arrière', () => {
    const ouverte = ouvrirLecon(undefined, '1.2', 5);
    expect(ouverte).toMatchObject({ id: '1.2', ouverteLe: 5, faiteLe: null });
    expect(ouvrirLecon(ouverte, '1.2', 50)).toBe(ouverte);
    const quiz = enregistrerQuiz(ouverte, '1.2', true, 20);
    expect(quiz.faiteLe).toBe(20);
    expect(enregistrerQuiz(quiz, '1.2', false, 30)).toMatchObject({ quizReussi: true, faiteLe: 20 });
    const remise = remettreAFaire(marquerFaite(quiz, '1.2', 40));
    expect(remise).toMatchObject({ quizReussi: false, marqueeFaite: false, faiteLe: null });
    expect(etatDeLecon(remise)).toBe('commencee');
    expect(marquerFaite(undefined, '2.4', 60)).toMatchObject({ id: '2.4', marqueeFaite: true, faiteLe: 60 });
    expect(basculerEtape(basculerEtape(ouverte, 'serato:2'), 'rekordbox:0').etapes).toEqual(['serato:2', 'rekordbox:0']);
    expect(basculerEtape(etat('1.2', { etapes: ['serato:2'] }), 'serato:2').etapes).toEqual([]);
  });

  it('un essai réussi au niveau conseillé valide l’exercice des leçons liées', () => {
    const etats = [etat('1.1', { quizReussi: true }), etat('1.4')];
    const facile = appliquerEssai(etats, essai('taper', 'reussi', 99));
    expect(facile.map((e) => e.id)).toEqual(['1.1']);
    expect(facile[0]).toMatchObject({ exerciceBon: true, faiteLe: 99 });
    const moyen = appliquerEssai(etats, essai('taper', 'reussi', 99, 'moyen'));
    expect(moyen.map((e) => e.id)).toEqual(['1.1', '1.4']);
    expect(moyen[1]).toMatchObject({ exerciceBon: true, faiteLe: null });
    expect(appliquerEssai(etats, essai('taper', 'presque', 99, 'difficile'))).toEqual([]);
    expect(appliquerEssai([etat('1.1', { exerciceBon: true })], essai('taper', 'reussi', 99))).toEqual([]);
  });
});

describe('Reprendre', () => {
  it('part du point de départ du premier lancement', () => {
    expect(reprendre([], null)).toBe('1.1');
    expect(reprendre([], 'jamais')).toBe('1.1');
    expect(reprendre([], 'sync')).toBe('2.3');
    expect(reprendre([], 'oreille')).toBe('3.1');
  });

  it('saute les leçons faites, garde les commencées', () => {
    expect(reprendre([faite('2.3'), faite('2.4'), etat('2.5')], 'sync')).toBe('2.5');
    expect(reprendre([faite('1.1'), etat('1.2', { quizReussi: true })], 'jamais')).toBe('1.3');
  });

  it('revient au début quand tout est fait après le départ ; null quand tout est fait', () => {
    const apres31 = ORDRE_LECONS.slice(12).map((id) => faite(id));
    expect(reprendre(apres31, 'oreille')).toBe('1.1');
    expect(reprendre(ORDRE_LECONS.map((id) => faite(id)), 'jamais')).toBeNull();
    const niveau3 = leconsDuLot(1).slice(12).map((id) => faite(id));
    expect(reprendre(niveau3, 'oreille', { lecons: leconsDuLot(1) })).toBe('1.1');
  });
});

describe('séance du jour', () => {
  // Historique fictif : 1.1 faite (quiz et exercice), 1.2 marquée faite plus tard, 1.3 commencée.
  const etats = [etat('1.1', { quizReussi: true, exerciceBon: true, faiteLe: 100 }), faite('1.2', 200), etat('1.3')];
  const essais = [
    essai('taper', 'reussi', 100),
    essai('plus-vite', 'presque', 200),
    essai('caler', 'retravailler', 150),
    essai('lancer', 'presque', 50, 'moyen'),
  ];
  const donnees = { etats, essais, depart: 'jamais' as const };

  it('15 min : échauffement le moins récent, leçon à reprendre, son exercice (ou ses étapes)', () => {
    const s = seanceDuJour(15, donnees);
    expect(s.etapes.map((e) => [e.type, e.exercice ?? e.leconId])).toEqual([
      ['echauffement', 'taper'],
      ['lecon', '1.3'],
      ['logiciel', '1.3'],
    ]);
    expect(s.dureeMin).toBe(15);
  });

  it('30 min : plus l’exercice le plus faible et 10 min dans le logiciel (dernière leçon faite)', () => {
    const s = seanceDuJour(30, donnees);
    expect(s.etapes.slice(3).map((e) => [e.type, e.exercice ?? e.leconId, e.dureeMin])).toEqual([
      ['exercice-faible', 'caler', 5],
      ['logiciel', '1.2', 10],
    ]);
    expect(s.dureeMin).toBe(30);
  });

  it('45 min : mix libre tant que la transition longue n’est pas faite', () => {
    const s = seanceDuJour(45, donnees);
    expect(s.etapes.at(-1)).toMatchObject({ type: 'mix-libre', dureeMin: 15 });
    expect(s.dureeMin).toBe(45);
  });

  it('sans historique, depuis « je cale avec Sync », avec la leçon 3.3 faite', () => {
    const d = { etats: [faite('3.3', 300)], essais: [], depart: 'sync' as const };
    const s = seanceDuJour(45, d);
    expect(s.etapes.map((e) => [e.type, e.exercice ?? e.leconId, e.niveau])).toEqual([
      ['echauffement', 'plus-vite', 'facile'],
      ['lecon', '2.3', undefined],
      ['exercice', 'caler', 'moyen'],
      ['exercice-faible', 'taper', 'facile'],
      ['logiciel', '3.3', undefined],
      ['transition', 'transition', 'facile'],
    ]);
    const lot1 = seanceDuJour(45, { ...d, exercicesDisponibles: exercicesDuLot(1), lecons: leconsDuLot(1) });
    expect(lot1.etapes.at(-1)?.type).toBe('mix-libre');
  });

  it('ne tire rien au hasard', () => {
    expect(seanceDuJour(45, donnees)).toEqual(seanceDuJour(45, donnees));
  });
});
