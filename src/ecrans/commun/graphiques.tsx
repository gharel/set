// Petits graphiques accessibles (spec 008) : SVG avec titre et description, légende en HTML, tableau des valeurs
// dépliable. Couleurs en jetons (clair et sombre), aucune bibliothèque.
import { useId, type ReactNode } from 'react';
import { ESPACE_INSECABLE } from '@/domaine/format';
import { cn } from '@/lib/utils';

const LARGEUR = 320;

function TableauValeurs({ entetes, lignes, legende }: { entetes: string[]; lignes: ReactNode[][]; legende: string }) {
  return (
    <details className="group text-sm">
      <summary className="flex min-h-9 cursor-pointer items-center rounded-md text-muted-foreground hover:text-foreground pointer-coarse:min-h-11">
        Voir les valeurs
      </summary>
      <div className="mt-1 max-w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm tabular-nums">
          <caption className="sr-only">{legende}</caption>
          <thead>
            <tr className="border-b">
              {entetes.map((e) => (
                <th key={e} scope="col" className="py-1.5 pr-3 font-medium text-muted-foreground">
                  {e}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, i) => (
              <tr key={i} className="border-b last:border-b-0">
                {l.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="py-1.5 pr-3 font-normal">
                      {c}
                    </th>
                  ) : (
                    <td key={j} className="py-1.5 pr-3">
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export interface Barre {
  /** Étiquette sous la barre (« S−1 », « 3 déc. »). */
  etiquette: string;
  /** Étiquette complète pour le tableau (« Semaine du 1er décembre »), sinon `etiquette`. */
  etiquetteLongue?: string;
  valeur: number;
  /** Valeur mise en forme pour le tableau (« 74 min »). */
  texte: string;
}

/** Diagramme en barres : la dernière barre (ou `enAvant`) dans la couleur de marque, seuils en pointillés nommés. */
export function GraphiqueBarres({
  titre,
  description,
  barres,
  max,
  seuils = [],
  enAvant,
  entetes,
  hauteur = 110,
  className,
}: {
  titre: string;
  /** Description en une phrase, lue par les lecteurs d’écran. */
  description: string;
  barres: Barre[];
  max?: number;
  seuils?: { valeur: number; nom: string }[];
  enAvant?: number;
  /** En-têtes du tableau : [étiquette, valeur]. */
  entetes: [string, string];
  hauteur?: number;
  className?: string;
}) {
  const id = useId();
  const n = Math.max(1, barres.length);
  const plafond = Math.max(max ?? 0, ...barres.map((b) => b.valeur), ...seuils.map((s) => s.valeur), 1);
  const bas = hauteur - 18;
  const pas = LARGEUR / n;
  const enAvantIndex = enAvant ?? barres.length - 1;
  const y = (v: number) => bas - (v / plafond) * (bas - 8);
  return (
    <figure className={cn('flex flex-col gap-1', className)}>
      <svg viewBox={`0 0 ${LARGEUR} ${hauteur}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className="h-auto w-full overflow-visible">
        <title id={`${id}-t`}>{titre}</title>
        <desc id={`${id}-d`}>{description}</desc>
        <line x1="0" x2={LARGEUR} y1={bas} y2={bas} className="stroke-border" />
        {seuils.map((s) => (
          <g key={s.nom}>
            <line x1="0" x2={LARGEUR} y1={y(s.valeur)} y2={y(s.valeur)} className="stroke-muted-foreground" strokeDasharray="3 3" strokeWidth="1" />
            <text x={LARGEUR} y={y(s.valeur) - 3} textAnchor="end" className="fill-muted-foreground text-[10px]">
              {s.nom}
            </text>
          </g>
        ))}
        {barres.map((b, i) => {
          const h = Math.max(b.valeur > 0 ? 2 : 0, bas - y(b.valeur));
          return (
            <g key={i}>
              <rect
                x={i * pas + pas * 0.2}
                y={bas - h}
                width={pas * 0.6}
                height={h}
                rx="3"
                className={i === enAvantIndex ? 'fill-primary' : 'fill-muted-foreground/45'}
              />
              <text x={i * pas + pas / 2} y={hauteur - 4} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                {b.etiquette}
              </text>
            </g>
          );
        })}
      </svg>
      <TableauValeurs entetes={entetes} legende={titre} lignes={barres.map((b) => [b.etiquetteLongue ?? b.etiquette, b.texte])} />
    </figure>
  );
}

export interface Serie {
  nom: string;
  /** Valeurs dans l’ordre des abscisses (null = pas de point). */
  valeurs: (number | null)[];
  /** Couleur CSS (« var(--primary) », « var(--platine-b) »). */
  couleur: string;
  pointille?: boolean;
  /** Échelle propre à la série (sinon commune à toutes). */
  min?: number;
  max?: number;
  /** Mise en forme d’une valeur pour le tableau. */
  texte: (v: number) => string;
}

/** Courbes sur des abscisses régulières (essais, morceaux), lignes de repère nommées, légende et tableau. */
export function GraphiqueCourbe({
  titre,
  description,
  abscisses,
  series,
  reperes = [],
  entete,
  hauteur = 120,
  className,
}: {
  titre: string;
  description: string;
  /** Étiquettes des abscisses, pour le tableau (« Essai 3 », « 2. Récif »). */
  abscisses: string[];
  series: Serie[];
  /** Lignes horizontales (record, moyenne) dans l’échelle de la première série. */
  reperes?: { valeur: number; nom: string }[];
  /** En-tête de la première colonne du tableau. */
  entete: string;
  hauteur?: number;
  className?: string;
}) {
  const id = useId();
  const n = abscisses.length;
  const marge = 10;
  const haut = 8;
  const bas = hauteur - 8;
  // Une seule série : ses valeurs extrêmes s’écrivent à gauche (axe des ordonnées). Plusieurs échelles : la légende suffit.
  const axe = series.length === 1 && series[0].valeurs.some((v) => v !== null);
  const gauche = axe ? 44 : 0;
  const x = (i: number) => (n <= 1 ? gauche + (LARGEUR - gauche) / 2 : gauche + marge + (i * (LARGEUR - gauche - 2 * marge)) / (n - 1));
  const toutes = series.flatMap((s) => s.valeurs.filter((v): v is number => v !== null));
  const echelle = (s: Serie) => {
    const vals = s.valeurs.filter((v): v is number => v !== null);
    const min = s.min ?? Math.min(...(s.min === undefined && s.max === undefined ? toutes : vals), ...reperes.map((r) => r.valeur));
    const max = s.max ?? Math.max(...(s.min === undefined && s.max === undefined ? toutes : vals), ...reperes.map((r) => r.valeur));
    return { min, max: max > min ? max : min + 1 };
  };
  const y = (v: number, s: Serie) => {
    const { min, max } = echelle(s);
    return bas - ((v - min) / (max - min)) * (bas - haut);
  };
  return (
    <figure className={cn('flex flex-col gap-1', className)}>
      <svg viewBox={`0 0 ${LARGEUR} ${hauteur}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className="h-auto w-full overflow-visible">
        <title id={`${id}-t`}>{titre}</title>
        <desc id={`${id}-d`}>{description}</desc>
        <line x1={gauche} x2={LARGEUR} y1={bas} y2={bas} className="stroke-border" />
        {axe && (
          <g aria-hidden="true" className="fill-muted-foreground text-[10px] tabular-nums">
            <text x={gauche - 6} y={haut + 4} textAnchor="end">
              {series[0].texte(echelle(series[0]).max)}
            </text>
            <text x={gauche - 6} y={bas} textAnchor="end">
              {series[0].texte(echelle(series[0]).min)}
            </text>
          </g>
        )}
        {series[0] &&
          reperes.map((r) => (
            <line key={r.nom} x1={gauche} x2={LARGEUR} y1={y(r.valeur, series[0])} y2={y(r.valeur, series[0])} className="stroke-muted-foreground" strokeDasharray="3 3" />
          ))}
        {series.map((s) => {
          const points = s.valeurs.map((v, i) => (v === null ? null : ([x(i), y(v, s)] as const))).filter((p): p is readonly [number, number] => p !== null);
          return (
            <g key={s.nom}>
              {points.length > 1 && (
                <polyline
                  points={points.map(([a, b]) => `${a},${b}`).join(' ')}
                  fill="none"
                  stroke={s.couleur}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeDasharray={s.pointille ? '5 4' : undefined}
                />
              )}
              {!s.pointille && points.map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3" fill={s.couleur} />)}
            </g>
          );
        })}
      </svg>
      {(series.length > 1 || (series[0] && reperes.length > 0)) && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {series.length > 1 &&
            series.map((s) => (
              <li key={s.nom} className="flex items-center gap-1.5">
                <svg width="20" height="8" aria-hidden="true" className="shrink-0">
                  <line x1="0" x2="20" y1="4" y2="4" stroke={s.couleur} strokeWidth="2" strokeDasharray={s.pointille ? '4 3' : undefined} />
                </svg>
                {s.nom}
              </li>
            ))}
          {series[0] &&
            reperes.map((r) => (
              <li key={r.nom} className="flex items-center gap-1.5">
                <svg width="20" height="8" aria-hidden="true" className="shrink-0">
                  <line x1="0" x2="20" y1="4" y2="4" className="stroke-muted-foreground" strokeDasharray="3 3" />
                </svg>
                {r.nom}
                {ESPACE_INSECABLE}: {series[0].texte(r.valeur)}
              </li>
            ))}
        </ul>
      )}
      <TableauValeurs
        entetes={[entete, ...series.map((s) => s.nom)]}
        legende={titre}
        lignes={abscisses.map((a, i) => [a, ...series.map((s) => (s.valeurs[i] === null ? 'non renseigné' : s.texte(s.valeurs[i] as number)))])}
      />
    </figure>
  );
}
