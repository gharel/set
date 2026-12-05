// Saisir un entraînement dans son logiciel (spec 008) : date, durée, logiciel, thèmes, note. ?id=N pour modifier.
import { useEffect, useId, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useReglages } from '@/app/reglages';
import { db, type Seance as SeanceDb } from '@/donnees/db';
import type { Logiciel } from '@/domaine/types';
import { fr } from '@/domaine/format';
import { EnTete } from '@/ecrans/commun/ui';
import { Champ, ChoixSegmente, Pastilles } from '@/ecrans/commun/formulaire';
import { depuisChampDate, versChampDate } from '@/ecrans/commun/dates';
import { NOMS_LOGICIEL } from '@/ecrans/commun/libelles';
import { capitale, LOGICIELS_SAISIE, logicielParDefaut, THEMES_SEANCE } from './commun';

type LogicielSaisi = Exclude<Logiciel, 'les-deux'>;

interface Formulaire {
  date: string;
  duree: string;
  logiciel: LogicielSaisi | null;
  themes: string[];
  note: string;
}

export default function Seance() {
  const naviguer = useNavigate();
  const r = useReglages();
  const [params] = useSearchParams();
  const id = Number(params.get('id')) || null;
  const existante = useLiveQuery(async () => (id ? ((await db.seances.get(id)) ?? null) : null), [id]);
  const [form, setForm] = useState<Formulaire | null>(null);
  const [erreur, setErreur] = useState('');
  const ids = { date: useId(), duree: useId(), note: useId() };

  // Valeurs de départ : la séance à modifier, sinon aujourd’hui et le logiciel du profil.
  useEffect(() => {
    if (form || !r.pret || existante === undefined) return;
    if (existante) {
      setForm({
        date: versChampDate(existante.date),
        duree: String(existante.dureeMin),
        logiciel: existante.logiciel && existante.logiciel !== 'les-deux' ? existante.logiciel : null,
        themes: existante.themes,
        note: existante.note ?? '',
      });
    } else {
      setForm({ date: versChampDate(Date.now()), duree: '30', logiciel: logicielParDefaut(r.logiciel), themes: [], note: '' });
    }
  }, [form, r.pret, r.logiciel, existante]);

  const modifier = <K extends keyof Formulaire>(cle: K, v: Formulaire[K]) => setForm((f) => (f ? { ...f, [cle]: v } : f));

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const date = depuisChampDate(form.date);
    const duree = Math.round(Number(form.duree.replace(',', '.')));
    if (date === null) return setErreur('Indiquez la date de l’entraînement.');
    if (!Number.isFinite(duree) || duree < 1 || duree > 600) return setErreur('Indiquez une durée entre 1 et 600 minutes.');
    const seance: SeanceDb = {
      date,
      dureeMin: duree,
      type: 'saisie',
      origine: 'logiciel',
      themes: form.themes,
      note: form.note.trim() || undefined,
    };
    if (form.logiciel) seance.logiciel = form.logiciel;
    if (existante?.id !== undefined) seance.id = existante.id;
    await db.seances.put(seance);
    toast.success(existante ? 'Entraînement modifié.' : 'Entraînement ajouté au journal.');
    naviguer('/journal');
  }

  async function supprimer() {
    if (!existante?.id) return;
    const copie = existante;
    await db.seances.delete(existante.id);
    toast('Entraînement supprimé.', { action: { label: 'Annuler', onClick: () => void db.seances.put(copie) } });
    naviguer('/journal');
  }

  const titre = existante ? 'Modifier un entraînement' : 'Ajouter un entraînement';
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <EnTete
        titre={titre}
        retour={{ vers: '/journal', libelle: 'Journal' }}
        sousTitre={fr('Notez ce que vous avez travaillé dans votre logiciel : il compte dans vos minutes de la semaine.')}
      />
      {id && existante === null && <p className="text-sm text-destructive">Cette séance n’existe plus. Vous pouvez en saisir une nouvelle.</p>}
      {form && (
        <form onSubmit={enregistrer} className="flex flex-col gap-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Champ id={ids.date} libelle="Date">
              <Input id={ids.date} type="date" required value={form.date} onChange={(e) => modifier('date', e.target.value)} />
            </Champ>
            <Champ id={ids.duree} libelle="Durée (minutes)">
              <Input
                id={ids.duree}
                type="number"
                inputMode="numeric"
                min={1}
                max={600}
                step={1}
                required
                value={form.duree}
                onChange={(e) => modifier('duree', e.target.value)}
              />
            </Champ>
          </div>
          <ChoixSegmente
            legende="Logiciel"
            options={LOGICIELS_SAISIE.map((v) => ({ v, nom: NOMS_LOGICIEL[v] }))}
            valeur={form.logiciel}
            onChange={(v) => modifier('logiciel', v)}
          />
          <Pastilles
            legende="Thèmes travaillés"
            options={THEMES_SEANCE.map((t) => ({ v: t, nom: capitale(t) }))}
            valeurs={form.themes}
            onChange={(v) => modifier('themes', v)}
          />
          <Champ id={ids.note} libelle="Note (facultative)" aide="Ce qui a marché, ce qui reste à reprendre.">
            <Textarea id={ids.note} rows={3} value={form.note} onChange={(e) => modifier('note', e.target.value)} aria-describedby={`${ids.note}-aide`} />
          </Champ>
          {erreur && (
            <p role="alert" className="text-sm text-destructive">
              {erreur}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit">{existante ? 'Enregistrer les changements' : 'Ajouter au journal'}</Button>
            {existante && (
              <Button type="button" variant="ghost" onClick={supprimer} className="text-destructive hover:text-destructive">
                <Trash2 aria-hidden="true" />
                Supprimer
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
