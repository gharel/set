// Journal (spec 008) : minutes par semaine, dernier mix évalué, séances par semaine (automatiques et saisies), mixes.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { ChartLine, ChevronRight, Disc3, Headphones, NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db, type Seance } from '@/donnees/db';
import { clorePasseeDb } from '@/donnees/progression';
import { debutSemaine, minutesParSemaine } from '@/domaine/journal';
import { avecUnite, ESPACE_INSECABLE } from '@/domaine/format';
import { Carte, EnTete, Etiquette } from '@/ecrans/commun/ui';
import { dateJour, dateLongue, jourRelatif } from '@/ecrans/commun/dates';
import { NOMS_LOGICIEL } from '@/ecrans/commun/libelles';
import { ATravailler, BarresCriteres, MinutesParSemaine, semaineDu, sousTitreSeance, titreSeance } from './journal/commun';

const PAR_PAGE = 30;

function titreSemaine(debut: number, courante: number): string {
  if (debut === courante) return 'Cette semaine';
  const precedente = new Date(courante);
  precedente.setDate(precedente.getDate() - 7);
  if (debut === precedente.getTime()) return 'La semaine dernière';
  return semaineDu(debut);
}

function LigneSeance({ s, maintenant }: { s: Seance; maintenant: number }) {
  const Icone = s.type === 'auto' ? Disc3 : NotebookPen;
  const titre = titreSeance(s);
  const quand = dateLongue(s.date);
  async function supprimer() {
    if (s.id === undefined) return;
    await db.seances.delete(s.id);
    toast('Séance supprimée.', {
      action: { label: 'Annuler', onClick: () => void db.seances.put(s) },
    });
  }
  return (
    <li className="flex min-h-13 items-center gap-3 border-b py-2 last:border-b-0">
      <Icone className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm leading-snug font-medium break-words">{titre}</span>
          {s.type === 'auto' && <Etiquette>Automatique</Etiquette>}
        </span>
        <span className="text-xs break-words text-muted-foreground">{sousTitreSeance(s, maintenant)}</span>
        {s.note && <span className="mt-0.5 text-xs break-words text-muted-foreground">{s.note}</span>}
      </span>
      <span className="flex shrink-0 items-center">
        {s.type === 'saisie' && s.id !== undefined && (
          <Button asChild variant="ghost" size="icon">
            <Link to={`/journal/seance?id=${s.id}`} aria-label={`Modifier ${titre}, ${quand}`} title="Modifier">
              <Pencil aria-hidden="true" />
            </Link>
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={supprimer} aria-label={`Supprimer ${titre}, ${quand}`} title="Supprimer">
          <Trash2 aria-hidden="true" />
        </Button>
      </span>
    </li>
  );
}

export default function Journal() {
  const [maintenant] = useState(() => Date.now());
  const [tout, setTout] = useState(false);
  useEffect(() => {
    void clorePasseeDb();
  }, []);
  const seances = useLiveQuery(() => db.seances.orderBy('date').reverse().toArray(), []);
  const mixes = useLiveQuery(() => db.mixes.orderBy('date').reverse().toArray(), []);

  const courante = debutSemaine(maintenant);
  const cetteSemaine = seances ? (minutesParSemaine(seances, maintenant, 1)[0]?.minutes ?? 0) : 0;
  const visibles = seances ? (tout ? seances : seances.slice(0, PAR_PAGE)) : [];
  const groupes: { debut: number; seances: Seance[] }[] = [];
  for (const s of visibles) {
    const debut = debutSemaine(s.date);
    const dernier = groupes.at(-1);
    if (dernier && dernier.debut === debut) dernier.seances.push(s);
    else groupes.push({ debut, seances: [s] });
  }
  const dernierMix = mixes?.[0];

  return (
    <div className="flex flex-col gap-6">
      <EnTete titre="Journal" sousTitre="Vos séances dans Set et dans votre logiciel, vos mixes évalués." />
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap">
        <Button asChild variant="outline">
          <Link to="/journal/seance">
            <Plus aria-hidden="true" />
            Ajouter un entraînement
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/journal/mix">
            <Headphones aria-hidden="true" />
            Évaluer un mix
          </Link>
        </Button>
        <Button asChild variant="ghost" className="min-[400px]:col-span-2">
          <Link to="/journal/progres">
            <ChartLine aria-hidden="true" />
            Voir les progrès
          </Link>
        </Button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Carte
            titre="Minutes par semaine"
            action={<span className="text-xs text-muted-foreground tabular-nums">{avecUnite(cetteSemaine, 'min')} cette semaine</span>}
          >
            {seances && <MinutesParSemaine seances={seances} maintenant={maintenant} />}
          </Carte>

          {dernierMix && (
            <Carte
              surtitre={`Dernier mix évalué · ${dateJour(dernierMix.date)}`}
              titre={dernierMix.titre}
              action={dernierMix.dureeMin > 0 ? <Etiquette>{avecUnite(dernierMix.dureeMin, 'min')}</Etiquette> : undefined}
            >
              <BarresCriteres notes={dernierMix.notes} />
              <ATravailler notes={dernierMix.notes} />
              <Link to={`/journal/mix/${dernierMix.id}`} className="lien w-fit text-sm">
                Revoir ce mix
              </Link>
            </Carte>
          )}

          <Carte titre="Mixes évalués">
            {mixes && mixes.length > 0 ? (
              <ul className="flex flex-col">
                {mixes.map((m) => (
                  <li key={m.id} className="border-b last:border-b-0">
                    <Link to={`/journal/mix/${m.id}`} className="-mx-2 flex min-h-13 items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
                      <Headphones className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm leading-snug font-medium break-words">{m.titre}</span>
                        <span className="text-xs text-muted-foreground">
                          {[jourRelatif(m.date, maintenant), m.dureeMin > 0 ? avecUnite(m.dureeMin, 'min') : '', m.logiciel ? NOMS_LOGICIEL[m.logiciel] : '']
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun mix évalué pour l’instant. Enregistrez-vous dans votre logiciel, puis évaluez le mix ici.</p>
            )}
          </Carte>
        </div>

        <Carte titre="Séances">
          {seances && seances.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aucune séance pour l’instant. Elles s’ajoutent seules quand vous faites une leçon ou un exercice, et vous pouvez saisir vos entraînements dans votre logiciel.
            </p>
          )}
          {groupes.map((g) => (
            <div key={g.debut} className="flex flex-col">
              <h3 className="flex items-baseline justify-between gap-3 pt-1 text-sm font-semibold">
                {titreSemaine(g.debut, courante)}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {avecUnite(
                    g.seances.reduce((t, s) => t + s.dureeMin, 0),
                    'min',
                  )}
                </span>
              </h3>
              <ul className="flex flex-col">
                {g.seances.map((s) => (
                  <LigneSeance key={s.id} s={s} maintenant={maintenant} />
                ))}
              </ul>
            </div>
          ))}
          {seances && seances.length > PAR_PAGE && !tout && (
            <Button variant="ghost" className="self-start" onClick={() => setTout(true)}>
              Afficher les {seances.length}
              {ESPACE_INSECABLE}séances
            </Button>
          )}
        </Carte>
      </div>
    </div>
  );
}
