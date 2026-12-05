// Exercice en cours (spec 004), plein écran hors des onglets : consigne en une phrase, niveau, platines réduites aux
// commandes utiles, « Commencer », puis bilan. L’essai est tiré de la graine de l’adresse (même graine, même essai) ;
// un essai abandonné n’est pas enregistré.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Play, RotateCcw, X } from "lucide-react";
import { moteur } from "@/audio";
import { useReglages } from "@/app/reglages";
import { Button } from "@/components/ui/button";
import { exempleDe } from "@/contenu/exemples";
import { leconParId } from "@/contenu/lecons";
import {
  CATALOGUE,
  LIBELLES_VARIANTE,
  ORDRE_EXERCICES,
  preparerEssai,
  VARIANTES_TRANSITION,
  versEssai,
  type ResultatEssai,
  type VarianteTransition,
} from "@/domaine/exercices";
import { nouvelleGraine } from "@/domaine/hasard";
import { NIVEAUX, type IdExercice, type Niveau } from "@/domaine/types";
import { enregistrerEssaiDb } from "@/donnees/progression";
import { origineDe, type Origine } from "./commun/libelles";
import { ActiverSon, LIBELLES_NIVEAU, useEcranAllume } from "./platines/commun";
import {
  DemarrageAuto,
  DEROULES,
  terminerEssaiCourant,
} from "./platines/exercices";
import { LecteurDemo } from "./platines/LecteurDemo";

declare global {
  interface Window {
    /** Crochet des tests de bout en bout (`?e2e=1`), absent de l’interface. */
    __setExercice?: { terminer: () => boolean };
  }
}

function lire<T extends string>(
  valeur: string | null,
  permises: readonly T[],
): T | null {
  return valeur !== null && (permises as readonly string[]).includes(valeur)
    ? (valeur as T)
    : null;
}

/**
 * Quitter : retour à l’écran d’où l’exercice a été lancé (fiche leçon, parcours, platines, journal) ; sans origine
 * connue, à l’écran précédent de l’appli, sinon aux platines.
 */
function Quitter({ origine }: { origine: Origine | null }) {
  const naviguer = useNavigate();
  const vers = origine ? `, retour : ${origine.libelle}` : "";
  return (
    <Button asChild variant="ghost" size="icon" className="-ml-1 shrink-0">
      <Link
        to={origine?.vers ?? "/platines"}
        aria-label={`Quitter l’exercice${vers} (l’essai ne sera pas enregistré)`}
        title={`Quitter l’exercice${vers}`}
        onClick={(e) => {
          if (!origine && (window.history.state as { idx?: number } | null)?.idx) {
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

/** Avant l’essai : le déroulé en trois étapes et un exemple à écouter, pour savoir ce qui est attendu avant que ça compte. */
function Introduction({
  id,
  niveau,
  onCommencer,
}: {
  id: IdExercice;
  niveau: Niveau;
  onCommencer: () => void;
}) {
  const exemple = exempleDe(id, niveau);
  return (
    <section
      aria-labelledby="intro-titre"
      className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5"
    >
      <h2 id="intro-titre" className="text-base font-semibold">
        Comment ça se passe
      </h2>
      <ol className="flex flex-col gap-2.5">
        {exemple.etapes.map((e, i) => (
          <li key={i} className="flex gap-3 text-sm leading-snug">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-xs font-semibold tabular-nums"
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{e}</span>
          </li>
        ))}
      </ol>
      {exemple.demo && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Exemple à écouter</h3>
          <LecteurDemo demo={exemple.demo} />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          size="lg"
          className="w-full sm:w-fit"
          onClick={onCommencer}
          data-testid="commencer-essai"
        >
          <Play aria-hidden="true" />
          Commencer l’essai
        </Button>
        <p className="text-xs text-muted-foreground">
          Vous pouvez recommencer à tout moment : un essai interrompu n’est pas
          noté.
        </p>
      </div>
    </section>
  );
}

export default function Exercice() {
  const { id: brut } = useParams();
  const [params, setParams] = useSearchParams();
  const naviguer = useNavigate();
  const r = useReglages();
  const id = lire<IdExercice>(brut ?? null, ORDRE_EXERCICES);
  const niveau: Niveau = lire(params.get("niveau"), NIVEAUX) ?? "facile";
  const variante =
    id === "transition"
      ? (lire<VarianteTransition>(
          params.get("variante"),
          VARIANTES_TRANSITION,
        ) ?? "longue")
      : undefined;
  const texteGraine = params.get("graine");
  const graine =
    texteGraine !== null && /^\d{1,10}$/.test(texteGraine)
      ? Number(texteGraine) >>> 0
      : null;
  const e2e = params.get("e2e") === "1";
  const origine = origineDe(params.get("depuis"));

  // Sans graine dans l’adresse : on en tire une et on l’écrit, pour pouvoir rejouer l’essai.
  useEffect(() => {
    if (!id || graine !== null) return;
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set("graine", String(nouvelleGraine()));
        return n;
      },
      { replace: true },
    );
  }, [id, graine, setParams]);

  const config = useMemo(
    () =>
      id && graine !== null
        ? preparerEssai(id, niveau, graine, variante)
        : null,
    [id, niveau, graine, variante],
  );
  const [enCours, setEnCours] = useState(false);
  // Introduction (étapes et exemple) sauf si l’on recommence depuis le bilan (« direct=1 »).
  const [intro, setIntro] = useState(() => params.get("direct") !== "1");
  const [auto, setAuto] = useState(false);
  const [tentative, setTentative] = useState(0);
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
        <p className="text-sm text-muted-foreground">
          Cet exercice n’existe pas.
        </p>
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
    const essai = versEssai(
      config,
      resultat,
      Date.now(),
      (performance.now() - debut.current) / 1000,
    );
    enregistrerEssaiDb(essai)
      .then((n) =>
        naviguer(
          `/bilan/${n}${origine ? `?depuis=${encodeURIComponent(origine.vers)}` : ""}`,
          { replace: true },
        ),
      )
      .catch(() => {
        setEnregistrement(false);
        toast("L’essai n’a pas pu être enregistré dans le journal.");
      });
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-4">
          <Quitter origine={origine} />
          <h1 className="min-w-0 flex-1 truncate text-lg sm:text-xl">
            {fiche.titre}
          </h1>
          {enCours && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => {
                setEnCours(false);
                setAuto(true);
                setTentative((t) => t + 1);
              }}
            >
              <RotateCcw aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Recommencer</span>
            </Button>
          )}
          <span className="shrink-0 rounded-[12px] bg-secondary px-2.5 py-0.5 text-xs font-medium">
            {LIBELLES_NIVEAU[niveau]}
          </span>
        </div>
      </header>
      <main
        id="contenu"
        className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 pb-40 sm:px-4"
      >
        <section aria-label="Consigne" className="flex flex-col gap-1">
          <p
            className="text-base font-medium sm:text-lg"
            data-testid="consigne"
          >
            {config?.consigne ?? fiche.consignes[niveau]}
          </p>
          <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            {variante && (
              <span>
                Variante&nbsp;: {LIBELLES_VARIANTE[variante].toLowerCase()}
              </span>
            )}
            {variante && <span aria-hidden="true">·</span>}
            <span>
              {lecons.length > 1 ? "Leçons liées : " : "Leçon liée : "}
              {lecons.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ", "}
                  <Link
                    to={`/lecons/${l.id}`}
                    className="lien"
                    title={l.lecon?.titre}
                  >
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
        {!intro && <ActiverSon />}
        {enregistrement ? (
          <p role="status" className="rounded-xl border bg-card p-4 text-sm">
            Enregistrement de l’essai dans le journal…
          </p>
        ) : intro ? (
          <Introduction
            id={id}
            niveau={niveau}
            onCommencer={() => {
              moteur.demarrerAudio();
              setIntro(false);
              setAuto(true);
            }}
          />
        ) : config && r.pret ? (
          <>
            {!enCours && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-mt-2 w-fit"
                onClick={() => {
                  setAuto(false);
                  setIntro(true);
                }}
              >
                Revoir les étapes et l’exemple
              </Button>
            )}
            <DemarrageAuto.Provider value={auto}>
              <Deroule
                key={`${id}-${niveau}-${graine}-${variante ?? ""}-${tentative}`}
                config={config}
                reglages={r}
                notation={r.notation}
                onDebut={onDebut}
                onFin={onFin}
              />
            </DemarrageAuto.Provider>
          </>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Préparation de l’essai…
          </p>
        )}
      </main>
    </div>
  );
}
