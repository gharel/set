// Mixette (spec 003) : par voie gain, égaliseur trois bandes (coupure au minimum), filtre, pré-écoute, fader et
// VU-mètre ; crossfader, master, casque (mélange cue/master, volume, split cue) ; courbes dans « Plus ».
import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { ChevronDown, Headphones } from 'lucide-react';
import { EQ_MAX_DB, EQ_MIN_DB, GAIN_MAX_DB, GAIN_MIN_DB, moteur, useMoteur, type CourbeCrossfader, type CourbeFader } from '@/audio';
import { reglerUn } from '@/app/reglages';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { AidesVisuelles } from '@/domaine/exercices';
import { ESPACE_INSECABLE } from '@/domaine/format';
import type { Bande, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { Lettre, permis, texteDb, type Permissions } from './commun';
import { Fader } from './Fader';
import { Rotatif } from './Rotatif';
import { VuMaster, VuVoie } from './VuMetre';

const pourcentage = (v: number) => `${Math.round(v * 100)}${ESPACE_INSECABLE}%`;

export function texteEq(v: number): string {
  return !Number.isFinite(v) || v <= EQ_MIN_DB ? `${texteDb(EQ_MIN_DB)}, coupé` : texteDb(v);
}

export function texteFiltre(v: number): string {
  if (Math.abs(v) <= 0.02) return 'neutre';
  return `${v < 0 ? 'passe-bas' : 'passe-haut'} ${Math.round(Math.abs(v) * 100)}${ESPACE_INSECABLE}%`;
}

const BANDES: { bande: Bande; nom: string }[] = [
  { bande: 'aigus', nom: 'Aigus' },
  { bande: 'mediums', nom: 'Médiums' },
  { bande: 'graves', nom: 'Graves' },
];

/** Bouton rotatif d’égaliseur branché sur le moteur. */
/** `avecVoie` : la lettre suit le nom visible (mixette rapide du téléphone, où les deux voies se côtoient). */
export function RotatifEq({
  voie,
  bande,
  nom,
  actif,
  taille,
  avecVoie,
}: {
  voie: Voie;
  bande: Bande;
  nom: string;
  actif: boolean;
  taille?: 'normal' | 'petit';
  avecVoie?: boolean;
}) {
  const v = useMoteur((s) => s.mixette.voies[voie].eq[bande]);
  return (
    <Rotatif
      nom={`${nom} ${voie}`}
      court={avecVoie ? `${nom} ${voie}` : nom}
      valeur={v}
      min={EQ_MIN_DB}
      max={EQ_MAX_DB}
      pas={1}
      texte={texteEq}
      disabled={!actif}
      taille={taille}
      onChange={(x) => moteur.eq(voie, bande, x <= EQ_MIN_DB ? -Infinity : Math.round(x * 2) / 2)}
    />
  );
}

export function RotatifGain({ voie, actif, taille, avecVoie }: { voie: Voie; actif: boolean; taille?: 'normal' | 'petit'; avecVoie?: boolean }) {
  const v = useMoteur((s) => s.mixette.voies[voie].gainDb);
  return (
    <Rotatif
      nom={`Gain ${voie}`}
      court={avecVoie ? `Gain ${voie}` : 'Gain'}
      valeur={v}
      min={GAIN_MIN_DB}
      max={GAIN_MAX_DB}
      pas={0.5}
      texte={(x) => texteDb(x, 1)}
      disabled={!actif}
      taille={taille}
      onChange={(x) => moteur.gain(voie, Math.round(x * 10) / 10)}
    />
  );
}

export function RotatifFiltre({ voie, actif, taille, avecVoie }: { voie: Voie; actif: boolean; taille?: 'normal' | 'petit'; avecVoie?: boolean }) {
  const v = useMoteur((s) => s.mixette.voies[voie].filtre);
  return (
    <Rotatif
      nom={`Filtre ${voie}`}
      court={avecVoie ? `Filtre ${voie}` : 'Filtre'}
      valeur={v}
      min={-1}
      max={1}
      pas={0.05}
      texte={texteFiltre}
      disabled={!actif}
      taille={taille}
      onChange={(x) => moteur.filtre(voie, Math.abs(x) < 0.025 ? 0 : Math.round(x * 100) / 100)}
    />
  );
}

/** Interrupteur de coupure des graves (comme les boutons « kill » des mixettes). */
export function CouperGraves({ voie, actif }: { voie: Voie; actif: boolean }) {
  const v = useMoteur((s) => s.mixette.voies[voie].eq.graves);
  const coupes = !Number.isFinite(v);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={!actif}
      aria-pressed={coupes}
      onClick={() => moteur.eq(voie, 'graves', coupes ? 0 : -Infinity)}
      className={cn('w-full min-w-0 px-1 text-xs', coupes && 'border-destructive bg-destructive-soft text-foreground')}
    >
      <span aria-hidden="true">{coupes ? 'Graves coupés' : 'Couper graves'}</span>
      <span className="sr-only">Couper les graves de {voie}</span>
    </Button>
  );
}

function BoutonPreEcoute({ voie, actif }: { voie: Voie; actif: boolean }) {
  const cue = useMoteur((s) => s.mixette.voies[voie].cue);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={!actif}
      aria-pressed={cue}
      onClick={() => moteur.cueCasque(voie, !cue)}
      className={cn('w-full min-w-0 gap-1 px-1', cue && 'border-primary bg-primary-soft text-foreground ring-1 ring-primary')}
    >
      <Headphones aria-hidden="true" />
      Cue
      <span className="sr-only">, pré-écoute de {voie} au casque</span>
    </Button>
  );
}

function FaderVoie({ voie, actif }: { voie: Voie; actif: boolean }) {
  const v = useMoteur((s) => s.mixette.voies[voie].fader);
  return (
    <Fader
      nom={`Fader de la voie ${voie}`}
      orientation="vertical"
      longueur={104}
      valeur={v}
      min={0}
      max={1}
      pas={0.01}
      disabled={!actif}
      texte={pourcentage}
      onChange={(x) => moteur.fader(voie, x)}
      data-testid={`fader-${voie}`}
    />
  );
}

function Tranche({ voie, permissions, aides, couperGraves }: { voie: Voie; permissions: Permissions; aides: AidesVisuelles; couperGraves: boolean }) {
  const a = permissions[voie];
  const ok = (c: Parameters<typeof permis>[2]) => permis(permissions, voie, c);
  const masque = voie === 'A' ? !aides.vuMetreA : !aides.vuMetreB;
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5">
      <Lettre voie={voie} />
      <span className="sr-only">Voie {voie}</span>
      {a.has('gain') && <RotatifGain voie={voie} actif={ok('gain')} />}
      {a.has('egaliseur') && BANDES.map((b) => <RotatifEq key={b.bande} voie={voie} bande={b.bande} nom={b.nom} actif={ok('egaliseur')} />)}
      {couperGraves && a.has('egaliseur') && <CouperGraves voie={voie} actif={ok('egaliseur')} />}
      {a.has('filtre') && <RotatifFiltre voie={voie} actif={ok('filtre')} />}
      {a.has('preEcoute') && <BoutonPreEcoute voie={voie} actif={ok('preEcoute')} />}
      <div className="flex items-center gap-1.5">
        <VuVoie voie={voie} masque={masque} />
        {a.has('fader') && <FaderVoie voie={voie} actif={ok('fader')} />}
      </div>
    </div>
  );
}

export function Crossfader({ actif, className }: { actif: boolean; className?: string }) {
  const x = useMoteur((s) => s.mixette.crossfader);
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Lettre voie="A" petite />
        <span>Crossfader</span>
        <Lettre voie="B" petite />
      </div>
      <Fader
        nom="Crossfader"
        valeur={x}
        min={-1}
        max={1}
        pas={0.01}
        neutre={0}
        centre
        disabled={!actif}
        texte={(v) => (Math.abs(v) < 0.005 ? 'au centre' : v < 0 ? `vers A, ${Math.round(-v * 100)}\u00a0%` : `vers B, ${Math.round(v * 100)}\u00a0%`)}
        onChange={(v) => moteur.crossfader(v)}
        data-testid="crossfader"
      />
    </div>
  );
}

function Groupe<T extends string>({ legende, valeurs, valeur, onChange }: { legende: string; valeurs: [T, string][]; valeur: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-xs text-muted-foreground">{legende}</legend>
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${valeurs.length}, minmax(0, 1fr))`,
        }}
      >
        {valeurs.map(([v, nom]) => (
          <Button
            key={v}
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={valeur === v}
            onClick={() => onChange(v)}
            className={cn('min-w-0 px-1 text-xs', valeur === v && 'border-primary bg-primary-soft ring-1 ring-primary')}
          >
            {nom}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function MasterEtCasque({ preEcoute }: { preEcoute: boolean }) {
  const m = useMoteur(
    useShallow((s) => ({
      volume: s.mixette.volumeMaster,
      mode: s.mixette.modeCasque,
      melange: s.mixette.melangeCue,
      casque: s.mixette.volumeCasque,
      courbeFader: s.mixette.courbeFader,
      courbeXf: s.mixette.courbeCrossfader,
    })),
  );
  const [plus, setPlus] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="volume-master" className="text-xs text-muted-foreground">
            Volume master
          </label>
          <Fader
            id="volume-master"
            nom="Volume master"
            valeur={m.volume}
            min={0}
            max={1}
            pas={0.01}
            texte={pourcentage}
            onChange={(v) => moteur.volumeMaster(v)}
          />
        </div>
        <VuMaster />
      </div>
      <div className="border-t pt-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full justify-between"
          aria-expanded={plus}
          aria-controls="plus-mixette"
          onClick={() => setPlus((o) => !o)}
        >
          {preEcoute ? 'Casque et courbes' : 'Courbes des faders'}
          <ChevronDown aria-hidden="true" className={cn('transition-transform', plus && 'rotate-180')} />
        </Button>
        <div id="plus-mixette" hidden={!plus} className="flex flex-col gap-3 pt-2">
          {preEcoute && (
            <div className="flex flex-col gap-2">
              <div className="flex min-h-11 items-center justify-between gap-2">
                <label htmlFor="split-cue" className="text-sm">
                  Split cue
                  <span className="block text-xs text-muted-foreground">Cue à gauche, master à droite</span>
                </label>
                <Switch id="split-cue" checked={m.mode === 'split'} onCheckedChange={(c) => moteur.modeCasque(c ? 'split' : 'melange')} />
              </div>
              {m.mode === 'melange' && (
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Master</span>
                    <span>Mélange au casque</span>
                    <span>Cue</span>
                  </div>
                  <Fader
                    nom="Mélange cue et master au casque"
                    valeur={m.melange}
                    min={0}
                    max={1}
                    pas={0.05}
                    neutre={0.5}
                    centre
                    texte={(v) => `cue ${Math.round(v * 100)}\u00a0%`}
                    onChange={(v) => moteur.melangeCue(v)}
                  />
                </div>
              )}
              <div>
                <span className="text-xs text-muted-foreground">Volume du casque</span>
                <Fader nom="Volume du casque" valeur={m.casque} min={0} max={1} pas={0.01} texte={pourcentage} onChange={(v) => moteur.volumeCasque(v)} />
              </div>
            </div>
          )}
          <Groupe<CourbeFader>
            legende="Courbe des faders de voie"
            valeurs={[
              ['douce', 'Douce'],
              ['lineaire', 'Linéaire'],
              ['franche', 'Franche'],
            ]}
            valeur={m.courbeFader}
            onChange={(v) => moteur.courbeFader(v)}
          />
          <Groupe<CourbeCrossfader>
            legende="Courbe du crossfader"
            valeurs={[
              ['douce', 'Douce'],
              ['franche', 'Franche'],
            ]}
            valeur={m.courbeXf}
            onChange={(v) => {
              moteur.courbeCrossfader(v);
              void reglerUn('courbeCrossfader', v);
            }}
          />
        </div>
      </div>
    </div>
  );
}

export interface PropsMixette {
  permissions: Permissions;
  aides: AidesVisuelles;
  mode: 'bureau' | 'onglet';
  /** Interrupteurs « Couper graves » sous l’égaliseur. */
  couperGraves?: boolean;
  /** Master, casque et courbes (mix libre, transition). */
  complete?: boolean;
  className?: string;
}

export function Mixette({ permissions, aides, mode, couperGraves = false, complete = true, className }: PropsMixette) {
  const preEcoute = permissions.A.has('preEcoute') || permissions.B.has('preEcoute');
  return (
    <section aria-label="Mixette" className={cn('flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm sm:p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Mixette</h2>
        <span className="text-[11px] text-muted-foreground">Double-clic&nbsp;: neutre</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Tranche voie="A" permissions={permissions} aides={aides} couperGraves={couperGraves} />
        <Tranche voie="B" permissions={permissions} aides={aides} couperGraves={couperGraves} />
      </div>
      {mode === 'bureau' && permissions.crossfader && <Crossfader actif={!permissions.verrouille} className="mt-auto" />}
      {complete && <MasterEtCasque preEcoute={preEcoute} />}
    </section>
  );
}
