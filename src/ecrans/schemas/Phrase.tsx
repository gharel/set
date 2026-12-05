// Leçons 3.1 et 3.6 : le phrasé. A joue deux phrases ; B entre sur le 1 de la phrase 2 de A : leurs phrases tombent ensemble.
import { fr, guillemets } from '@/domaine/format';
import { C, CadreSvg, Lettre } from './commun';

const X0 = 28;
const U = (360 - X0) / 16; // une mesure

function Mesures({ y, debut, nombre }: { y: number; debut: number; nombre: number }) {
  return (
    <>
      {Array.from({ length: nombre }, (_, i) => {
        const m = debut + i;
        const phrase = i % 8 === 0;
        return (
          <rect
            key={i}
            x={X0 + m * U + 1}
            y={y}
            width={U - 2}
            height={22}
            rx={3}
            className={phrase ? `${C.marqueDoux} ${C.traitMarque}` : C.neutre}
            strokeWidth={phrase ? 1.5 : 0}
          />
        );
      })}
    </>
  );
}

export function SchemaPhrase() {
  const ligne = X0 + 8 * U;
  return (
    <CadreSvg viewBox="0 0 360 150" titre={fr('Phrasé : B entre sur le premier temps de la deuxième phrase de A')}>
      {[0, 1].map((p) => {
        const x1 = X0 + p * 8 * U + 1;
        const x2 = X0 + (p + 1) * 8 * U - 1;
        return (
          <g key={p}>
            <text x={(x1 + x2) / 2} y={11} textAnchor="middle" className={C.texte}>
              {`Phrase ${p + 1} de A`}
            </text>
            <polyline points={`${x1},24 ${x1},19 ${x2},19 ${x2},24`} fill="none" className={C.trait} strokeWidth={1.2} />
          </g>
        );
      })}
      <Lettre voie="A" x={0} y={29} />
      <Mesures y={28} debut={0} nombre={16} />
      <Lettre voie="B" x={0} y={63} />
      <Mesures y={62} debut={8} nombre={8} />
      <line x1={ligne} x2={ligne} y1={22} y2={92} className={C.traitMarque} strokeWidth={2} />
      <text x={ligne} y={108} textAnchor="middle" className={C.texteFort}>
        {fr(`B entre sur le ${guillemets('1')} de la phrase`)}
      </text>
      <rect x={0} y={128} width={14} height={14} rx={3} className={C.neutre} />
      <text x={20} y={135} dominantBaseline="central" className={C.texteAttenue}>
        une mesure
      </text>
      <rect x={110} y={128} width={14} height={14} rx={3} className={`${C.marqueDoux} ${C.traitMarque}`} strokeWidth={1.5} />
      <text x={130} y={135} dominantBaseline="central" className={C.texteAttenue}>
        {fr('début de phrase (8 mesures, 32 temps)')}
      </text>
    </CadreSvg>
  );
}
