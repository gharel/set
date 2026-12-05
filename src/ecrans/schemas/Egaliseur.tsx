// Égaliseur trois bandes (leçon 3.2) : aigus et médiums au neutre, graves coupés ; la courbe de la voie à côté.
import { fr } from '@/domaine/format';
import { C, CadreSvg, Rotatif } from './commun';

const ZERO = 62;
const FOND = 136;

export function SchemaEgaliseur() {
  const boutons: { nom: string; y: number; angle: number; note?: string }[] = [
    { nom: 'Aigus', y: 34, angle: 0 },
    { nom: 'Médiums', y: 82, angle: 0 },
    { nom: 'Graves', y: 130, angle: -135, note: 'coupés' },
  ];
  return (
    <CadreSvg viewBox="0 0 360 180" titre={fr('Égaliseur trois bandes : graves coupés, médiums et aigus au neutre')}>
      {boutons.map((b) => (
        <g key={b.nom}>
          <Rotatif cx={24} cy={b.y} r={16} angle={b.angle} repere={b.note ? 'stroke-destructive' : 'stroke-foreground'} />
          <text x={48} y={b.note ? b.y - 7 : b.y} dominantBaseline="central" className={C.texteFort}>
            {b.nom}
          </text>
          {b.note && (
            <text x={48} y={b.y + 9} dominantBaseline="central" className={C.texteAttenue}>
              {b.note}
            </text>
          )}
        </g>
      ))}
      {/* Courbe de la voie */}
      <rect x={140} y={20} width={210} height={FOND - 20 + 4} rx={6} className="fill-foreground/5" />
      <line x1={140} x2={350} y1={ZERO} y2={ZERO} className={C.trait} strokeDasharray="4 3" />
      <text x={346} y={ZERO - 6} textAnchor="end" className={C.texteAttenue}>
        neutre
      </text>
      <line x1={210} x2={210} y1={20} y2={FOND + 4} className={C.traitLeger} />
      <line x1={280} x2={280} y1={20} y2={FOND + 4} className={C.traitLeger} />
      <path
        d={`M 141 ${FOND - 2} L 188 ${FOND - 4} C 206 ${FOND - 6}, 212 ${ZERO + 2}, 232 ${ZERO} L 349 ${ZERO}`}
        fill="none"
        className="stroke-primary"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <text x={175} y={FOND - 18} textAnchor="middle" className={C.texteAttenue}>
        coupés
      </text>
      <text x={175} y={158} textAnchor="middle" className={C.texte}>
        graves
      </text>
      <text x={245} y={158} textAnchor="middle" className={C.texte}>
        médiums
      </text>
      <text x={315} y={158} textAnchor="middle" className={C.texte}>
        aigus
      </text>
      <text x={175} y={174} textAnchor="middle" className={C.texteAttenue}>
        kick, basse
      </text>
      <text x={315} y={174} textAnchor="middle" className={C.texteAttenue}>
        charleston
      </text>
    </CadreSvg>
  );
}
