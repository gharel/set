// Leçon 1.4 : temps, mesures, phrases. Deux mesures de quatre temps (le « 1 » en avant), puis une phrase de 8 mesures.
import { fr } from '@/domaine/format';
import { C, CadreSvg } from './commun';

const X0 = 10;
const PAS_TEMPS = 43.5;
const LARGEUR_TEMPS = 37;
const PAS_MESURE = 42.75;

export function SchemaGrilleTemps() {
  const temps = Array.from({ length: 8 }, (_, i) => i);
  const mesures = Array.from({ length: 8 }, (_, i) => i);
  const finTemps = X0 + 7 * PAS_TEMPS + LARGEUR_TEMPS;
  const finPhrase = X0 + 8 * PAS_MESURE - 4;
  return (
    <CadreSvg viewBox="0 0 360 176" titre={fr('Grille de temps : deux mesures de quatre temps, puis une phrase de huit mesures')}>
      {/* Huit temps, comptés 1 2 3 4 1 2 3 4 */}
      {temps.map((i) => {
        const un = i % 4 === 0;
        const x = X0 + i * PAS_TEMPS;
        return (
          <g key={i}>
            <rect x={x} y={8} width={LARGEUR_TEMPS} height={34} rx={6} className={un ? C.marque : C.neutre} />
            <text x={x + LARGEUR_TEMPS / 2} y={25} textAnchor="middle" dominantBaseline="central" className={un ? C.texteSurMarque : C.texteFort}>
              {(i % 4) + 1}
            </text>
          </g>
        );
      })}
      {/* Accolades des deux mesures */}
      {[0, 1].map((m) => {
        const x1 = X0 + m * 4 * PAS_TEMPS;
        const x2 = x1 + 3 * PAS_TEMPS + LARGEUR_TEMPS;
        return (
          <g key={m}>
            <polyline points={`${x1},48 ${x1},54 ${x2},54 ${x2},48`} fill="none" className={C.trait} strokeWidth={1.2} />
            <text x={(x1 + x2) / 2} y={68} textAnchor="middle" className={C.texte}>
              {`Mesure ${m + 1}`}
            </text>
          </g>
        );
      })}
      {/* Effet de loupe : ces deux mesures sont les deux premières de la phrase */}
      <line x1={X0} y1={76} x2={X0} y2={96} className={C.traitLeger} strokeDasharray="3 3" />
      <line x1={finTemps} y1={76} x2={X0 + 2 * PAS_MESURE - 4} y2={96} className={C.traitLeger} strokeDasharray="3 3" />
      {/* Une phrase : huit mesures */}
      {mesures.map((i) => {
        const x = X0 + i * PAS_MESURE;
        const debut = i === 0;
        return (
          <g key={i}>
            <rect
              x={x}
              y={98}
              width={PAS_MESURE - 4}
              height={26}
              rx={5}
              className={debut ? `${C.marqueDoux} ${C.traitMarque}` : C.neutre}
              strokeWidth={debut ? 1.5 : 0}
            />
            <text x={x + (PAS_MESURE - 4) / 2} y={111} textAnchor="middle" dominantBaseline="central" className={C.texte}>
              {i + 1}
            </text>
          </g>
        );
      })}
      <polyline points={`${X0},130 ${X0},136 ${finPhrase},136 ${finPhrase},130`} fill="none" className={C.trait} strokeWidth={1.2} />
      <text x={(X0 + finPhrase) / 2} y={150} textAnchor="middle" className={C.texteFort}>
        {fr('1 phrase = 8 mesures = 32 temps')}
      </text>
      <text x={(X0 + finPhrase) / 2} y={168} textAnchor="middle" className={C.texteAttenue}>
        {fr('À 128 BPM : un temps ≈ 0,47 s, une phrase ≈ 15 s')}
      </text>
    </CadreSvg>
  );
}
