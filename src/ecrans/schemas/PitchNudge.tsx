// Leçon 2.3 : pitch et nudge. Le pitch règle le tempo (sinon l’écart grandit) ; le nudge recale un écart constant.
import { fr } from '@/domaine/format';
import { C, CadreSvg, Fleche, Lettre } from './commun';

const X0 = 50;
const PAS = 40;
const KICK = 8;

function Kicks({ y, positions, voie }: { y: number; positions: number[]; voie: 'A' | 'B' }) {
  return (
    <>
      {positions.map((x, i) => (
        <rect key={i} x={x} y={y} width={KICK} height={20} rx={2} className={voie === 'A' ? 'fill-platine-a' : 'fill-platine-b'} />
      ))}
    </>
  );
}

export function SchemaPitchNudge() {
  const a = Array.from({ length: 8 }, (_, i) => X0 + i * PAS);
  const tropRapide = Array.from({ length: 8 }, (_, i) => X0 + i * (PAS - 2.5));
  const enRetard = Array.from({ length: 8 }, (_, i) => X0 + i * PAS + (i < 4 ? 10 : 0));
  const xNudge = X0 + 3.5 * PAS + 6;
  return (
    <CadreSvg viewBox="0 0 360 180" titre={fr('Pitch et nudge : les grosses caisses de B comparées à celles de A')}>
      {/* Repères : les temps de A */}
      {a.map((x, i) =>
        [
          [20, 48],
          [70, 100],
          [122, 150],
        ].map(([y1, y2]) => <line key={`${i}-${y1}`} x1={x + KICK / 2} x2={x + KICK / 2} y1={y1} y2={y2} className={C.traitLeger} strokeDasharray="3 3" />),
      )}
      <Lettre voie="A" x={0} y={24} />
      <Kicks y={24} positions={a} voie="A" />

      <text x={0} y={66} className={C.texteFort}>
        {fr('1. B trop rapide : l’écart grandit, baissez le pitch')}
      </text>
      <Lettre voie="B" x={0} y={74} />
      <Kicks y={74} positions={tropRapide} voie="B" />

      <text x={0} y={118} className={C.texteFort}>
        {fr('2. Tempo juste, B en retard : un coup de nudge')}
      </text>
      <Lettre voie="B" x={0} y={126} />
      <Kicks y={126} positions={enRetard} voie="B" />
      <Fleche x1={xNudge + 12} y1={158} x2={xNudge - 12} y2={158} className="stroke-primary" />
      <text x={xNudge} y={174} textAnchor="middle" className={C.texte}>
        nudge
      </text>
      <text x={X0 + 6.5 * PAS} y={174} textAnchor="middle" className={C.texteAttenue}>
        calé
      </text>
    </CadreSvg>
  );
}
