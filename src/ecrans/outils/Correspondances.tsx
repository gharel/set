// Correspondances Serato DJ ↔ rekordbox (spec 005) : tableau cherchable « ce que c’est | Serato DJ | rekordbox »,
// en lignes empilées sur téléphone. Une case vide = non documenté, jamais deviné.
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CORRESPONDANCES } from '@/contenu/correspondances';
import type { Correspondance } from '@/contenu/types';
import { fr } from '@/domaine/format';
import { EnTete, Note } from '@/ecrans/commun/ui';
import { normaliser } from './saisie';

function correspond(c: Correspondance, recherche: string): boolean {
  if (!recherche) return true;
  const texte = normaliser([c.notion, c.serato, c.rekordbox, c.note, c.lecon && `lecon ${c.lecon}`].filter(Boolean).join(' '));
  return recherche
    .split(' ')
    .filter(Boolean)
    .every((mot) => texte.includes(mot));
}

function Valeur({ texte }: { texte?: string }) {
  return texte ? <span>{fr(texte)}</span> : <span className="text-muted-foreground">non documenté</span>;
}

export default function Correspondances() {
  const id = useId();
  const [recherche, setRecherche] = useState('');
  const r = normaliser(recherche);
  const lignes = CORRESPONDANCES.filter((c) => correspond(c, r));

  return (
    <div className="flex flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Correspondances Serato DJ et rekordbox"
        sousTitre="Le même geste sous deux noms. Versions vérifiées : Serato DJ Pro 5.2.0 et rekordbox 7.3.0."
      />
      <div className="flex max-w-md flex-col gap-2">
        <Label htmlFor={id}>Chercher un terme</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={id}
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="crate, master tempo, grille…"
            autoComplete="off"
            className="pl-9"
          />
        </div>
      </div>
      <p aria-live="polite" className="-mt-3 text-sm text-muted-foreground">
        {lignes.length === CORRESPONDANCES.length
          ? fr(`${lignes.length} correspondances`)
          : lignes.length === 0
            ? 'Aucune correspondance pour cette recherche.'
            : fr(`${lignes.length} correspondance${lignes.length > 1 ? 's' : ''} sur ${CORRESPONDANCES.length}`)}
      </p>

      {lignes.length > 0 && (
        <div className="rounded-xl border bg-card shadow-sm">
          <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 border-b px-4 py-2 text-xs font-medium text-muted-foreground md:grid">
            <span>Ce que c’est</span>
            <span>Serato DJ</span>
            <span>rekordbox</span>
          </div>
          <ul className="flex flex-col">
            {lignes.map((c) => (
              <li key={c.notion} className="border-b px-4 py-3 last:border-b-0">
                <div className="grid gap-x-4 gap-y-1.5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
                  <h2 className="text-sm leading-snug font-semibold">{fr(c.notion)}</h2>
                  <dl className="contents text-sm">
                    <div className="flex min-w-0 flex-wrap gap-x-1.5 max-md:text-sm">
                      <dt className="text-muted-foreground md:sr-only">{fr('Serato DJ :')}</dt>
                      <dd className="min-w-0 break-words">
                        <Valeur texte={c.serato} />
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-wrap gap-x-1.5 max-md:text-sm">
                      <dt className="text-muted-foreground md:sr-only">{fr('rekordbox :')}</dt>
                      <dd className="min-w-0 break-words">
                        <Valeur texte={c.rekordbox} />
                      </dd>
                    </div>
                  </dl>
                </div>
                {(c.note || c.lecon) && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {c.note && <span>{fr(c.note)} </span>}
                    {c.lecon && (
                      <Link to={`/lecons/${c.lecon}`} className="lien whitespace-nowrap">
                        {fr(`Leçon ${c.lecon}`)}
                      </Link>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Note>
        {fr(
          'Sources : manuel de rekordbox 7.3.0, pages officielles de Serato, vérifiées le 5 décembre 2026. « Non documenté » veut dire que nos sources ne le disent pas, pas que la fonction n’existe pas.',
        )}
      </Note>
    </div>
  );
}
