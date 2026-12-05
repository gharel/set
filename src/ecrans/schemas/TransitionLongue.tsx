// Leçons 3.3 et 4.3 : la transition longue. B entre sur un début de phrase, graves coupés, et monte ; échange des
// graves au début de la phrase suivante ; A baisse puis sort ; B joue seule.
import { fr } from '@/domaine/format';
import { C, CadreSvg, Lettre } from './commun';

const X0 = 30;
const U = 80; // une phrase
const MOMENTS = [
  { x: X0 + U, texte: 'B entre sur un début de phrase, graves coupés' },
  { x: X0 + 2 * U, texte: 'Échange des graves au début d’une phrase' },
  { x: X0 + 3 * U, texte: 'A baisse puis sort : B joue seule' },
];

function Pastille({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} className={C.marque} />
      <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" className="fill-primary-foreground text-[11px] font-semibold">
        {n}
      </text>
    </g>
  );
}

export function SchemaTransitionLongue() {
  return (
    <CadreSvg viewBox="0 0 360 236" titre={fr('Transition longue sur quatre phrases : volumes et graves de A et de B')}>
      {[0, 1, 2, 3].map((p) => (
        <g key={p}>
          <rect x={X0 + p * U + 1} y={4} width={U - 2} height={20} rx={4} className={C.neutre} />
          <text x={X0 + p * U + U / 2} y={14.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
            {`Phrase ${p + 1}`}
          </text>
        </g>
      ))}
      {MOMENTS.map((m) => (
        <line key={m.x} x1={m.x} x2={m.x} y1={26} y2={176} className={C.traitMarque} strokeDasharray="3 3" strokeWidth={1.2} />
      ))}

      {/* A : volume puis graves */}
      <Lettre voie="A" x={0} y={54} />
      <polygon points={`${X0},92 ${X0},44 ${X0 + 2 * U},44 ${X0 + 3 * U},92`} className="fill-platine-a/25 stroke-platine-a" strokeWidth={1.5} strokeLinejoin="round" />
      <text x={X0 + 8} y={60} className={C.texteAttenue}>
        volume
      </text>
      <rect x={X0} y={96} width={2 * U} height={6} rx={2} className="fill-platine-a" />
      <text x={X0 + 2 * U + 6} y={99} dominantBaseline="central" className={C.texteAttenue}>
        graves de A
      </text>

      {/* B : volume puis graves */}
      <Lettre voie="B" x={0} y={126} />
      <polygon points={`${X0 + U},164 ${X0 + 2 * U},114 350,114 350,164`} className="fill-platine-b/25 stroke-platine-b" strokeWidth={1.5} strokeLinejoin="round" />
      <text x={X0 + 2 * U + 8} y={130} className={C.texteAttenue}>
        volume
      </text>
      <rect x={X0 + 2 * U} y={168} width={350 - X0 - 2 * U} height={6} rx={2} className="fill-platine-b" />
      <text x={X0 + 2 * U - 6} y={171} textAnchor="end" dominantBaseline="central" className={C.texteAttenue}>
        graves de B
      </text>

      {MOMENTS.map((m, i) => (
        <Pastille key={m.x} x={m.x} y={33} n={i + 1} />
      ))}
      {MOMENTS.map((m, i) => (
        <g key={m.texte}>
          <Pastille x={8} y={194 + i * 16} n={i + 1} />
          <text x={22} y={194.5 + i * 16} dominantBaseline="central" className={C.texte}>
            {fr(m.texte)}
          </text>
        </g>
      ))}
    </CadreSvg>
  );
}
