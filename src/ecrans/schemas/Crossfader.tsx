// Leçon 3.5 : le crossfader (tout à gauche A seule, au milieu les deux, tout à droite B seule) et une transition courte :
// coupe sur le 1 d’un début de phrase, la queue de l’echo de A remplit le vide.
import { fr, guillemets } from '@/domaine/format';
import { C, CadreSvg, Lettre } from './commun';

const X0 = 30;
const U = (350 - X0) / 8;
const COUPE = X0 + 4 * U;
const ECHO = ['fill-platine-a/70', 'fill-platine-a/50', 'fill-platine-a/35', 'fill-platine-a/20', 'fill-platine-a/10'];

export function SchemaCrossfader() {
  const positions: [number, string][] = [
    [64, 'A seule'],
    [180, 'les deux'],
    [296, 'B seule'],
  ];
  return (
    <CadreSvg viewBox="0 0 360 192" titre={fr('Crossfader et coupe sur un début de phrase')}>
      {/* Crossfader */}
      <Lettre voie="A" x={26} y={22} />
      <Lettre voie="B" x={314} y={22} />
      <rect x={64} y={29} width={232} height={6} rx={3} className={C.neutreFort} />
      {positions.map(([x]) => (
        <line key={x} x1={x} x2={x} y1={20} y2={44} className={C.traitLeger} strokeWidth={1.2} />
      ))}
      <rect x={57} y={18} width={14} height={28} rx={3} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <line x1={64} x2={64} y1={23} y2={41} className="stroke-foreground" strokeWidth={2} />
      {positions.map(([x, nom]) => (
        <text key={nom} x={x} y={62} textAnchor="middle" className={C.texte}>
          {nom}
        </text>
      ))}
      <line x1={0} x2={360} y1={74} y2={74} className={C.traitLeger} strokeDasharray="3 3" />

      {/* Coupe sur le 1 d’une phrase */}
      {[5, 6, 7, 8, 1, 2, 3, 4].map((m, i) => (
        <g key={i}>
          <rect x={X0 + i * U + 1} y={84} width={U - 2} height={18} rx={3} className={i === 4 ? `${C.marqueDoux} ${C.traitMarque}` : C.neutre} strokeWidth={i === 4 ? 1.5 : 0} />
          <text x={X0 + i * U + U / 2} y={93.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
            {m}
          </text>
        </g>
      ))}
      <Lettre voie="A" x={0} y={111} taille={18} />
      <rect x={X0 + 1} y={112} width={COUPE - X0 - 2} height={16} rx={3} className="fill-platine-a" />
      {ECHO.map((classe, k) => {
        const h = 16 * 0.78 ** (k + 1);
        return <rect key={k} x={COUPE + 2 + k * 16} y={120 - h / 2} width={12} height={h} rx={2} className={classe} />;
      })}
      <text x={COUPE + 86} y={120} dominantBaseline="central" className={C.texteAttenue}>
        {fr('queue d’echo')}
      </text>
      <Lettre voie="B" x={0} y={139} taille={18} />
      <rect x={COUPE + 1} y={140} width={350 - COUPE - 2} height={16} rx={3} className="fill-platine-b" />
      <line x1={COUPE} x2={COUPE} y1={80} y2={164} className={C.traitMarque} strokeWidth={2} />
      <text x={180} y={182} textAnchor="middle" className={C.texteFort}>
        {fr(`Coupe sur le ${guillemets('1')} d’un début de phrase`)}
      </text>
    </CadreSvg>
  );
}
