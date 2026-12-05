// Test de latence « Tapez sur le clic » (spec 009) : un clic toutes les 500 ms, 16 taps au bouton ou à la barre
// d’espace, décalage médian entre le son et les taps (mesurerLatence). Les instants des clics et des taps sont pris sur
// la même horloge, performance.now(), que les tests peuvent simuler ; le son est posé sur l’horloge audio par décalage.
import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { reglerUn } from '@/app/reglages';
import { mesurerLatence, TAPS_LATENCE, TAPS_LATENCE_IGNORES } from '@/domaine/tempo';
import { avecUnite, ESPACE_INSECABLE, fr, nombre } from '@/domaine/format';
import { ChampNombre } from '@/ecrans/commun/formulaire';
import { contexteAudio, jouerClic, ordonnancer } from '@/ecrans/commun/sons';
import { cn } from '@/lib/utils';

/** Intervalle entre deux clics (120 BPM). */
const INTERVALLE_MS = 500;
/** Délai avant le premier clic. */
const DELAI_MS = 600;
/** Clics joués : un par tap, plus quelques-uns de marge. */
const CLICS = TAPS_LATENCE + 4;
const LATENCE_MAX = 300;

type Phase = 'repos' | 'en-cours' | 'fini';

export function Latence({ latenceMs, volume }: { latenceMs: number; volume: number }) {
  const [phase, setPhase] = useState<Phase>('repos');
  const [nombreTaps, setNombreTaps] = useState(0);
  const [resultat, setResultat] = useState<number | null>(null);
  const clics = useRef<number[]>([]);
  const taps = useRef<number[]>([]);
  const arretSon = useRef<(() => void) | null>(null);
  const minuterie = useRef<number | null>(null);

  const couper = useCallback(() => {
    arretSon.current?.();
    arretSon.current = null;
    if (minuterie.current !== null) window.clearTimeout(minuterie.current);
    minuterie.current = null;
  }, []);
  useEffect(() => couper, [couper]);

  const terminer = useCallback(() => {
    couper();
    setResultat(mesurerLatence(taps.current, clics.current));
    setPhase('fini');
  }, [couper]);

  function demarrer() {
    couper();
    const t0 = performance.now() + DELAI_MS;
    clics.current = Array.from({ length: CLICS }, (_, k) => t0 + k * INTERVALLE_MS);
    taps.current = [];
    setNombreTaps(0);
    setResultat(null);
    setPhase('en-cours');
    try {
      const ctx = contexteAudio();
      // Instant audio (s) d’un instant performance.now() (ms).
      const decalage = ctx.currentTime - performance.now() / 1000;
      const prevus = clics.current.map((c) => c / 1000 + decalage);
      arretSon.current = ordonnancer((debut, fin) => {
        prevus.forEach((t, k) => {
          if (t >= debut && t < fin) jouerClic(t, k % 4 === 0 ? 'fort' : 'moyen', volume);
        });
      });
    } catch {
      // Pas de sortie audio : le test reste possible avec un métronome extérieur.
    }
    minuterie.current = window.setTimeout(terminer, DELAI_MS + CLICS * INTERVALLE_MS + 500);
  }

  const taper = useCallback(() => {
    if (phase !== 'en-cours') return;
    taps.current = [...taps.current, performance.now()];
    setNombreTaps(taps.current.length);
    if (taps.current.length >= TAPS_LATENCE) terminer();
  }, [phase, terminer]);

  useEffect(() => {
    if (phase !== 'en-cours') return;
    const touche = (e: KeyboardEvent) => {
      if (e.repeat || (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter')) return;
      e.preventDefault();
      taper();
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [phase, taper]);

  const texteResultat =
    resultat === null
      ? null
      : resultat === 0
        ? fr('0 ms : vos taps tombent sur le clic.')
        : fr(
            `${nombre(resultat, 0, { signe: true })} ms : vos taps arrivent ${resultat > 0 ? 'après' : 'avant'} le clic.`,
          );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">
        {fr(
          `Mettez votre casque. Un clic sonne toutes les demi-secondes : tapez en même temps, ${TAPS_LATENCE} fois, sur le bouton ou avec la barre d’espace. Set mesure le décalage entre le son et vos taps, puis le retire de vos mesures de taps.`,
        )}
      </p>
      {phase === 'en-cours' ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              taper();
            }}
            className="flex min-h-32 w-full touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border-2 border-primary bg-primary-soft text-primary select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-describedby="latence-compte"
          >
            <span className="text-lg font-semibold">Taper</span>
            <span className="text-sm">ou barre d’espace</span>
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p id="latence-compte" className="text-sm text-muted-foreground tabular-nums">
              {fr(`Tap ${nombreTaps} sur ${TAPS_LATENCE}`)}
            </p>
            <Button variant="ghost" size="sm" onClick={() => {
                couper();
                setPhase('repos');
              }}>
              Arrêter le test
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="self-start" onClick={demarrer}>
          {phase === 'fini' ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {phase === 'fini' ? 'Refaire le test' : 'Commencer le test'}
        </Button>
      )}
      {phase === 'fini' && (
        <div role="status" className={cn('flex flex-col gap-2 rounded-lg px-3 py-2.5 text-sm', resultat === null ? 'bg-warning-soft' : 'bg-primary-soft')}>
          {resultat === null ? (
            <p>
              {fr(`Pas assez de taps pour mesurer : il en faut au moins ${TAPS_LATENCE_IGNORES + 4}. Refaites le test.`)}
            </p>
          ) : (
            <>
              <p>
                <span className="font-semibold">Latence mesurée{ESPACE_INSECABLE}:</span> {texteResultat}
              </p>
              {resultat !== latenceMs && Math.abs(resultat) <= LATENCE_MAX && (
                <Button size="sm" className="self-start" onClick={() => void reglerUn('latenceMs', resultat)}>
                  Enregistrer cette latence
                </Button>
              )}
            </>
          )}
        </div>
      )}
      <ChampNombre
        libelle="Latence retirée de vos taps"
        unite="ms"
        valeur={latenceMs}
        min={-LATENCE_MAX}
        max={LATENCE_MAX}
        pas={1}
        onValide={(v) => void reglerUn('latenceMs', Math.round(v))}
        aide={fr(`Valeur actuelle : ${avecUnite(latenceMs, 'ms', 0, { signe: true })}. Vous pouvez la changer à la main.`)}
      />
    </div>
  );
}
