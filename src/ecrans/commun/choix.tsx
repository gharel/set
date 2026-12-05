// Choix exclusif de 2 à 4 options, présenté comme des onglets (perso/design.md § 6) mais sans panneaux :
// un groupe de boutons radio (radix ToggleGroup), pour ne pas laisser d’aria-controls sans cible.
import { ToggleGroup } from 'radix-ui';
import { cn } from '@/lib/utils';

export interface OptionChoix<T extends string> {
  valeur: T;
  libelle: string;
}

export function ChoixSegmente<T extends string>({
  options,
  valeur,
  onChange,
  libelle,
  className,
}: {
  options: readonly OptionChoix<T>[];
  valeur: T;
  onChange: (v: T) => void;
  /** Nom du groupe pour les lecteurs d’écran. */
  libelle: string;
  className?: string;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={valeur}
      onValueChange={(v) => {
        if (v) onChange(v as T);
      }}
      aria-label={libelle}
      className={cn('flex w-full min-w-0 rounded-lg bg-muted p-[3px] text-muted-foreground', className)}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.valeur}
          value={o.valeur}
          className={cn(
            'inline-flex min-h-[30px] min-w-0 flex-1 items-center justify-center rounded-md border border-transparent px-2 py-1 text-sm leading-tight font-medium text-foreground/70 transition-colors hover:text-foreground pointer-coarse:min-h-[38px]',
            'data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:data-[state=on]:border-input dark:data-[state=on]:bg-input/30',
          )}
        >
          {o.libelle}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
