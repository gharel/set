// Leçons 4.2 et 4.4 : les courbes d’énergie d’un set (montée, plateau, montée puis descente), un point par morceau.
// Les cibles sont celles que l’outil « Préparer un set » utilise (src/domaine/set.ts).
import { cibleEnergie, LIBELLES_COURBE, type Courbe } from '@/domaine/set';
import { fr } from '@/domaine/format';
import { C, CadreSvg } from './commun';

const LARGEUR = 112;
const ECART = 12;
const HAUT = 38;
const BAS = 124;
const N = 8;
const E_MIN = 3;
const E_MAX = 9;
const PLATEAU = 6;

function y(e: number): number {
  return BAS - ((e - 1) / 9) * (BAS - HAUT - 6);
}

function Panneau({ courbe, x0 }: { courbe: Courbe; x0: number }) {
  const lignes = courbe === 'montee-descente' ? ['Montée puis', 'descente'] : [LIBELLES_COURBE[courbe]];
  const points = Array.from({ length: N }, (_, i) => {
    const e = cibleEnergie(courbe, i, N, E_MIN, E_MAX) ?? PLATEAU;
    return [x0 + 10 + (i * (LARGEUR - 20)) / (N - 1), y(e)] as const;
  });
  return (
    <g>
      {lignes.map((l, i) => (
        <text key={l} x={x0 + LARGEUR / 2} y={12 + i * 14} textAnchor="middle" className={C.texteFort}>
          {l}
        </text>
      ))}
      <rect x={x0} y={HAUT} width={LARGEUR} height={BAS - HAUT + 6} rx={6} className="fill-foreground/5" />
      <line x1={x0 + 4} x2={x0 + LARGEUR - 4} y1={BAS + 0.5} y2={BAS + 0.5} className={C.traitLeger} />
      <polyline points={points.map(([a, b]) => `${a},${b}`).join(' ')} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" />
      {points.map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r={3} className={C.marque} />
      ))}
    </g>
  );
}

export function SchemaCourbeEnergie() {
  const courbes: Courbe[] = ['montee', 'plateau', 'montee-descente'];
  return (
    <CadreSvg viewBox="0 0 360 158" titre={fr('Courbes d’énergie d’un set : montée, plateau, montée puis descente')}>
      {courbes.map((c, i) => (
        <Panneau key={c} courbe={c} x0={i * (LARGEUR + ECART)} />
      ))}
      <text x={180} y={150} textAnchor="middle" className={C.texteAttenue}>
        {fr('Énergie (de 1 à 10) le long du set, un point par morceau')}
      </text>
    </CadreSvg>
  );
}
