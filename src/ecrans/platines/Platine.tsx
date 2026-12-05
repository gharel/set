// Une platine (spec 003) : en-tête (lettre, piste, BPM, pitch, tonalité), position (phrase, mesure, temps), vue
// d’ensemble, hot cues, sync, key lock, boucle, pitch, nudge, Cue et lecture ; commandes rares dans « Plus ».
// Un exercice la réduit aux commandes utiles (Permissions) et masque les aides selon le niveau.
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { toast } from 'sonner';
import { ChevronDown, Link2, ListMusic, Lock, Minus, Pause, Play, Plus, Repeat } from 'lucide-react';
import { moteur, PLAGES_PITCH, TAILLES_BOUCLE, useMoteur, type PlagePitch } from '@/audio';
import { GENRES } from '@/pistes';
import { Button } from '@/components/ui/button';
import type { AidesVisuelles, Commande } from '@/domaine/exercices';
import { ESPACE_INSECABLE, minutage, nombre } from '@/domaine/format';
import type { Notation, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { Lettre, permis, Raison, texteBpm, textePitch, texteTonalite, type Permissions } from './commun';
import { Fader } from './Fader';
import { VueEnsemble } from './FormesOnde';

// --- Boutons maintenus (Cue, nudge) -------------------------------------------------------------------------------

interface PropsMaintenu {
  /** Appui (souris, doigt, Espace ou Entrée). */
  appui: () => void;
  relache: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  variant?: 'outline' | 'secondary' | 'default';
  size?: 'default' | 'sm' | 'lg';
  'aria-label'?: string;
  'data-testid'?: string;
}

/** Bouton actif tant qu’on appuie : pointeur ou touche Espace / Entrée. */
export function BoutonMaintenu({ appui, relache, children, className, disabled, variant = 'outline', size = 'default', ...autres }: PropsMaintenu) {
  const enCours = useRef(false);
  const [actif, setActif] = useState(false);
  const debut = () => {
    if (enCours.current || disabled) return;
    enCours.current = true;
    setActif(true);
    appui();
  };
  const fin = () => {
    if (!enCours.current) return;
    enCours.current = false;
    setActif(false);
    relache();
  };
  const toucheBas = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) debut();
  };
  const toucheHaut = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    fin();
  };
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled}
      aria-label={autres['aria-label']}
      data-testid={autres['data-testid']}
      className={cn('touch-none select-none', actif && 'border-primary ring-1 ring-primary', className)}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        debut();
      }}
      onPointerUp={fin}
      onPointerCancel={fin}
      onLostPointerCapture={fin}
      onKeyDown={toucheBas}
      onKeyUp={toucheHaut}
      onBlur={fin}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </Button>
  );
}

// --- En-tête ------------------------------------------------------------------------------------------------------

function nomCourt(numero: number, genre: keyof typeof GENRES, bpm: number | null, tonalite: string): string {
  const n = String(numero).padStart(2, '0');
  return [n, GENRES[genre].libelle, bpm === null ? null : String(Math.round(bpm)), tonalite].filter(Boolean).join(' · ');
}

function EnTete({ voie, aides, notation, onCharger }: { voie: Voie; aides: AidesVisuelles; notation: Notation; onCharger?: () => void }) {
  const p = useMoteur(
    useShallow((s) => {
      const x = s.platines[voie];
      return {
        def: x.def,
        etat: x.etat,
        bpm: x.bpm,
        pitch: x.pitch,
        tonalite: x.tonalite,
        entendue: x.tonaliteEntendue,
        keylock: x.keylock,
      };
    }),
  );
  const ton = texteTonalite(p.tonalite, notation);
  const entendue = texteTonalite(p.entendue, notation);
  const nom = p.def ? nomCourt(p.def.numero, p.def.genre, aides.bpm ? p.def.bpm : null, ton) : 'Aucune piste';
  return (
    <div className="flex items-start gap-2.5">
      <Lettre voie={voie} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-muted-foreground">
          <span className="sr-only">Platine {voie}&nbsp;: </span>
          {p.etat === 'chargement' ? `${nom} (chargement…)` : nom}
        </p>
        {aides.bpm ? (
          <p className="chiffres text-[22px] leading-tight font-semibold tracking-tight" data-testid={`bpm-${voie}`}>
            {p.etat === 'vide' ? '–' : texteBpm(p.bpm)}
            <span className="sr-only">{ESPACE_INSECABLE}BPM</span>
          </p>
        ) : (
          <p className="text-sm leading-[1.6] font-medium text-muted-foreground">BPM masqué</p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
        {aides.bpm && (
          <p className="chiffres text-sm text-muted-foreground" data-testid={`pitch-${voie}`}>
            <span className="sr-only">Pitch </span>
            {textePitch(p.pitch)}
          </p>
        )}
        {ton && (
          <p className="chiffres text-xs text-muted-foreground">
            {entendue && entendue !== ton ? (
              <>
                <span className="sr-only">Tonalité {ton}, entendue </span>
                <span aria-hidden="true">{ton} → </span>
                {entendue}
              </>
            ) : (
              <>
                <span className="sr-only">Tonalité </span>
                {ton}
              </>
            )}
          </p>
        )}
        {onCharger && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="pointer-coarse:h-11"
            onClick={onCharger}
            aria-label={`Charger une piste sur la platine ${voie}`}
          >
            <ListMusic aria-hidden="true" />
            Charger
          </Button>
        )}
      </div>
    </div>
  );
}

// --- Position -------------------------------------------------------------------------------------------------------

function Position({ voie }: { voie: Voie }) {
  const p = useMoteur(
    useShallow((s) => {
      const x = s.platines[voie];
      return {
        texte: x.textePosition,
        temps: x.temps,
        lecture: x.lecture,
        ecoule: Math.floor(x.ecouleS),
        restant: Math.ceil(x.restantS),
        vide: x.etat === 'vide',
        negatif: x.position < 0,
      };
    }),
  );
  if (p.vide) return <p className="text-xs text-muted-foreground">Chargez une piste.</p>;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="chiffres truncate text-xs text-muted-foreground" data-testid={`position-${voie}`}>
          {p.texte}
        </p>
        <p className="chiffres shrink-0 text-xs text-muted-foreground">
          <span className="sr-only">Écoulé </span>
          {minutage(p.ecoule)}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, restant </span>−{minutage(p.restant)}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((t) => (
          <span
            key={t}
            className={cn(
              'h-1.5 rounded-[3px]',
              !p.negatif && t === p.temps && (p.lecture || t === 1) ? (t === 1 ? 'bg-primary' : 'bg-foreground') : 'bg-muted',
            )}
          />
        ))}
      </div>
    </div>
  );
}

// --- Hot cues -------------------------------------------------------------------------------------------------------

function Pads({ voie, actif }: { voie: Voie; actif: boolean }) {
  const hotCues = useMoteur(useShallow((s) => s.platines[voie].hotCues));
  const maintien = useRef<{ i: number; minuterie: number } | null>(null);
  const effacer = (i: number) => {
    const ancien = useMoteur.getState().platines[voie].hotCues[i];
    if (ancien === null) return;
    moteur.effacerHotCue(voie, i);
    toast(`Hot cue ${i + 1} de ${voie} effacé`, {
      action: {
        label: 'Annuler',
        onClick: () => moteur.poserHotCue(voie, i, ancien),
      },
    });
  };
  const appui = (i: number) => {
    const etaitPose = hotCues[i] !== null;
    moteur.hotCue(voie, i);
    if (etaitPose) {
      maintien.current = {
        i,
        minuterie: window.setTimeout(() => {
          maintien.current = null;
          effacer(i);
        }, 800),
      };
    }
  };
  const fin = () => {
    if (maintien.current) clearTimeout(maintien.current.minuterie);
    maintien.current = null;
  };
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {hotCues.map((h, i) => (
        <button
          key={i}
          type="button"
          disabled={!actif}
          aria-label={`Hot cue ${i + 1} de ${voie}, ${h === null ? 'libre : appuyer pour le poser' : 'posé : appuyer pour y aller, maintenir ou touche Suppr pour l’effacer'}`}
          className={cn(
            'grid h-11 min-w-0 touch-none place-items-center rounded-md border border-input text-sm font-medium transition-colors select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50',
            h === null ? 'bg-background' : 'bg-muted',
          )}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            appui(i);
          }}
          onPointerUp={fin}
          onPointerLeave={fin}
          onPointerCancel={fin}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              if (!e.repeat) moteur.hotCue(voie, i);
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              effacer(i);
            }
          }}
        >
          <span aria-hidden="true" className="flex items-center gap-1">
            {i + 1}
            {h !== null && <span className="size-1.5 rounded-[2px] bg-foreground" />}
          </span>
        </button>
      ))}
    </div>
  );
}

// --- Interrupteurs --------------------------------------------------------------------------------------------------

function Bascule({
  actif,
  onClick,
  disabled,
  children,
  label,
}: {
  actif: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  label?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={actif}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'min-w-0 gap-1 px-1.5 has-[>svg]:px-1.5',
        actif && 'border-primary bg-primary-soft text-foreground ring-1 ring-primary dark:border-primary dark:bg-primary-soft',
      )}
    >
      {children}
    </Button>
  );
}

function Interrupteurs({ voie, permissions }: { voie: Voie; permissions: Permissions }) {
  const p = useMoteur(
    useShallow((s) => {
      const x = s.platines[voie];
      return {
        sync: x.sync,
        keylock: x.keylock,
        boucle: x.boucle !== null,
        taille: x.tailleBoucle,
        restrictions: x.restrictions,
      };
    }),
  );
  const montrer = (c: Commande) => permissions[voie].has(c);
  const ok = (c: Commande) => permis(permissions, voie, c);
  const raisons = [p.restrictions.sync, montrer('keyLock') ? p.restrictions.keylock : undefined].filter((r): r is string => !!r);
  const elements: ReactNode[] = [];
  elements.push(
    <Bascule key="sync" actif={p.sync} disabled={!ok('sync') || !!p.restrictions.sync} onClick={() => moteur.sync(voie, !p.sync)} label={`Sync de ${voie}`}>
      <Link2 aria-hidden="true" />
      Sync
    </Bascule>,
  );
  if (montrer('keyLock'))
    elements.push(
      <Bascule
        key="kl"
        actif={p.keylock}
        disabled={!ok('keyLock') || !!p.restrictions.keylock}
        onClick={() => moteur.keylock(voie, !p.keylock)}
        label={`Key lock de ${voie}`}
      >
        <Lock aria-hidden="true" />
        Key lock
      </Bascule>,
    );
  if (montrer('boucles'))
    elements.push(
      <Bascule key="b" actif={p.boucle} disabled={!ok('boucles')} onClick={() => moteur.boucle(voie, p.taille)}>
        <Repeat aria-hidden="true" />
        <span aria-hidden="true">
          {nombre(p.taille, 2, { sansZerosInutiles: true })}
          {ESPACE_INSECABLE}t.
        </span>
        <span className="sr-only">
          Boucle de {nombre(p.taille, 2, { sansZerosInutiles: true })} temps sur {voie}
        </span>
      </Bascule>,
    );
  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-3 gap-1.5">{elements}</div>
      {raisons.length > 0 && <Raison>{raisons.join(' ')}</Raison>}
    </div>
  );
}

// --- Pitch et nudge -------------------------------------------------------------------------------------------------

export function Pitch({
  voie,
  actif,
  boutonsSeulement = false,
  compact = false,
}: {
  voie: Voie;
  actif: boolean;
  boutonsSeulement?: boolean;
  compact?: boolean;
}) {
  const p = useMoteur(
    useShallow((s) => ({
      pitch: s.platines[voie].pitch,
      plage: s.platines[voie].plagePitch,
      pas: s.platines[voie].pasPitch,
    })),
  );
  const pasTexte = textePitch(p.pas, p.pas < 0.001 ? 2 : 1).replace('+', '');
  if (boutonsSeulement) {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          Pitch de {voie} : pas de {pasTexte}
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <Button type="button" variant="outline" disabled={!actif} onClick={() => moteur.pitchPas(voie, -1)} aria-label={`Pitch de ${voie} moins ${pasTexte}`}>
            <Minus aria-hidden="true" />
            Pitch
          </Button>
          <Button type="button" variant="outline" disabled={!actif} onClick={() => moteur.pitchPas(voie, 1)} aria-label={`Pitch de ${voie} plus ${pasTexte}`}>
            <Plus aria-hidden="true" />
            Pitch
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Pitch de {voie} ±{p.plage}
          {ESPACE_INSECABLE}%
        </span>
        {!compact && <span className="text-[11px]">Double-clic&nbsp;: 0</span>}
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!actif}
          onClick={() => moteur.pitchPas(voie, -1)}
          aria-label={`Pitch de ${voie} moins ${pasTexte}`}
        >
          <Minus aria-hidden="true" />
        </Button>
        <Fader
          nom={`Pitch de ${voie}`}
          valeur={Math.round(p.pitch * 1e6) / 1e4}
          min={-p.plage}
          max={p.plage}
          pas={Math.round(p.pas * 1e6) / 1e4}
          neutre={0}
          centre
          disabled={!actif}
          texte={(v) => textePitch(v / 100)}
          onChange={(v) => moteur.pitch(voie, v / 100)}
          className="flex-1"
          data-testid={`curseur-pitch-${voie}`}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!actif}
          onClick={() => moteur.pitchPas(voie, 1)}
          aria-label={`Pitch de ${voie} plus ${pasTexte}`}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function Nudge({ voie, actif }: { voie: Voie; actif: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      <BoutonMaintenu
        disabled={!actif}
        appui={() => moteur.nudge(voie, -1)}
        relache={() => moteur.nudge(voie, 0)}
        aria-label={`Freiner ${voie} (nudge)`}
        className="min-w-0 px-2"
      >
        <Minus aria-hidden="true" />
        Freiner
      </BoutonMaintenu>
      <BoutonMaintenu
        disabled={!actif}
        appui={() => moteur.nudge(voie, 1)}
        relache={() => moteur.nudge(voie, 0)}
        aria-label={`Accélérer ${voie} (nudge)`}
        className="min-w-0 px-2"
      >
        <Plus aria-hidden="true" />
        Accélérer
      </BoutonMaintenu>
    </div>
  );
}

// --- Cue et lecture ---------------------------------------------------------------------------------------------------

function Transport({ voie, permissions }: { voie: Voie; permissions: Permissions }) {
  const { lecture, apercu, prete } = useMoteur(
    useShallow((s) => ({
      lecture: s.platines[voie].lecture,
      apercu: s.platines[voie].apercuCue,
      prete: s.platines[voie].etat === 'prete',
    })),
  );
  const montrerCue = permissions[voie].has('cue');
  const montrerLecture = permissions[voie].has('lecture');
  if (!montrerCue && !montrerLecture) return null;
  const joue = lecture && !apercu;
  return (
    <div className={cn('grid gap-2', montrerCue && montrerLecture ? 'grid-cols-2' : 'grid-cols-1')}>
      {montrerCue && (
        <BoutonMaintenu
          variant="secondary"
          size="lg"
          disabled={!prete || !permis(permissions, voie, 'cue')}
          appui={() => moteur.cueAppui(voie)}
          relache={() => moteur.cueRelache(voie)}
          aria-label={`Cue de ${voie}`}
          data-testid={`cue-${voie}`}
        >
          Cue
        </BoutonMaintenu>
      )}
      {montrerLecture && (
        <Button
          type="button"
          size="lg"
          disabled={!prete || !permis(permissions, voie, 'lecture')}
          onClick={() => moteur.basculerLecture(voie)}
          aria-label={joue ? `Pause de ${voie}` : `Lecture de ${voie}`}
          data-testid={`lecture-${voie}`}
          data-etat={joue ? 'lecture' : 'arret'}
        >
          {joue ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {joue ? 'Pause' : 'Lecture'}
        </Button>
      )}
    </div>
  );
}

// --- Plus ----------------------------------------------------------------------------------------------------------------

function PlusDeCommandes({ voie, permissions }: { voie: Voie; permissions: Permissions }) {
  const [ouvert, setOuvert] = useState(false);
  const p = useMoteur(
    useShallow((s) => ({
      taille: s.platines[voie].tailleBoucle,
      boucle: s.platines[voie].boucle,
      plage: s.platines[voie].plagePitch,
      quantize: s.platines[voie].quantize,
      raisonQ: s.platines[voie].restrictions.quantize,
    })),
  );
  const m = (c: Commande) => permissions[voie].has(c);
  const ok = (c: Commande) => permis(permissions, voie, c);
  if (!m('boucles') && !m('saut') && !m('pitch') && !m('quantize')) return null;
  const idZone = `plus-${voie}`;
  return (
    <div className="border-t pt-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-full justify-between"
        aria-expanded={ouvert}
        aria-controls={idZone}
        onClick={() => setOuvert((o) => !o)}
      >
        Plus de commandes pour {voie}
        <ChevronDown aria-hidden="true" className={cn('transition-transform', ouvert && 'rotate-180')} />
      </Button>
      <div id={idZone} hidden={!ouvert} className="flex flex-col gap-3 pt-2">
        {m('boucles') && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-xs text-muted-foreground">Boucle automatique (temps)</legend>
            <div className="grid grid-cols-4 gap-1.5">
              {TAILLES_BOUCLE.filter((t) => t >= 1).map((t) => (
                <Bascule
                  key={t}
                  actif={!!p.boucle && Math.abs(p.boucle.longueur - t) < 1e-6}
                  disabled={!ok('boucles')}
                  onClick={() => moteur.boucle(voie, t)}
                  label={`Boucle de ${t} temps sur ${voie}`}
                >
                  {t}
                </Bascule>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <Button type="button" variant="outline" size="sm" disabled={!ok('boucles')} onClick={() => moteur.diviserBoucle(voie)}>
                <span aria-hidden="true">÷{ESPACE_INSECABLE}2</span>
                <span className="sr-only">Diviser la boucle de {voie} par 2</span>
              </Button>
              <Button type="button" variant="outline" size="sm" disabled={!ok('boucles')} onClick={() => moteur.doublerBoucle(voie)}>
                <span aria-hidden="true">×{ESPACE_INSECABLE}2</span>
                <span className="sr-only">Doubler la boucle de {voie}</span>
              </Button>
              <Button type="button" variant="outline" size="sm" disabled={!ok('boucles') || !p.boucle} onClick={() => moteur.sortirBoucle(voie)}>
                Sortir
              </Button>
            </div>
          </fieldset>
        )}
        {m('saut') && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-xs text-muted-foreground">Sauter</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  [-1, '−1 temps', 'Reculer d’un temps'],
                  [-4, '−1 mes.', 'Reculer d’une mesure'],
                  [-32, '−1 phr.', 'Reculer d’une phrase'],
                  [1, '+1 temps', 'Avancer d’un temps'],
                  [4, '+1 mes.', 'Avancer d’une mesure'],
                  [32, '+1 phr.', 'Avancer d’une phrase'],
                ] as const
              ).map(([n, court, long]) => (
                <Button
                  key={n}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-w-0 px-1"
                  disabled={!ok('saut')}
                  onClick={() => moteur.sauter(voie, n)}
                >
                  <span aria-hidden="true">{court}</span>
                  <span className="sr-only">
                    {long} sur {voie}
                  </span>
                </Button>
              ))}
            </div>
          </fieldset>
        )}
        {m('pitch') && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-xs text-muted-foreground">Plage du pitch</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {PLAGES_PITCH.map((pl: PlagePitch) => (
                <Bascule
                  key={pl}
                  actif={p.plage === pl}
                  disabled={!ok('pitch')}
                  onClick={() => moteur.plagePitch(voie, pl)}
                  label={`Plage du pitch de ${voie}\u00a0: ±${pl}\u00a0%`}
                >
                  ±{pl}
                  {ESPACE_INSECABLE}%
                </Bascule>
              ))}
            </div>
          </fieldset>
        )}
        {m('quantize') && (
          <div className="flex flex-col gap-1">
            <Bascule
              actif={p.quantize}
              disabled={!ok('quantize') || !!p.raisonQ}
              onClick={() => moteur.quantize(voie, !p.quantize)}
              label={`Quantize de ${voie}`}
            >
              Quantize
            </Bascule>
            {p.raisonQ && <Raison>{p.raisonQ}</Raison>}
          </div>
        )}
      </div>
    </div>
  );
}

// --- Platine ----------------------------------------------------------------------------------------------------------

export interface PropsPlatine {
  voie: Voie;
  permissions: Permissions;
  aides: AidesVisuelles;
  notation: Notation;
  /** Bureau : tout dans la carte ; onglet (téléphone) : pitch et nudge sont dans la barre fixe. */
  mode: 'bureau' | 'onglet';
  /** Pitch à pas grossier : seulement les boutons − et + (« Garder le calage »). */
  pitchBoutonsSeulement?: boolean;
  onCharger?: () => void;
  /** Contenu ajouté avant Cue et lecture (mixette rapide du téléphone). */
  enPlus?: ReactNode;
  className?: string;
}

export function Platine({ voie, permissions, aides, notation, mode, pitchBoutonsSeulement, onCharger, enPlus, className }: PropsPlatine) {
  const a = permissions[voie];
  const restrictionSync = useMoteur((s) => s.platines[voie].restrictions.sync);
  const interrupteurs = a.has('sync') || a.has('keyLock') || a.has('boucles') || (!!restrictionSync && a.has('pitch'));
  const aucuneCommande = !['lecture', 'cue', 'hotCues', 'pitch', 'nudge', 'sync', 'keyLock', 'boucles', 'saut', 'quantize'].some((c) => a.has(c as Commande));
  return (
    <section aria-label={`Platine ${voie}`} className={cn('flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm sm:p-4', className)}>
      <EnTete voie={voie} aides={aides} notation={notation} onCharger={onCharger} />
      {aides.compteurPhrase ? <Position voie={voie} /> : <p className="text-xs text-muted-foreground">Compteur de phrase masqué</p>}
      {aides.formesOnde && <VueEnsemble voie={voie} permisDeplacer={permis(permissions, voie, 'lecture') || permis(permissions, voie, 'cue')} />}
      {aucuneCommande && <p className="text-sm text-muted-foreground">Platine {voie}&nbsp;: rien à régler ici, écoutez-la.</p>}
      {a.has('hotCues') && <Pads voie={voie} actif={permis(permissions, voie, 'hotCues')} />}
      {interrupteurs && <Interrupteurs voie={voie} permissions={permissions} />}
      {mode === 'bureau' && a.has('pitch') && <Pitch voie={voie} actif={permis(permissions, voie, 'pitch')} boutonsSeulement={pitchBoutonsSeulement} />}
      {mode === 'bureau' && a.has('nudge') && <Nudge voie={voie} actif={permis(permissions, voie, 'nudge')} />}
      {enPlus}
      <div className="mt-auto flex flex-col gap-3">
        <Transport voie={voie} permissions={permissions} />
        <PlusDeCommandes voie={voie} permissions={permissions} />
      </div>
    </section>
  );
}
