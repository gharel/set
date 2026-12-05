// Contrôles de formulaire communs (réglages, journal) : champ nommé, liste déroulante native, choix segmenté,
// pastilles à cocher, interrupteur sur une ligne de 44 px, curseur avec sa valeur. Tous accessibles au clavier.
import { useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react';
import { Switch } from '@/components/ui/switch';
import { fr } from '@/domaine/format';
import { cn } from '@/lib/utils';

/** Libellé, contrôle, aide et erreur. Le contrôle reçoit `id` (et `aria-describedby` si aide ou erreur). */
export function Champ({
  id,
  libelle,
  aide,
  erreur,
  children,
  className,
}: {
  id: string;
  libelle: ReactNode;
  aide?: ReactNode;
  erreur?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <label htmlFor={id} className="text-sm leading-snug font-medium">
        {libelle}
      </label>
      {children}
      {aide && (
        <p id={`${id}-aide`} className="text-xs text-muted-foreground">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={`${id}-erreur`} className="text-sm text-destructive">
          {erreur}
        </p>
      )}
    </div>
  );
}

/** Liste déroulante native, à l’allure des champs du socle (sélecteur du système au téléphone). */
export function Selecteur({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30 pointer-coarse:h-11',
        className,
      )}
      {...props}
    />
  );
}

export interface Option<T> {
  v: T;
  nom: ReactNode;
  /** Précision affichée sous le libellé (disposition en colonne seulement). */
  detail?: ReactNode;
}

/**
 * Choix exclusif (boutons radio natifs) : en onglets pour 2 à 4 options courtes, en colonne sinon.
 * Les flèches du clavier passent d’une option à l’autre.
 */
export function ChoixSegmente<T extends string | number>({
  legende,
  options,
  valeur,
  onChange,
  aide,
  colonne = false,
  legendeMasquee = false,
  className,
}: {
  legende: ReactNode;
  options: readonly Option<T>[];
  valeur: T | null | undefined;
  onChange: (v: T) => void;
  aide?: ReactNode;
  colonne?: boolean;
  legendeMasquee?: boolean;
  className?: string;
}) {
  const nom = useId();
  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-2', className)} aria-describedby={aide ? `${nom}-aide` : undefined}>
      <legend className={cn('mb-2 text-sm leading-snug font-medium', legendeMasquee && 'sr-only')}>{legende}</legend>
      <div className={cn(colonne ? 'flex flex-col gap-2' : 'flex flex-wrap gap-1 rounded-lg bg-muted p-[3px]')}>
        {options.map((o) => {
          const choisi = valeur === o.v;
          return (
            <label key={String(o.v)} className={cn('relative', colonne ? 'flex min-w-0' : 'max-w-full min-w-fit flex-1')}>
              <input type="radio" name={nom} value={String(o.v)} checked={choisi} onChange={() => onChange(o.v)} className="peer sr-only" />
              {colonne ? (
                <span className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 peer-checked:border-primary peer-checked:bg-primary-soft peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:bg-accent peer-checked:hover:bg-primary-soft">
                  <span className={cn('size-4 shrink-0 rounded-full border border-input', choisi && 'border-[5px] border-primary')} aria-hidden="true" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium">{o.nom}</span>
                    {o.detail && <span className="text-xs text-muted-foreground">{o.detail}</span>}
                  </span>
                </span>
              ) : (
                <span className="flex h-[30px] cursor-pointer items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground dark:peer-checked:bg-input/40 pointer-coarse:h-[38px]">
                  {o.nom}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {aide && (
        <p id={`${nom}-aide`} className="text-xs text-muted-foreground">
          {aide}
        </p>
      )}
    </fieldset>
  );
}

/** Pastilles à cocher (choix multiple, `aria-pressed`), rayon de 12 px. */
export function Pastilles<T extends string>({
  legende,
  options,
  valeurs,
  onChange,
  className,
}: {
  legende: ReactNode;
  options: readonly Option<T>[];
  valeurs: readonly T[];
  onChange: (v: T[]) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-2', className)}>
      <span id={id} className="text-sm leading-snug font-medium">
        {legende}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const actif = valeurs.includes(o.v);
          return (
            <button
              key={o.v}
              type="button"
              aria-pressed={actif}
              onClick={() => onChange(actif ? valeurs.filter((v) => v !== o.v) : [...valeurs, o.v])}
              className={cn(
                'inline-flex min-h-8 items-center rounded-[12px] border border-input bg-background px-3 py-1 text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:min-h-11',
                actif && 'border-primary bg-primary-soft text-primary hover:bg-primary-soft',
              )}
            >
              {o.nom}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Interrupteur sur une ligne de 44 px : libellé cliquable à gauche, description liée. */
export function LigneInterrupteur({
  libelle,
  description,
  coche,
  onChange,
}: {
  libelle: ReactNode;
  description?: ReactNode;
  coche: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-1">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <label htmlFor={id} className="cursor-pointer text-sm leading-snug font-medium">
          {libelle}
        </label>
        {description && (
          <p id={`${id}-desc`} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <Switch id={id} checked={coche} onCheckedChange={onChange} aria-describedby={description ? `${id}-desc` : undefined} />
    </div>
  );
}

/**
 * Curseur avec sa valeur affichée. La valeur suit le doigt tout de suite (état local) et part à `onChange` à chaque
 * pas ; elle se recale sur `valeur` quand celle-ci change ailleurs.
 */
export function Curseur({
  libelle,
  min,
  max,
  pas,
  valeur,
  onChange,
  texte,
  aide,
}: {
  libelle: ReactNode;
  min: number;
  max: number;
  pas: number;
  valeur: number;
  onChange: (v: number) => void;
  /** Mise en forme de la valeur (« 80 % »). */
  texte: (v: number) => string;
  aide?: ReactNode;
}) {
  const id = useId();
  const [local, setLocal] = useState(valeur);
  useEffect(() => setLocal(valeur), [valeur]);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm leading-snug font-medium">
          {libelle}
        </label>
        <output htmlFor={id} className="text-sm text-muted-foreground tabular-nums">
          {texte(local)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={pas}
        value={local}
        aria-valuetext={texte(local)}
        aria-describedby={aide ? `${id}-aide` : undefined}
        onChange={(e) => {
          const v = Number(e.target.value);
          setLocal(v);
          onChange(v);
        }}
        className="h-11 w-full cursor-pointer accent-primary"
      />
      {aide && (
        <p id={`${id}-aide`} className="text-xs text-muted-foreground">
          {aide}
        </p>
      )}
    </div>
  );
}

/** Lit un nombre écrit à la française (« 0,05 ») ; null si illisible. */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Nombre de décimales d’un pas (0.05 → 2). */
function decimalesDuPas(pas: number): number {
  const t = String(pas);
  return t.includes('.') ? t.split('.')[1].length : 0;
}

/** Écrit un nombre à la française pour un champ (virgule décimale, sans zéros inutiles). */
function texteNombre(v: number, pas: number): string {
  const d = decimalesDuPas(pas);
  return String(Number(v.toFixed(d))).replace('.', ',').replace('-', '−');
}

/**
 * Champ numérique enregistré à chaque frappe valide (virgule acceptée), avec son unité à droite. La valeur affichée
 * se recale sur `valeur` quand elle change ailleurs (bouton « valeurs par défaut »), sauf pendant la frappe.
 */
export function ChampNombre({
  libelle,
  unite,
  valeur,
  min,
  max,
  pas,
  onValide,
  aide,
}: {
  libelle: ReactNode;
  unite: string;
  valeur: number;
  min: number;
  max: number;
  pas: number;
  onValide: (v: number) => void;
  aide?: ReactNode;
}) {
  const id = useId();
  const [texte, setTexte] = useState(() => texteNombre(valeur, pas));
  const [saisie, setSaisie] = useState(false);
  useEffect(() => {
    if (!saisie) setTexte(texteNombre(valeur, pas));
  }, [valeur, pas, saisie]);
  const lu = lireNombre(texte);
  const invalide = lu === null || lu < min || lu > max;
  const decrit = [aide ? `${id}-aide` : '', invalide ? `${id}-erreur` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm leading-snug">
        {libelle}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={texte}
          aria-invalid={invalide || undefined}
          aria-describedby={decrit}
          onFocus={() => setSaisie(true)}
          onBlur={() => {
            setSaisie(false);
            setTexte(texteNombre(valeur, pas));
          }}
          onChange={(e) => {
            setTexte(e.target.value);
            const v = lireNombre(e.target.value);
            if (v !== null && v >= min && v <= max) onValide(v);
          }}
          className="h-9 w-24 shrink-0 rounded-md border border-input bg-transparent px-3 text-base tabular-nums shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm dark:bg-input/30 pointer-coarse:h-11"
        />
        <span className="min-w-0 text-sm text-muted-foreground">{unite}</span>
      </div>
      {invalide && (
        <p id={`${id}-erreur`} className="text-xs text-destructive">
          {fr(`Valeur attendue : de ${texteNombre(min, pas)} à ${texteNombre(max, pas)} ${unite}.`)}
        </p>
      )}
      {aide && (
        <p id={`${id}-aide`} className="text-xs text-muted-foreground">
          {aide}
        </p>
      )}
    </div>
  );
}
