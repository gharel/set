// Outils communs aux déroulés des exercices (spec 004) : préparation des platines selon la configuration tirée de la
// graine, boucle de suivi, crochet de fin forcée (tests de bout en bout), bandeau « Commencer » puis état de l’essai.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { moteur, PAS_PITCH_FIN, type Fonction } from "@/audio";
import { Button } from "@/components/ui/button";
import type { ConfigEssai, ResultatEssai } from "@/domaine/exercices";
import type { Notation, Voie } from "@/domaine/types";
import type { Reglages } from "@/donnees/db";
import { pisteNumero } from "@/pistes";
import { cn } from "@/lib/utils";
import { permissionsDe, type Permissions } from "../commun";

export const VOIES: readonly Voie[] = ["A", "B"];

export const RAISONS: Record<Fonction, string> = {
  sync: "Sync est interdit dans cet exercice : calez à l’oreille.",
  quantize: "Quantize est coupé dans cet exercice.",
  keylock: "Key lock ne sert pas dans cet exercice.",
};

export type ReglagesEssai = Pick<
  Reglages,
  | "notation"
  | "latenceMs"
  | "seuils"
  | "plagePitch"
  | "forceNudge"
  | "reperesPhrase"
  | "modeCasque"
  | "melangeCue"
  | "volumeMaster"
  | "courbeCrossfader"
>;

export interface PropsDeroule {
  config: ConfigEssai;
  reglages: ReglagesEssai;
  notation: Notation;
  /** Appelé au début de l’essai (geste « Commencer »). */
  onDebut: () => void;
  /** Appelé une fois, avec la notation de l’essai. */
  onFin: (resultat: ResultatEssai) => void;
}

export type Etape = "pret" | "encours" | "fini";

/** Tempo d’origine de la piste chargée sur une platine (catalogue). */
export function bpmDe(config: ConfigEssai, voie: Voie): number {
  const n = config.pistes[voie];
  return n ? pisteNumero(n).bpm : 120;
}

/** Position de départ en temps (une valeur négative se compte depuis la fin de la piste). */
export function departDe(config: ConfigEssai, voie: Voie): number {
  const d = config.departs[voie] ?? 0;
  if (d >= 0) return d;
  const total = moteur.piste(voie)?.totalTemps ?? 0;
  return Math.max(0, total + d);
}

/** Lance les platines données ensemble, à la même heure audio, juste après maintenant. Renvoie cette heure. */
export function lancerEnsemble(voies: readonly Voie[]): number {
  moteur.demarrerAudio();
  const heure = moteur.maintenant() + 0.15;
  for (const v of voies) moteur.lire(v, heure);
  return heure;
}

/** Arrête tout (fin d’essai). */
export function arreterTout() {
  for (const v of VOIES) {
    moteur.nudge(v, 0);
    moteur.pause(v);
  }
}

/** Durée d’une mesure (s) au tempo réel de la platine. */
export function dureeMesureS(voie: Voie): number {
  const t = moteur.tempo(voie) || 120;
  return (4 * 60) / t;
}

/**
 * Prépare les platines pour l’essai : restrictions (sync, quantize, key lock), options du pitch, repères de phrase,
 * casque, pistes chargées et placées, gains de départ. `regler` complète (pitchs, égaliseur, faders) une fois les pistes
 * prêtes. Au démontage, tout revient au neutre.
 */
export function usePreparation(
  config: ConfigEssai,
  reglages: ReglagesEssai,
  regler?: () => void,
): { pret: boolean; erreur: boolean } {
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState(false);
  const reglerRef = useRef(regler);
  const reglagesRef = useRef(reglages);
  useEffect(() => {
    reglerRef.current = regler;
    reglagesRef.current = reglages;
  });

  useEffect(() => {
    let annule = false;
    const r = reglagesRef.current;
    moteur.reinitialiser();
    const pasPitch =
      config.details.exercice === "garder"
        ? config.details.pasPitch
        : PAS_PITCH_FIN;
    for (const v of VOIES) {
      const c = config.commandes[v];
      const restrictions: Partial<Record<Fonction, string>> = {};
      if (!c.includes("sync")) restrictions.sync = RAISONS.sync;
      if (!c.includes("quantize")) restrictions.quantize = RAISONS.quantize;
      if (!c.includes("keyLock")) restrictions.keylock = RAISONS.keylock;
      moteur.restreindre(v, restrictions);
      moteur.optionsPlatine(v, {
        plagePitch: config.exercice === "plus-vite" ? 16 : r.plagePitch,
        pasPitch: v === "B" ? pasPitch : PAS_PITCH_FIN,
        arrondirPitch: false,
        forceNudge: r.forceNudge,
        syncMesure: false,
      });
    }
    moteur.reglerReperesPhrase(
      config.reperesPhrase === "reglage"
        ? r.reperesPhrase
        : config.reperesPhrase === "actifs",
    );
    moteur.modeCasque(r.modeCasque);
    moteur.melangeCue(r.melangeCue);
    moteur.volumeMaster(r.volumeMaster);
    moteur.courbeCrossfader(r.courbeCrossfader);

    const chargements: Promise<unknown>[] = [];
    for (const v of VOIES) {
      const n = config.pistes[v];
      if (n) chargements.push(moteur.charger(v, n));
      else moteur.vider(v);
    }
    Promise.all(chargements)
      .then(() => {
        if (annule) return;
        for (const v of VOIES) {
          if (!config.pistes[v]) continue;
          moteur.allerA(v, departDe(config, v));
          const g = config.gainsDb[v];
          if (g) moteur.gain(v, g);
        }
        reglerRef.current?.();
        moteur.viderMesures();
        setPret(true);
      })
      .catch((e: unknown) => {
        if (annule || (e instanceof DOMException && e.name === "AbortError"))
          return;
        setErreur(true);
      });

    return () => {
      annule = true;
      const fin = reglagesRef.current;
      moteur.reinitialiser();
      for (const v of VOIES)
        moteur.optionsPlatine(v, {
          plagePitch: fin.plagePitch,
          pasPitch: PAS_PITCH_FIN,
          arrondirPitch: false,
        });
      moteur.reglerReperesPhrase(fin.reperesPhrase);
    };
  }, [config]);

  return { pret, erreur };
}

/** Appelle `fn` toutes les 20 ms tant que `actif` (suivi de l’essai). */
export function useBoucle(actif: boolean, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!actif) return;
    const id = window.setInterval(() => ref.current(), 20);
    return () => clearInterval(id);
  }, [actif]);
}

// --- Fin forcée (crochet de test, hors de l’interface) -------------------------------------------------------------

let terminerCourant: (() => void) | null = null;

/** Termine l’essai en cours avec les données déjà recueillies (crochet `?e2e=1`). */
export function terminerEssaiCourant(): boolean {
  if (!terminerCourant) return false;
  terminerCourant();
  return true;
}

/** Déclare la fonction qui termine l’essai en cours, tant que `actif`. */
export function useTerminer(actif: boolean, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!actif) return;
    const f = () => ref.current();
    terminerCourant = f;
    return () => {
      if (terminerCourant === f) terminerCourant = null;
    };
  }, [actif]);
}

/** Permissions de l’essai : tout est verrouillé avant « Commencer », après la fin, et pendant une mesure. */
export function usePermissions(
  config: ConfigEssai,
  verrouille: boolean,
): Permissions {
  return useMemo(
    () => permissionsDe(config.commandes, verrouille),
    [config, verrouille],
  );
}

// --- Bandeau de l’essai --------------------------------------------------------------------------------------------

export function BarreProgression({
  valeur,
  nom,
}: {
  valeur: number;
  nom: string;
}) {
  const v = Math.max(0, Math.min(1, valeur));
  return (
    <div
      role="progressbar"
      aria-label={nom}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className="h-1.5 overflow-hidden rounded-[3px] bg-muted"
    >
      <span
        className="block h-full rounded-[3px] bg-primary transition-[width] duration-200 motion-reduce:transition-none"
        style={{ width: `${v * 100}%` }}
      />
    </div>
  );
}

/** Vrai quand l’essai part de lui-même dès que les pistes sont prêtes (« Commencer l’essai » de l’introduction). */
export const DemarrageAuto = createContext(false);

export function BandeauEssai({
  etape,
  pret,
  erreur,
  onCommencer,
  statut,
  progression,
  nomProgression = "Avancement de l’essai",
  avant,
  children,
  className,
}: {
  etape: Etape;
  pret: boolean;
  erreur: boolean;
  onCommencer: () => void;
  statut?: ReactNode;
  progression?: number;
  nomProgression?: string;
  /** Contenu montré avant « Commencer » (rappel de ce qui va se passer). */
  avant?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const auto = useContext(DemarrageAuto);
  const lance = useRef(false);
  useEffect(() => {
    if (!auto || lance.current || etape !== "pret" || !pret || erreur) return;
    lance.current = true;
    onCommencer();
  }, [auto, etape, pret, erreur, onCommencer]);
  return (
    <section
      aria-label="Déroulé de l’essai"
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm sm:p-4",
        className,
      )}
    >
      {etape === "pret" ? (
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 basis-48 text-sm">
            {avant}
            <p className="text-muted-foreground">
              {erreur
                ? "Les pistes n’ont pas pu être préparées : rechargez la page."
                : pret
                  ? "Tout est prêt : le son démarre dès que vous commencez."
                  : "Préparation des pistes…"}
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            onClick={onCommencer}
            disabled={!pret}
            data-testid="commencer"
          >
            Commencer
          </Button>
        </div>
      ) : (
        <>
          {statut !== undefined && (
            <p role="status" className="text-sm font-medium">
              {statut}
            </p>
          )}
          {progression !== undefined && (
            <BarreProgression valeur={progression} nom={nomProgression} />
          )}
          {children}
        </>
      )}
    </section>
  );
}

/** Gros bouton d’action de l’essai (taper, nouvelle phrase, réponses). */
export const CLASSE_GROS_BOUTON = "h-14 w-full text-base sm:h-16 sm:text-lg";

/**
 * Quatre cases pour les quatre temps de la mesure : la case du temps en cours s’allume, le 1 est marqué. Aide visuelle
 * de l’échauffement et du niveau facile ; masquée pour les lecteurs d’écran (le statut dit la même chose).
 */
export function IndicateurTemps({
  temps,
  className,
}: {
  temps: number | null;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("grid grid-cols-4 gap-2", className)}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "flex h-10 items-center justify-center rounded-md border text-sm font-semibold tabular-nums transition-colors duration-75 motion-reduce:transition-none",
            temps === i
              ? i === 0
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground/40 bg-foreground/15"
              : "text-muted-foreground",
          )}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}

/** Retour sur un appui : écart au temps visé, en clair (« Pile », « En avance de 40 ms »). */
export function RetourAppui({
  ecartMs,
  horsDuUn,
  className,
}: {
  ecartMs: number | null;
  horsDuUn?: boolean;
  className?: string;
}) {
  if (ecartMs === null)
    return (
      <p className={cn("min-h-5 text-sm text-muted-foreground", className)}>
        Tapez pour voir votre écart.
      </p>
    );
  const ms = Math.round(Math.abs(ecartMs));
  const texte = horsDuUn
    ? "Ce n’est pas le 1 : attendez le temps fort."
    : ms <= 25
      ? "Pile !"
      : ecartMs < 0
        ? `En avance de ${ms} ms`
        : `En retard de ${ms} ms`;
  const ton =
    horsDuUn || ms > 50
      ? "text-destructive"
      : ms <= 25
        ? "text-primary"
        : "text-foreground";
  return (
    <p className={cn("min-h-5 text-sm font-medium", ton, className)}>
      {texte.replace(/ ([:!])/g, "\u00a0$1").replace(/(\d) ms/, "$1\u00a0ms")}
    </p>
  );
}
