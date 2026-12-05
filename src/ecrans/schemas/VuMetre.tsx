// Leçon 1.6 : les niveaux. Gain, puis fader de voie, puis VU-mètre (vert, orange, rouge), avec le repère 0 dB à viser.
import { fr } from '@/domaine/format';
import { C, CadreSvg, Fleche, Rotatif } from './commun';

const SEGMENTS = 12;
const BAS = 150;
const PAS = 11;
const ALLUMES = 9;

// Classes écrites en entier : Tailwind ne génère que celles qu’il lit dans le code.
const ALLUME = { rouge: 'fill-destructive', orange: 'fill-warning', vert: 'fill-success' };
const ETEINT = { rouge: 'fill-destructive/25', orange: 'fill-warning/25', vert: 'fill-success/25' };

function couleur(k: number, allume: boolean): string {
  const zone = k >= 10 ? 'rouge' : k >= 8 ? 'orange' : 'vert';
  return (allume ? ALLUME : ETEINT)[zone];
}

export function SchemaVuMetre() {
  const xVu = 196;
  const y0db = BAS - 8 * PAS + 1.5;
  return (
    <CadreSvg viewBox="0 0 360 186" titre={fr('Niveaux d’une voie : gain, fader de voie et VU-mètre')}>
      {/* Gain */}
      <Rotatif cx={36} cy={76} r={18} angle={40} />
      <text x={36} y={112} textAnchor="middle" className={C.texteFort}>
        Gain
      </text>
      <text x={36} y={128} textAnchor="middle" className={C.texteAttenue}>
        {fr('d’abord')}
      </text>
      <Fleche x1={60} y1={76} x2={92} y2={76} />
      {/* Fader de voie, à fond */}
      <rect x={107} y={26} width={6} height={100} rx={3} className={C.neutreFort} />
      <rect x={98} y={28} width={24} height={14} rx={3} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <line x1={101} x2={119} y1={35} y2={35} className="stroke-foreground" strokeWidth={2} />
      <text x={110} y={146} textAnchor="middle" className={C.texteFort}>
        Fader de voie
      </text>
      <text x={110} y={162} textAnchor="middle" className={C.texteAttenue}>
        à fond
      </text>
      <Fleche x1={134} y1={76} x2={180} y2={76} />
      {/* VU-mètre */}
      {Array.from({ length: SEGMENTS }, (_, k) => (
        <rect key={k} x={xVu} y={BAS - (k + 1) * PAS + 2} width={18} height={PAS - 2} rx={2} className={couleur(k, k < ALLUMES)} />
      ))}
      <line x1={xVu - 6} x2={xVu + 24} y1={y0db} y2={y0db} className="stroke-foreground" strokeWidth={1.5} />
      <text x={xVu + 9} y={170} textAnchor="middle" className={C.texteFort}>
        VU-mètre
      </text>
      <text x={226} y={25} dominantBaseline="central" className={C.texte}>
        {fr('Rouge : saturation')}
      </text>
      <text x={226} y={45} dominantBaseline="central" className={C.texte}>
        {fr('Orange : pointes')}
      </text>
      <text x={226} y={y0db + 3} dominantBaseline="central" className={C.texteFort}>
        {fr('0 dB : visez ici')}
      </text>
      <text x={226} y={BAS - 3 * PAS} dominantBaseline="central" className={C.texte}>
        Vert
      </text>
    </CadreSvg>
  );
}
