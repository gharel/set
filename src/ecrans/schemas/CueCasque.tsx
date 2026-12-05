// Leçon 2.2 : la pré-écoute au casque. Mélange cue/master (un curseur dose les deux) et split cue (cue à gauche,
// master à droite, comme dans Set).
import { fr } from '@/domaine/format';
import { C, CadreSvg } from './commun';

/** Casque vu de face, dessin générique : arceau et deux écouteurs. */
function Casque({ cx, gauche, droite }: { cx: number; gauche: string; droite: string }) {
  return (
    <g>
      <path d={`M ${cx - 40} 74 C ${cx - 40} 26, ${cx + 40} 26, ${cx + 40} 74`} fill="none" className="stroke-foreground/45" strokeWidth={4} strokeLinecap="round" />
      <rect x={cx - 52} y={64} width={22} height={38} rx={7} className={gauche} />
      <rect x={cx + 30} y={64} width={22} height={38} rx={7} className={droite} />
    </g>
  );
}

export function SchemaCueCasque() {
  const g = 90;
  const d = 270;
  return (
    <CadreSvg viewBox="0 0 360 188" titre={fr('Pré-écoute au casque : mélange cue/master et split cue')}>
      {/* Mélange cue/master */}
      <text x={g} y={14} textAnchor="middle" className={C.texteFort}>
        Mélange cue/master
      </text>
      <Casque cx={g} gauche={C.neutreFort} droite={C.neutreFort} />
      <text x={g} y={116} textAnchor="middle" className={C.texteAttenue}>
        les deux oreilles
      </text>
      <rect x={30} y={136} width={120} height={4} rx={2} className={C.neutreFort} />
      <rect x={g - 6} y={128} width={12} height={20} rx={3} className={`fill-background ${C.trait}`} strokeWidth={1.2} />
      <text x={30} y={164} className={C.texte}>
        Cue
      </text>
      <text x={150} y={164} textAnchor="end" className={C.texte}>
        Master
      </text>
      <text x={g} y={182} textAnchor="middle" className={C.texteAttenue}>
        un curseur dose les deux
      </text>

      <line x1={180} x2={180} y1={8} y2={182} className={C.traitLeger} strokeDasharray="3 3" />

      {/* Split cue */}
      <text x={d} y={14} textAnchor="middle" className={C.texteFort}>
        Split cue
      </text>
      <Casque cx={d} gauche={`${C.marqueDoux} ${C.traitMarque}`} droite={C.neutreFort} />
      <text x={d - 41} y={124} textAnchor="middle" className={C.texteFort}>
        Gauche
      </text>
      <text x={d - 41} y={140} textAnchor="middle" className={C.texte}>
        cue
      </text>
      <text x={d - 41} y={156} textAnchor="middle" className={C.texteAttenue}>
        B au casque
      </text>
      <text x={d + 41} y={124} textAnchor="middle" className={C.texteFort}>
        Droite
      </text>
      <text x={d + 41} y={140} textAnchor="middle" className={C.texte}>
        master
      </text>
      <text x={d + 41} y={156} textAnchor="middle" className={C.texteAttenue}>
        la salle
      </text>
    </CadreSvg>
  );
}
