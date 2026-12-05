// Outils communs aux schémas des leçons : cadre SVG accessible (titre lié par aria-labelledby), classes de couleur en
// jetons du socle (clair et sombre sans autre réglage), lettre de platine. Aucun dessin de produit réel.
import { useId, type ReactNode } from 'react';
import type { Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';

/** Classes de couleur des schémas : uniquement des jetons, jamais une couleur écrite en dur. */
export const C = {
  /** Fond neutre d’une case ou d’un bloc. */
  neutre: 'fill-foreground/10',
  /** Fond neutre plus marqué. */
  neutreFort: 'fill-foreground/20',
  /** Contour neutre. */
  trait: 'stroke-foreground/35',
  /** Contour discret. */
  traitLeger: 'stroke-foreground/20',
  /** Fond doux de la marque. */
  marqueDoux: 'fill-primary/20',
  marque: 'fill-primary',
  traitMarque: 'stroke-primary',
  /** Texte principal (12 unités). */
  texte: 'fill-foreground text-[12px]',
  /** Texte principal en gras. */
  texteFort: 'fill-foreground text-[12px] font-semibold',
  /** Texte secondaire (11 unités). */
  texteAttenue: 'fill-muted-foreground text-[11px]',
  /** Texte sur la couleur de marque. */
  texteSurMarque: 'fill-primary-foreground text-[12px] font-semibold',
} as const;

/** SVG d’un schéma : rôle image, nommé par son titre, largeur fluide. */
export function CadreSvg({ viewBox, titre, children, className }: { viewBox: string; titre: string; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <svg viewBox={viewBox} role="img" aria-labelledby={id} className={cn('block h-auto w-full font-sans', className)}>
      <title id={id}>{titre}</title>
      {children}
    </svg>
  );
}

/** Lettre A ou B sur la couleur de sa platine (la couleur n’est jamais seule). */
export function Lettre({ voie, x, y, taille = 20 }: { voie: Voie; x: number; y: number; taille?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={taille} height={taille} rx={5} className={voie === 'A' ? 'fill-platine-a' : 'fill-platine-b'} />
      <text
        x={x + taille / 2}
        y={y + taille / 2 + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-background text-[12px] font-semibold"
      >
        {voie}
      </text>
    </g>
  );
}

/** Flèche simple (trait et pointe) de (x1, y1) vers (x2, y2). */
export function Fleche({ x1, y1, x2, y2, className = 'stroke-muted-foreground' }: { x1: number; y1: number; x2: number; y2: number; className?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const l = 6;
  const p1 = `${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)}`;
  const p2 = `${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`;
  return (
    <g className={className} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${p1} ${x2},${y2} ${p2}`} />
    </g>
  );
}

/** Bouton rotatif vu de dessus : cercle et repère, angle en degrés (0 = midi, −135 = tout à gauche). */
export function Rotatif({ cx, cy, r = 9, angle = 0, repere = 'stroke-foreground' }: { cx: number; cy: number; r?: number; angle?: number; repere?: string }) {
  const a = ((angle - 90) * Math.PI) / 180;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className={cn('fill-background', C.trait)} strokeWidth={1.2} />
      <line
        x1={cx + Math.cos(a) * r * 0.25}
        y1={cy + Math.sin(a) * r * 0.25}
        x2={cx + Math.cos(a) * r * 0.85}
        y2={cy + Math.sin(a) * r * 0.85}
        className={repere}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
}
