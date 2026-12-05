// Leçon 4.1 : la roue 1A-12B, fixe. 8A choisie, ses compatibles (8A, 7A, 9A, 8B) en avant, noms des notes en français.
import { cle, compatibles, egales, nomFrancais, TONALITES } from '@/domaine/harmonie';
import { fr } from '@/domaine/format';
import type { Tonalite } from '@/domaine/types';
import { CadreSvg } from './commun';

const CHOISIE: Tonalite = { num: 8, lettre: 'A' };
const COMPATIBLES = compatibles(CHOISIE).map((c) => c.tonalite);
const ANNEAUX: Record<Tonalite['lettre'], [number, number]> = { A: [58, 112], B: [112, 172] };

function point(r: number, a: number): string {
  return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
}

function arc(r1: number, r2: number, a1: number, a2: number): string {
  return `M${point(r2, a1)} A${r2} ${r2} 0 0 1 ${point(r2, a2)} L${point(r1, a2)} A${r1} ${r1} 0 0 0 ${point(r1, a1)} Z`;
}

export function SchemaRoue() {
  return (
    <CadreSvg viewBox="-180 -180 360 360" titre={fr('Roue 1A-12B : 8A et ses tonalités compatibles 7A, 9A et 8B')}>
      {TONALITES.map((t) => {
        const centre = ((t.num * 30 - 90) * Math.PI) / 180;
        const [r1, r2] = ANNEAUX[t.lettre];
        const rm = (r1 + r2) / 2;
        const choisie = egales(t, CHOISIE);
        const compatible = !choisie && COMPATIBLES.some((c) => egales(c, t));
        const fond = choisie ? 'fill-primary' : compatible ? 'fill-primary/30' : 'fill-foreground/8';
        const texte = choisie ? 'fill-primary-foreground' : 'fill-foreground';
        const x = Math.cos(centre) * rm;
        const y = Math.sin(centre) * rm;
        return (
          <g key={cle(t)}>
            <path d={arc(r1, r2, centre - Math.PI / 12, centre + Math.PI / 12)} className={`${fond} stroke-background`} strokeWidth={2} />
            <text x={x} y={y - 7} textAnchor="middle" dominantBaseline="central" className={`${texte} text-[13px] font-semibold`}>
              {cle(t)}
            </text>
            <text x={x} y={y + 9} textAnchor="middle" dominantBaseline="central" className={`${choisie ? texte : 'fill-muted-foreground'} text-[11px]`}>
              {nomFrancais(t, true)}
            </text>
          </g>
        );
      })}
      <circle r={56} className="fill-background" />
      <text y={-9} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[12px] font-medium">
        {fr('A : mineur')}
      </text>
      <text y={9} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[12px] font-medium">
        {fr('B : majeur')}
      </text>
    </CadreSvg>
  );
}
