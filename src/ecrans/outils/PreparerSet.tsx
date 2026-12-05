// Préparer un set (spec 007) : la liste des sets gardés (#/outils/set) et l’édition d’un set (#/outils/set/:id).
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db, type SetPrepare } from '@/donnees/db';
import { fr, guillemets } from '@/domaine/format';
import { dateLongue, jourRelatif } from '@/ecrans/commun/dates';
import { EnTete, Note } from '@/ecrans/commun/ui';
import { Confirmer, resumeSet } from './set/commun';
import { EditeurSet } from './set/EditeurSet';

function ListeSets() {
  const naviguer = useNavigate();
  const sets = useLiveQuery(() => db.sets.orderBy('modifieLe').reverse().toArray(), []);
  const [maintenant] = useState(() => Date.now());
  const [aSupprimer, setASupprimer] = useState<SetPrepare | null>(null);

  async function nouveau() {
    const t = Date.now();
    const id = await db.sets.add({ nom: fr(`Set du ${dateLongue(t)}`), modifieLe: t, courbe: 'montee', morceaux: [] });
    naviguer(`/outils/set/${id}`);
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Préparer un set"
        sousTitre="Vos morceaux, l’ordre, les enchaînements et l’import depuis rekordbox."
        actions={
          <Button onClick={nouveau}>
            <Plus aria-hidden="true" />
            Nouveau set
          </Button>
        }
      />
      {sets && sets.length === 0 && (
        <p className="text-muted-foreground">
          {fr('Aucun set pour l’instant. Créez-en un, puis ajoutez vos morceaux à la main ou depuis une collection rekordbox.')}
        </p>
      )}
      {sets && sets.length > 0 && (
        <ul className="flex flex-col divide-y rounded-xl border bg-card shadow-sm">
          {sets.map((s) => (
            <li key={s.id} className="flex items-center gap-1 pr-2">
              <Link to={`/outils/set/${s.id}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-l-xl px-4 py-3 hover:bg-accent">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium break-words">{s.nom.trim() || 'Set sans nom'}</span>
                  <span className="text-sm text-muted-foreground">
                    {resumeSet(s)}
                    {fr(` · modifié ${jourRelatif(s.modifieLe, maintenant).toLowerCase()}`)}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Button variant="ghost" size="icon" aria-label={fr(`Supprimer le set ${guillemets(s.nom.trim() || 'Set sans nom')}`)} onClick={() => setASupprimer(s)}>
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Note>{fr('Les sets restent sur cet appareil. Les fichiers audio ne sont jamais lus : seuls titre, artiste, BPM, tonalité, énergie et durée sont gardés.')}</Note>
      <Confirmer
        ouvert={aSupprimer !== null}
        onOuvert={(o) => !o && setASupprimer(null)}
        titre={fr('Supprimer ce set ?')}
        description={fr(`${guillemets(aSupprimer?.nom.trim() || 'Set sans nom')} et sa liste de morceaux seront effacés de cet appareil.`)}
        action="Supprimer"
        onConfirmer={() => {
          if (aSupprimer?.id !== undefined) void db.sets.delete(aSupprimer.id);
        }}
      />
    </div>
  );
}

function SetIntrouvable() {
  return (
    <div className="flex flex-col gap-4">
      <EnTete retour={{ vers: '/outils/set', libelle: 'Vos sets' }} titre="Set introuvable" />
      <p className="text-muted-foreground">{fr('Ce set n’existe pas sur cet appareil : il a peut-être été supprimé.')}</p>
    </div>
  );
}

function Edition({ id }: { id: number }) {
  // null : le set n’existe pas ; undefined : lecture en cours.
  const set = useLiveQuery(async () => (Number.isFinite(id) ? ((await db.sets.get(id)) ?? null) : null), [id]);
  if (set === undefined) return null;
  if (set === null || set.id === undefined) return <SetIntrouvable />;
  return <EditeurSet key={set.id} set={{ ...set, id: set.id }} />;
}

export default function PreparerSet() {
  const { id } = useParams();
  if (id === undefined) return <ListeSets />;
  return <Edition id={Number(id)} />;
}
