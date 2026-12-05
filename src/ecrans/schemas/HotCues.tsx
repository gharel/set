// Leçon 2.5 : cue points et hot cues. Un morceau, quatre hot cues (1 de la première grosse caisse, début de phrase,
// breakdown, drop), le cue de travail temporaire, et une touche par hot cue.
import { fr } from '@/domaine/format';
import { C, CadreSvg } from './commun';

const BAS = 84;

/** Sections du morceau : début, fin, hauteur au début et à la fin (énergie). */
const SECTIONS: [number, number, number, number][] = [
  [10, 100, 24, 24],
  [100, 170, 40, 40],
  [170, 225, 16, 16],
  [225, 256, 18, 44],
  [256, 350, 52, 52],
];

const HOT_CUES = [12, 100, 170, 256];

export function SchemaHotCues() {
  return (
    <CadreSvg viewBox="0 0 360 172" titre={fr('Hot cues : quatre repères sauvegardés sur un morceau, et le cue de travail')}>
      {SECTIONS.map(([x1, x2, h1, h2], i) => (
        <polygon key={i} points={`${x1 + 1},${BAS} ${x1 + 1},${BAS - h1} ${x2 - 1},${BAS - h2} ${x2 - 1},${BAS}`} className={C.neutre} />
      ))}
      <line x1={10} x2={350} y1={BAS + 0.5} y2={BAS + 0.5} className={C.trait} />
      {HOT_CUES.map((x, i) => (
        <g key={i}>
          <line x1={x} x2={x} y1={20} y2={BAS} className={C.traitMarque} strokeWidth={2} />
          <rect x={x - 1} y={6} width={16} height={16} rx={3} className={C.marque} />
          <text x={x + 7} y={14.5} textAnchor="middle" dominantBaseline="central" className={C.texteSurMarque}>
            {i + 1}
          </text>
        </g>
      ))}
      <text x={55} y={102} textAnchor="middle" className={C.texteAttenue}>
        Intro
      </text>
      <text x={197} y={102} textAnchor="middle" className={C.texteAttenue}>
        Breakdown
      </text>
      <text x={303} y={102} textAnchor="middle" className={C.texteAttenue}>
        Drop
      </text>
      {/* Cue de travail, temporaire */}
      <polygon points={`130,${BAS + 2} 124,${BAS + 12} 136,${BAS + 12}`} className="fill-foreground/60" />
      <text x={130} y={BAS + 34} textAnchor="middle" className={C.texte}>
        cue de travail
      </text>
      {/* Une touche par hot cue */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={10 + i * 46} y={134} width={40} height={28} rx={6} className={`${C.marqueDoux} ${C.traitMarque}`} strokeWidth={1.2} />
          <text x={30 + i * 46} y={148} textAnchor="middle" dominantBaseline="central" className={C.texteFort}>
            {i + 1}
          </text>
        </g>
      ))}
      <text x={200} y={148} dominantBaseline="central" className={C.texteAttenue}>
        une touche par hot cue
      </text>
    </CadreSvg>
  );
}
