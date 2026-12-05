// VU-mètre (spec 003) : vert, orange au-dessus de −6 dB, rouge au-dessus de 0 dB ; texte de remplacement
// (« Voie A : −8 dB ») et repère « rouge » écrit, pour ne rien dire par la seule couleur.
import { useMoteur } from '@/audio';
import type { Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { texteNiveau } from './commun';

const SEGMENTS = 14;
/** Plage affichée : −36 à +3 dB. */
const BAS = -36;
const HAUT = 3;

function allumes(db: number): number {
  if (!Number.isFinite(db) || db <= BAS) return 0;
  return Math.max(0, Math.min(SEGMENTS, Math.round(((db - BAS) / (HAUT - BAS)) * SEGMENTS)));
}

/** Seuil de chaque segment (dB au bas du segment). */
const seuil = (i: number) => BAS + (i / SEGMENTS) * (HAUT - BAS);

export function VuMetre({ nom, db, masque = false, className }: { nom: string; db: number; masque?: boolean; className?: string }) {
  if (masque) {
    return (
      <div role="img" aria-label={`${nom}\u00a0: VU-mètre masqué`} className={cn('flex h-[104px] w-2 flex-col-reverse gap-0.5', className)}>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span key={i} className="h-[5px] rounded-[1px] border border-dashed border-input" />
        ))}
      </div>
    );
  }
  const n = allumes(db);
  return (
    <div
      role="img"
      aria-label={`${nom}\u00a0: ${texteNiveau(db)}${db > 0 ? ', dans le rouge' : ''}`}
      className={cn('flex h-[104px] w-2 flex-col-reverse gap-0.5', className)}
    >
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const s = seuil(i);
        return (
          <span key={i} className={cn('h-[5px] rounded-[1px]', i >= n ? 'bg-muted' : s >= 0 ? 'bg-destructive' : s >= -6 ? 'bg-warning' : 'bg-success')} />
        );
      })}
    </div>
  );
}

/** VU-mètre d’une voie, branché sur le moteur (crête avant fader). */
export function VuVoie({ voie, masque }: { voie: Voie; masque?: boolean }) {
  const db = useMoteur((s) => s.platines[voie].niveau.creteDb);
  return <VuMetre nom={`Voie ${voie}`} db={db} masque={masque} />;
}

/** VU-mètre du master (avant limiteur), avec le mot « rouge » écrit quand il sature. */
export function VuMaster({ masque }: { masque?: boolean }) {
  const db = useMoteur((s) => s.mixette.niveauMaster.creteDb);
  return (
    <div className="flex flex-col items-center gap-1">
      <VuMetre nom="Master" db={db} masque={masque} />
      <span className={cn('text-[11px] font-medium', db > 0 && !masque ? 'text-destructive' : 'text-muted-foreground')}>
        {db > 0 && !masque ? 'Rouge' : 'Master'}
      </span>
    </div>
  );
}
