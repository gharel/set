// Compteur de temps et de phrases (spec 006) : tap tempo, puis temps, mesure et phrase en cours au tempo trouvé,
// « Recaler sur le 1 » au prochain tap, clic facultatif (accent en début de phrase, aigu sur le 1, grave ailleurs).
import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  ajouterTap,
  bpmDesTaps,
  clicsEntre,
  dureeTempsMs,
  MESURES_PAR_PHRASE,
  positionCompteur,
  TAPS_MINIMUM,
  tapsExpires,
  TEMPS_PAR_MESURE,
  type PositionCompteur,
} from '@/domaine/tempo';
import { avecUnite, fr } from '@/domaine/format';
import { contexteAudio, jouerClic, ordonnancer } from '@/ecrans/commun/sons';
import { Carte, EnTete, Note } from '@/ecrans/commun/ui';
import { cn } from '@/lib/utils';

/** Un champ de saisie a-t-il le focus (la barre d’espace y garde son rôle) ? */
function dansUnChamp(cible: EventTarget | null): boolean {
  if (!(cible instanceof HTMLElement)) return false;
  if (cible.isContentEditable) return true;
  if (cible.closest('[data-tap]')) return false;
  return !!cible.closest('input, textarea, select, button, a, [role="switch"], [role="button"], [role="radio"], [role="tab"]');
}

export default function Compteur() {
  const [taps, setTaps] = useState<number[]>([]);
  const [bpm, setBpm] = useState<number | null>(null);
  const [position, setPosition] = useState<PositionCompteur | null>(null);
  const [recaler, setRecaler] = useState(false);
  const [clic, setClic] = useState(false);

  const tapsRef = useRef<number[]>([]);
  const bpmRef = useRef<number | null>(null);
  const referenceRef = useRef<number | null>(null);
  const recalerRef = useRef(false);
  const dernierTapClavier = useRef(-Infinity);

  const taper = useCallback((t: number) => {
    if (recalerRef.current && bpmRef.current) {
      referenceRef.current = t;
      recalerRef.current = false;
      setRecaler(false);
      return;
    }
    const serie = ajouterTap(tapsRef.current, t);
    tapsRef.current = serie;
    setTaps(serie);
    const nouveau = bpmDesTaps(serie);
    if (nouveau === null) return;
    const ancienneRef = referenceRef.current;
    if (ancienneRef === null || bpmRef.current === null) {
      // Premier tempo trouvé : le premier tap de la série est le 1 de la phrase 1.
      referenceRef.current = serie[0];
    } else {
      // Tempo affiné : on garde le compte, recalé sur le tap le plus proche d’un temps.
      const n = Math.round((t - ancienneRef) / dureeTempsMs(nouveau));
      referenceRef.current = t - n * dureeTempsMs(nouveau);
    }
    bpmRef.current = nouveau;
    setBpm(nouveau);
  }, []);

  // Barre d’espace : tap, sauf dans un champ ou sur un autre bouton.
  useEffect(() => {
    const auClavier = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || dansUnChamp(e.target)) return;
      e.preventDefault();
      dernierTapClavier.current = e.timeStamp;
      taper(e.timeStamp);
    };
    window.addEventListener('keydown', auClavier);
    return () => window.removeEventListener('keydown', auClavier);
  }, [taper]);

  // Affichage : position au tempo trouvé, et fin de la série de taps après 2 s sans tap.
  useEffect(() => {
    let id = 0;
    let dernier = '';
    const boucle = () => {
      const t = performance.now();
      if (tapsRef.current.length && tapsExpires(tapsRef.current, t)) {
        tapsRef.current = [];
        setTaps([]);
      }
      if (bpmRef.current && referenceRef.current !== null) {
        const p = positionCompteur(t, referenceRef.current, bpmRef.current);
        const cle = `${p.tempsEcoules}`;
        if (cle !== dernier) {
          dernier = cle;
          setPosition(p);
        }
      }
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, []);

  // Clic facultatif, posé à l’avance sur l’horloge audio.
  useEffect(() => {
    if (!clic) return;
    const ctx = contexteAudio();
    const decalageMs = performance.now() - ctx.currentTime * 1000;
    const arreter = ordonnancer((debut, fin) => {
      if (!bpmRef.current || referenceRef.current === null) return;
      for (const c of clicsEntre(debut * 1000 + decalageMs, fin * 1000 + decalageMs, referenceRef.current, bpmRef.current)) {
        jouerClic((c.t - decalageMs) / 1000, c.type === 'phrase' ? 'fort' : c.type === 'mesure' ? 'moyen' : 'faible');
      }
    });
    return arreter;
  }, [clic]);

  function remettreAZero() {
    tapsRef.current = [];
    bpmRef.current = null;
    referenceRef.current = null;
    recalerRef.current = false;
    setTaps([]);
    setBpm(null);
    setPosition(null);
    setRecaler(false);
  }

  const reste = Math.max(0, TAPS_MINIMUM - taps.length);
  const consigne =
    bpm === null
      ? taps.length === 0
        ? fr('Tapez sur chaque temps, en commençant sur un 1 : au moins 4 fois.')
        : fr(`Encore ${reste} tap${reste > 1 ? 's' : ''}…`)
      : recaler
        ? fr('Tapez sur le prochain 1 : il deviendra le début de la phrase 1.')
        : fr('Continuez à taper pour affiner le tempo, ou laissez le compteur tourner.');

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Compteur de temps et de phrases"
        sousTitre="Pour compter les phrases d’un morceau que vous écoutez dans votre logiciel ou ailleurs."
      />

      <button
        type="button"
        data-tap
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          taper(e.timeStamp);
        }}
        onClick={(e) => {
          // Clavier (Entrée) ou lecteur d’écran : pas de pointeur avant le clic.
          if (e.detail === 0 && e.timeStamp - dernierTapClavier.current > 300) taper(e.timeStamp);
        }}
        className="flex min-h-40 w-full touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input bg-card px-4 py-6 text-center shadow-sm transition-colors select-none hover:bg-accent active:bg-primary-soft"
      >
        <span className="text-lg font-semibold">Taper</span>
        <span className="text-sm text-muted-foreground">{fr('Touchez ici ou appuyez sur la barre d’espace')}</span>
      </button>
      <p aria-live="polite" className="-mt-3 text-sm text-muted-foreground">
        {consigne}
      </p>

      <Carte titre="Tempo et position">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Tempo trouvé</p>
            <p className="text-3xl leading-tight font-semibold tracking-tight tabular-nums" aria-live="polite">
              {bpm === null ? '–' : avecUnite(bpm, 'BPM', 2)}
            </p>
          </div>
          <p className="text-sm text-muted-foreground tabular-nums">{fr(`${taps.length} tap${taps.length > 1 ? 's' : ''} dans la série`)}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Temps <span className="font-semibold tabular-nums">{position ? `${position.temps} sur ${TEMPS_PAR_MESURE}` : '–'}</span>
            </p>
            <div className="grid grid-cols-4 gap-1" aria-hidden="true">
              {Array.from({ length: TEMPS_PAR_MESURE }, (_, i) => (
                <span
                  key={i}
                  className={cn('h-2 rounded-[3px] bg-muted', position && position.temps === i + 1 && (i === 0 ? 'bg-primary' : 'bg-foreground'))}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Mesure <span className="font-semibold tabular-nums">{position ? `${position.mesure} sur ${MESURES_PAR_PHRASE}` : '–'}</span>
            </p>
            <div className="grid grid-cols-8 gap-1" aria-hidden="true">
              {Array.from({ length: MESURES_PAR_PHRASE }, (_, i) => (
                <span key={i} className={cn('h-2 rounded-[3px] bg-muted', position && position.mesure > i && (i === 0 ? 'bg-primary' : 'bg-foreground'))} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Phrase <span className="font-semibold tabular-nums">{position ? Math.max(1, position.phrase) : '–'}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            disabled={bpm === null}
            aria-pressed={recaler}
            onClick={() => {
              recalerRef.current = !recaler;
              setRecaler(!recaler);
            }}
          >
            Recaler sur le 1
          </Button>
          <Button variant="ghost" onClick={remettreAZero}>
            <RotateCcw aria-hidden="true" />
            Remettre à zéro
          </Button>
        </div>
        <Label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-normal">
          <Switch checked={clic} onCheckedChange={setClic} />
          Clic : aigu sur le 1, accent en début de phrase
        </Label>
      </Carte>
      <Note>
        {fr(
          'Le tempo est la moyenne des 8 derniers intervalles ; un tap doublé ou oublié est écarté. Après 2 s sans tap, une nouvelle série commence, et le compteur garde le dernier tempo trouvé.',
        )}
      </Note>
    </div>
  );
}
