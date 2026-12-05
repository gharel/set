// Briques partagées des écrans de platines (spec 003 et 004) : lettre de platine, mises en forme, crochets d’affichage,
// verrou de mise en veille de l’écran, bouton « Activer le son ».
import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { moteur, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import type { AidesVisuelles, Commande } from '@/domaine/exercices';
import { ESPACE_INSECABLE, MOINS, nombre } from '@/domaine/format';
import { formater } from '@/domaine/harmonie';
import type { Niveau, Notation, Tonalite, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';

export const LIBELLES_NIVEAU: Record<Niveau, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

/** Toutes les commandes d’une platine (mix libre). */
export const TOUTES_COMMANDES: readonly Commande[] = [
  'lecture',
  'cue',
  'hotCues',
  'pitch',
  'nudge',
  'sync',
  'keyLock',
  'quantize',
  'gain',
  'egaliseur',
  'filtre',
  'fader',
  'boucles',
  'saut',
  'preEcoute',
];

/** Commandes permises sur chaque platine et au crossfader ; `verrouille` grise tout (mesure en cours). */
export interface Permissions {
  A: ReadonlySet<Commande>;
  B: ReadonlySet<Commande>;
  crossfader: boolean;
  verrouille?: boolean;
}

export const TOUT_PERMIS: Permissions = {
  A: new Set(TOUTES_COMMANDES),
  B: new Set(TOUTES_COMMANDES),
  crossfader: true,
};

export function permissionsDe(c: { A: readonly Commande[]; B: readonly Commande[]; crossfader: boolean }, verrouille = false): Permissions {
  return {
    A: new Set(c.A),
    B: new Set(c.B),
    crossfader: c.crossfader,
    verrouille,
  };
}

/** La commande est-elle utilisable maintenant ? */
export function permis(p: Permissions, voie: Voie, commande: Commande): boolean {
  return !p.verrouille && p[voie].has(commande);
}

export const AIDES_TOUTES: AidesVisuelles = {
  formesOnde: true,
  grille: true,
  bpm: true,
  compteurPhrase: true,
  vuMetreA: true,
  vuMetreB: true,
};

/** Aides du mix libre : l’interrupteur masque formes d’onde, grille et BPM (spec 003). */
export function aidesMixLibre(actives: boolean): AidesVisuelles {
  return {
    ...AIDES_TOUTES,
    formesOnde: actives,
    grille: actives,
    bpm: actives,
  };
}

// --- Mises en forme ----------------------------------------------------------------------------------------------

/** BPM à deux décimales : « 124,40 ». */
export const texteBpm = (bpm: number) => nombre(bpm, 2);

/** Pitch en % signé : « +1,27 % », « 0,00 % ». */
export function textePitch(fraction: number, decimales = 2): string {
  return `${nombre(fraction * 100, decimales, { signe: true })}${ESPACE_INSECABLE}%`;
}

/** Décibels : « −8 dB », « coupé » sous le minimum. */
export function texteDb(db: number, decimales = 0): string {
  if (!Number.isFinite(db)) return 'coupé';
  return `${nombre(db, decimales, { signe: true })}${ESPACE_INSECABLE}dB`;
}

/** Niveau d’un VU-mètre : « −8 dB », « silence » sous −60 dB. */
export function texteNiveau(db: number): string {
  if (!Number.isFinite(db) || db <= -60) return 'silence';
  return `${nombre(db, 0)}${ESPACE_INSECABLE}dB`;
}

/** Tonalité dans la notation choisie. */
export function texteTonalite(t: Tonalite | null, notation: Notation): string {
  return t ? formater(t, notation) : '';
}

/** Décalage entre A et B, positif = B en retard (convention du moteur) : « B en retard de 14 ms ». */
export function texteDecalage(ms: number): string {
  const v = Math.round(Math.abs(ms));
  if (v === 0) return 'décalage 0 ms';
  return `B en ${ms > 0 ? 'retard' : 'avance'} de ${v}${ESPACE_INSECABLE}ms`;
}

export { MOINS };

// --- Composants ----------------------------------------------------------------------------------------------------

/** Lettre de la platine, dans sa couleur (toujours avec la lettre, jamais la couleur seule). */
export function Lettre({ voie, petite = false, className }: { voie: Voie; petite?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-md font-semibold text-background',
        petite ? 'size-[18px] text-[11px]' : 'size-6 text-[13px]',
        voie === 'A' ? 'bg-platine-a' : 'bg-platine-b',
        className,
      )}
    >
      {voie}
    </span>
  );
}

/** Texte de raison d’une restriction (« Sync est interdit : calez à l’oreille »). */
export function Raison({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

// --- Crochets ------------------------------------------------------------------------------------------------------

function abonnerMedia(requete: string) {
  return (rappel: () => void) => {
    if (typeof matchMedia !== 'function') return () => undefined;
    const m = matchMedia(requete);
    m.addEventListener('change', rappel);
    return () => m.removeEventListener('change', rappel);
  };
}

/** Vrai tant que la requête média est vraie. */
export function useMedia(requete: string): boolean {
  const abonner = useMemo(() => abonnerMedia(requete), [requete]);
  return useSyncExternalStore(
    abonner,
    () => (typeof matchMedia === 'function' ? matchMedia(requete).matches : false),
    () => false,
  );
}

/** Disposition « bureau » : dès 900 px, et en paysage (spec 003). */
export const REQUETE_BUREAU = '(min-width: 900px), (orientation: landscape) and (min-width: 600px)';

export function useBureau(): boolean {
  return useMedia(REQUETE_BUREAU);
}

export function useMouvementReduit(): boolean {
  return useMedia('(prefers-reduced-motion: reduce)');
}

/** Garde l’écran allumé (Screen Wake Lock) tant que `actif` est vrai, quand le navigateur le permet. */
export function useEcranAllume(actif: boolean) {
  useEffect(() => {
    if (!actif || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let verrou: WakeLockSentinel | null = null;
    let fini = false;
    const demander = async () => {
      try {
        const v = await navigator.wakeLock.request('screen');
        if (fini) void v.release();
        else verrou = v;
      } catch {
        // Refusé (économie d’énergie, onglet caché) : l’écran suivra son réglage habituel.
      }
    };
    void demander();
    const visibilite = () => {
      if (document.visibilityState === 'visible' && !fini) void demander();
    };
    document.addEventListener('visibilitychange', visibilite);
    return () => {
      fini = true;
      document.removeEventListener('visibilitychange', visibilite);
      void verrou?.release().catch(() => undefined);
    };
  }, [actif]);
}

/** Bouton « Activer le son » tant que l’AudioContext n’existe pas ou dort (veille après 30 s de silence). */
export function ActiverSon({ className }: { className?: string }) {
  const audio = useMoteur((s) => s.audio);
  if (audio === 'actif') return null;
  return (
    <div role="status" className={cn('flex flex-wrap items-center gap-3 rounded-xl border bg-primary-soft p-3 text-sm', className)}>
      <p className="min-w-0 flex-1 basis-48">
        {audio === 'absent' ? 'Le navigateur attend un geste de votre part pour jouer du son.' : 'Le son est en veille après un moment de silence.'}
      </p>
      <Button type="button" size="sm" onClick={() => moteur.demarrerAudio()}>
        <Volume2 aria-hidden="true" />
        {audio === 'absent' ? 'Activer le son' : 'Réactiver le son'}
      </Button>
    </div>
  );
}
