// Journal (spec 008) : libellés des séances et des mixes, notes décrites de la grille, barres de critères.
import { Link } from 'react-router';
import type { Mix, Seance } from '@/donnees/db';
import type { Logiciel } from '@/domaine/types';
import { CRITERES_MIX, LIBELLES_CRITERES_MIX, aTravaillerMix, minutesParSemaine, type CritereMix } from '@/domaine/journal';
import { CATALOGUE } from '@/domaine/exercices/catalogue';
import { avecUnite, ESPACE_INSECABLE, MOINS, fr } from '@/domaine/format';
import { leconParId } from '@/contenu/lecons';
import { GraphiqueBarres } from '@/ecrans/commun/graphiques';
import { NOMS_LOGICIEL, lienExercice } from '@/ecrans/commun/libelles';
import { jourRelatif } from '@/ecrans/commun/dates';
import { cn } from '@/lib/utils';

/** Thèmes d’un entraînement saisi (spec 008). */
export const THEMES_SEANCE = ['calage', 'phrasé', 'égaliseur', 'boucles', 'effets', 'harmonie', 'préparation', 'set complet'] as const;

/** Logiciels proposés pour une séance ou un mix. */
export const LOGICIELS_SAISIE: readonly Exclude<Logiciel, 'les-deux'>[] = ['serato-lite', 'serato-pro', 'rekordbox'];

/** Logiciel proposé par défaut : celui du profil s’il est unique. */
export function logicielParDefaut(logiciel: Logiciel | null): Exclude<Logiciel, 'les-deux'> | null {
  return logiciel && logiciel !== 'les-deux' ? logiciel : null;
}

export const capitale = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Séance de 32 min » (automatique) ou « rekordbox, 40 min » (saisie). */
export function titreSeance(s: Seance): string {
  const duree = avecUnite(s.dureeMin, 'min');
  if (s.type === 'auto') return s.origine === 'seance-du-jour' ? `Séance du jour, ${duree}` : `Séance de ${duree}`;
  return `${s.logiciel ? NOMS_LOGICIEL[s.logiciel] : 'Entraînement'}, ${duree}`;
}

/** « Hier · leçon 2.3, Caler le tempo ». Le thème « Séance du jour de 15 min » redit le titre : il est omis. */
export function sousTitreSeance(s: Seance, maintenant: number): string {
  const themes = s.themes
    .filter((t) => !(s.origine === 'seance-du-jour' && /^Séance du jour/.test(t)))
    .map((t, i) => (i === 0 && /^Leçon /.test(t) ? `l${t.slice(1)}` : t));
  return fr([jourRelatif(s.date, maintenant), themes.join(', ')].filter(Boolean).join(' · '));
}

/** Notes de 1 à 5 décrites pour chaque critère de la grille (choix de l’appli). */
export const NOTES_DECRITES: Record<CritereMix, [string, string, string, string, string]> = {
  calage: [
    'on entend souvent deux kicks',
    'des décalages fréquents, vite corrigés',
    'quelques décalages audibles',
    'un décalage rare et bref',
    'aucun décalage audible',
  ],
  phrase: [
    'les morceaux entrent n’importe où',
    'souvent hors des débuts de phrase',
    'une entrée sur deux sur un début de phrase',
    'presque toutes les entrées sur un début de phrase',
    'chaque entrée et chaque bascule sur une phrase',
  ],
  niveaux: [
    'saturation ou trous de volume fréquents',
    'plusieurs sauts de volume nets',
    'quelques sauts de volume',
    'un léger écart par endroits',
    'volume régulier, jamais dans le rouge',
  ],
  basses: [
    'souvent deux basses ensemble, ou aucune',
    'des basses qui se chevauchent à plusieurs transitions',
    'quelques chevauchements',
    'des bascules propres, une ou deux approximatives',
    'chaque bascule nette, sur une phrase',
  ],
  selection: [
    'des enchaînements qui frottent souvent',
    'plusieurs enchaînements qui frottent',
    'un ou deux enchaînements qui frottent',
    'des enchaînements justes, un choix discutable',
    'chaque enchaînement sonne juste',
  ],
  energie: [
    'l’énergie retombe sans raison',
    'un déroulé en dents de scie',
    'quelques creux ou sauts',
    'un déroulé cohérent, un passage plat',
    'l’énergie suit la courbe voulue',
  ],
};

export const NOTE_MAX = 5;

/** « 1er » pour le premier jour du mois. */
function jourDuMois(d: Date): string {
  return d.getDate() === 1 ? '1er' : String(d.getDate());
}

/** « Semaine du 1er décembre ». */
export function semaineDu(debut: number): string {
  const d = new Date(debut);
  return `Semaine du ${jourDuMois(d)}${ESPACE_INSECABLE}${d.toLocaleDateString('fr-FR', { month: 'long' })}`;
}

/** Minutes par semaine sur 8 semaines, en barres (spec 008), avec le tableau des valeurs. */
export function MinutesParSemaine({ seances, maintenant }: { seances: readonly Seance[]; maintenant: number }) {
  const semaines = minutesParSemaine(seances, maintenant, 8);
  const n = semaines.length;
  return (
    <GraphiqueBarres
      titre="Minutes d’entraînement par semaine"
      description={fr(
        `Minutes par semaine sur les 8 dernières semaines, de la plus ancienne à celle-ci : ${semaines.map((s) => s.minutes).join(', ')}.`,
      )}
      barres={semaines.map((s, i) => ({
        etiquette: i === n - 1 ? 'Cette' : `S${MOINS}${n - 1 - i}`,
        etiquetteLongue: i === n - 1 ? 'Cette semaine' : semaineDu(s.debut),
        valeur: s.minutes,
        texte: avecUnite(s.minutes, 'min'),
      }))}
      entetes={['Semaine', 'Minutes']}
    />
  );
}

/** Six critères en barres de 1 à 5 (maquette : grille du journal). */
export function BarresCriteres({ notes }: { notes: Mix['notes'] }) {
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_4rem_auto] items-center gap-x-3 gap-y-1.5 text-[13px] sm:grid-cols-[minmax(0,1fr)_7rem_auto]">
      {CRITERES_MIX.map((c) => {
        const n = notes[c];
        return (
          <div key={c} className="contents">
            <dt className="min-w-0 leading-snug">{LIBELLES_CRITERES_MIX[c]}</dt>
            <dd className="contents">
              <span className="grid grid-cols-5 gap-[3px]" aria-hidden="true">
                {Array.from({ length: NOTE_MAX }, (_, k) => (
                  <span key={k} className={cn('h-1.5 rounded-[3px] bg-muted', k < n && (n <= 2 ? 'bg-warning' : 'bg-primary'))} />
                ))}
              </span>
              <span className="text-right text-muted-foreground tabular-nums">
                {n}
                {ESPACE_INSECABLE}sur{ESPACE_INSECABLE}
                {NOTE_MAX}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** « À travailler » : les deux critères les plus bas, avec leur leçon et leur exercice (liens). */
export function ATravailler({ notes }: { notes: Mix['notes'] }) {
  const points = aTravaillerMix({ notes });
  return (
    <div className="rounded-lg bg-primary-soft px-3 py-2.5 text-sm">
      <p className="font-semibold">À travailler{ESPACE_INSECABLE}:</p>
      <ul className="mt-1 flex flex-col gap-1">
        {points.map((p) => {
          const lecon = leconParId(p.lecon);
          return (
            <li key={p.critere}>
              {LIBELLES_CRITERES_MIX[p.critere]} ({p.note}
              {ESPACE_INSECABLE}sur{ESPACE_INSECABLE}
              {NOTE_MAX}){ESPACE_INSECABLE}:{' '}
              <Link to={`/lecons/${p.lecon}`} className="lien">
                leçon {p.lecon}
                {lecon ? `, ${lecon.titre}` : ''}
              </Link>
              {p.exercice && (
                <>
                  {', exercice '}
                  <Link to={lienExercice(p.exercice)} className="lien">
                    {CATALOGUE[p.exercice].titre}
                  </Link>
                </>
              )}
              .
            </li>
          );
        })}
      </ul>
    </div>
  );
}
