// Fiche piste (spec 002) : genre, tempo, tonalité dans la notation choisie, durée, structure en frise (sections et
// numéros de phrase) et lecture depuis une section.
import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { ChevronLeft, Pause, Play, Square } from 'lucide-react';
import { moteur, useMoteur } from '@/audio';
import { useReglages } from '@/app/reglages';
import { Button } from '@/components/ui/button';
import { avecUnite, minutage } from '@/domaine/format';
import { formater, nomFrancais } from '@/domaine/harmonie';
import type { Demo } from '@/domaine/types';
import { GENRES, LIBELLES_SECTIONS, PISTES, TEMPS_PAR_PHRASE, dureeSecondes, genererPiste, nomPiste, tonalitesCompatibles } from '@/pistes';
import type { Section, TypeSection } from '@/pistes';
import { cn } from '@/lib/utils';

const TEINTES: Record<TypeSection, string> = {
  intro: 'bg-muted',
  groove: 'bg-primary-soft',
  breakdown: 'bg-muted',
  montee: 'bg-warning-soft',
  drop: 'bg-primary/35',
  outro: 'bg-muted',
};

const PREFIXE_DEMO = 'Piste ';

/** Retour : à l’écran précédent s’il y en a un dans l’appli, sinon aux platines. */
function Retour() {
  const naviguer = useNavigate();
  return (
    <Link
      to="/platines"
      onClick={(e) => {
        if ((window.history.state as { idx?: number } | null)?.idx) {
          e.preventDefault();
          void naviguer(-1);
        }
      }}
      className="-ml-2 inline-flex h-9 w-fit items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:h-11"
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      Retour
    </Link>
  );
}

export default function FichePiste() {
  const { numero: brut } = useParams();
  const { notation } = useReglages();
  const numero = Number(brut);
  const def = PISTES.find((p) => p.numero === numero) ?? null;
  const piste = useMemo(() => (def ? genererPiste(def) : null), [def]);
  const demo = useMoteur(useShallow((s) => (s.demo ? { titre: s.demo.titre, etat: s.demo.etat, temps: s.demo.temps } : null)));
  const titreDemo = `${PREFIXE_DEMO}${numero}`;
  const ecoute = demo && demo.titre.startsWith(`${titreDemo} `) ? demo : null;

  useEffect(
    () => () => {
      const d = useMoteur.getState().demo;
      if (d && d.titre.startsWith(PREFIXE_DEMO)) moteur.arreterDemo();
    },
    [],
  );

  if (!def || !piste) {
    return (
      <div className="flex flex-col gap-3">
        <Retour />
        <h1>Piste introuvable</h1>
        <p className="text-sm text-muted-foreground">Les pistes d’entraînement sont numérotées de 1 à 24.</p>
      </div>
    );
  }

  const genre = GENRES[def.genre];
  const total = piste.totalTemps;
  const phrases = total / TEMPS_PAR_PHRASE;
  const secondesDe = (temps: number) => (temps * 60) / def.bpm;
  const compatibles = PISTES.filter(
    (p) => p.numero !== def.numero && tonalitesCompatibles(p.tonalite, def.tonalite) && Math.abs(p.bpm - def.bpm) / Math.min(p.bpm, def.bpm) < 0.06,
  );

  // Section en cours d’écoute : la démonstration commence au début de la section choisie.
  const debutEcoute = ecoute ? Number(ecoute.titre.slice(titreDemo.length + 1)) : null;
  const positionEcoute = ecoute && debutEcoute !== null && Number.isFinite(debutEcoute) ? debutEcoute + ecoute.temps : null;

  const ecouter = (s: Section) => {
    const d: Demo = {
      titre: `${titreDemo} ${s.debut}`,
      description: `${LIBELLES_SECTIONS[s.type]} de la piste ${numero}`,
      pistes: { A: def.numero },
      departs: { A: s.debut },
      actions: [{ temps: 0, action: 'lire', voie: 'A' }],
      dureeTemps: total - s.debut,
    };
    void moteur.jouerDemo(d).catch(() => undefined);
  };

  const infos: { nom: string; valeur: string }[] = [
    {
      nom: 'Genre',
      valeur: `${genre.libelle} (souvent ${genre.fourchette[0]} à ${avecUnite(genre.fourchette[1], 'BPM')})`,
    },
    {
      nom: 'Tempo d’origine',
      valeur: avecUnite(def.bpm, 'BPM', 2, { sansZerosInutiles: true }),
    },
    {
      nom: 'Tonalité',
      valeur: `${formater(def.tonalite, notation)} (${nomFrancais(def.tonalite)})`,
    },
    {
      nom: 'Durée',
      valeur: `${minutage(dureeSecondes(piste))} · ${phrases} phrases de 8\u00a0mesures`,
    },
  ];

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Retour />
        <h1 className="chiffres">Piste {String(def.numero).padStart(2, '0')}</h1>
        <p className="text-sm text-muted-foreground">Piste d’entraînement générée par l’appli&nbsp;: aucune musique sous droits.</p>
      </header>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-2">
        {infos.map((i) => (
          <div key={i.nom} className="flex flex-col">
            <dt className="text-xs font-medium text-muted-foreground">{i.nom}</dt>
            <dd className="chiffres text-sm font-medium">{i.valeur}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="titre-structure" className="flex flex-col gap-3">
        <div>
          <h2 id="titre-structure">Structure</h2>
          <p className="text-sm text-muted-foreground">Chaque section compte des phrases de 32&nbsp;temps&nbsp;; les numéros sont ceux des phrases.</p>
        </div>
        <div aria-hidden="true" className="flex h-12 w-full overflow-hidden rounded-lg border">
          {piste.sections.map((s) => {
            const actif = positionEcoute !== null && positionEcoute >= s.debut && positionEcoute < s.fin;
            return (
              <div
                key={s.debut}
                className={cn(
                  'relative flex min-w-0 items-center justify-center border-r text-[11px] font-medium last:border-r-0',
                  TEINTES[s.type],
                  actif && 'ring-2 ring-ring ring-inset',
                )}
                style={{ width: `${((s.fin - s.debut) / total) * 100}%` }}
              >
                <span className="truncate px-0.5">{LIBELLES_SECTIONS[s.type]}</span>
              </div>
            );
          })}
        </div>
        <div aria-hidden="true" className="chiffres relative h-4 text-[10px] text-muted-foreground">
          {Array.from({ length: phrases }, (_, i) => i).map((i) =>
            i % 2 === 0 || phrases <= 12 ? (
              <span
                key={i}
                className="absolute -translate-x-1/2"
                style={{
                  left: `${((i * TEMPS_PAR_PHRASE + TEMPS_PAR_PHRASE / 2) / total) * 100}%`,
                }}
              >
                {i + 1}
              </span>
            ) : null,
          )}
        </div>
        {positionEcoute !== null && (
          <div aria-hidden="true" className="relative -mt-2 h-1 rounded-[2px] bg-muted">
            <span className="absolute top-0 h-1 w-1 rounded-[2px] bg-primary" style={{ left: `${Math.min(1, positionEcoute / total) * 100}%` }} />
          </div>
        )}

        <ol className="flex flex-col divide-y rounded-xl border bg-card shadow-sm">
          {piste.sections.map((s) => {
            const premiere = s.debut / TEMPS_PAR_PHRASE + 1;
            const derniere = s.fin / TEMPS_PAR_PHRASE;
            const enCours = positionEcoute !== null && positionEcoute >= s.debut && positionEcoute < s.fin;
            const lecture = enCours && ecoute?.etat === 'lecture';
            return (
              <li key={s.debut} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {LIBELLES_SECTIONS[s.type]}
                    {enCours && <span className="ml-2 inline-block rounded-[12px] bg-primary-soft px-2 py-0.5 text-xs font-medium">En écoute</span>}
                  </p>
                  <p className="chiffres text-xs text-muted-foreground">
                    {premiere === derniere ? `Phrase ${premiere}` : `Phrases ${premiere} à ${derniere}`} · à partir de {minutage(secondesDe(s.debut))}
                  </p>
                </div>
                <div className="flex gap-1">
                  {enCours && ecoute ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => (lecture ? moteur.pauseDemo() : ecoute.etat === 'pause' ? moteur.reprendreDemo() : ecouter(s))}
                        aria-label={
                          lecture
                            ? `Mettre en pause\u00a0: ${LIBELLES_SECTIONS[s.type].toLowerCase()}, phrase ${premiere}`
                            : `Reprendre\u00a0: ${LIBELLES_SECTIONS[s.type].toLowerCase()}, phrase ${premiere}`
                        }
                      >
                        {lecture ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                        {lecture ? 'Pause' : 'Reprendre'}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => moteur.arreterDemo()} aria-label="Arrêter l’écoute">
                        <Square aria-hidden="true" />
                        Arrêter
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => ecouter(s)}
                      aria-label={`Écouter depuis ${LIBELLES_SECTIONS[s.type].toLowerCase()}, phrase ${premiere}`}
                    >
                      <Play aria-hidden="true" />
                      Écouter
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {compatibles.length > 0 && (
        <section aria-labelledby="titre-compatibles" className="flex flex-col gap-2">
          <h2 id="titre-compatibles">Pistes compatibles</h2>
          <p className="text-sm text-muted-foreground">En harmonie et à moins de 6&nbsp;% de tempo.</p>
          <ul className="flex flex-wrap gap-1.5">
            {compatibles.map((p) => (
              <li key={p.numero}>
                <Link
                  to={`/piste/${p.numero}`}
                  className="chiffres inline-flex min-h-9 items-center rounded-[12px] border bg-background px-3 text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:min-h-11"
                >
                  {nomPiste(p, (t) => formater(t, notation))}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
