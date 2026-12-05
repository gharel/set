// Exercices d’écoute sur une seule platine (spec 004) : « Taper les temps » et « Repérer les phrases ». Les appuis
// sont datés sur l’horloge audio (instant de l’évènement converti, latence de Réglages retirée).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Hand, Sparkles } from "lucide-react";
import { moteur } from "@/audio";
import { Button } from "@/components/ui/button";
import {
  noterPhrases,
  noterTaper,
  phrasesSuivantes,
  seuilsDe,
  type DetailsEssai,
} from "@/domaine/exercices";
import { retirerLatence } from "@/domaine/tempo";
import { fr } from "@/domaine/format";
import { cn } from "@/lib/utils";
import { Pupitre, VOIE_A } from "../Pupitre";
import {
  arreterTout,
  BandeauEssai,
  CLASSE_GROS_BOUTON,
  departDe,
  IndicateurTemps,
  lancerEnsemble,
  RetourAppui,
  useBoucle,
  usePermissions,
  usePreparation,
  useTerminer,
  type Etape,
  type PropsDeroule,
} from "./commun";

const TEMPS_PAR_PHRASE = 32;

/** Appuis au clavier (Espace) tant que `actif`, hors des champs de saisie. */
function useEspace(actif: boolean, appui: (instantMs: number) => void) {
  const ref = useRef(appui);
  useEffect(() => {
    ref.current = appui;
  });
  useEffect(() => {
    if (!actif) return;
    const bas = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      const cible = e.target as HTMLElement | null;
      if (
        cible &&
        (cible.tagName === "INPUT" ||
          cible.tagName === "TEXTAREA" ||
          cible.tagName === "SELECT" ||
          cible.isContentEditable)
      )
        return;
      e.preventDefault();
      if (!e.repeat) ref.current(e.timeStamp);
    };
    window.addEventListener("keydown", bas);
    return () => window.removeEventListener("keydown", bas);
  }, [actif]);
}

/** Gros bouton d’appui : pointeur (souris, doigt) et Entrée ; Espace est géré pour toute la page. */
function BoutonAppui({
  actif,
  onAppui,
  children,
  testId,
}: {
  actif: boolean;
  onAppui: (instantMs: number) => void;
  children: ReactNode;
  testId: string;
}) {
  const [eclair, setEclair] = useState(0);
  const appuyer = (t: number) => {
    onAppui(t);
    setEclair((n) => n + 1);
  };
  return (
    <Button
      type="button"
      size="lg"
      disabled={!actif}
      data-testid={testId}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        appuyer(e.timeStamp);
      }}
      onClick={(e) => {
        // Entrée au clavier (detail 0) ; les clics de pointeur sont déjà comptés au pointerdown.
        if (e.detail === 0) appuyer(e.timeStamp);
      }}
      onKeyDown={(e) => {
        if (e.key === " ") e.preventDefault();
      }}
      className={cn(CLASSE_GROS_BOUTON, "touch-manipulation select-none")}
    >
      <span
        key={eclair}
        className="inline-flex items-center gap-2 motion-safe:animate-[pulse_0.25s_ease-out_1]"
      >
        {children}
      </span>
    </Button>
  );
}

// --- 1. Taper les temps --------------------------------------------------------------------------------------------

type PhaseTaper = "echauffement" | "decompte" | "taps";

/**
 * Trois temps : échauffement (environ 5 s, retour sur chaque appui, rien ne compte), décompte « 4, 3, 2, 1 » avec un
 * clic par temps, puis les taps notés. Seuls les appuis de la dernière partie entrent dans la note.
 */
export function DerouleTaper({
  config,
  reglages,
  onDebut,
  onFin,
}: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: "taper" }>;
  const { pret, erreur } = usePreparation(config, reglages);
  const permissions = usePermissions(config, true);
  const [etape, setEtape] = useState<Etape>("pret");
  const [phase, setPhase] = useState<PhaseTaper>("echauffement");
  const [tempsMesure, setTempsMesure] = useState<number | null>(null);
  const [rang, setRang] = useState(0);
  const [progression, setProgression] = useState(0);
  const [nbTaps, setNbTaps] = useState(0);
  const [retour, setRetour] = useState<{
    ecartMs: number;
    horsDuUn: boolean;
  } | null>(null);
  const taps = useRef<number[]>([]);
  const depart = useRef(0);
  const fini = useRef(false);
  const clicsPoses = useRef(false);

  const unSeul = d.mode === "un";
  const facile = config.niveau === "facile";
  const debutDecompte = () => depart.current + d.mesuresEchauffement * 4;
  const debutTaps = () => debutDecompte() + d.mesuresDecompte * 4;
  const finTaps = () => debutTaps() + d.mesuresTaps * 4;

  const commencer = () => {
    depart.current = departDe(config, "A");
    taps.current = [];
    fini.current = false;
    clicsPoses.current = false;
    setRetour(null);
    setNbTaps(0);
    setPhase("echauffement");
    lancerEnsemble(["A"]);
    setEtape("encours");
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const temps: number[] = [];
    for (let i = 0; i < d.mesuresTaps * 4; i++) {
      const h = moteur.heureDePosition("A", debutTaps() + i);
      if (h !== null) temps.push(h);
    }
    arreterTout();
    setEtape("fini");
    onFin(
      noterTaper(
        { taps: taps.current, temps, numeroPremier: 1 },
        config.niveau,
        seuilsDe("taper", reglages.seuils),
      ),
    );
  };

  useTerminer(etape === "encours", terminer);
  useBoucle(etape === "encours", () => {
    const p = moteur.position("A");
    if (p === null) return;
    // Le décompte s’entend : un clic par temps (aigu sur le premier), posé à l’heure audio exacte.
    if (!clicsPoses.current && p >= debutDecompte() - 2) {
      clicsPoses.current = true;
      for (let i = 0; i < d.mesuresDecompte * 4; i++) {
        const h = moteur.heureDePosition("A", debutDecompte() + i);
        if (h !== null) moteur.jouerClic(i % 4 === 0, h);
      }
    }
    const v = Math.max(
      0,
      Math.min(1, (p - depart.current) / (finTaps() - depart.current)),
    );
    setProgression((x) => (Math.abs(x - v) > 0.004 ? v : x));
    const ph: PhaseTaper =
      p < debutDecompte()
        ? "echauffement"
        : p < debutTaps()
          ? "decompte"
          : "taps";
    setPhase(ph);
    setTempsMesure(Math.floor(p - depart.current) % 4);
    setRang(
      ph === "decompte"
        ? Math.floor(debutTaps() - p) + 1
        : ph === "taps"
          ? Math.floor(p - debutTaps()) + 1
          : 0,
    );
    if (p >= finTaps() + 0.75) terminer();
  });

  const taper = (instantMs: number) => {
    if (etape !== "encours") return;
    const heure = retirerLatence(
      moteur.heureAudioDe(instantMs),
      reglages.latenceMs,
    );
    const p = moteur.position("A", heure);
    if (p === null) return;
    const tempo = moteur.tempo("A") || 120;
    // Écart au temps visé le plus proche (au 1 le plus proche en moyen et difficile), en ms.
    const rel = p - depart.current;
    const proche = Math.round(rel);
    const horsDuUn = unSeul && Math.abs(rel - Math.round(rel / 4) * 4) > 0.5;
    const vise = unSeul && !horsDuUn ? Math.round(rel / 4) * 4 : proche;
    const ecartMs = ((rel - vise) * 60000) / tempo;
    // Pendant l’échauffement, retour à tous les niveaux ; pendant les taps notés, retour en facile seulement.
    if (p < debutTaps() - 0.5) {
      setRetour({ ecartMs, horsDuUn });
      return;
    }
    taps.current.push(heure);
    setNbTaps(taps.current.length);
    if (facile) setRetour({ ecartMs, horsDuUn });
  };
  useEspace(etape === "encours", taper);

  const quoi = unSeul ? "sur le 1 de chaque mesure" : "sur chaque temps";
  const statut =
    phase === "echauffement"
      ? `Échauffement : tapez ${quoi}, ça ne compte pas encore.`
      : phase === "decompte"
        ? `Prêt ? Ça commence dans ${rang}…`
        : unSeul
          ? `À vous : tapez sur le 1. Mesure ${Math.min(d.mesuresTaps, Math.ceil(rang / 4))} sur ${d.mesuresTaps}`
          : `À vous : temps ${Math.min(d.tapsAttendus, rang)} sur ${d.tapsAttendus}`;
  const indicateurVisible = phase !== "taps" || facile;

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={fr(statut)}
        progression={progression}
        avant={
          <ol className="mb-2 flex list-decimal flex-col gap-1 pl-5">
            <li>
              {fr(
                `Échauffement d’environ 5 secondes : tapez ${quoi}, Set vous dit si vous êtes pile, en avance ou en retard.`,
              )}
            </li>
            <li>{fr("Décompte : 4, 3, 2, 1, avec un clic par temps.")}</li>
            <li>
              {fr(
                `Ensuite seulement, ça compte : ${d.mesuresTaps} mesures ${quoi}.`,
              )}
            </li>
          </ol>
        }
      >
        {phase === "decompte" ? (
          <p
            aria-hidden="true"
            className="text-center text-5xl leading-none font-semibold text-primary tabular-nums sm:text-6xl"
          >
            {rang}
          </p>
        ) : (
          <IndicateurTemps
            temps={indicateurVisible ? tempsMesure : null}
            className={cn(!indicateurVisible && "opacity-40")}
          />
        )}
        <BoutonAppui actif={etape === "encours"} onAppui={taper} testId="taper">
          <Hand aria-hidden="true" />
          Taper
          {phase === "taps" && (
            <span className="chiffres text-sm font-normal opacity-80">
              ({nbTaps})
            </span>
          )}
        </BoutonAppui>
        <div aria-live="polite">
          {phase === "taps" && !facile ? (
            <p className="min-h-5 text-sm text-muted-foreground">
              {fr("Pas de retour pendant l’essai : écoutez le kick.")}
            </p>
          ) : (
            <RetourAppui
              ecartMs={retour?.ecartMs ?? null}
              horsDuUn={retour?.horsDuUn}
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {fr(
            `Espace ou bouton : la latence réglée (${reglages.latenceMs} ms) est retirée.`,
          )}
        </p>
      </BandeauEssai>
      <Pupitre
        permissions={permissions}
        aides={config.aides}
        notation={reglages.notation}
        barre="plein"
        voies={VOIE_A}
        mixette={false}
      />
    </div>
  );
}

// --- 2. Repérer les phrases ----------------------------------------------------------------------------------------

/** Difficile : départ déplacé dans la section la plus répétitive (le plus long groove), même place dans la phrase. */
function departRepetitif(departTire: number): number {
  const piste = moteur.piste("A");
  if (!piste) return departTire;
  const candidates = piste.sections.filter(
    (s) => s.type === "groove" || s.type === "drop",
  );
  if (!candidates.length) return departTire;
  const section = candidates.reduce((a, b) =>
    b.fin - b.debut > a.fin - a.debut ? b : a,
  );
  // Même place dans la phrase, au début de la section : les phrases suivantes y restent autant que possible.
  return section.debut + (departTire % TEMPS_PAR_PHRASE);
}

export function DeroulePhrases({
  config,
  reglages,
  onDebut,
  onFin,
}: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: "phrases" }>;
  const depart = useRef(config.departs.A ?? 0);
  const attendus = useRef<number[]>(d.phrasesAttendues);
  const { pret, erreur } = usePreparation(config, reglages, () => {
    if (!d.sectionRepetitive) return;
    depart.current = departRepetitif(config.departs.A ?? 0);
    attendus.current = phrasesSuivantes(depart.current, 4);
    moteur.allerA("A", depart.current);
  });
  const permissions = usePermissions(config, true);
  const [etape, setEtape] = useState<Etape>("pret");
  const [progression, setProgression] = useState(0);
  const [nb, setNb] = useState(0);
  const touches = useRef<number[]>([]);
  const fini = useRef(false);
  const fin = () => attendus.current[attendus.current.length - 1] + 8;

  const commencer = () => {
    touches.current = [];
    fini.current = false;
    lancerEnsemble(["A"]);
    setEtape("encours");
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    arreterTout();
    setEtape("fini");
    onFin(
      noterPhrases(
        { touches: touches.current, attendus: attendus.current },
        seuilsDe("phrases", reglages.seuils),
      ),
    );
  };

  useTerminer(etape === "encours", terminer);
  useBoucle(etape === "encours", () => {
    const p = moteur.position("A");
    if (p === null) return;
    const v = Math.max(
      0,
      Math.min(1, (p - depart.current) / (fin() - depart.current)),
    );
    setProgression((x) => (Math.abs(x - v) > 0.004 ? v : x));
    if (p >= fin()) terminer();
  });

  const toucher = (instantMs: number) => {
    if (etape !== "encours") return;
    const h = retirerLatence(
      moteur.heureAudioDe(instantMs),
      reglages.latenceMs,
    );
    const p = moteur.position("A", h);
    if (p === null) return;
    touches.current.push(p);
    setNb(touches.current.length);
  };
  useEspace(etape === "encours", toucher);

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={`Quatre débuts de phrase à trouver · ${nb}\u00a0${nb > 1 ? "touches" : "touche"}`}
        progression={progression}
        avant={
          <p className="mb-1">
            Touchez «&nbsp;Nouvelle phrase&nbsp;» (ou Espace) au moment où une
            nouvelle phrase commence.
          </p>
        }
      >
        <BoutonAppui
          actif={etape === "encours"}
          onAppui={toucher}
          testId="nouvelle-phrase"
        >
          <Sparkles aria-hidden="true" />
          Nouvelle phrase
        </BoutonAppui>
      </BandeauEssai>
      <Pupitre
        permissions={permissions}
        aides={config.aides}
        notation={reglages.notation}
        barre="plein"
        voies={VOIE_A}
        mixette={false}
      />
    </div>
  );
}
