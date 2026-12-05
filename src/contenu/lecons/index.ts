// Les 24 leçons dans l’ordre du parcours (spec 001).
import type { Lecon } from '../types';
import { lecon as l1_1 } from './1-1';
import { lecon as l1_2 } from './1-2';
import { lecon as l1_3 } from './1-3';
import { lecon as l1_4 } from './1-4';
import { lecon as l1_5 } from './1-5';
import { lecon as l1_6 } from './1-6';
import { lecon as l2_1 } from './2-1';
import { lecon as l2_2 } from './2-2';
import { lecon as l2_3 } from './2-3';
import { lecon as l2_4 } from './2-4';
import { lecon as l2_5 } from './2-5';
import { lecon as l2_6 } from './2-6';
import { lecon as l3_1 } from './3-1';
import { lecon as l3_2 } from './3-2';
import { lecon as l3_3 } from './3-3';
import { lecon as l3_4 } from './3-4';
import { lecon as l3_5 } from './3-5';
import { lecon as l3_6 } from './3-6';
import { lecon as l4_1 } from './4-1';
import { lecon as l4_2 } from './4-2';
import { lecon as l4_3 } from './4-3';
import { lecon as l4_4 } from './4-4';
import { lecon as l4_5 } from './4-5';
import { lecon as l4_6 } from './4-6';

export const LECONS: Lecon[] = [l1_1, l1_2, l1_3, l1_4, l1_5, l1_6, l2_1, l2_2, l2_3, l2_4, l2_5, l2_6, l3_1, l3_2, l3_3, l3_4, l3_5, l3_6, l4_1, l4_2, l4_3, l4_4, l4_5, l4_6];

const PAR_ID = new Map(LECONS.map((l) => [l.id, l]));
export const leconParId = (id: string) => PAR_ID.get(id);

export const NIVEAUX_PARCOURS = [
  { niveau: 1, titre: 'Les bases' },
  { niveau: 2, titre: 'Caler' },
  { niveau: 3, titre: 'Enchaîner' },
  { niveau: 4, titre: 'Construire un set' },
] as const;
