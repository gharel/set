// Seuils des exercices (spec 009) : un bloc repliable par exercice, chaque seuil modifiable dans ses bornes,
// « Revenir aux valeurs par défaut ». Ce sont des choix de l’appli, dits comme tels (MENTION_SEUILS).
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { reglerUn } from '@/app/reglages';
import type { Reglages } from '@/donnees/db';
import { CATALOGUE, ORDRE_EXERCICES } from '@/domaine/exercices/catalogue';
import { DESCRIPTIONS_SEUILS, SEUILS_DEFAUT, seuilsDe, seuilsModifies, type DescriptionSeuil } from '@/domaine/exercices/seuils';
import type { IdExercice } from '@/domaine/types';
import { ESPACE_INSECABLE, nombre } from '@/domaine/format';
import { ChampNombre } from '@/ecrans/commun/formulaire';
import { Etiquette } from '@/ecrans/commun/ui';

function decimales(pas: number): number {
  const t = String(pas);
  return t.includes('.') ? t.split('.')[1].length : 0;
}

function BlocSeuils({ id, seuils }: { id: IdExercice; seuils: Reglages['seuils'] }) {
  const descriptions: Record<string, DescriptionSeuil> = DESCRIPTIONS_SEUILS[id];
  const defauts: Record<string, number> = SEUILS_DEFAUT[id];
  const effectifs: Record<string, number> = seuilsDe(id, seuils);
  const modifies = seuilsModifies(id, seuils);

  function regler(cle: string, v: number) {
    void reglerUn('seuils', { ...seuils, [id]: { ...(seuils[id] ?? {}), [cle]: v } });
  }
  function remettre() {
    const reste = { ...seuils };
    delete reste[id];
    void reglerUn('seuils', reste);
  }

  return (
    <details className="group rounded-lg border">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          {CATALOGUE[id].titre}
          {modifies && <Etiquette ton="marque">modifiés</Etiquette>}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="flex flex-col gap-4 border-t px-3 py-3">
        {Object.entries(descriptions).map(([cle, d]) => (
          <ChampNombre
            key={cle}
            libelle={d.libelle}
            unite={d.unite}
            valeur={effectifs[cle]}
            min={d.min}
            max={d.max}
            pas={d.pas}
            onValide={(v) => regler(cle, v)}
            aide={`Par défaut${ESPACE_INSECABLE}: ${nombre(defauts[cle], decimales(d.pas), { sansZerosInutiles: true })}${ESPACE_INSECABLE}${d.unite}.`}
          />
        ))}
        {modifies && (
          <Button variant="outline" size="sm" className="self-start" onClick={remettre}>
            Revenir aux valeurs par défaut
          </Button>
        )}
      </div>
    </details>
  );
}

export function Seuils({ seuils }: { seuils: Reglages['seuils'] }) {
  return (
    <div className="flex flex-col gap-2">
      {ORDRE_EXERCICES.map((id) => (
        <BlocSeuils key={id} id={id} seuils={seuils} />
      ))}
    </div>
  );
}
