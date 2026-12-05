// Bouton rotatif (spec 003) : glisser vers le haut ou le bas, molette, flèches du clavier ; double-clic ou
// double-toucher pour revenir au neutre. role="slider" avec la valeur lue (« Graves A : −26 dB, coupé »).
import { useRef, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react';
import { cn } from '@/lib/utils';

export interface PropsRotatif {
  /** Nom lu : « Graves A ». */
  nom: string;
  /** Nom affiché sous le bouton : « Graves ». */
  court?: string;
  valeur: number;
  min: number;
  max: number;
  neutre?: number;
  /** Pas des flèches du clavier. */
  pas: number;
  /** Valeur lue et affichée : « −26 dB, coupé ». */
  texte: (v: number) => string;
  onChange: (v: number) => void;
  disabled?: boolean;
  /** Affiche la valeur sous le nom. */
  afficherValeur?: boolean;
  taille?: 'normal' | 'petit';
  className?: string;
}

/** Angle de l’aiguille : −135° au minimum, 0° au neutre, +135° au maximum. */
function angle(v: number, min: number, max: number, neutre: number): number {
  if (!Number.isFinite(v) || v <= min) return -135;
  if (v <= neutre) return (-135 * (neutre - v)) / (neutre - min || 1);
  return (135 * (v - neutre)) / (max - neutre || 1);
}

export function Rotatif({
  nom,
  court,
  valeur,
  min,
  max,
  neutre = 0,
  pas,
  texte,
  onChange,
  disabled = false,
  afficherValeur = true,
  taille = 'normal',
  className,
}: PropsRotatif) {
  const glisse = useRef<{ y: number; v: number } | null>(null);
  const dernierToucher = useRef(0);
  const v = Number.isFinite(valeur) ? valeur : min;
  const regler = (nv: number) => {
    const borne = Math.min(max, Math.max(min, nv));
    onChange(borne);
  };

  const touche = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    let nv: number | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') nv = v + pas;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') nv = v - pas;
    else if (e.key === 'PageUp') nv = v + pas * 4;
    else if (e.key === 'PageDown') nv = v - pas * 4;
    else if (e.key === 'Home') nv = min;
    else if (e.key === 'End') nv = max;
    else if (e.key === 'Delete' || e.key === 'Backspace') nv = neutre;
    if (nv === null) return;
    e.preventDefault();
    e.stopPropagation();
    regler(nv);
  };

  const appui = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Double-toucher (le double-clic n’existe pas au doigt) : retour au neutre.
    if (e.pointerType === 'touch') {
      if (e.timeStamp - dernierToucher.current < 300) {
        regler(neutre);
        dernierToucher.current = 0;
        return;
      }
      dernierToucher.current = e.timeStamp;
    }
    glisse.current = { y: e.clientY, v };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const deplacement = (e: PointerEvent<HTMLDivElement>) => {
    const g = glisse.current;
    if (!g || disabled) return;
    // 150 px de course pour toute la plage.
    regler(g.v + ((g.y - e.clientY) / 150) * (max - min));
  };
  const relache = () => {
    glisse.current = null;
  };
  const molette = (e: WheelEvent<HTMLDivElement>) => {
    if (disabled || document.activeElement !== e.currentTarget) return;
    regler(v + (e.deltaY < 0 ? pas : -pas));
  };

  const coupe = !Number.isFinite(valeur) || (valeur <= min && min < neutre);
  const lu = texte(valeur);
  const petit = taille === 'petit';
  return (
    <div className={cn('flex min-w-0 flex-col items-center gap-0.5', className)}>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={nom}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number.isFinite(valeur) ? Math.round(valeur * 100) / 100 : min}
        aria-valuetext={`${nom}\u00a0: ${lu}`}
        aria-disabled={disabled || undefined}
        aria-orientation="vertical"
        onKeyDown={touche}
        onPointerDown={appui}
        onPointerMove={deplacement}
        onPointerUp={relache}
        onPointerCancel={relache}
        onDoubleClick={() => !disabled && regler(neutre)}
        onWheel={molette}
        className={cn(
          'grid size-11 shrink-0 cursor-ns-resize touch-none place-items-center rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <span aria-hidden="true" className={cn('relative block rounded-full border border-input bg-card shadow-xs', petit ? 'size-8' : 'size-10')}>
          <span
            className={cn(
              'absolute left-1/2 -ml-px w-0.5 rounded-[1px]',
              petit ? 'top-[3px] h-[10px] origin-[50%_13px]' : 'top-1 h-3 origin-[50%_16px]',
              coupe ? 'bg-destructive' : 'bg-foreground',
            )}
            style={{
              transform: `rotate(${angle(valeur, min, max, neutre)}deg)`,
            }}
          />
        </span>
      </div>
      <span className="max-w-full truncate text-[11px] leading-tight font-medium text-muted-foreground">{court ?? nom}</span>
      {afficherValeur && <span className="chiffres max-w-full truncate text-[11px] leading-tight">{lu}</span>}
    </div>
  );
}
