// Onglet Platines (spec 003 et 004) : mix libre avec deux pistes compatibles chargées, interrupteur « Aides
// visuelles », « Enregistrer cette session » (durée et pistes jouées, pas l’audio), puis les dix exercices notés
// avec leur record et leur dernier verdict.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useShallow } from 'zustand/react/shallow';
import { toast } from 'sonner';
import { ChevronRight, Save } from 'lucide-react';
import { moteur, PAS_PITCH_FIN, useMoteur } from '@/audio';
import { useReglages } from '@/app/reglages';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { CATALOGUE, LIBELLES_VARIANTE, ORDRE_EXERCICES, VARIANTES_TRANSITION } from '@/domaine/exercices';
import { duree, ESPACE_INSECABLE } from '@/domaine/format';
import { dernierEssai, record } from '@/domaine/historique';
import { NIVEAUX, type IdExercice, type Niveau, type Voie } from '@/domaine/types';
import { db } from '@/donnees/db';
import { noterActiviteDb, terminerSeanceDb } from '@/donnees/progression';
import { cn } from '@/lib/utils';
import { ChoixPiste } from './platines/ChoixPiste';
import { ActiverSon, aidesMixLibre, LIBELLES_NIVEAU, TOUT_PERMIS, useEcranAllume } from './platines/commun';
import { Pupitre } from './platines/Pupitre';
import { BadgeVerdict, texteMesurePrincipale } from './platines/Verdict';

const numero = (n: number) => String(n).padStart(2, '0');

/** Liste lisible des pistes jouées : « 07 et 08 », « 03, 07 et 08 ». */
function listePistes(pistes: number[]): string {
  const t = [...pistes].sort((a, b) => a - b).map(numero);
  if (t.length <= 1) return t.join('');
  return `${t.slice(0, -1).join(', ')} et ${t.at(-1)}`;
}

/** Prépare le mix libre : restrictions levées, options et casque des réglages, deux pistes compatibles chargées. */
function useMixLibre() {
  const r = useReglages();
  useEffect(() => {
    if (!r.pret) return;
    for (const v of ['A', 'B'] as const) {
      moteur.restreindre(v, {});
      moteur.optionsPlatine(v, {
        plagePitch: r.plagePitch,
        pasPitch: PAS_PITCH_FIN,
        arrondirPitch: false,
        forceNudge: r.forceNudge,
        syncMesure: false,
      });
    }
    moteur.reglerReperesPhrase(r.reperesPhrase);
    moteur.modeCasque(r.modeCasque);
    moteur.melangeCue(r.melangeCue);
    moteur.volumeMaster(r.volumeMaster);
    moteur.courbeCrossfader(r.courbeCrossfader);
  }, [r.pret, r.plagePitch, r.forceNudge, r.reperesPhrase, r.modeCasque, r.melangeCue, r.volumeMaster, r.courbeCrossfader]);

  useEffect(() => {
    const etat = useMoteur.getState().platines;
    if (etat.A.etat === 'vide' || etat.B.etat === 'vide') {
      // Une paire 2k − 1 / 2k : en harmonie et à moins de 6 % de tempo.
      const k = 1 + Math.floor(Math.random() * 12);
      void moteur.charger('A', 2 * k - 1).catch(() => undefined);
      void moteur.charger('B', 2 * k).catch(() => undefined);
    }
    return () => {
      moteur.nudge('A', 0);
      moteur.nudge('B', 0);
      moteur.pause('A');
      moteur.pause('B');
    };
  }, []);
}

/** Temps de lecture et pistes jouées pendant la visite ; une activité « mix libre » notée chaque minute de lecture. */
function useSuiviSession() {
  const [jeuS, setJeuS] = useState(0);
  const [pistes, setPistes] = useState<number[]>([]);
  const depuisNote = useRef(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      const p = useMoteur.getState().platines;
      const jouees = (['A', 'B'] as const).filter((v) => p[v].lecture && p[v].def).map((v) => p[v].def!.numero);
      if (!jouees.length) return;
      setJeuS((s) => s + 1);
      setPistes((l) => (jouees.every((n) => l.includes(n)) ? l : [...new Set([...l, ...jouees])]));
      depuisNote.current += 1;
      if (depuisNote.current >= 60 || depuisNote.current === 1) {
        if (depuisNote.current >= 60) depuisNote.current = 0;
        void noterActiviteDb('mix-libre', 'Mix libre');
      }
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const remettre = useCallback(() => {
    setJeuS(0);
    setPistes([]);
    depuisNote.current = 0;
  }, []);
  return { jeuS, pistes, remettre };
}

function BarreSession() {
  const { jeuS, pistes, remettre } = useSuiviSession();
  const [enCours, setEnCours] = useState(false);
  const enregistrer = async () => {
    setEnCours(true);
    try {
      const theme = pistes.length > 1 ? `Pistes ${listePistes(pistes)}` : pistes.length === 1 ? `Piste ${listePistes(pistes)}` : 'Mix libre';
      await noterActiviteDb('mix-libre', theme);
      await terminerSeanceDb();
      toast(`Session enregistrée dans le journal\u00a0: ${duree(jeuS)} de lecture${pistes.length ? `, ${theme.toLowerCase()}` : ''}.`);
      remettre();
    } finally {
      setEnCours(false);
    }
  };
  return (
    <section aria-label="Session de mix libre" className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-sm">
      <p className="min-w-0 flex-1 basis-56 text-sm">
        {jeuS > 0 ? (
          <>
            <span className="font-medium">Session&nbsp;: {duree(jeuS)} de lecture</span>
            {pistes.length > 0 && <span className="text-muted-foreground">{` · pistes ${listePistes(pistes)}`}</span>}
          </>
        ) : (
          <span className="text-muted-foreground">Lancez une platine&nbsp;: la durée et les pistes jouées seront comptées.</span>
        )}
      </p>
      <Button type="button" variant="outline" size="sm" disabled={jeuS === 0 || enCours} onClick={() => void enregistrer()}>
        <Save aria-hidden="true" />
        Enregistrer cette session
      </Button>
    </section>
  );
}

function ListeExercices() {
  const essais = useLiveQuery(() => db.essais.toArray(), []);
  const [niveau, setNiveau] = useState<Niveau>('facile');
  const lien = (id: IdExercice, variante?: string) => `/exercice/${id}?niveau=${niveau}${variante ? `&variante=${variante}` : ''}&depuis=/platines`;
  return (
    <section aria-labelledby="titre-exercices" id="exercices" className="flex scroll-mt-20 flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="titre-exercices">Exercices notés</h2>
          <p className="text-sm text-muted-foreground">Des mesures en ms, en BPM ou en dB, et un verdict selon les seuils de l’appli.</p>
        </div>
        <div role="group" aria-label="Niveau des exercices" className="inline-flex rounded-lg bg-muted p-[3px]">
          {NIVEAUX.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={niveau === n}
              onClick={() => setNiveau(n)}
              className={cn(
                'h-8 rounded-md px-3 text-sm font-medium text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:h-10',
                niveau === n && 'bg-background text-foreground shadow-sm',
              )}
            >
              {LIBELLES_NIVEAU[n]}
            </button>
          ))}
        </div>
      </div>
      <ul className="flex flex-col divide-y rounded-xl border bg-card shadow-sm">
        {ORDRE_EXERCICES.map((id) => {
          const fiche = CATALOGUE[id];
          const dernier = essais ? dernierEssai(essais, id) : null;
          const meilleur = essais ? record(essais, id, niveau) : null;
          return (
            <li key={id} className="flex flex-col gap-2 p-3 sm:p-4">
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                <div className="min-w-0 flex-1 basis-56">
                  <h3 className="text-base font-semibold">{fiche.titre}</h3>
                  <p className="text-sm text-muted-foreground">{fiche.resume}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {dernier ? (
                      <>
                        <span>Dernier essai&nbsp;:</span>
                        <BadgeVerdict verdict={dernier.verdict} exercice={id} />
                      </>
                    ) : (
                      <span>Aucun essai</span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="chiffres">
                      {meilleur
                        ? `Record en ${LIBELLES_NIVEAU[niveau].toLowerCase()}\u00a0: ${texteMesurePrincipale(id, meilleur.principal)}`
                        : `Pas de record en ${LIBELLES_NIVEAU[niveau].toLowerCase()}`}
                    </span>
                  </p>
                </div>
                {id !== 'transition' && (
                  <Button asChild size="sm" variant="outline">
                    <Link to={lien(id)} aria-label={`Commencer «\u00a0${fiche.titre}\u00a0» en ${LIBELLES_NIVEAU[niveau].toLowerCase()}`}>
                      Commencer
                      <ChevronRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </div>
              {id === 'transition' && (
                <div className="grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
                  {VARIANTES_TRANSITION.map((v) => (
                    <Button key={v} asChild size="sm" variant="outline" className="justify-between">
                      <Link
                        to={lien(id, v)}
                        aria-label={`Commencer la transition ${LIBELLES_VARIANTE[v].toLowerCase()} en ${LIBELLES_NIVEAU[niveau].toLowerCase()}`}
                      >
                        {LIBELLES_VARIANTE[v]}
                        <ChevronRight aria-hidden="true" />
                      </Link>
                    </Button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Les seuils sont des choix de l’appli, réglables dans{ESPACE_INSECABLE}
        <Link to="/reglages" className="lien">
          Réglages
        </Link>
        .
      </p>
    </section>
  );
}

export default function Platines() {
  const r = useReglages();
  const [aidesChoisies, setAidesChoisies] = useState<boolean | null>(null);
  const aidesActives = aidesChoisies ?? r.aidesVisuelles;
  const aides = useMemo(() => aidesMixLibre(aidesActives), [aidesActives]);
  const [choix, setChoix] = useState<Voie | null>(null);
  const [derniereChoix, setDerniereChoix] = useState<Voie>('A');
  const joue = useMoteur(useShallow((s) => s.platines.A.lecture || s.platines.B.lecture));
  useMixLibre();
  useEcranAllume(joue);
  const charger = useCallback((v: Voie) => {
    setDerniereChoix(v);
    setChoix(v);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h1>Platines</h1>
          <p className="text-sm text-muted-foreground">Mix libre&nbsp;: deux pistes compatibles, à vous de les enchaîner.</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="aides-visuelles" className="flex min-h-11 items-center gap-2 text-sm font-medium">
            <Switch id="aides-visuelles" checked={aidesActives} onCheckedChange={setAidesChoisies} />
            Aides visuelles
          </label>
          <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('exercices')?.scrollIntoView({ block: 'start' })}>
            Exercices
          </Button>
        </div>
      </div>
      <ActiverSon />
      <Pupitre permissions={TOUT_PERMIS} aides={aides} notation={r.notation} barre="coque" onCharger={charger} clavierActif={choix === null} />
      <BarreSession />
      <ListeExercices />
      <ChoixPiste voie={choix ?? derniereChoix} ouvert={choix !== null} onOuvert={(o) => !o && setChoix(null)} notation={r.notation} />
    </div>
  );
}
