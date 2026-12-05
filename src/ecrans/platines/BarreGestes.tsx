// Barre fixe du téléphone (spec 003) : gestes de calage de la platine choisie (pitch, nudge) et crossfader, toujours
// sous le pouce. Au-dessus des onglets de la coque, ou tout en bas en plein écran (exercice).
import { useEffect, useRef, useState } from 'react';
import type { Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { permis, type Permissions } from './commun';
import { Crossfader } from './Mixette';
import { Nudge, Pitch } from './Platine';

export interface PropsBarreGestes {
  voie: Voie;
  permissions: Permissions;
  /** « coque » : au-dessus des onglets du bas ; « plein » : en bas de l’écran. */
  position: 'coque' | 'plein';
  pitchBoutonsSeulement?: boolean;
}

export function BarreGestes({ voie, permissions, position, pitchBoutonsSeulement }: PropsBarreGestes) {
  const barre = useRef<HTMLDivElement>(null);
  const [hauteur, setHauteur] = useState(0);
  const pitch = permissions[voie].has('pitch');
  const nudge = permissions[voie].has('nudge');
  const xf = permissions.crossfader;
  const vide = !pitch && !nudge && !xf;

  useEffect(() => {
    const el = barre.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHauteur(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [vide]);

  if (vide) return null;
  return (
    <>
      <div aria-hidden="true" style={{ height: hauteur }} />
      <div
        ref={barre}
        role="group"
        aria-label={`Gestes de calage de la platine ${voie} et crossfader`}
        className={cn(
          'fixed inset-x-0 z-20 flex flex-col gap-1.5 border-t bg-card px-3 pt-2 pb-3 shadow-sm',
          position === 'coque' ? 'bottom-[calc(4rem+env(safe-area-inset-bottom))]' : 'bottom-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]',
        )}
      >
        {pitch && <Pitch voie={voie} actif={permis(permissions, voie, 'pitch')} boutonsSeulement={pitchBoutonsSeulement} compact />}
        {nudge && <Nudge voie={voie} actif={permis(permissions, voie, 'nudge')} />}
        {xf && <Crossfader actif={!permissions.verrouille} />}
      </div>
    </>
  );
}
