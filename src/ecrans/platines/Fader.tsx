// Curseur (fader de voie, crossfader, pitch, volumes) : un <input type="range"> natif, lu par les lecteurs d’écran,
// réglable au clavier, à la souris et au doigt ; zone de saisie de 44 px. Vertical par rotation (sûr sur Safari).
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';

export interface PropsFader {
  id?: string;
  /** Nom lu : « Fader de la voie A ». */
  nom: string;
  valeur: number;
  min: number;
  max: number;
  pas: number;
  onChange: (v: number) => void;
  /** Valeur lue : « 80 % », « +1,27 % ». */
  texte: (v: number) => string;
  orientation?: 'horizontal' | 'vertical';
  /** Longueur en px du fader vertical. */
  longueur?: number;
  /** Valeur du double-clic ou double-toucher (pitch à 0, crossfader au centre). */
  neutre?: number;
  disabled?: boolean;
  /** Repère du centre (pitch, crossfader). */
  centre?: boolean;
  className?: string;
  'data-testid'?: string;
}

export function Fader({
  id,
  nom,
  valeur,
  min,
  max,
  pas,
  onChange,
  texte,
  orientation = 'horizontal',
  longueur = 112,
  neutre,
  disabled = false,
  centre = false,
  className,
  'data-testid': testId,
}: PropsFader) {
  const dernierToucher = useRef(0);
  const neutraliser = () => {
    if (neutre !== undefined && !disabled) onChange(neutre);
  };
  const toucher = (e: PointerEvent<HTMLInputElement>) => {
    if (e.pointerType !== 'touch' || neutre === undefined) return;
    if (e.timeStamp - dernierToucher.current < 300) {
      neutraliser();
      dernierToucher.current = 0;
    } else dernierToucher.current = e.timeStamp;
  };
  // Les flèches règlent le curseur sans déclencher les raccourcis globaux (crossfader).
  const touche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End' || e.key.startsWith('Page')) e.stopPropagation();
  };
  const entree = (
    <input
      id={id}
      type="range"
      aria-label={nom}
      aria-valuetext={`${nom}\u00a0: ${texte(valeur)}`}
      min={min}
      max={max}
      step={pas}
      value={valeur}
      disabled={disabled}
      data-testid={testId}
      onChange={(e) => onChange(Number(e.currentTarget.value))}
      onDoubleClick={neutraliser}
      onPointerDown={toucher}
      onKeyDown={touche}
      className={cn(
        'h-11 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50',
        orientation === 'horizontal' ? 'w-full' : 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90',
      )}
      style={orientation === 'vertical' ? { width: longueur } : undefined}
    />
  );
  if (orientation === 'vertical') {
    return (
      <div className={cn('relative w-11 shrink-0', className)} style={{ height: longueur }}>
        {centre && <span aria-hidden="true" className="absolute top-1/2 left-1 h-px w-9 bg-input" />}
        {entree}
      </div>
    );
  }
  return (
    <div className={cn('relative min-w-0', className)}>
      {centre && <span aria-hidden="true" className="absolute top-3 bottom-3 left-1/2 w-px bg-input" />}
      {entree}
    </div>
  );
}
