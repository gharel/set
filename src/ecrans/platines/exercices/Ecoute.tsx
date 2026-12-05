// Exercices d’écoute sur une seule platine (spec 004) : « Taper les temps » et « Repérer les phrases ». Les appuis
// sont datés sur l’horloge audio (instant de l’évènement converti, latence de Réglages retirée).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Hand, Sparkles } from 'lucide-react';
import { moteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { noterPhrases, noterTaper, phrasesSuivantes, seuilsDe, type DetailsEssai } from '@/domaine/exercices';
import { retirerLatence } from '@/domaine/tempo';
import { cn } from '@/lib/utils';
import { Pupitre, VOIE_A } from '../Pupitre';
import {
  arreterTout,
  BandeauEssai,
  CLASSE_GROS_BOUTON,
  departDe,
  lancerEnsemble,
  useBoucle,
  usePermissions,
  usePreparation,
  useTerminer,
  type Etape,
  type PropsDeroule,
} from './commun';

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
      if (e.code !== 'Space' && e.key !== ' ') return;
      const cible = e.target as HTMLElement | null;
      if (cible && (cible.tagName === 'INPUT' || cible.tagName === 'TEXTAREA' || cible.tagName === 'SELECT' || cible.isContentEditable)) return;
      e.preventDefault();
      if (!e.repeat) ref.current(e.timeStamp);
    };
    window.addEventListener('keydown', bas);
    return () => window.removeEventListener('keydown', bas);
  }, [actif]);
}

/** Gros bouton d’appui : pointeur (souris, doigt) et Entrée ; Espace est géré pour toute la page. */
function BoutonAppui({ actif, onAppui, children, testId }: { actif: boolean; onAppui: (instantMs: number) => void; children: ReactNode; testId: string }) {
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
        if (e.key === ' ') e.preventDefault();
      }}
      className={cn(CLASSE_GROS_BOUTON, 'touch-manipulation select-none')}
    >
      <span key={eclair} className="inline-flex items-center gap-2 motion-safe:animate-[pulse_0.25s_ease-out_1]">
        {children}
      </span>
    </Button>
  );
}

// --- 1. Taper les temps --------------------------------------------------------------------------------------------

export function DerouleTaper({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'taper' }>;
  const { pret, erreur } = usePreparation(config, reglages);
  const permissions = usePermissions(config, true);
  const [etape, setEtape] = useState<Etape>('pret');
  const [enTaps, setEnTaps] = useState(false);
  const [mesure, setMesure] = useState(0);
  const [progression, setProgression] = useState(0);
  const [nbTaps, setNbTaps] = useState(0);
  const taps = useRef<number[]>([]);
  const depart = useRef(0);
  const fini = useRef(false);

  const debutTaps = () => depart.current + d.mesuresEcoute * 4;
  const finTaps = () => debutTaps() + d.mesuresTaps * 4;

  const commencer = () => {
    depart.current = departDe(config, 'A');
    taps.current = [];
    fini.current = false;
    lancerEnsemble(['A']);
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const temps: number[] = [];
    for (let i = 0; i < d.mesuresTaps * 4; i++) {
      const h = moteur.heureDePosition('A', debutTaps() + i);
      if (h !== null) temps.push(h);
    }
    arreterTout();
    setEtape('fini');
    onFin(noterTaper({ taps: taps.current, temps, numeroPremier: 1 }, config.niveau, seuilsDe('taper', reglages.seuils)));
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', () => {
    const p = moteur.position('A');
    if (p === null) return;
    const v = Math.max(0, Math.min(1, (p - depart.current) / (finTaps() + 1 - depart.current)));
    setProgression((x) => (Math.abs(x - v) > 0.004 ? v : x));
    setEnTaps(p >= debutTaps());
    setMesure(Math.floor((p - depart.current) / 4) + 1);
    if (p >= finTaps() + 0.75) terminer();
  });

  const taper = (instantMs: number) => {
    if (etape !== 'encours') return;
    taps.current.push(retirerLatence(moteur.heureAudioDe(instantMs), reglages.latenceMs));
    setNbTaps(taps.current.length);
  };
  useEspace(etape === 'encours', taper);

  const facile = d.mode === 'tous';
  const statut = !facile
    ? enTaps
      ? 'À vous : tapez sur le 1 de chaque mesure.'
      : `Écoutez la piste, puis tapez sur le 1 pendant ${d.mesuresTaps} mesures.`
    : enTaps
      ? `Tapez sur chaque temps\u00a0: mesure ${Math.min(d.mesuresTaps, Math.max(1, mesure - d.mesuresEcoute))} sur ${d.mesuresTaps}`
      : `Écoutez\u00a0: mesure ${Math.min(d.mesuresEcoute, Math.max(1, mesure))} sur ${d.mesuresEcoute}`;

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={statut}
        progression={progression}
        avant={<p className="mb-1">Tapez avec le gros bouton, la barre Espace ou l’écran tactile.</p>}
      >
        <BoutonAppui actif={etape === 'encours'} onAppui={taper} testId="taper">
          <Hand aria-hidden="true" />
          Taper
          <span className="chiffres text-sm font-normal opacity-80">({nbTaps})</span>
        </BoutonAppui>
        <p className="text-xs text-muted-foreground">Espace ou bouton&nbsp;: chaque appui compte, la latence réglée ({reglages.latenceMs} ms) est retirée.</p>
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" voies={VOIE_A} mixette={false} />
    </div>
  );
}

// --- 2. Repérer les phrases ----------------------------------------------------------------------------------------

/** Difficile : départ déplacé dans la section la plus répétitive (le plus long groove), même place dans la phrase. */
function departRepetitif(departTire: number): number {
  const piste = moteur.piste('A');
  if (!piste) return departTire;
  const candidates = piste.sections.filter((s) => s.type === 'groove' || s.type === 'drop');
  if (!candidates.length) return departTire;
  const section = candidates.reduce((a, b) => (b.fin - b.debut > a.fin - a.debut ? b : a));
  // Même place dans la phrase, au début de la section : les phrases suivantes y restent autant que possible.
  return section.debut + (departTire % TEMPS_PAR_PHRASE);
}

export function DeroulePhrases({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'phrases' }>;
  const depart = useRef(config.departs.A ?? 0);
  const attendus = useRef<number[]>(d.phrasesAttendues);
  const { pret, erreur } = usePreparation(config, reglages, () => {
    if (!d.sectionRepetitive) return;
    depart.current = departRepetitif(config.departs.A ?? 0);
    attendus.current = phrasesSuivantes(depart.current, 4);
    moteur.allerA('A', depart.current);
  });
  const permissions = usePermissions(config, true);
  const [etape, setEtape] = useState<Etape>('pret');
  const [progression, setProgression] = useState(0);
  const [nb, setNb] = useState(0);
  const touches = useRef<number[]>([]);
  const fini = useRef(false);
  const fin = () => attendus.current[attendus.current.length - 1] + 8;

  const commencer = () => {
    touches.current = [];
    fini.current = false;
    lancerEnsemble(['A']);
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    arreterTout();
    setEtape('fini');
    onFin(noterPhrases({ touches: touches.current, attendus: attendus.current }, seuilsDe('phrases', reglages.seuils)));
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', () => {
    const p = moteur.position('A');
    if (p === null) return;
    const v = Math.max(0, Math.min(1, (p - depart.current) / (fin() - depart.current)));
    setProgression((x) => (Math.abs(x - v) > 0.004 ? v : x));
    if (p >= fin()) terminer();
  });

  const toucher = (instantMs: number) => {
    if (etape !== 'encours') return;
    const h = retirerLatence(moteur.heureAudioDe(instantMs), reglages.latenceMs);
    const p = moteur.position('A', h);
    if (p === null) return;
    touches.current.push(p);
    setNb(touches.current.length);
  };
  useEspace(etape === 'encours', toucher);

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={`Quatre débuts de phrase à trouver · ${nb}\u00a0${nb > 1 ? 'touches' : 'touche'}`}
        progression={progression}
        avant={<p className="mb-1">Touchez «&nbsp;Nouvelle phrase&nbsp;» (ou Espace) au moment où une nouvelle phrase commence.</p>}
      >
        <BoutonAppui actif={etape === 'encours'} onAppui={toucher} testId="nouvelle-phrase">
          <Sparkles aria-hidden="true" />
          Nouvelle phrase
        </BoutonAppui>
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" voies={VOIE_A} mixette={false} />
    </div>
  );
}
