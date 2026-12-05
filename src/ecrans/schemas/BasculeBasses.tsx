// Leçon 3.2 : la bascule des basses. B joue sans graves au-dessus de A ; sur le 1 de la phrase suivante, on coupe les
// graves de A et on ouvre ceux de B (bascule franche).
import { fr, guillemets } from '@/domaine/format';
import { C, CadreSvg, Lettre } from './commun';

const X0 = 30;
const FIN = 350;
const U = (FIN - X0) / 8;
const BASCULE = X0 + 4 * U;

function Coupe({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g>
      <rect x={x1 + 1} y={y} width={x2 - x1 - 2} height={16} rx={3} fill="none" className={C.trait} strokeDasharray="4 3" />
      <text x={(x1 + x2) / 2} y={y + 8.5} textAnchor="middle" dominantBaseline="central" className={C.texteAttenue}>
        coupés
      </text>
    </g>
  );
}

export function SchemaBasculeBasses() {
  const mesures = [5, 6, 7, 8, 1, 2, 3, 4];
  return (
    <CadreSvg viewBox="0 0 360 180" titre={fr('Bascule des basses au début d’une phrase')}>
      <text x={X0 + 2 * U} y={11} textAnchor="middle" className={C.texteAttenue}>
        fin de la phrase 1
      </text>
      <text x={X0 + 6 * U} y={11} textAnchor="middle" className={C.texteAttenue}>
        phrase 2
      </text>
      {mesures.map((m, i) => (
        <g key={i}>
          <rect x={X0 + i * U + 1} y={18} width={U - 2} height={18} rx={3} className={i === 4 ? `${C.marqueDoux} ${C.traitMarque}` : C.neutre} strokeWidth={i === 4 ? 1.5 : 0} />
          <text x={X0 + i * U + U / 2} y={27.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
            {m}
          </text>
        </g>
      ))}

      <Lettre voie="A" x={0} y={56} taille={18} />
      <text x={X0} y={50} className={C.texteAttenue}>
        graves de A
      </text>
      <rect x={X0 + 1} y={56} width={BASCULE - X0 - 2} height={16} rx={3} className="fill-platine-a" />
      <Coupe x1={BASCULE} x2={FIN} y={56} />

      <Lettre voie="B" x={0} y={96} taille={18} />
      <text x={X0} y={90} className={C.texteAttenue}>
        graves de B
      </text>
      <Coupe x1={X0} x2={BASCULE} y={96} />
      <rect x={BASCULE + 1} y={96} width={FIN - BASCULE - 2} height={16} rx={3} className="fill-platine-b" />

      <Lettre voie="B" x={0} y={136} taille={18} />
      <text x={X0} y={130} className={C.texteAttenue}>
        médiums et aigus de B
      </text>
      <rect x={X0 + 1} y={136} width={FIN - X0 - 2} height={16} rx={3} className="fill-platine-b/45" />

      <line x1={BASCULE} x2={BASCULE} y1={16} y2={156} className={C.traitMarque} strokeWidth={2} />
      <text x={BASCULE} y={174} textAnchor="middle" className={C.texteFort}>
        {fr(`Échange des graves sur le ${guillemets('1')}`)}
      </text>
    </CadreSvg>
  );
}
