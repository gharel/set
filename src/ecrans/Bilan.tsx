// Bilan d’un essai (spec 004) : verdict en texte, mesures et leur sens, record, seuils de l’appli, leçons liées,
// « Recommencer », « Rejouer cet essai » et « Niveau suivant » ; pour la Transition complète, les cinq critères et la
// frise mesure par mesure, que l’on peut réécouter (reconstitution).
import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, ChevronLeft, ChevronRight, Repeat, RotateCcw } from 'lucide-react';
import { useReglages } from '@/app/reglages';
import { Button } from '@/components/ui/button';
import { leconParId } from '@/contenu/lecons';
import {
  CATALOGUE,
  DESCRIPTIONS_SEUILS,
  LIBELLES_VARIANTE,
  MENTION_SEUILS,
  niveauSuivant,
  preparerEssai,
  raisonTaper,
  seuilsDe,
  VARIANTES_TRANSITION,
  type VarianteTransition,
} from '@/domaine/exercices';
import { avecUnite, ESPACE_INSECABLE, nombre } from '@/domaine/format';
import { essaisDe, record } from '@/domaine/historique';
import type { ActionDemo, Demo, Essai, IdExercice, LigneFrise, Mesure, Niveau } from '@/domaine/types';
import { db } from '@/donnees/db';
import { genererPiste, pisteNumero } from '@/pistes';
import { cn } from '@/lib/utils';
import { LIBELLES_NIVEAU } from './platines/commun';
import { ORIGINE_PLATINES, origineDe } from './commun/libelles';
import { leconsDeLExercice } from '@/domaine/parcours';
import { OPTIONS_PARCOURS } from '@/donnees/progression';
import { LecteurDemo } from './platines/LecteurDemo';
import { BadgeVerdict, texteMesurePrincipale } from './platines/Verdict';

const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
});

/**
 * Lien vers un exercice ; `direct` saute les étapes et l’exemple (on recommence ce qu’on vient de faire) ; `depuis`
 * garde l’écran d’origine, pour que « Quitter » et le bilan suivant y ramènent encore.
 */
function lienExercice(id: IdExercice, niveau: Niveau, variante?: string, graine?: number, direct = false, depuis?: string): string {
  const p = new URLSearchParams({ niveau });
  if (variante) p.set('variante', variante);
  if (graine !== undefined) p.set('graine', String(graine));
  if (direct) p.set('direct', '1');
  if (depuis) p.set('depuis', depuis);
  return `/exercice/${id}?${p.toString()}`;
}

/** Valeur d’une mesure : « 12 ms », « 3 sur 4 », « Oui ». */
function valeurMesure(m: Mesure): string {
  if (m.cle === 'respect') return m.valeur ? 'Oui' : 'Non';
  const decimales = Number.isInteger(m.valeur) ? 0 : Math.abs(m.valeur) < 10 ? 2 : 1;
  if (!m.unite) return nombre(m.valeur, decimales, { sansZerosInutiles: true });
  return avecUnite(m.valeur, m.unite, decimales, { sansZerosInutiles: true });
}

function texteCrossfader(x: number): string {
  if (Math.abs(x) < 0.05) return 'centre';
  return `vers ${x < 0 ? 'A' : 'B'} (${nombre(Math.abs(x) * 100, 0)}${ESPACE_INSECABLE}%)`;
}

const pourcentFader = (v: number) => `${nombre(v * 100, 0)}${ESPACE_INSECABLE}%`;

/** Reconstitution sonore de la frise : faders, crossfader et graves mesure par mesure, B lancée au début de la phrase où elle entre. */
function demoDeFrise(essai: Essai, frise: LigneFrise[]): Demo | null {
  const variante = VARIANTES_TRANSITION.includes(essai.variante as VarianteTransition) ? (essai.variante as VarianteTransition) : 'longue';
  const config = preparerEssai('transition', essai.niveau, essai.graine, variante);
  const { A, B } = config.pistes;
  if (!A || !B || !frise.length) return null;
  const departA = config.departs.A ?? 0;
  const departs = {
    A: departA >= 0 ? departA : Math.max(0, genererPiste(pisteNumero(A)).totalTemps + departA),
  };
  const actions: ActionDemo[] = [];
  const entree = frise.findIndex((l) => l.faderB > 0.05);
  if (entree >= 0)
    actions.push({
      temps: Math.floor((entree * 4) / 32) * 32,
      action: 'lire',
      voie: 'B',
      libelle: 'B part, calée sur la phrase de A',
    });
  actions.push({ temps: 0, action: 'lire', voie: 'A', libelle: 'A joue' });
  let avant: LigneFrise | null = null;
  for (const l of frise) {
    const t = (l.mesure - 1) * 4;
    const libelle = `Mesure ${l.mesure}`;
    if (!avant || avant.faderA !== l.faderA)
      actions.push({
        temps: t,
        action: 'fader',
        voie: 'A',
        valeur: l.faderA,
        libelle,
      });
    if (!avant || avant.faderB !== l.faderB)
      actions.push({
        temps: t,
        action: 'fader',
        voie: 'B',
        valeur: l.faderB,
        libelle,
      });
    if (!avant || avant.crossfader !== l.crossfader)
      actions.push({
        temps: t,
        action: 'crossfader',
        valeur: l.crossfader,
        libelle,
      });
    if (!avant || avant.gravesA !== l.gravesA)
      actions.push({
        temps: t,
        action: 'eq',
        voie: 'A',
        bande: 'graves',
        valeur: l.gravesA ? 0 : -Infinity,
        libelle,
      });
    if (!avant || avant.gravesB !== l.gravesB)
      actions.push({
        temps: t,
        action: 'eq',
        voie: 'B',
        bande: 'graves',
        valeur: l.gravesB ? 0 : -Infinity,
        libelle,
      });
    avant = l;
  }
  return {
    titre: 'Réécouter la frise',
    description: 'Reconstitution mesure par mesure : faders, crossfader et graves, tempos calés, sans boucles ni effets.',
    pistes: { A, B },
    departs,
    actions,
    dureeTemps: frise.length * 4,
  };
}

function Frise({ frise }: { frise: LigneFrise[] }) {
  return (
    <div role="region" aria-label="Frise de la transition, une ligne par mesure" tabIndex={0} className="max-h-[420px] overflow-auto rounded-xl border">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead className="sticky top-0 bg-card text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Mesure
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Fader A
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Fader B
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Crossfader
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Graves A
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Graves B
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Décalage
            </th>
          </tr>
        </thead>
        <tbody className="chiffres divide-y">
          {frise.map((l) => (
            <tr key={l.mesure}>
              <th scope="row" className="px-3 py-1.5 text-left font-medium">
                {l.mesure}
              </th>
              {[l.faderA, l.faderB].map((v, i) => (
                <td key={i} className="px-3 py-1.5">
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-10 overflow-hidden rounded-[3px] bg-muted">
                      <span className={cn('block h-full', i === 0 ? 'bg-platine-a' : 'bg-platine-b')} style={{ width: `${v * 100}%` }} />
                    </span>
                    {pourcentFader(v)}
                  </span>
                </td>
              ))}
              <td className="px-3 py-1.5">{texteCrossfader(l.crossfader)}</td>
              <td className="px-3 py-1.5">{l.gravesA ? 'oui' : 'non'}</td>
              <td className="px-3 py-1.5">{l.gravesB ? 'oui' : 'non'}</td>
              <td className="px-3 py-1.5">{l.decalageMs === null ? '–' : avecUnite(l.decalageMs, 'ms')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Les 8 derniers essais à ce niveau, en barres (la valeur est écrite sous chaque barre). */
function Derniers({ essais, exercice }: { essais: Essai[]; exercice: IdExercice }) {
  if (essais.length < 2) return null;
  const p = CATALOGUE[exercice].principale;
  const max = Math.max(...essais.map((e) => Math.abs(e.principal)), 1e-9);
  const textes = essais.map((e) => texteMesurePrincipale(exercice, e.principal));
  return (
    <section aria-labelledby="titre-derniers" className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titre-derniers" className="text-base">
          Vos {essais.length} derniers essais à ce niveau
        </h2>
        <span className="text-xs text-muted-foreground">
          {p.libelle.toLowerCase()} ({p.plusPetitMieux ? 'plus bas, c’est mieux' : 'plus haut, c’est mieux'})
        </span>
      </div>
      <div
        role="img"
        aria-label={`${p.libelle}, du plus ancien au plus récent\u00a0: ${textes.join(', ')}`}
        className="grid h-28 grid-cols-8 items-end gap-1.5"
      >
        {essais.map((e, i) => (
          <div key={e.id ?? i} className="flex h-full flex-col items-center justify-end gap-1">
            <span
              className={cn('w-full max-w-8 rounded-t-[4px]', i === essais.length - 1 ? 'bg-primary' : 'bg-muted-foreground/45')}
              style={{
                height: `${Math.max(4, (Math.abs(e.principal) / max) * 80)}%`,
              }}
            />
            <span aria-hidden="true" className="chiffres truncate text-[10px] text-muted-foreground">
              {nombre(e.principal, Number.isInteger(e.principal) ? 0 : p.decimales)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Bilan() {
  const { id: brut } = useParams();
  const n = Number(brut);
  const r = useReglages();
  const [params] = useSearchParams();
  const origineLue = origineDe(params.get('depuis'));
  const origine = origineLue ?? ORIGINE_PLATINES;
  const depuis = origineLue?.vers;
  const etatLecon = useLiveQuery(async () => (origine.lecon ? ((await db.lecons.get(origine.lecon)) ?? null) : null), [origine.lecon]);
  const essai = useLiveQuery(async () => (Number.isInteger(n) && n > 0 ? ((await db.essais.get(n)) ?? null) : null), [n]);
  const tous = useLiveQuery(async () => (essai ? db.essais.where('exercice').equals(essai.exercice).toArray() : []), [essai?.exercice]);
  const demo = useMemo(() => (essai?.exercice === 'transition' && essai.frise ? demoDeFrise(essai, essai.frise) : null), [essai]);

  if (essai === undefined) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Chargement du bilan…
      </p>
    );
  }
  if (essai === null) {
    return (
      <div className="flex flex-col gap-3">
        <h1>Bilan introuvable</h1>
        <p className="text-sm text-muted-foreground">Cet essai n’est pas dans le journal.</p>
        <Link to={origine.vers} className="lien w-fit">
          Retour : {origine.libelle}
        </Link>
      </div>
    );
  }

  const id = essai.exercice;
  const fiche = CATALOGUE[id];
  const variante = essai.variante;
  const memeNiveau = tous ? essaisDe(tous, id, essai.niveau) : [];
  const meilleur = tous ? record(tous, id, essai.niveau) : null;
  const nouveauRecord = meilleur?.id === essai.id && memeNiveau.length > 1;
  const suivant = niveauSuivant(essai.niveau);
  const seuils: Record<string, number> = seuilsDe(id, r.seuils);
  const descriptions: Record<string, { libelle: string; unite: string }> = DESCRIPTIONS_SEUILS[id];
  const derniers = memeNiveau.filter((e) => e.date <= essai.date).slice(-8);
  const mesures = essai.mesures.filter((m) => m.cle !== 'tolerance');
  const raison = id === 'taper' ? raisonTaper(essai.mesures, essai.verdict, seuilsDe('taper', r.seuils)) : null;
  // Venu d’une fiche leçon : cet essai compte-t-il pour elle (niveau conseillé atteint) ?
  const compte = origine.lecon ? leconsDeLExercice(id, essai.niveau, OPTIONS_PARCOURS).includes(origine.lecon) : false;
  const autresLecons = fiche.lecons.filter((l) => l !== origine.lecon);

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Link
          to={origine.vers}
          className="-ml-2 inline-flex h-9 w-fit items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:h-11"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {origine.libelle}
        </Link>
        <h1>{fiche.titre}</h1>
        <p className="text-sm text-muted-foreground">
          Bilan · {LIBELLES_NIVEAU[essai.niveau]}
          {variante && VARIANTES_TRANSITION.includes(variante as VarianteTransition) ? ` · ${LIBELLES_VARIANTE[variante as VarianteTransition]}` : ''} ·{' '}
          {FORMAT_DATE.format(essai.date)}
        </p>
      </header>

      <section aria-label="Verdict" className="flex flex-wrap items-center gap-3">
        <BadgeVerdict verdict={essai.verdict} exercice={id} grand />
        <p className="text-sm text-muted-foreground" data-testid="record">
          {nouveauRecord
            ? 'Nouveau record à ce niveau.'
            : meilleur
              ? `Record à ce niveau\u00a0: ${texteMesurePrincipale(id, meilleur.principal)}${meilleur.id === essai.id ? ' (cet essai).' : '.'}`
              : ''}
        </p>
        {raison && (
          <p className="basis-full text-sm" data-testid="raison">
            {raison}
          </p>
        )}
      </section>

      {origine.lecon && (
        <section
          aria-label={`Leçon ${origine.lecon}`}
          data-testid="pour-la-lecon"
          className={cn('rounded-xl border p-3 text-sm', essai.verdict === 'reussi' && compte ? 'border-success bg-success-soft' : 'bg-card')}
        >
          {essai.verdict === 'reussi' && compte
            ? `Exercice réussi\u00a0: il compte pour la leçon ${origine.lecon}.`
            : etatLecon?.exerciceBon
              ? `L’exercice de la leçon ${origine.lecon} est déjà réussi\u00a0; cet essai n’y change rien.`
              : compte
                ? `Pour la leçon ${origine.lecon}, il faut un essai «\u00a0Réussi\u00a0» à ce niveau ou au-dessus. Recommencez quand vous voulez.`
                : `Ce niveau est en dessous de celui conseillé pour la leçon ${origine.lecon}\u00a0: l’essai ne compte pas pour elle.`}
        </section>
      )}

      <section aria-labelledby="titre-mesures" className="flex flex-col gap-3">
        <h2 id="titre-mesures" className="sr-only">
          Mesures
        </h2>
        <dl className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {mesures.map((m) => (
            <div
              key={m.cle}
              className={cn('flex flex-col gap-0.5 rounded-xl border bg-card p-3 shadow-sm', m.cle === fiche.principale.cle && 'border-primary')}
            >
              <dt className="text-xs font-medium text-muted-foreground">{m.libelle}</dt>
              <dd className="chiffres text-xl font-semibold tracking-tight">{valeurMesure(m)}</dd>
              {m.sens && <dd className="text-sm text-muted-foreground">{m.sens}</dd>}
            </div>
          ))}
        </dl>
      </section>

      {essai.criteres && essai.criteres.length > 0 && (
        <section aria-labelledby="titre-criteres" className="flex flex-col gap-2">
          <h2 id="titre-criteres">Les cinq critères</h2>
          <ul className="flex flex-col divide-y rounded-xl border bg-card shadow-sm">
            {essai.criteres.map((c) => (
              <li key={c.cle} className="flex flex-wrap items-start gap-x-3 gap-y-1 p-3">
                <span className="w-24 shrink-0 text-sm font-semibold">{c.libelle}</span>
                <BadgeVerdict verdict={c.verdict} />
                <span className="min-w-0 basis-full text-sm text-muted-foreground sm:basis-0 sm:flex-1">{c.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {essai.frise && essai.frise.length > 0 && (
        <section aria-labelledby="titre-frise" className="flex flex-col gap-2">
          <h2 id="titre-frise">Frise de la transition</h2>
          <p className="text-sm text-muted-foreground">
            Une ligne par mesure&nbsp;: positions moyennes des faders et du crossfader, graves présents, décalage quand A et B s’entendent.
          </p>
          {demo && <LecteurDemo demo={demo} />}
          <Frise frise={essai.frise} />
        </section>
      )}

      <Derniers essais={derniers} exercice={id} />

      <section aria-labelledby="titre-seuils" className="flex flex-col gap-1.5 rounded-xl border p-4">
        <h2 id="titre-seuils" className="text-base">
          Seuils de l’appli
        </h2>
        <ul className="flex flex-col gap-0.5 text-sm">
          {Object.entries(descriptions).map(([cle, d]) => (
            <li key={cle}>
              {d.libelle}{' '}
              <span className="chiffres font-medium">
                {avecUnite(seuils[cle], d.unite, Number.isInteger(seuils[cle]) ? 0 : 2, { sansZerosInutiles: true })}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          {MENTION_SEUILS}{' '}
          <Link to="/reglages" className="lien">
            Ouvrir les réglages
          </Link>
        </p>
      </section>

      <nav aria-label="Suite" className="flex flex-col gap-2">
        {origine.lecon && (
          <Button asChild>
            <Link to={origine.vers}>
              <BookOpen aria-hidden="true" />
              Revenir à la leçon {origine.lecon}
            </Link>
          </Button>
        )}
        <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          <Button asChild variant="outline">
            <Link to={lienExercice(id, essai.niveau, variante, undefined, true, depuis)}>
              <RotateCcw aria-hidden="true" />
              Recommencer
            </Link>
          </Button>
          {suivant ? (
            <Button asChild variant={origine.lecon ? 'outline' : 'default'}>
              <Link to={lienExercice(id, suivant, variante, undefined, false, depuis)}>
                Niveau {LIBELLES_NIVEAU[suivant].toLowerCase()}
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button asChild variant={origine.lecon ? 'outline' : 'default'}>
              <Link to="/platines">
                Autres exercices
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
        <Button asChild variant="ghost" className="h-auto min-h-9 justify-start py-2 text-left whitespace-normal">
          <Link to={lienExercice(id, essai.niveau, variante, essai.graine, true, depuis)}>
            <Repeat aria-hidden="true" />
            Rejouer cet essai (mêmes pistes, même départ)
          </Link>
        </Button>
        {autresLecons.map((l) => (
          <Button key={l} asChild variant="ghost" className="h-auto min-h-9 justify-start py-2 text-left whitespace-normal">
            <Link to={`/lecons/${l}`}>
              <BookOpen aria-hidden="true" />
              Revoir la leçon {l}
              {leconParId(l) ? `\u00a0: ${leconParId(l)!.titre}` : ''}
            </Link>
          </Button>
        ))}
      </nav>
    </div>
  );
}
