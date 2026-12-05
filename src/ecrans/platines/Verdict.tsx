// Verdict d’un essai ou d’un critère : texte, icône et teinte douce (jamais la couleur seule).
import { Check, CircleDashed, RotateCcw } from 'lucide-react';
import { CATALOGUE, libelleVerdict } from '@/domaine/exercices';
import { avecUnite } from '@/domaine/format';
import type { IdExercice, Verdict } from '@/domaine/types';
import { cn } from '@/lib/utils';

const TEINTES: Record<Verdict, string> = {
  reussi: 'bg-success-soft text-[color-mix(in_oklch,var(--success)_55%,var(--foreground))]',
  presque: 'bg-warning-soft text-[color-mix(in_oklch,var(--warning)_55%,var(--foreground))]',
  retravailler: 'bg-destructive-soft text-[color-mix(in_oklch,var(--destructive)_55%,var(--foreground))]',
};

const ICONES = {
  reussi: Check,
  presque: CircleDashed,
  retravailler: RotateCcw,
} as const;

export function BadgeVerdict({
  verdict,
  exercice,
  grand = false,
  className,
}: {
  verdict: Verdict;
  exercice?: IdExercice;
  grand?: boolean;
  className?: string;
}) {
  const Icone = ICONES[verdict];
  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1 rounded-[12px] font-medium',
        grand ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs',
        TEINTES[verdict],
        className,
      )}
    >
      <Icone aria-hidden="true" className={grand ? 'size-4' : 'size-3'} />
      {libelleVerdict(verdict, exercice)}
    </span>
  );
}

/** Valeur de la mesure principale d’un exercice : « 12 ms », « 3 sur 4 ». */
export function texteMesurePrincipale(exercice: IdExercice, valeur: number): string {
  const p = CATALOGUE[exercice].principale;
  return avecUnite(valeur, p.unite, p.decimales, {
    sansZerosInutiles: p.decimales > 0,
  });
}
