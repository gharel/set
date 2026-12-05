// Leçons 1.2 et 4.6 : un contrôleur type à deux voies, dessin original et générique (aucun modèle réel, aucun logo) :
// platines A et B (jog, pitch, cue, play), mixette au milieu (gain, égaliseur trois bandes, filtre, faders, crossfader).
import { fr } from '@/domaine/format';
import { C, CadreSvg, Lettre, Rotatif } from './commun';

const RANGEES: [string, number][] = [
  ['Gain', 34],
  ['Aigus', 58],
  ['Médiums', 81],
  ['Graves', 104],
  ['Filtre', 128],
];
const VOIES = [143, 217];

function Platine({ jog, pitch, boutons }: { jog: number; pitch: number; boutons: number }) {
  return (
    <g>
      <circle cx={jog} cy={92} r={34} className={`fill-background ${C.trait}`} strokeWidth={1.5} />
      <circle cx={jog} cy={92} r={27} fill="none" className={C.traitLeger} />
      <circle cx={jog} cy={61.5} r={2.5} className="fill-foreground/60" />
      <text x={jog} y={92} textAnchor="middle" dominantBaseline="central" className={C.texteFort}>
        Jog
      </text>
      <rect x={pitch - 3} y={40} width={6} height={100} rx={3} className={C.neutreFort} />
      <rect x={pitch - 8} y={84} width={16} height={10} rx={2} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <line x1={pitch - 5} x2={pitch + 5} y1={89} y2={89} className="stroke-foreground" strokeWidth={1.5} />
      <text x={pitch} y={32} textAnchor="middle" className={C.texte}>
        Pitch
      </text>
      <rect x={boutons} y={148} width={38} height={22} rx={5} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <text x={boutons + 19} y={159.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
        Cue
      </text>
      <rect x={boutons + 44} y={148} width={38} height={22} rx={5} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <text x={boutons + 63} y={159.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
        Play
      </text>
    </g>
  );
}

export function SchemaControleur() {
  return (
    <CadreSvg viewBox="0 0 360 236" titre={fr('Contrôleur type à deux voies : platines, mixette, crossfader')}>
      <rect x={4} y={6} width={352} height={194} rx={12} className={`fill-foreground/5 ${C.traitLeger}`} />
      <Lettre voie="A" x={12} y={12} taille={18} />
      <Lettre voie="B" x={330} y={12} taille={18} />
      <Platine jog={60} pitch={110} boutons={16} />
      <Platine jog={300} pitch={250} boutons={258} />

      {/* Mixette : deux voies, libellés au milieu */}
      <rect x={130} y={14} width={100} height={180} rx={8} fill="none" className={C.traitLeger} />
      {RANGEES.map(([nom, y]) => (
        <g key={nom}>
          {VOIES.map((x) => (
            <Rotatif key={x} cx={x} cy={y} r={7} angle={nom === 'Gain' ? 20 : 0} />
          ))}
          <text x={180} y={y} textAnchor="middle" dominantBaseline="central" className={C.texteAttenue}>
            {nom}
          </text>
        </g>
      ))}
      {VOIES.map((x) => (
        <g key={x}>
          <rect x={x - 2.5} y={146} width={5} height={30} rx={2.5} className={C.neutreFort} />
          <rect x={x - 7} y={147} width={14} height={9} rx={2} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
        </g>
      ))}
      <rect x={156} y={185} width={48} height={5} rx={2.5} className={C.neutreFort} />
      <rect x={175} y={180} width={10} height={15} rx={2} className={`fill-background ${C.trait}`} strokeWidth={1.2} />

      {/* Libellés sous le boîtier */}
      <polyline points="143,178 143,206 118,216" fill="none" className={C.trait} />
      <text x={110} y={228} textAnchor="middle" className={C.texte}>
        Fader de voie
      </text>
      <polyline points="180,196 180,206 228,216" fill="none" className={C.trait} />
      <text x={244} y={228} textAnchor="middle" className={C.texte}>
        Crossfader
      </text>
    </CadreSvg>
  );
}
