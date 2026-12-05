// Leçon 1.5 : la structure d’un morceau en blocs comptés en phrases (exemple), hauteur = énergie, repère à chaque phrase.
import { fr } from '@/domaine/format';
import { C, CadreSvg } from './commun';

const X0 = 8;
const UNITE = 344 / 9; // largeur d’une phrase
const BAS = 98;

interface Bloc {
  nom: string;
  phrases: number;
  /** Hauteur au début et à la fin du bloc (énergie). */
  h: [number, number];
  classe: string;
}

const BLOCS: Bloc[] = [
  { nom: 'Intro', phrases: 2, h: [26, 26], classe: C.neutre },
  { nom: 'Montée', phrases: 1, h: [30, 66], classe: C.neutreFort },
  { nom: 'Drop', phrases: 2, h: [70, 70], classe: `${C.marqueDoux} ${C.traitMarque}` },
  { nom: 'Breakdown', phrases: 2, h: [20, 20], classe: C.neutre },
  { nom: 'Outro', phrases: 2, h: [26, 26], classe: C.neutre },
];

/** Blocs placés : abscisse de début = somme des phrases des blocs précédents. */
const PLACES = BLOCS.map((b, i) => ({ ...b, x: X0 + BLOCS.slice(0, i).reduce((s, a) => s + a.phrases, 0) * UNITE }));

export function SchemaStructure() {
  return (
    <CadreSvg viewBox="0 0 360 156" titre={fr('Structure d’un morceau : intro, montée, drop, breakdown, outro, chaque bloc compté en phrases')}>
      <text x={X0} y={12} className={C.texteAttenue}>
        {fr('Hauteur : énergie')}
      </text>
      {PLACES.map((b) => {
        const x1 = b.x + 1;
        const x2 = b.x + b.phrases * UNITE - 1;
        return (
          <g key={b.nom}>
            <polygon
              points={`${x1},${BAS} ${x1},${BAS - b.h[0]} ${x2},${BAS - b.h[1]} ${x2},${BAS}`}
              className={b.classe}
              strokeWidth={b.nom === 'Drop' ? 1.5 : 0}
              strokeLinejoin="round"
            />
            <text x={(x1 + x2) / 2} y={BAS + 22} textAnchor="middle" className={C.texte}>
              {b.nom}
            </text>
          </g>
        );
      })}
      {/* Un repère au début de chaque phrase */}
      {Array.from({ length: 10 }, (_, k) => (
        <line key={k} x1={X0 + k * UNITE} x2={X0 + k * UNITE} y1={BAS + 1} y2={BAS + 8} className={C.traitMarque} strokeWidth={2} />
      ))}
      <line x1={X0} x2={X0 + 9 * UNITE} y1={BAS + 0.5} y2={BAS + 0.5} className={C.trait} />
      <line x1={X0} x2={X0} y1={136} y2={146} className={C.traitMarque} strokeWidth={2} />
      <text x={X0 + 8} y={141} dominantBaseline="central" className={C.texteAttenue}>
        {fr('Un repère = un début de phrase (8 mesures, 32 temps)')}
      </text>
    </CadreSvg>
  );
}
