// Lecteur compact des démonstrations (spec 002) : lecture, pause, reprise depuis le début, libellé de l’action en
// cours ; la démonstration s’arrête quand le lecteur disparaît (on quitte la leçon).
import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { moteur, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { minutage } from '@/domaine/format';
import type { Demo } from '@/domaine/types';

/** Démonstration lancée en dernier par un lecteur (le moteur n’en joue qu’une à la fois). */
let demoActive: Demo | null = null;

export function LecteurDemo({ demo }: { demo: Demo }) {
  const etat = useMoteur(
    useShallow((s) =>
      s.demo
        ? {
            titre: s.demo.titre,
            etat: s.demo.etat,
            temps: s.demo.temps,
            duree: s.demo.dureeTemps,
            progression: s.demo.progression,
            libelle: s.demo.libelle,
          }
        : null,
    ),
  );
  const bpm = useMoteur((s) => (demo.pistes.A ? s.platines.A.bpm : s.platines.B.bpm));
  const moi = useRef(demo);
  useEffect(() => {
    moi.current = demo;
  }, [demo]);
  const actif = etat !== null && demoActive === demo && etat.titre === demo.titre;

  useEffect(
    () => () => {
      if (demoActive === moi.current) {
        moteur.arreterDemo();
        demoActive = null;
      }
    },
    [],
  );

  const lire = () => {
    demoActive = demo;
    void moteur.jouerDemo(demo).catch(() => undefined);
  };
  const basculer = () => {
    if (!actif) return lire();
    if (etat.etat === 'lecture') moteur.pauseDemo();
    else if (etat.etat === 'pause') moteur.reprendreDemo();
    else if (etat.etat === 'finie') lire();
  };

  const enLecture = actif && etat.etat === 'lecture';
  const progression = actif ? etat.progression : 0;
  const secondes = (temps: number) => (bpm > 0 ? (temps * 60) / bpm : 0);
  const libelleBouton = !actif
    ? 'Écouter la démonstration'
    : etat.etat === 'lecture'
      ? 'Mettre en pause'
      : etat.etat === 'chargement'
        ? 'Chargement…'
        : etat.etat === 'pause'
          ? 'Reprendre'
          : 'Réécouter';

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="icon"
          onClick={basculer}
          disabled={actif && etat.etat === 'chargement'}
          aria-label={`${libelleBouton}\u00a0: ${demo.titre}`}
        >
          {enLecture ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{demo.titre}</p>
          <p className="text-xs text-muted-foreground">{demo.description}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={lire} disabled={!actif} aria-label={`Reprendre depuis le début\u00a0: ${demo.titre}`}>
          <RotateCcw aria-hidden="true" />
        </Button>
      </div>
      <div
        role="progressbar"
        aria-label={`Avancement de la démonstration ${demo.titre}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progression * 100)}
        className="h-1.5 overflow-hidden rounded-[3px] bg-muted"
      >
        <span className="block h-full rounded-[3px] bg-primary" style={{ width: `${progression * 100}%` }} />
      </div>
      <div className="flex items-start justify-between gap-2 text-xs">
        <p aria-live="polite" className="min-w-0 flex-1 font-medium">
          {actif ? (etat.etat === 'chargement' ? 'Préparation des pistes…' : (etat.libelle ?? '')) : ''}
        </p>
        {actif && etat.etat !== 'chargement' && (
          <p className="chiffres shrink-0 text-muted-foreground">
            {minutage(secondes(etat.temps))} / {minutage(secondes(etat.duree))}
          </p>
        )}
      </div>
    </div>
  );
}
