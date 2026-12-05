// Déroulé de chaque exercice noté (spec 004), par identifiant.
import type { ComponentType } from 'react';
import type { IdExercice } from '@/domaine/types';
import { DerouleCaler, DerouleGarder, DerouleLancer } from './Calage';
import type { PropsDeroule } from './commun';
import { DerouleCompatible } from './Compatible';
import { DeroulePhrases, DerouleTaper } from './Ecoute';
import { DerouleBasses, DerouleNiveaux } from './Mixage';
import { DeroulePlusVite } from './PlusVite';
import { DerouleTransition } from './Transition';

export const DEROULES: Record<IdExercice, ComponentType<PropsDeroule>> = {
  taper: DerouleTaper,
  phrases: DeroulePhrases,
  'plus-vite': DeroulePlusVite,
  caler: DerouleCaler,
  lancer: DerouleLancer,
  niveaux: DerouleNiveaux,
  basses: DerouleBasses,
  garder: DerouleGarder,
  compatible: DerouleCompatible,
  transition: DerouleTransition,
};

export { DemarrageAuto, terminerEssaiCourant } from './commun';
export type { PropsDeroule, ReglagesEssai } from './commun';
