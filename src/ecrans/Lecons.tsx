// Onglet Leçons (spec 001) : les 24 leçons en 4 niveaux, avec leur état (à faire, commencée, faite).
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, ChevronRight, Circle, Contrast } from 'lucide-react';
import { LECONS, NIVEAUX_PARCOURS } from '@/contenu/lecons';
import type { Lecon } from '@/contenu/types';
import { db } from '@/donnees/db';
import { OPTIONS_PARCOURS } from '@/donnees/progression';
import { CATALOGUE } from '@/domaine/exercices/catalogue';
import { avecUnite, fr, quantite } from '@/domaine/format';
import { etatDeLecon, LIBELLES_ETAT, type EtatAffiche } from '@/domaine/parcours';
import { ChoixSegmente } from './commun/formulaire';
import { EnTete, Ligne, Liste } from './commun/ui';

type Filtre = 'toutes' | 'a-faire' | 'faites';

const OUTILS: Record<NonNullable<Lecon['outil']>, string> = {
  set: 'Préparer un set',
  mix: 'Évaluer un mix',
  roue: 'Roue harmonique',
  tempo: 'Calculateur de tempo',
  compteur: 'Compteur de phrases',
};

/** Ce qu’on fait après la leçon : l’exercice lié, l’outil, ou les étapes dans le logiciel. */
export function activiteDeLecon(l: Lecon): string {
  if (l.exercice) return fr(l.exercice.libelle ?? CATALOGUE[l.exercice.id].titre);
  if (l.outil) return OUTILS[l.outil];
  if (l.sansLogiciel || !(l.serato || l.rekordbox)) return 'démonstration';
  return l.demo ? 'démonstration et étapes' : 'dans votre logiciel';
}

export function IconeEtat({ etat }: { etat: EtatAffiche }) {
  return (
    <span className="inline-grid size-6 shrink-0 place-items-center">
      {etat === 'faite' ? (
        <CheckCircle2 className="size-[22px] text-primary" aria-hidden="true" />
      ) : etat === 'commencee' ? (
        <Contrast className="size-[22px] text-primary" aria-hidden="true" />
      ) : (
        <Circle className="size-[22px] text-muted-foreground" aria-hidden="true" />
      )}
      <span className="sr-only">{LIBELLES_ETAT[etat]} :</span>
    </span>
  );
}

export default function Lecons() {
  const etats = useLiveQuery(() => db.lecons.toArray(), []);
  const [filtre, setFiltre] = useState<Filtre>('toutes');
  const parId = new Map((etats ?? []).map((e) => [e.id, e]));
  const etatDe = (id: string) => etatDeLecon(parId.get(id), OPTIONS_PARCOURS);
  const faites = LECONS.filter((l) => etatDe(l.id) === 'faite').length;
  const garder = (l: Lecon) => filtre === 'toutes' || (filtre === 'faites' ? etatDe(l.id) === 'faite' : etatDe(l.id) !== 'faite');
  const visibles = LECONS.filter(garder);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <EnTete titre="Leçons" sousTitre={fr(`${LECONS.length} leçons en 4 niveaux · ${quantite(faites, 'faite')}`)} />
      <ChoixSegmente<Filtre>
        legende="Leçons à afficher"
        legendeMasquee
        options={[
          { v: 'toutes', nom: 'Toutes' },
          { v: 'a-faire', nom: 'À faire' },
          { v: 'faites', nom: 'Faites' },
        ]}
        valeur={filtre}
        onChange={setFiltre}
      />
      {visibles.length === 0 && (
        <p className="text-sm text-muted-foreground">{filtre === 'faites' ? 'Aucune leçon faite pour l’instant.' : 'Toutes les leçons sont faites.'}</p>
      )}
      {NIVEAUX_PARCOURS.map((n) => {
        const duNiveau = LECONS.filter((l) => l.niveau === n.niveau);
        const liste = duNiveau.filter(garder);
        if (!liste.length) return null;
        const faitesNiveau = duNiveau.filter((l) => etatDe(l.id) === 'faite').length;
        return (
          <section key={n.niveau} aria-labelledby={`niveau-${n.niveau}`} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`niveau-${n.niveau}`} className="text-base font-semibold">
                {n.niveau} · {n.titre}
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {faitesNiveau} sur {duNiveau.length}
              </span>
            </div>
            <Liste>
              {liste.map((l) => {
                const etat = etatDe(l.id);
                return (
                  <Ligne
                    key={l.id}
                    vers={`/lecons/${l.id}`}
                    debut={<IconeEtat etat={etat} />}
                    titre={fr(`${l.id} ${l.titre}`)}
                    sous={`${avecUnite(l.dureeMin, 'min')} · ${etat === 'commencee' ? 'commencée' : activiteDeLecon(l)}`}
                    fin={<ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                  />
                );
              })}
            </Liste>
          </section>
        );
      })}
    </div>
  );
}
