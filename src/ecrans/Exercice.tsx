// Exercice en cours (spec 004), plein écran hors des onglets : consigne en une phrase, niveau, platines réduites aux
// commandes utiles, « Commencer », puis bilan. L’essai est tiré de la graine de l’adresse (même graine, même essai) ;
// un essai abandonné n’est pas enregistré.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useReglages } from '@/app/reglages';
import { Button } from '@/components/ui/button';
import { leconParId } from '@/contenu/lecons';
import {
  CATALOGUE,
  LIBELLES_VARIANTE,
  ORDRE_EXERCICES,
  preparerEssai,
  VARIANTES_TRANSITION,
  versEssai,
  type ResultatEssai,
  type VarianteTransition,
} from '@/domaine/exercices';
import { nouvelleGraine } from '@/domaine/hasard';
import { NIVEAUX, type IdExercice, type Niveau } from '@/domaine/types';
import { enregistrerEssaiDb } from '@/donnees/progression';
import { ActiverSon, LIBELLES_NIVEAU, useEcranAllume } from './platines/commun';
import { DEROULES, terminerEssaiCourant } from './platines/exercices';

declare global {
  interface Window {
    /** Crochet des tests de bout en bout (`?e2e=1`), absent de l’interface. */
    __setExercice?: { terminer: () => boolean };
  }
}

function lire<T extends string>(valeur: string | null, permises: readonly T[]): T | null {
  return valeur !== null && (permises as readonly string[]).includes(valeur) ? (valeur as T) : null;
}

/** Quitter : retour à l’écran précédent de l’appli, sinon aux platines. */
function Quitter() {
  const naviguer = useNavigate();
  return (
    <Button asChild variant="ghost" size="icon" className="-ml-1 shrink-0">
      <Link
        to="/platines"
        aria-label="Quitter l’exercice (l’essai ne sera pas enregistré)"
        title="Quitter l’exercice"
        onClick={(e) => {
          if ((window.history.state as { idx?: number } | null)?.idx) {
            e.preventDefault();
            void naviguer(-1);
          }
        }}
      >
        <X aria-hidden="true" />
      </Link>
    </Button>
  );
}

export default function Exercice() {
  const { id: brut } = useParams();
  const [params, setParams] = useSearchParams();
  const naviguer = useNavigate();
  const r = useReglages();
  const id = lire<IdExercice>(brut ?? null, ORDRE_EXERCICES);
  const niveau: Niveau = lire(params.get('niveau'), NIVEAUX) ?? 'facile';
  const variante = id === 'transition' ? (lire<VarianteTransition>(params.get('variante'), VARIANTES_TRANSITION) ?? 'longue') : undefined;
  const texteGraine = params.get('graine');
  const graine = texteGraine !== null && /^\d{1,10}$/.test(texteGraine) ? Number(texteGraine) >>> 0 : null;
  const e2e = params.get('e2e') === '1';

  // Sans graine dans l’adresse : on en tire une et on l’écrit, pour pouvoir rejouer l’essai.
  useEffect(() => {
    if (!id || graine !== null) return;
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set('graine', String(nouvelleGraine()));
        return n;
      },
      { replace: true },
    );
  }, [id, graine, setParams]);

  const config = useMemo(() => (id && graine !== null ? preparerEssai(id, niveau, graine, variante) : null), [id, niveau, graine, variante]);
  const [enCours, setEnCours] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const debut = useRef(0);
  useEcranAllume(enCours);

  useEffect(() => {
    if (!e2e) return;
    window.__setExercice = { terminer: terminerEssaiCourant };
    return () => {
      delete window.__setExercice;
    };
  }, [e2e]);

  if (!id) {
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-3 p-6">
        <h1>Exercice introuvable</h1>
        <p className="text-sm text-muted-foreground">Cet exercice n’existe pas.</p>
        <Link to="/platines" className="lien w-fit">
          Voir les exercices
        </Link>
      </main>
    );
  }

  const fiche = CATALOGUE[id];
  const Deroule = DEROULES[id];
  const lecons = fiche.lecons.map((l) => ({ id: l, lecon: leconParId(l) }));

  const onDebut = () => {
    debut.current = performance.now();
    setEnCours(true);
  };

  const onFin = (resultat: ResultatEssai) => {
    if (!config) return;
    setEnCours(false);
    setEnregistrement(true);
    const essai = versEssai(config, resultat, Date.now(), (performance.now() - debut.current) / 1000);
    enregistrerEssaiDb(essai)
      .then((n) => naviguer(`/bilan/${n}`, { replace: true }))
      .catch(() => {
        setEnregistrement(false);
        toast('L’essai n’a pas pu être enregistré dans le journal.');
      });
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-4">
          <Quitter />
          <h1 className="min-w-0 flex-1 truncate text-lg sm:text-xl">{fiche.titre}</h1>
          <span className="shrink-0 rounded-[12px] bg-secondary px-2.5 py-0.5 text-xs font-medium">{LIBELLES_NIVEAU[niveau]}</span>
        </div>
      </header>
      <main id="contenu" className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 pb-40 sm:px-4">
        <section aria-label="Consigne" className="flex flex-col gap-1">
          <p className="text-base font-medium sm:text-lg" data-testid="consigne">
            {config?.consigne ?? fiche.consignes[niveau]}
          </p>
          <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            {variante && <span>Variante&nbsp;: {LIBELLES_VARIANTE[variante].toLowerCase()}</span>}
            {variante && <span aria-hidden="true">·</span>}
            <span>
              {lecons.length > 1 ? 'Leçons liées : ' : 'Leçon liée : '}
              {lecons.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ', '}
                  <Link to={`/lecons/${l.id}`} className="lien" title={l.lecon?.titre}>
                    {l.id}
                  </Link>
                </span>
              ))}
            </span>
            {graine !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="chiffres">Essai n° {graine}</span>
              </>
            )}
          </p>
        </section>
        <ActiverSon />
        {enregistrement ? (
          <p role="status" className="rounded-xl border bg-card p-4 text-sm">
            Enregistrement de l’essai dans le journal…
          </p>
        ) : config && r.pret ? (
          <Deroule key={`${id}-${niveau}-${graine}-${variante ?? ''}`} config={config} reglages={r} notation={r.notation} onDebut={onDebut} onFin={onFin} />
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Préparation de l’essai…
          </p>
        )}
      </main>
    </div>
  );
}
