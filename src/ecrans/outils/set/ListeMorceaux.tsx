// Ordre des morceaux du set (spec 007) : glisser-déposer (souris, doigt et clavier, @dnd-kit), boutons monter et
// descendre, modifier, retirer ; entre deux morceaux, le contrôle de l’enchaînement.
import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, EllipsisVertical, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { Morceau } from '@/donnees/db';
import { fr, guillemets } from '@/domaine/format';
import type { Enchainement } from '@/domaine/set';
import type { Notation } from '@/domaine/types';
import { Numero } from '@/ecrans/commun/ui';
import { cn } from '@/lib/utils';
import { detailMorceau, PastilleEnchainement } from './commun';

/** Identifiants stables tirés du contenu (titre, artiste, BPM, tonalité), avec un rang pour les doublons. */
export function identifiants(morceaux: readonly Morceau[]): string[] {
  const vus = new Map<string, number>();
  return morceaux.map((m) => {
    const base = `${m.titre}|${m.artiste}|${m.bpm}|${m.tonalite}|${m.emplacement ?? ''}`;
    const n = vus.get(base) ?? 0;
    vus.set(base, n + 1);
    return `${base}#${n}`;
  });
}

interface PropsLigne {
  id: string;
  index: number;
  total: number;
  morceau: Morceau;
  avant: Enchainement | null;
  notation: Notation;
  glisse: boolean;
  onDeplacer: (de: number, vers: number) => void;
  onModifier: (index: number) => void;
  onRetirer: (index: number) => void;
}

function LigneMorceau({ id, index, total, morceau, avant, notation, glisse, onDeplacer, onModifier, onRetirer }: PropsLigne) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const nom = guillemets(morceau.titre);
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('relative bg-card', isDragging && 'z-10 rounded-lg shadow-sm ring-1 ring-ring')}
    >
      {avant && !glisse && (
        <div className="pl-[66px] pointer-coarse:pl-[78px]">
          <PastilleEnchainement e={avant} />
        </div>
      )}
      <div className="flex items-center gap-2 py-1.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={fr(`Déplacer ${nom}`)}
          aria-roledescription="élément déplaçable"
          className="inline-grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing pointer-coarse:size-11"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <Numero>{index + 1}</Numero>
        <div className="flex min-w-0 flex-1 flex-col">
          <span data-titre className="text-sm leading-snug font-medium break-words">{morceau.titre}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{detailMorceau(morceau, notation)}</span>
        </div>
        <div className="ml-auto hidden shrink-0 items-center sm:flex">
          <Button variant="ghost" size="icon-sm" aria-label={fr(`Monter ${nom}`)} disabled={index === 0} onClick={() => onDeplacer(index, index - 1)}>
            <ArrowUp aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={fr(`Descendre ${nom}`)}
            disabled={index === total - 1}
            onClick={() => onDeplacer(index, index + 1)}
          >
            <ArrowDown aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={fr(`Modifier ${nom}`)} onClick={() => onModifier(index)}>
            <Pencil aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={fr(`Retirer ${nom}`)} onClick={() => onRetirer(index)}>
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
        {/* Écran étroit : les quatre actions dans un menu, pour garder chaque morceau sur une ligne. */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="ml-auto shrink-0 sm:hidden" aria-label={fr(`Actions pour ${nom}`)}>
              <EllipsisVertical aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="pointer-coarse:min-h-11" disabled={index === 0} onSelect={() => onDeplacer(index, index - 1)}>
              <ArrowUp aria-hidden="true" />
              Monter
            </DropdownMenuItem>
            <DropdownMenuItem className="pointer-coarse:min-h-11" disabled={index === total - 1} onSelect={() => onDeplacer(index, index + 1)}>
              <ArrowDown aria-hidden="true" />
              Descendre
            </DropdownMenuItem>
            <DropdownMenuItem className="pointer-coarse:min-h-11" onSelect={() => onModifier(index)}>
              <Pencil aria-hidden="true" />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem className="pointer-coarse:min-h-11" variant="destructive" onSelect={() => onRetirer(index)}>
              <Trash2 aria-hidden="true" />
              Retirer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

export function ListeMorceaux({
  morceaux,
  enchainements,
  notation,
  onDeplacer,
  onModifier,
  onRetirer,
}: {
  morceaux: Morceau[];
  enchainements: Enchainement[];
  notation: Notation;
  onDeplacer: (de: number, vers: number) => void;
  onModifier: (index: number) => void;
  onRetirer: (index: number) => void;
}) {
  const [actif, setActif] = useState<UniqueIdentifier | null>(null);
  const ids = identifiants(morceaux);
  const capteurs = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const place = (id: UniqueIdentifier) => ids.indexOf(String(id)) + 1;
  const titre = (id: UniqueIdentifier) => guillemets(morceaux[ids.indexOf(String(id))]?.titre ?? '');
  const annonces: Announcements = {
    onDragStart: ({ active }) => fr(`${titre(active.id)} saisi, place ${place(active.id)} sur ${ids.length}.`),
    onDragOver: ({ active, over }) => (over ? fr(`${titre(active.id)} au-dessus de la place ${place(over.id)}.`) : fr(`${titre(active.id)} hors de la liste.`)),
    onDragEnd: ({ active, over }) => (over ? fr(`${titre(active.id)} posé à la place ${place(over.id)}.`) : fr(`${titre(active.id)} reposé.`)),
    onDragCancel: ({ active }) => fr(`Déplacement de ${titre(active.id)} annulé.`),
  };

  function fin(e: DragEndEvent) {
    setActif(null);
    if (!e.over || e.active.id === e.over.id) return;
    const de = ids.indexOf(String(e.active.id));
    const vers = ids.indexOf(String(e.over.id));
    if (de >= 0 && vers >= 0) onDeplacer(de, vers);
  }

  return (
    <DndContext
      sensors={capteurs}
      collisionDetection={closestCenter}
      onDragStart={(e) => setActif(e.active.id)}
      onDragCancel={() => setActif(null)}
      onDragEnd={fin}
      accessibility={{
        announcements: annonces,
        screenReaderInstructions: {
          draggable: fr(
            'Pour déplacer un morceau : Espace ou Entrée pour le saisir, flèches haut et bas pour le déplacer, Espace ou Entrée pour le poser, Échap pour annuler.',
          ),
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col">
          {morceaux.map((m, i) => (
            <LigneMorceau
              key={ids[i]}
              id={ids[i]}
              index={i}
              total={morceaux.length}
              morceau={m}
              avant={i > 0 ? (enchainements[i - 1] ?? null) : null}
              notation={notation}
              glisse={actif !== null}
              onDeplacer={onDeplacer}
              onModifier={onModifier}
              onRetirer={onRetirer}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
