// Raccourcis clavier (spec 005 et 006) : touches de Set, puis leurs équivalents documentés dans Serato DJ et dans
// rekordbox (préréglages « Performance 1 » et « Performance 2 »). Une case vide = non documenté.
import { Fragment } from 'react';
import { RACCOURCIS } from '@/contenu/raccourcis';
import type { Raccourci } from '@/contenu/types';
import { fr, guillemets } from '@/domaine/format';
import { EnTete, Note } from '@/ecrans/commun/ui';

/** Ce qui ressemble à une touche (lettre, chiffre, flèche, F5, Maj, Alt, Espace…) s’affiche en touche. */
const TOUCHE = /^(?:[A-Za-z0-9;]|[←→↑↓]|F\d{1,2}|Maj|maj|Alt|Espace|Entrée|ctrl\/cmd)$/;
const SEPARATEUR = /(\s*\([^)]*\)|\s+\/\s+|\s+\+\s+|\s+à\s+|\s+ou\s+|\s+puis\s+|,\s+)/;

export function Touches({ texte }: { texte: string }) {
  const morceaux = texte.split(SEPARATEUR).filter((m) => m !== '');
  return (
    <>
      {morceaux.map((m, i) =>
        TOUCHE.test(m) ? (
          <kbd
            key={i}
            className="mx-px inline-block min-w-5 rounded-[5px] border border-b-2 border-input bg-background px-1.5 text-center font-sans text-xs leading-[18px] font-medium"
          >
            {m}
          </kbd>
        ) : (
          <Fragment key={i}>{fr(m)}</Fragment>
        ),
      )}
    </>
  );
}

const COLONNES: { cle: keyof Omit<Raccourci, 'action'>; nom: string }[] = [
  { cle: 'set', nom: 'Set' },
  { cle: 'serato', nom: 'Serato DJ' },
  { cle: 'rekordboxP1', nom: `rekordbox ${guillemets('Performance 1')}` },
  { cle: 'rekordboxP2', nom: `rekordbox ${guillemets('Performance 2')}` },
];

export default function Raccourcis() {
  return (
    <div className="flex flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Raccourcis clavier"
        sousTitre="Les touches des platines de Set, et leurs équivalents quand ils sont documentés."
      />
      <div className="rounded-xl border bg-card shadow-sm">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] gap-3 border-b px-4 py-2 text-xs font-medium text-muted-foreground lg:grid"
        >
          <span>Action</span>
          {COLONNES.map((c) => (
            <span key={c.cle}>{c.nom}</span>
          ))}
        </div>
        <ul className="flex flex-col">
          {RACCOURCIS.map((r) => (
            <li key={r.action} className="border-b px-4 py-3 last:border-b-0">
              <div className="grid gap-x-3 gap-y-1.5 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
                <h2 className="text-sm leading-snug font-semibold">{fr(r.action)}</h2>
                <dl className="contents">
                  {COLONNES.map((c) => (
                    <div key={c.cle} className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-sm">
                      <dt className="text-muted-foreground lg:sr-only">{fr(`${c.nom} :`)}</dt>
                      <dd className="min-w-0 leading-6 break-words">
                        {r[c.cle] ? <Touches texte={r[c.cle] as string} /> : <span className="text-muted-foreground">non documenté</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Note>
        {fr(
          'Sources : liste officielle des raccourcis de Serato DJ publiée sur le blog de Serato en 2020 (clavier américain) ; PDF officiel des raccourcis de rekordbox, version 7.0.5, auquel renvoie le manuel 7.3.0. « Ctrl/cmd » : Ctrl sous Windows, Commande sous Mac. Quand deux touches sont données (A / B), la première est celle de la platine A, la seconde celle de la platine B.',
        )}
      </Note>
    </div>
  );
}
