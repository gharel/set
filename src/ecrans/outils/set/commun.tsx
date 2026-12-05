// Petites pièces partagées par les écrans du set : description d’un morceau, pastille d’enchaînement, confirmation.
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Morceau, SetPrepare } from '@/donnees/db';
import { formaterTexte } from '@/domaine/harmonie';
import { avecUnite, duree, fr, minutage, quantite } from '@/domaine/format';
import { dureeTotale, LIBELLES_COURBE, LIBELLES_PASTILLE, type Enchainement, type Pastille } from '@/domaine/set';
import type { Notation } from '@/domaine/types';
import { Etiquette, type Ton } from '@/ecrans/commun/ui';

export const TON_PASTILLE: Record<Pastille, Ton> = { facile: 'succes', attention: 'attention', risque: 'danger' };

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Artiste · 124 BPM · 8A · énergie 4 · 6:12 ». */
export function detailMorceau(m: Morceau, notation: Notation): string {
  const parties = [
    m.artiste,
    m.bpm > 0 ? avecUnite(m.bpm, 'BPM', 2, { sansZerosInutiles: true }) : 'BPM inconnu',
    m.tonalite ? formaterTexte(m.tonalite, notation) || m.tonalite : 'tonalité inconnue',
    fr(`énergie ${m.energie}`),
    m.dureeS > 0 ? minutage(m.dureeS) : '',
  ].filter(Boolean);
  return parties.join(' · ');
}

/** « 6 morceaux · 38 min · courbe : montée ». */
export function resumeSet(set: Pick<SetPrepare, 'morceaux' | 'courbe'>): string {
  const total = dureeTotale(set.morceaux);
  return fr(
    [quantite(set.morceaux.length, 'morceau', 'morceaux'), total > 0 ? duree(Math.max(60, Math.round(total / 60) * 60)) : '', `courbe : ${LIBELLES_COURBE[set.courbe].toLowerCase()}`]
      .filter(Boolean)
      .join(' · '),
  );
}

export function PastilleEnchainement({ e }: { e: Enchainement }) {
  return (
    <p className="py-1 text-xs leading-5 text-muted-foreground">
      <Etiquette ton={TON_PASTILLE[e.pastille]} className="mr-2 align-middle">
        {majuscule(LIBELLES_PASTILLE[e.pastille])}
      </Etiquette>
      {e.explication}
    </p>
  );
}

/** Dialogue de confirmation d’une action destructive. */
export function Confirmer({
  ouvert,
  onOuvert,
  titre,
  description,
  action,
  onConfirmer,
}: {
  ouvert: boolean;
  onOuvert: (o: boolean) => void;
  titre: string;
  description: ReactNode;
  action: string;
  onConfirmer: () => void;
}) {
  return (
    <Dialog open={ouvert} onOpenChange={onOuvert}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOuvert(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirmer();
              onOuvert(false);
            }}
          >
            {action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Nom de fichier tiré du nom du set : « warm-up-de-vendredi ». */
export function nomDeFichier(nom: string): string {
  const s = nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'set';
}
