// Fiche leçon (spec 001, spec 005) : objectif et durée, notions et schéma, « À l’oreille », étapes dans Serato DJ et
// dans rekordbox, s’entraîner, quiz corrigé, erreurs fréquentes, sources repliées, état de la leçon, leçons voisines.
import { useEffect, useId, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Disc3, ExternalLink, RotateCcw, Wrench, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useReglages } from '@/app/reglages';
import { LECONS, leconParId, NIVEAUX_PARCOURS } from '@/contenu/lecons';
import type { Lecon, OngletLogiciel, Question, Source } from '@/contenu/types';
import { db, type EtatLecon } from '@/donnees/db';
import { basculerEtapeDb, enregistrerQuizDb, marquerFaiteDb, ouvrirLeconDb, OPTIONS_PARCOURS, remettreAFaireDb } from '@/donnees/progression';
import { CATALOGUE } from '@/domaine/exercices/catalogue';
import { avecUnite, fr } from '@/domaine/format';
import { etatDeLecon, exercicesDeLecon, LIBELLES_ETAT } from '@/domaine/parcours';
import { LecteurDemo } from '@/ecrans/platines/LecteurDemo';
import { Schema } from '@/ecrans/schemas';
import { dateIso, lienExercice, LIBELLES_NIVEAU, ongletParDefaut, VERSIONS_VERIFIEES } from './commun/libelles';
import { Carte, EnTete, Etiquette, Note, type Ton } from './commun/ui';
import { cn } from '@/lib/utils';

type IdOnglet = 'serato' | 'rekordbox';
const NOMS_ONGLET: Record<IdOnglet, string> = { serato: 'Serato DJ', rekordbox: 'rekordbox' };
const TON_ETAT = { 'a-faire': 'neutre', commencee: 'marque', faite: 'succes' } as const satisfies Record<string, Ton>;

const OUTILS: Record<NonNullable<Lecon['outil']>, { vers: string; libelle: string }> = {
  set: { vers: '/outils/set', libelle: 'Préparer un set' },
  mix: { vers: '/journal/mix', libelle: 'Évaluer un mix' },
  roue: { vers: '/outils/roue', libelle: 'Ouvrir la roue harmonique' },
  tempo: { vers: '/outils/tempo', libelle: 'Ouvrir le calculateur de tempo' },
  compteur: { vers: '/outils/compteur', libelle: 'Ouvrir le compteur de phrases' },
};

// --- Notions -------------------------------------------------------------------------------------------------

/** Paragraphes ; les lignes qui commencent par « - » forment une liste à puces. */
function Notions({ lignes }: { lignes: string[] }) {
  const blocs: (string | string[])[] = [];
  for (const l of lignes) {
    if (l.startsWith('- ')) {
      const dernier = blocs.at(-1);
      if (Array.isArray(dernier)) dernier.push(l.slice(2));
      else blocs.push([l.slice(2)]);
    } else blocs.push(l);
  }
  return (
    <div className="flex flex-col gap-3 leading-relaxed">
      {blocs.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className="flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
            {b.map((p, j) => (
              <li key={j}>{fr(p)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{fr(b)}</p>
        ),
      )}
    </div>
  );
}

function ListeSources({ sources }: { sources: Source[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {sources.map((s) => (
        <li key={s.url + s.titre} className="text-sm">
          <a href={s.url} target="_blank" rel="noreferrer" className="lien break-words">
            {fr(s.titre)}
          </a>
          {s.date && <span className="text-muted-foreground">{fr(` · ${dateIso(s.date)}`)}</span>}
        </li>
      ))}
    </ul>
  );
}

// --- Onglets logiciels -----------------------------------------------------------------------------------------

function EtapesLogiciel({ lecon, onglet, contenu, etat }: { lecon: Lecon; onglet: IdOnglet; contenu: OngletLogiciel | undefined; etat: EtatLecon | null }) {
  const base = useId();
  if (!contenu) {
    return (
      <p className="text-sm text-muted-foreground">
        {fr(`Aucune étape n’est vérifiée pour ${NOMS_ONGLET[onglet]} dans cette leçon : nous n’écrivons que ce que les sources officielles confirment.`)}
      </p>
    );
  }
  const cochees = contenu.etapes.filter((_, i) => etat?.etapes.includes(`${onglet}:${i}`)).length;
  return (
    <div className="flex flex-col gap-4">
      {contenu.remarque && <p className="text-sm text-muted-foreground">{fr(contenu.remarque)}</p>}
      <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {fr(`${cochees} étape${cochees > 1 ? 's' : ''} cochée${cochees > 1 ? 's' : ''} sur ${contenu.etapes.length}`)}
      </p>
      <ol className="flex flex-col gap-1">
        {contenu.etapes.map((e, i) => {
          const cle = `${onglet}:${i}`;
          const id = `${base}-${i}`;
          const coche = !!etat?.etapes.includes(cle);
          return (
            <li key={cle} className="flex items-start gap-3 rounded-md py-1.5">
              <Checkbox id={id} checked={coche} onCheckedChange={() => void basculerEtapeDb(lecon.id, cle)} className="mt-0.5 size-5" />
              <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-sm leading-snug pointer-coarse:min-h-8">
                <span className={cn(coche && 'text-muted-foreground')}>
                  <span className="text-muted-foreground tabular-nums">{i + 1}. </span>
                  {fr(e.texte)}
                </span>
                {e.detail && <span className="text-xs text-muted-foreground">{fr(e.detail)}</span>}
              </label>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-col gap-2 border-t pt-3">
        <Note>{fr(`${contenu.version} · vérifié le ${dateIso(VERSIONS_VERIFIEES.le)}`)}</Note>
        <ListeSources sources={contenu.sources} />
      </div>
    </div>
  );
}

function DansLeLogiciel({ lecon, etat }: { lecon: Lecon; etat: EtatLecon | null }) {
  const r = useReglages();
  const [choisi, setChoisi] = useState<IdOnglet | null>(null);
  const premier = ongletParDefaut(r.logiciel);
  const ordre: IdOnglet[] = premier === 'rekordbox' ? ['rekordbox', 'serato'] : ['serato', 'rekordbox'];
  const actif = choisi ?? premier;
  return (
    <Carte id="logiciel" titre="Dans votre logiciel" className="scroll-mt-20">
      <Tabs value={actif} onValueChange={(v) => setChoisi(v as IdOnglet)} className="gap-4">
        <TabsList className="w-full" aria-label="Logiciel">
          {ordre.map((o) => (
            <TabsTrigger key={o} value={o}>
              Dans {NOMS_ONGLET[o]}
            </TabsTrigger>
          ))}
        </TabsList>
        {ordre.map((o) => (
          <TabsContent key={o} value={o}>
            <EtapesLogiciel lecon={lecon} onglet={o} contenu={lecon[o]} etat={etat} />
          </TabsContent>
        ))}
      </Tabs>
    </Carte>
  );
}

// --- S’entraîner -----------------------------------------------------------------------------------------------

function Sentrainer({ lecon, etat }: { lecon: Lecon; etat: EtatLecon | null }) {
  const exercices = [lecon.exercice, ...(lecon.autresExercices ?? [])].filter((e) => e !== undefined);
  const outil = lecon.outil ? OUTILS[lecon.outil] : undefined;
  if (!exercices.length && !outil) return null;
  return (
    <Carte titre="S’entraîner" action={exercices.length > 0 && etat?.exerciceBon ? <Etiquette ton="succes">Exercice réussi</Etiquette> : undefined}>
      <div className="flex flex-col gap-2">
        {exercices.map((e, i) => (
          <Button
            key={`${e.id}-${e.variante ?? ''}`}
            asChild
            variant={i === 0 ? 'default' : 'outline'}
            className="h-auto min-h-11 w-full justify-start py-2 text-left whitespace-normal"
          >
            <Link to={lienExercice(e.id, e.niveau, e.variante, `/lecons/${lecon.id}`)}>
              <Disc3 aria-hidden="true" />
              <span className="flex min-w-0 flex-col">
                <span>{fr(`S’entraîner : ${e.libelle ?? CATALOGUE[e.id].titre}`)}</span>
                <span className={cn('text-xs font-normal', i === 0 ? 'text-primary-foreground' : 'text-muted-foreground')}>
                  {fr(`Niveau conseillé : ${LIBELLES_NIVEAU[e.niveau].toLowerCase()}`)}
                </span>
              </span>
            </Link>
          </Button>
        ))}
        {outil && (
          <Button asChild variant={exercices.length ? 'outline' : 'default'} className="w-full justify-start">
            <Link to={outil.vers}>
              <Wrench aria-hidden="true" />
              {outil.libelle}
            </Link>
          </Button>
        )}
      </div>
      {exercices.length > 0 && <Note>{fr('L’exercice compte pour la leçon dès qu’il est réussi au niveau conseillé ou au-dessus.')}</Note>}
    </Carte>
  );
}

// --- Quiz ------------------------------------------------------------------------------------------------------

interface ReponseQuestion {
  choix: number[];
  verifiee: boolean;
  juste: boolean;
}

function memesReponses(a: number[], b: number[]) {
  return a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);
}

function QuestionQuiz({
  q,
  rang,
  total,
  reponse,
  onChoix,
  onVerifier,
  onReessayer,
}: {
  q: Question;
  rang: number;
  total: number;
  reponse: ReponseQuestion;
  onChoix: (choix: number[]) => void;
  onVerifier: () => void;
  onReessayer: () => void;
}) {
  const id = useId();
  const multiple = q.type === 'multiple';
  return (
    <div className="border-t pt-4 first:border-t-0 first:pt-0">
      <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={reponse.verifiee ? `${id}-correction` : undefined}>
        <legend className="mb-2 text-sm font-medium">
          <span className="block text-xs font-normal text-muted-foreground">
            {fr(`Question ${rang} sur ${total}${multiple ? ' · plusieurs réponses possibles' : ''}`)}
          </span>
          {fr(q.enonce)}
        </legend>
        {q.type === 'ecoute' && q.demo && <LecteurDemo demo={q.demo} />}
        <div className="flex flex-col gap-2">
          {q.choix.map((c, j) => {
            const choisi = reponse.choix.includes(j);
            const bonne = q.bonnes.includes(j);
            return (
              <label
                key={j}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-sm',
                  !reponse.verifiee && 'cursor-pointer hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary-soft',
                  reponse.verifiee && choisi && 'border-input',
                )}
              >
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={id}
                  checked={choisi}
                  disabled={reponse.verifiee}
                  onChange={() => onChoix(multiple ? (choisi ? reponse.choix.filter((k) => k !== j) : [...reponse.choix, j]) : [j])}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="min-w-0 flex-1">{fr(c)}</span>
                {reponse.verifiee && choisi && (
                  <Etiquette ton={bonne ? 'succes' : 'danger'}>
                    {bonne ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                    {bonne ? 'Juste' : 'Non'}
                  </Etiquette>
                )}
              </label>
            );
          })}
        </div>
        {!reponse.verifiee ? (
          <Button variant="outline" size="sm" className="self-start" disabled={!reponse.choix.length} onClick={onVerifier}>
            Vérifier
          </Button>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <div
              id={`${id}-correction`}
              role="status"
              className={cn('w-full rounded-lg px-3 py-2.5 text-sm', reponse.juste ? 'bg-success-soft' : 'bg-destructive-soft')}
            >
              <p className={cn('font-medium', reponse.juste ? 'text-success' : 'text-destructive')}>{reponse.juste ? 'Juste.' : 'Pas tout à fait.'}</p>
              <p>{fr(q.explication)}</p>
            </div>
            {!reponse.juste && (
              <Button variant="ghost" size="sm" onClick={onReessayer}>
                <RotateCcw aria-hidden="true" />
                Réessayer
              </Button>
            )}
          </div>
        )}
      </fieldset>
    </div>
  );
}

function Quiz({ lecon, dejaReussi }: { lecon: Lecon; dejaReussi: boolean }) {
  const [reponses, setReponses] = useState<ReponseQuestion[]>(() => lecon.quiz.map(() => ({ choix: [], verifiee: false, juste: false })));
  const tout = reponses.every((r) => r.verifiee && r.juste);
  const justes = reponses.filter((r) => r.verifiee && r.juste).length;

  const modifier = (i: number, r: Partial<ReponseQuestion>) => setReponses((avant) => avant.map((x, k) => (k === i ? { ...x, ...r } : x)));

  async function verifier(i: number) {
    const juste = memesReponses(reponses[i].choix, lecon.quiz[i].bonnes);
    const apres = reponses.map((x, k) => (k === i ? { ...x, verifiee: true, juste } : x));
    setReponses(apres);
    if (apres.every((r) => r.verifiee && r.juste)) {
      await enregistrerQuizDb(lecon.id, true);
      toast.success('Quiz réussi : toutes les réponses sont justes.');
    }
  }

  if (!lecon.quiz.length) return null;
  return (
    <Carte
      titre="Quiz"
      action={
        tout || dejaReussi ? (
          <Etiquette ton="succes">Réussi</Etiquette>
        ) : (
          <span className="text-xs text-muted-foreground tabular-nums">
            {justes} sur {lecon.quiz.length}
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {lecon.quiz.map((q, i) => (
          <QuestionQuiz
            key={i}
            q={q}
            rang={i + 1}
            total={lecon.quiz.length}
            reponse={reponses[i]}
            onChoix={(choix) => modifier(i, { choix })}
            onVerifier={() => void verifier(i)}
            onReessayer={() => modifier(i, { choix: [], verifiee: false, juste: false })}
          />
        ))}
      </div>
      {tout && (
        <p role="status" className="rounded-lg bg-primary-soft px-3 py-2.5 text-sm">
          {fr('Quiz réussi : toutes les réponses sont justes.')}
        </p>
      )}
    </Carte>
  );
}

// --- Avancement et leçons voisines -------------------------------------------------------------------------------

function Puce({ fait, texte }: { fait: boolean; texte: string }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      {fait ? <CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> : <Circle className="size-4 text-muted-foreground" aria-hidden="true" />}
      {texte}
    </li>
  );
}

function Avancement({ lecon, etat }: { lecon: Lecon; etat: EtatLecon | null }) {
  const affiche = etatDeLecon(etat ?? undefined, OPTIONS_PARCOURS);
  const avecExercice = exercicesDeLecon(lecon.id, OPTIONS_PARCOURS).length > 0;
  return (
    <Carte titre="Votre avancement" action={<Etiquette ton={TON_ETAT[affiche]}>{LIBELLES_ETAT[affiche]}</Etiquette>}>
      <ul className="flex flex-col gap-1.5">
        <Puce fait={!!etat?.quizReussi} texte={etat?.quizReussi ? 'Quiz réussi' : 'Quiz à réussir'} />
        {avecExercice && (
          <Puce fait={!!etat?.exerciceBon} texte={etat?.exerciceBon ? 'Exercice réussi au niveau conseillé' : 'Exercice à réussir au niveau conseillé'} />
        )}
        {etat?.marqueeFaite && <Puce fait texte="Marquée faite par vous" />}
      </ul>
      <Note>{avecExercice ? 'La leçon est faite quand le quiz et l’exercice sont réussis.' : 'La leçon est faite quand le quiz est réussi.'}</Note>
      {affiche === 'faite' ? (
        <Button
          variant="outline"
          className="self-start"
          onClick={async () => {
            await remettreAFaireDb(lecon.id);
            toast('Leçon remise à faire.');
          }}
        >
          <RotateCcw aria-hidden="true" />
          Remettre à faire
        </Button>
      ) : (
        <Button
          variant="outline"
          className="self-start"
          onClick={async () => {
            await marquerFaiteDb(lecon.id);
            toast.success('Leçon marquée faite.');
          }}
        >
          <Check aria-hidden="true" />
          Je sais déjà
        </Button>
      )}
    </Carte>
  );
}

function LeconsVoisines({ lecon }: { lecon: Lecon }) {
  const i = LECONS.findIndex((l) => l.id === lecon.id);
  const avant = LECONS[i - 1];
  const apres = LECONS[i + 1];
  return (
    <nav aria-label="Leçons voisines" className="grid gap-2 sm:grid-cols-2">
      {avant ? (
        <Link to={`/lecons/${avant.id}`} className="flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 hover:bg-accent">
          <ArrowLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">Leçon précédente</span>
            <span className="text-sm font-medium break-words">{fr(`${avant.id} ${avant.titre}`)}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {apres && (
        <Link to={`/lecons/${apres.id}`} className="flex min-h-14 items-center justify-end gap-3 rounded-xl border px-4 py-3 text-right hover:bg-accent">
          <span className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">Leçon suivante</span>
            <span className="text-sm font-medium break-words">{fr(`${apres.id} ${apres.titre}`)}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}

// --- Écran -----------------------------------------------------------------------------------------------------

function Fiche({ lecon }: { lecon: Lecon }) {
  const etat = useLiveQuery(async () => (await db.lecons.get(lecon.id)) ?? null, [lecon.id]);
  const [params] = useSearchParams();
  const versEtapes = params.get('etapes') === '1';
  const niveau = NIVEAUX_PARCOURS[lecon.niveau - 1];
  const affiche = etatDeLecon(etat ?? undefined, OPTIONS_PARCOURS);

  // Ouvrir la leçon : elle passe « commencée » et compte dans la séance automatique (spec 008).
  useEffect(() => {
    void ouvrirLeconDb(lecon.id);
  }, [lecon.id]);

  // Séance du jour, étape « dans votre logiciel » : on arrive directement sur les étapes.
  useEffect(() => {
    if (versEtapes) document.getElementById('logiciel')?.scrollIntoView({ block: 'start' });
  }, [versEtapes, lecon.id]);

  const avecLogiciel = !lecon.sansLogiciel && (lecon.serato || lecon.rekordbox);

  return (
    <article className="flex max-w-3xl flex-col gap-6">
      <EnTete
        retour={{ vers: '/lecons', libelle: 'Leçons' }}
        titre={fr(`${lecon.id} ${lecon.titre}`)}
        sousTitre={fr(`Niveau ${niveau.niveau}, ${niveau.titre} · ${avecUnite(lecon.dureeMin, 'min')}`)}
        actions={etat !== undefined ? <Etiquette ton={TON_ETAT[affiche]}>{LIBELLES_ETAT[affiche]}</Etiquette> : undefined}
      />

      <p className="rounded-lg bg-primary-soft px-4 py-3">
        <span className="font-semibold">{fr('Objectif : ')}</span>
        {fr(lecon.objectif)}
      </p>

      <section aria-labelledby="notions" className="flex flex-col gap-4">
        <h2 id="notions">Notions</h2>
        <Notions lignes={lecon.notions} />
        {lecon.schema && <Schema id={lecon.schema} className="mt-1" />}
      </section>

      {lecon.demo && (
        <section aria-labelledby="oreille" className="flex flex-col gap-3">
          <h2 id="oreille">À l’oreille</h2>
          <LecteurDemo demo={lecon.demo} />
        </section>
      )}

      {avecLogiciel && <DansLeLogiciel lecon={lecon} etat={etat ?? null} />}

      <Sentrainer lecon={lecon} etat={etat ?? null} />

      <Quiz key={lecon.id} lecon={lecon} dejaReussi={!!etat?.quizReussi} />

      {lecon.erreurs.length > 0 && (
        <Carte titre="Erreurs fréquentes">
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm marker:text-muted-foreground">
            {lecon.erreurs.map((e) => (
              <li key={e}>{fr(e)}</li>
            ))}
          </ul>
        </Carte>
      )}

      <Avancement lecon={lecon} etat={etat ?? null} />

      {lecon.sources.length > 0 && (
        <details className="group rounded-xl border px-4 py-1">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-medium">
            {fr(`Sources (${lecon.sources.length})`)}
            <ExternalLink className="size-4 text-muted-foreground" aria-hidden="true" />
          </summary>
          <div className="pt-1 pb-3">
            <ListeSources sources={lecon.sources} />
          </div>
        </details>
      )}

      <LeconsVoisines lecon={lecon} />
    </article>
  );
}

export default function FicheLecon() {
  const { id = '' } = useParams();
  const lecon = leconParId(id);
  if (!lecon) {
    return (
      <div className="flex flex-col items-start gap-4">
        <EnTete retour={{ vers: '/lecons', libelle: 'Leçons' }} titre="Leçon introuvable" />
        <p className="text-muted-foreground">{fr(`Aucune leçon ne porte le numéro ${id}.`)}</p>
      </div>
    );
  }
  return <Fiche key={lecon.id} lecon={lecon} />;
}
