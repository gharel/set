// Clavier des platines (spec 003) : les touches de Serato DJ et du préréglage « Performance 2 » de rekordbox
// (docs/LOGICIELS.md § B8), plus les touches propres à Set. Aucun raccourci quand un champ de saisie a le focus.
// « ? » ouvre la liste, avec l’équivalent de chaque touche dans les deux logiciels.
import { useEffect, useRef } from 'react';
import { moteur, useMoteur } from '@/audio';
import { RACCOURCIS } from '@/contenu/raccourcis';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Commande } from '@/domaine/exercices';
import type { Voie } from '@/domaine/types';
import { permis, type Permissions } from './commun';

/** Tailles des boucles Alt + 1 à 5 (A) et Alt + 6 à 0 (B), en temps. */
const BOUCLES_CLAVIER = [1, 2, 4, 8, 16];

export interface OptionsClavier {
  permissions: Permissions;
  /** Faux : aucun raccourci (dialogue ouvert, essai fini). */
  actif?: boolean;
  onAide: () => void;
  /** Maj + ← / → : charger une piste sur A / B. */
  onCharger?: (voie: Voie) => void;
}

type Maintien = { type: 'cue' | 'nudge'; voie: Voie };

const MAINTIENS: Record<string, Maintien> = {
  i: { type: 'cue', voie: 'A' },
  c: { type: 'cue', voie: 'A' },
  k: { type: 'cue', voie: 'B' },
  n: { type: 'cue', voie: 'B' },
  t: { type: 'nudge', voie: 'A' },
  y: { type: 'nudge', voie: 'A' },
  g: { type: 'nudge', voie: 'B' },
  h: { type: 'nudge', voie: 'B' },
};
const SENS_NUDGE: Record<string, number> = { t: -1, y: 1, g: -1, h: 1 };
const PITCH: Record<string, [Voie, number]> = {
  e: ['A', -1],
  r: ['A', 1],
  d: ['B', -1],
  f: ['B', 1],
};
const LECTURE: Record<string, Voie> = { w: 'A', s: 'B' };

function champDeSaisie(cible: EventTarget | null): boolean {
  if (!(cible instanceof Element)) return false;
  if (cible.closest('[role="dialog"], [role="alertdialog"]')) return true;
  if (cible instanceof HTMLInputElement) return cible.type !== 'range' && cible.type !== 'checkbox' && cible.type !== 'radio' && cible.type !== 'button';
  return cible instanceof HTMLTextAreaElement || cible instanceof HTMLSelectElement || (cible instanceof HTMLElement && cible.isContentEditable);
}

function surCurseur(cible: EventTarget | null): boolean {
  return cible instanceof Element && !!cible.closest('input[type="range"], [role="slider"]');
}

/** Raccourcis clavier des platines, tant que le composant est monté. */
export function useClavier({ permissions, actif = true, onAide, onCharger }: OptionsClavier) {
  const options = useRef({ permissions, onAide, onCharger });
  useEffect(() => {
    options.current = { permissions, onAide, onCharger };
  }, [permissions, onAide, onCharger]);

  useEffect(() => {
    if (!actif) return;
    const tenus = new Map<string, Maintien>();
    const ok = (voie: Voie, c: Commande) => permis(options.current.permissions, voie, c);
    const relacher = (cle: string) => {
      const m = tenus.get(cle);
      if (!m) return;
      tenus.delete(cle);
      if (m.type === 'cue') moteur.cueRelache(m.voie);
      else if (![...tenus.values()].some((x) => x.type === 'nudge' && x.voie === m.voie)) moteur.nudge(m.voie, 0);
    };

    const bas = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || champDeSaisie(e.target)) return;
      const p = options.current.permissions;
      const cle = e.key.toLowerCase();
      if (e.key === '?') {
        e.preventDefault();
        options.current.onAide();
        return;
      }
      if (e.key === 'F5' || e.key === 'F10') {
        // F5 rechargerait la page : la touche sert au key lock, comme dans les logiciels.
        e.preventDefault();
        const voie: Voie = e.key === 'F5' ? 'A' : 'B';
        if (!e.repeat && ok(voie, 'keyLock')) moteur.keylock(voie, !useMoteur.getState().platines[voie].keylock);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.shiftKey) {
          if (options.current.onCharger) {
            e.preventDefault();
            options.current.onCharger(e.key === 'ArrowLeft' ? 'A' : 'B');
          }
          return;
        }
        if (surCurseur(e.target) || !p.crossfader || p.verrouille) return;
        e.preventDefault();
        const pas = e.altKey ? 0.25 : 0.1;
        const x = moteur.etatMixette().crossfader;
        moteur.crossfader(Math.max(-1, Math.min(1, Math.round((x + (e.key === 'ArrowLeft' ? -pas : pas)) * 100) / 100)));
        return;
      }
      const chiffre = /^Digit(\d)$/.exec(e.code)?.[1];
      if (chiffre !== undefined) {
        const n = Number(chiffre);
        if (e.altKey) {
          e.preventDefault();
          if (e.repeat) return;
          const voie: Voie = n >= 1 && n <= 5 ? 'A' : 'B';
          const rang = voie === 'A' ? n - 1 : n === 0 ? 4 : n - 6;
          if (ok(voie, 'boucles')) moteur.boucle(voie, BOUCLES_CLAVIER[rang]);
          return;
        }
        if (e.shiftKey || e.repeat) return;
        if (n >= 1 && n <= 4 && ok('A', 'hotCues')) {
          e.preventDefault();
          moteur.hotCue('A', n - 1);
        } else if (n >= 6 && n <= 9 && ok('B', 'hotCues')) {
          e.preventDefault();
          moteur.hotCue('B', n - 6);
        }
        return;
      }
      if (e.altKey || e.shiftKey) return;
      if (cle in LECTURE) {
        const voie = LECTURE[cle];
        if (!e.repeat && ok(voie, 'lecture')) {
          e.preventDefault();
          moteur.basculerLecture(voie);
        }
        return;
      }
      if (cle in PITCH) {
        const [voie, sens] = PITCH[cle];
        if (ok(voie, 'pitch')) {
          e.preventDefault();
          moteur.pitchPas(voie, sens);
        }
        return;
      }
      const m = MAINTIENS[cle];
      if (m) {
        if (e.repeat || tenus.has(cle)) return;
        if (!ok(m.voie, m.type === 'cue' ? 'cue' : 'nudge')) return;
        e.preventDefault();
        tenus.set(cle, m);
        if (m.type === 'cue') moteur.cueAppui(m.voie);
        else moteur.nudge(m.voie, SENS_NUDGE[cle]);
      }
    };
    const haut = (e: KeyboardEvent) => relacher(e.key.toLowerCase());
    const toutRelacher = () => [...tenus.keys()].forEach(relacher);
    window.addEventListener('keydown', bas);
    window.addEventListener('keyup', haut);
    window.addEventListener('blur', toutRelacher);
    return () => {
      window.removeEventListener('keydown', bas);
      window.removeEventListener('keyup', haut);
      window.removeEventListener('blur', toutRelacher);
      toutRelacher();
    };
  }, [actif]);
}

/** Liste des raccourcis (touche « ? »). */
export function AideClavier({ ouvert, onOuvert }: { ouvert: boolean; onOuvert: (o: boolean) => void }) {
  return (
    <Dialog open={ouvert} onOpenChange={onOuvert}>
      <DialogContent showCloseButton={false} className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Raccourcis clavier</DialogTitle>
          <DialogDescription>
            Les mêmes touches que dans Serato DJ et dans le préréglage «&nbsp;Performance 2&nbsp;» de rekordbox, quand elles existent. Aucun raccourci ne marche
            pendant une saisie.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col divide-y text-sm">
          {RACCOURCIS.map((r) => (
            <li key={r.action} className="flex flex-col gap-1 py-2.5">
              <p className="font-medium">{r.action}</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[13px]">
                <dt className="text-muted-foreground">Set</dt>
                <dd className="font-medium">{r.set}</dd>
                {r.serato && (
                  <>
                    <dt className="text-muted-foreground">Serato DJ</dt>
                    <dd>{r.serato}</dd>
                  </>
                )}
                {r.rekordboxP2 && (
                  <>
                    <dt className="text-muted-foreground">rekordbox, Performance 2</dt>
                    <dd>{r.rekordboxP2}</dd>
                  </>
                )}
                {r.rekordboxP1 && (
                  <>
                    <dt className="text-muted-foreground">rekordbox, Performance 1</dt>
                    <dd>{r.rekordboxP1}</dd>
                  </>
                )}
              </dl>
            </li>
          ))}
          <li className="flex flex-col gap-1 py-2.5">
            <p className="font-medium">Afficher cette liste</p>
            <p className="text-[13px]">?</p>
          </li>
        </ul>
        <p className="text-xs text-muted-foreground">
          Sources&nbsp;: liste officielle des raccourcis du blog Serato (2020, clavier américain)&nbsp;; PDF officiel des raccourcis de rekordbox 7.0.5. Une
          case absente n’est pas documentée.
        </p>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Fermer
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
