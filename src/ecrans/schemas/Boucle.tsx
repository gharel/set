// Leçon 3.4 : les boucles. L’outro de A finit trop tôt : ses 8 derniers temps, bouclés quatre fois, remplissent une
// phrase de 32 temps pendant que B avance.
import { fr } from '@/domaine/format';
import { C, CadreSvg, Lettre } from './commun';

const X0 = 30;
const P = 160; // une phrase
const BOUCLE = 40; // 8 temps

export function SchemaBoucle() {
  const debutBoucle = X0 + P - BOUCLE;
  const finOutro = X0 + P;
  return (
    <CadreSvg viewBox="0 0 360 172" titre={fr('Boucle de 8 temps répétée quatre fois pour prolonger l’outro de A')}>
      {[0, 1].map((p) => (
        <g key={p}>
          <rect x={X0 + p * P + 1} y={4} width={P - 2} height={20} rx={4} className={C.neutre} />
          <text x={X0 + p * P + P / 2} y={14.5} textAnchor="middle" dominantBaseline="central" className={C.texte}>
            {`Phrase ${p + 1}`}
          </text>
        </g>
      ))}

      <Lettre voie="A" x={0} y={50} />
      <rect x={X0 + 1} y={48} width={P - BOUCLE - 2} height={24} rx={4} className="fill-platine-a/30" />
      <text x={X0 + 8} y={60.5} dominantBaseline="central" className={C.texte}>
        outro de A
      </text>
      <rect x={debutBoucle + 1} y={48} width={BOUCLE - 2} height={24} rx={4} className={`${C.marqueDoux} ${C.traitMarque}`} strokeWidth={1.5} />
      {[0, 1, 2, 3].map((k) => (
        <rect
          key={k}
          x={finOutro + k * BOUCLE + 1}
          y={48}
          width={BOUCLE - 2}
          height={24}
          rx={4}
          className={`fill-primary/10 ${C.traitMarque}`}
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
      ))}
      {/* Retour de la boucle */}
      <path d={`M ${finOutro - 4} 46 C ${finOutro - 8} 30, ${debutBoucle + 8} 30, ${debutBoucle + 4} 44`} fill="none" className="stroke-primary" strokeWidth={1.5} />
      <polyline points={`${debutBoucle},39 ${debutBoucle + 4},45 ${debutBoucle + 9},40`} fill="none" className="stroke-primary" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={debutBoucle + BOUCLE / 2} y={88} textAnchor="middle" className={C.texteAttenue}>
        8 temps
      </text>
      <text x={finOutro + 2 * BOUCLE} y={88} textAnchor="middle" className={C.texteAttenue}>
        {fr('répétés 4 fois = 32 temps')}
      </text>

      <Lettre voie="B" x={0} y={112} />
      <rect x={X0 + 81} y={110} width={350 - X0 - 81} height={24} rx={4} className="fill-platine-b/30" />
      <text x={X0 + 89} y={122.5} dominantBaseline="central" className={C.texte}>
        B avance
      </text>

      <text x={180} y={160} textAnchor="middle" className={C.texteFort}>
        {fr('A reste sur place pendant que B avance.')}
      </text>
    </CadreSvg>
  );
}
