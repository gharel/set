// Exercice 9 « Compatible ou pas ? » (spec 004) : 10 essais, moitié compatibles ; en difficile, nommer la relation.

import type { Niveau, Notation, Tonalite } from '../types';
import { ESPACE_INSECABLE, fr, nombre } from '../format';
import { estCompatible, formater, LIBELLES_RELATION, RAISONS_RELATION, type Relation } from '../harmonie';
import { mesure, type ResultatEssai, verdictMin } from './commun';
import { seuilsParDefaut, type Seuils } from './seuils';

/** Un essai : deux tonalités et leur relation (tirées par `preparerEssai`). */
export interface PaireTonalites {
  a: Tonalite;
  b: Tonalite;
  relation: Relation;
}

/**
 * Réponse à un essai : vrai = « ça s’accorde », faux = « ça frotte » (facile, moyen) ; en difficile, la relation nommée.
 * null = pas de réponse (comptée fausse).
 */
export type ReponseCompatible = boolean | Relation | null;

/** Entrée de la notation : les paires de `ConfigEssai.details.paires` et les réponses, dans le même ordre. */
export interface EntreeCompatible {
  paires: readonly PaireTonalites[];
  reponses: readonly ReponseCompatible[];
}

export function reponseJuste(paire: PaireTonalites, reponse: ReponseCompatible): boolean {
  if (reponse === null) return false;
  if (typeof reponse === 'boolean') return reponse === (paire.relation !== 'aucune');
  return reponse === paire.relation;
}

/** Correction affichée après chaque réponse : les deux tonalités dans la notation choisie et leur relation. */
export function corrigerReponse(
  paire: PaireTonalites,
  reponse: ReponseCompatible,
  notation: Notation,
): { juste: boolean; explication: string } {
  const a = formater(paire.a, notation);
  const b = formater(paire.b, notation);
  const accord = estCompatible(paire.a, paire.b) ? 'elles s’accordent' : 'elles frottent';
  const relation = paire.relation === 'aucune' ? 'aucune relation' : LIBELLES_RELATION[paire.relation];
  return {
    juste: reponseJuste(paire, reponse),
    explication: fr(`${a} et ${b} : ${relation} (${RAISONS_RELATION[paire.relation]}), ${accord}.`),
  };
}

export function noterCompatible(
  entree: EntreeCompatible,
  niveau: Niveau,
  seuils: Seuils<'compatible'> = seuilsParDefaut('compatible'),
): ResultatEssai {
  const total = entree.paires.length;
  const justes = entree.paires.map((p, i) => reponseJuste(p, entree.reponses[i] ?? null));
  const bonnes = justes.filter(Boolean).length;
  const compatibles = entree.paires.filter((p) => p.relation !== 'aucune');
  const compatiblesJustes = entree.paires.filter((p, i) => p.relation !== 'aucune' && justes[i]).length;
  const frottentJustes = entree.paires.filter((p, i) => p.relation === 'aucune' && justes[i]).length;
  const sur = (n: number) => `sur${ESPACE_INSECABLE}${n}`;

  return {
    mesures: [
      mesure(
        'bonnes',
        niveau === 'difficile' ? 'Relations bien nommées' : 'Bonnes réponses',
        bonnes,
        sur(total),
        fr(`${nombre(bonnes)} bonnes réponses sur ${nombre(total)}.`),
      ),
      mesure('accords', 'Paires qui s’accordent reconnues', compatiblesJustes, sur(compatibles.length)),
      mesure('frottent', 'Paires qui frottent reconnues', frottentJustes, sur(total - compatibles.length)),
    ],
    verdict: verdictMin(bonnes, seuils.reussi, seuils.presque),
    principal: bonnes,
  };
}
