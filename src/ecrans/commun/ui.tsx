// Briques communes des écrans (perso/design.md, maquette/set.css) : en-tête d’écran, carte, étiquette douce, jauge,
// numéro d’étape, lettre de platine, ligne de liste. Tout en jetons du socle : clair et sombre sans autre réglage.
import { useId, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import type { Verdict, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';

/** En-tête d’un écran : un seul h1, sous-titre atténué, lien de retour facultatif (écrans hors onglets), actions. */
export function EnTete({
  titre,
  sousTitre,
  retour,
  actions,
  className,
}: {
  titre: ReactNode;
  sousTitre?: ReactNode;
  retour?: { vers: string; libelle: string };
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('flex flex-col gap-1', className)}>
      {retour && (
        <Link
          to={retour.vers}
          className="-ml-2 inline-flex h-9 w-fit items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:h-11"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {retour.libelle}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <h1 className="min-w-0 break-words">{titre}</h1>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {sousTitre && <p className="text-sm text-muted-foreground">{sousTitre}</p>}
    </header>
  );
}

/** Carte de section (rayon 14 px, marge 16 px puis 24 px dès 640 px), titre en h2 de 16 px. */
export function Carte({
  titre,
  surtitre,
  action,
  children,
  className,
  id,
  titreNiveau = 2,
}: {
  titre?: ReactNode;
  surtitre?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
  /** Niveau du titre (2 par défaut, 3 dans une section déjà titrée). */
  titreNiveau?: 2 | 3;
}) {
  const idTitre = useId();
  const Titre = titreNiveau === 2 ? 'h2' : 'h3';
  return (
    <section
      id={id}
      aria-labelledby={titre ? idTitre : undefined}
      className={cn('flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6', className)}
    >
      {(titre || action) && (
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            {surtitre && <p className="text-xs text-muted-foreground">{surtitre}</p>}
            {titre && (
              <Titre id={idTitre} className="text-base leading-snug font-semibold">
                {titre}
              </Titre>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export type Ton = 'neutre' | 'marque' | 'succes' | 'attention' | 'danger';

const TONS: Record<Ton, string> = {
  neutre: 'bg-secondary text-secondary-foreground',
  marque: 'bg-primary-soft text-primary',
  succes: 'bg-success-soft text-success',
  attention: 'bg-warning-soft text-warning',
  danger: 'bg-destructive-soft text-destructive',
};

/** Étiquette d’état en teinte douce (rayon 12 px, jamais 999px), toujours avec un mot. */
export function Etiquette({ ton = 'neutre', children, className }: { ton?: Ton; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit max-w-full shrink-0 items-center gap-1 rounded-[12px] px-2 py-0.5 text-xs font-medium [&>svg]:size-3',
        TONS[ton],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const TON_VERDICT: Record<Verdict, Ton> = { reussi: 'succes', presque: 'attention', retravailler: 'danger' };

/** Jauge de progression (8 px, couleur de marque), nommée pour les lecteurs d’écran. */
export function Jauge({ valeur, max, libelle, className }: { valeur: number; max: number; libelle: string; className?: string }) {
  const part = max > 0 ? Math.min(1, Math.max(0, valeur / max)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={valeur}
      className={cn('h-2 overflow-hidden rounded-[4px] bg-muted', className)}
    >
      <span className="block h-full rounded-[4px] bg-primary" style={{ width: `${part * 100}%` }} />
    </div>
  );
}

/** Numéro d’étape dans un carré arrondi (26 px). */
export function Numero({ children, marque = false, className }: { children: ReactNode; marque?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-grid size-[26px] shrink-0 place-items-center rounded-md text-xs font-semibold tabular-nums',
        marque ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Lettre de platine sur sa couleur de données (A bleue, B orange) : la couleur n’est jamais seule. */
export function LettrePlatine({ voie, className }: { voie: Voie; className?: string }) {
  return (
    <span
      className={cn(
        'inline-grid size-6 shrink-0 place-items-center rounded-md text-[13px] leading-none font-semibold text-background',
        voie === 'A' ? 'bg-platine-a' : 'bg-platine-b',
        className,
      )}
    >
      {voie}
    </span>
  );
}

/** Liste à lignes séparées par un filet (maquette : `.liste` et `.ligne`). */
export function Liste({ children, className, ordonnee = false }: { children: ReactNode; className?: string; ordonnee?: boolean }) {
  const Balise = ordonnee ? 'ol' : 'ul';
  return <Balise className={cn('flex flex-col', className)}>{children}</Balise>;
}

/** Ligne de liste : icône ou numéro, titre et sous-titre, élément à droite. Lien si `vers` est donné. */
export function Ligne({
  debut,
  titre,
  sous,
  fin,
  vers,
  className,
}: {
  debut?: ReactNode;
  titre: ReactNode;
  sous?: ReactNode;
  fin?: ReactNode;
  vers?: string;
  className?: string;
}) {
  const contenu = (
    <>
      {debut}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm leading-snug font-medium break-words">{titre}</span>
        {sous && <span className="text-xs text-muted-foreground">{sous}</span>}
      </span>
      {fin}
    </>
  );
  return (
    <li className={cn('border-b last:border-b-0', className)}>
      {vers ? (
        <Link to={vers} className="-mx-2 flex min-h-13 items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
          {contenu}
        </Link>
      ) : (
        <div className="flex min-h-13 items-center gap-3 py-2">{contenu}</div>
      )}
    </li>
  );
}

/** Encart doux de la couleur de marque (maquette : `.encart`). */
export function Encart({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-lg bg-primary-soft px-3 py-2.5 text-sm', className)}>{children}</div>;
}

/** Note atténuée sous un bloc. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-xs text-muted-foreground', className)}>{children}</p>;
}

/** Valeur chiffrée mise en avant (maquette : `.mesure`). */
export function Mesure({ valeur, nom, className }: { valeur: ReactNode; nom: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5 rounded-lg bg-muted p-3', className)}>
      <span className="text-[22px] leading-tight font-semibold tracking-tight tabular-nums">{valeur}</span>
      <span className="text-xs text-muted-foreground">{nom}</span>
    </div>
  );
}
