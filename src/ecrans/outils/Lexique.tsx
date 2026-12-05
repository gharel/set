// Lexique (spec 001) : les mots du mix expliqués, cherchables, chacun relié à la leçon qui en parle.
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LEXIQUE } from '@/contenu/lexique';
import { fr } from '@/domaine/format';
import { EnTete } from '@/ecrans/commun/ui';
import { normaliser } from './saisie';

export default function Lexique() {
  const id = useId();
  const [recherche, setRecherche] = useState('');
  const mots = normaliser(recherche).split(' ').filter(Boolean);
  const entrees = LEXIQUE.filter((e) => {
    const terme = normaliser(e.terme);
    const tout = `${terme} ${normaliser(e.definition)}`;
    return mots.every((m) => tout.includes(m));
  }).sort((a, b) => {
    // Les termes qui contiennent la recherche passent avant ceux qui ne l’ont que dans leur définition.
    if (!mots.length) return 0;
    const ta = mots.every((m) => normaliser(a.terme).includes(m)) ? 0 : 1;
    const tb = mots.every((m) => normaliser(b.terme).includes(m)) ? 0 : 1;
    return ta - tb;
  });

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <EnTete retour={{ vers: '/outils', libelle: 'Outils' }} titre="Lexique" sousTitre="Les mots du mix, expliqués, avec la leçon qui en parle." />
      <div className="flex max-w-md flex-col gap-2">
        <Label htmlFor={id}>Chercher un mot</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={id}
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="phrase, gain, key lock…"
            autoComplete="off"
            className="pl-9"
          />
        </div>
      </div>
      <p aria-live="polite" className="-mt-3 text-sm text-muted-foreground">
        {entrees.length === 0 ? 'Aucun mot pour cette recherche.' : fr(`${entrees.length} mot${entrees.length > 1 ? 's' : ''}`)}
      </p>
      {entrees.length > 0 && (
        <dl className="flex flex-col rounded-xl border bg-card px-4 shadow-sm sm:px-6">
          {entrees.map((e) => (
            <div key={e.terme} className="flex flex-col gap-1 border-b py-3 last:border-b-0">
              <dt className="font-semibold">{fr(e.terme)}</dt>
              <dd className="text-sm">
                {fr(e.definition)}
                {e.lecon && (
                  <>
                    {' '}
                    <Link to={`/lecons/${e.lecon}`} className="lien whitespace-nowrap">
                      {fr(`Leçon ${e.lecon}`)}
                    </Link>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
