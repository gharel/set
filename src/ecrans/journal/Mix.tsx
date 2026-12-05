// Évaluer un mix (spec 008) : titre, date, durée, logiciel, morceaux, emplacement du fichier, grille de six critères
// notés de 1 à 5, ce qui n’allait pas, « À travailler » et comparaison avec le mix précédent.
import { useEffect, useId, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useReglages } from '@/app/reglages';
import { db, type Mix as MixDb } from '@/donnees/db';
import type { Logiciel } from '@/domaine/types';
import { CRITERES_MIX, LIBELLES_CRITERES_MIX, LIBELLES_EVOLUTION, comparerMixes, type CritereMix, type Evolution } from '@/domaine/journal';
import { exporterTexte } from '@/domaine/set';
import { ESPACE_INSECABLE, fr } from '@/domaine/format';
import { Carte, EnTete, Etiquette, type Ton } from '@/ecrans/commun/ui';
import { Champ, ChoixSegmente, Selecteur } from '@/ecrans/commun/formulaire';
import { dateJour, depuisChampDate, versChampDate } from '@/ecrans/commun/dates';
import { NOMS_LOGICIEL } from '@/ecrans/commun/libelles';
import { cn } from '@/lib/utils';
import { ATravailler, LOGICIELS_SAISIE, logicielParDefaut, NOTE_MAX, NOTES_DECRITES } from './commun';

type LogicielSaisi = Exclude<Logiciel, 'les-deux'>;
type Notes = Record<CritereMix, number | null>;

interface Formulaire {
  titre: string;
  date: string;
  duree: string;
  logiciel: LogicielSaisi | null;
  morceaux: string;
  emplacement: string;
  notes: Notes;
  remarques: string;
}

const NOTES_VIDES: Notes = { calage: null, phrase: null, niveaux: null, basses: null, selection: null, energie: null };
const TON_EVOLUTION: Record<Evolution, Ton> = { mieux: 'succes', pareil: 'neutre', 'moins-bien': 'attention' };
const sur5 = (n: number) => `${n}${ESPACE_INSECABLE}sur${ESPACE_INSECABLE}${NOTE_MAX}`;

/** Une ligne de la grille : cinq boutons radio de 44 px, la note choisie décrite dessous. */
function NoteCritere({ critere, valeur, onChange }: { critere: CritereMix; valeur: number | null; onChange: (n: number) => void }) {
  const nom = useId();
  const descriptions = NOTES_DECRITES[critere];
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm leading-snug font-medium">{LIBELLES_CRITERES_MIX[critere]}</legend>
      <div className="grid max-w-xs grid-cols-5 gap-1.5">
        {descriptions.map((d, i) => {
          const n = i + 1;
          return (
            <label key={n} className="relative min-w-0">
              <input type="radio" name={nom} value={n} checked={valeur === n} onChange={() => onChange(n)} className="peer sr-only" />
              <span className="flex h-11 cursor-pointer items-center justify-center rounded-md border border-input text-sm font-semibold tabular-nums hover:bg-accent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:hover:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                {n}
                <span className="sr-only">{fr(` sur ${NOTE_MAX} : ${d}`)}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground" aria-hidden="true">
        {valeur ? fr(`${valeur} : ${descriptions[valeur - 1]}`) : fr(`De 1 (${descriptions[0]}) à 5 (${descriptions[4]}).`)}
      </p>
    </fieldset>
  );
}

export default function Mix() {
  const naviguer = useNavigate();
  const r = useReglages();
  const { id: idTexte } = useParams();
  const id = Number(idTexte) || null;
  const existant = useLiveQuery(async () => (id ? ((await db.mixes.get(id)) ?? null) : null), [id]);
  const mixes = useLiveQuery(() => db.mixes.toArray(), []);
  const sets = useLiveQuery(() => db.sets.orderBy('modifieLe').reverse().toArray(), []);
  const [form, setForm] = useState<Formulaire | null>(null);
  const [erreur, setErreur] = useState('');
  const ids = { titre: useId(), date: useId(), duree: useId(), set: useId(), morceaux: useId(), emplacement: useId(), remarques: useId() };

  useEffect(() => {
    if (form || !r.pret || existant === undefined) return;
    if (existant) {
      setForm({
        titre: existant.titre,
        date: versChampDate(existant.date),
        duree: existant.dureeMin > 0 ? String(existant.dureeMin) : '',
        logiciel: existant.logiciel && existant.logiciel !== 'les-deux' ? existant.logiciel : null,
        morceaux: existant.morceaux,
        emplacement: existant.emplacement,
        notes: { ...existant.notes },
        remarques: existant.aTravailler,
      });
    } else {
      setForm({
        titre: '',
        date: versChampDate(Date.now()),
        duree: '',
        logiciel: logicielParDefaut(r.logiciel),
        morceaux: '',
        emplacement: '',
        notes: { ...NOTES_VIDES },
        remarques: '',
      });
    }
  }, [form, r.pret, r.logiciel, existant]);

  const modifier = <K extends keyof Formulaire>(cle: K, v: Formulaire[K]) => setForm((f) => (f ? { ...f, [cle]: v } : f));

  const notesCompletes = form && CRITERES_MIX.every((c) => form.notes[c] !== null) ? (form.notes as MixDb['notes']) : null;
  const dateForm = form ? depuisChampDate(form.date) : null;
  const precedent =
    dateForm !== null && mixes
      ? mixes
          .filter((m) => m.id !== existant?.id && m.date < dateForm)
          .sort((a, b) => b.date - a.date)[0]
      : undefined;
  const evolution = notesCompletes && precedent ? comparerMixes({ notes: notesCompletes }, precedent) : null;

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const date = depuisChampDate(form.date);
    const duree = form.duree.trim() ? Math.round(Number(form.duree.replace(',', '.'))) : 0;
    const manquants = CRITERES_MIX.filter((c) => form.notes[c] === null).map((c) => LIBELLES_CRITERES_MIX[c].toLowerCase());
    if (!form.titre.trim()) return setErreur('Donnez un titre au mix.');
    if (date === null) return setErreur('Indiquez la date du mix.');
    if (!Number.isFinite(duree) || duree < 0 || duree > 1440) return setErreur('Indiquez une durée en minutes, ou laissez le champ vide.');
    if (manquants.length) return setErreur(fr(`Notez encore : ${manquants.join(', ')}.`));
    const mix: MixDb = {
      date,
      titre: form.titre.trim(),
      dureeMin: duree,
      logiciel: form.logiciel,
      morceaux: form.morceaux.trim(),
      emplacement: form.emplacement.trim(),
      notes: form.notes as MixDb['notes'],
      aTravailler: form.remarques.trim(),
    };
    if (existant?.id !== undefined) mix.id = existant.id;
    await db.mixes.put(mix);
    toast.success(existant ? 'Mix modifié.' : 'Mix enregistré dans le journal.');
    naviguer('/journal');
  }

  async function supprimer() {
    if (!existant?.id) return;
    const copie = existant;
    await db.mixes.delete(existant.id);
    toast('Mix supprimé.', { action: { label: 'Annuler', onClick: () => void db.mixes.put(copie) } });
    naviguer('/journal');
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <EnTete
        titre={existant ? 'Modifier un mix' : 'Évaluer un mix'}
        retour={{ vers: '/journal', libelle: 'Journal' }}
        sousTitre="Réécoutez votre mix enregistré, puis notez-le sur six critères. Les deux notes les plus basses disent quoi reprendre."
      />
      {id && existant === null && <p className="text-sm text-destructive">Ce mix n’existe plus. Vous pouvez en évaluer un nouveau.</p>}
      {form && (
        <form onSubmit={enregistrer} className="flex flex-col gap-6" noValidate>
          <Carte titre="Le mix">
            <Champ id={ids.titre} libelle="Titre">
              <Input id={ids.titre} required value={form.titre} onChange={(e) => modifier('titre', e.target.value)} autoComplete="off" />
            </Champ>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id={ids.date} libelle="Date">
                <Input id={ids.date} type="date" required value={form.date} onChange={(e) => modifier('date', e.target.value)} />
              </Champ>
              <Champ id={ids.duree} libelle="Durée (minutes, facultative)">
                <Input id={ids.duree} type="number" inputMode="numeric" min={0} max={1440} step={1} value={form.duree} onChange={(e) => modifier('duree', e.target.value)} />
              </Champ>
            </div>
            <ChoixSegmente
              legende="Logiciel"
              options={LOGICIELS_SAISIE.map((v) => ({ v, nom: NOMS_LOGICIEL[v] }))}
              valeur={form.logiciel}
              onChange={(v) => modifier('logiciel', v)}
            />
            {sets && sets.length > 0 && (
              <Champ id={ids.set} libelle="Reprendre la liste d’un set" aide="La liste des morceaux est remplacée par celle du set choisi.">
                <Selecteur
                  id={ids.set}
                  value=""
                  aria-describedby={`${ids.set}-aide`}
                  onChange={(e) => {
                    const choisi = sets.find((s) => String(s.id) === e.target.value);
                    if (choisi) modifier('morceaux', exporterTexte(choisi.morceaux, r.notation));
                  }}
                >
                  <option value="">Choisir un set</option>
                  {sets.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.nom}
                    </option>
                  ))}
                </Selecteur>
              </Champ>
            )}
            <Champ id={ids.morceaux} libelle="Morceaux joués (facultatif)" aide={fr('Un morceau par ligne, par exemple « 1. Artiste, Titre ».')}>
              <Textarea id={ids.morceaux} rows={4} value={form.morceaux} onChange={(e) => modifier('morceaux', e.target.value)} aria-describedby={`${ids.morceaux}-aide`} />
            </Champ>
            <Champ
              id={ids.emplacement}
              libelle="Où est le fichier audio"
              aide={fr('Set ne garde pas le fichier : notez son dossier ou sa clé USB pour le retrouver.')}
            >
              <Input
                id={ids.emplacement}
                value={form.emplacement}
                onChange={(e) => modifier('emplacement', e.target.value)}
                autoComplete="off"
                aria-describedby={`${ids.emplacement}-aide`}
              />
            </Champ>
          </Carte>

          <Carte titre="La grille" action={<span className="text-xs text-muted-foreground">De 1 à 5 par critère</span>}>
            <div className="flex flex-col gap-5">
              {CRITERES_MIX.map((c) => (
                <NoteCritere key={c} critere={c} valeur={form.notes[c]} onChange={(n) => modifier('notes', { ...form.notes, [c]: n })} />
              ))}
            </div>
            <Champ
              id={ids.remarques}
              libelle="Ce qui n’allait pas (facultatif)"
              aide={fr('Le minutage de chaque transition ratée, par exemple « 12:40, deux kicks ; 24:10, deux basses ensemble ».')}
            >
              <Textarea id={ids.remarques} rows={3} value={form.remarques} onChange={(e) => modifier('remarques', e.target.value)} aria-describedby={`${ids.remarques}-aide`} />
            </Champ>
          </Carte>

          {notesCompletes && <ATravailler notes={notesCompletes} />}

          {evolution && precedent && notesCompletes && (
            <Carte titre="Par rapport au mix précédent" surtitre={`${precedent.titre} · ${dateJour(precedent.date)}`}>
              <ul className="flex flex-col">
                {CRITERES_MIX.map((c) => (
                  <li key={c} className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1 border-b py-1.5 text-sm last:border-b-0">
                    <span className="min-w-0 flex-1">{LIBELLES_CRITERES_MIX[c]}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {precedent.notes[c]} → {sur5(notesCompletes[c])}
                    </span>
                    <Etiquette ton={TON_EVOLUTION[evolution[c]]} className={cn('min-w-[5.5rem] justify-center')}>
                      {LIBELLES_EVOLUTION[evolution[c]]}
                    </Etiquette>
                  </li>
                ))}
              </ul>
            </Carte>
          )}

          {erreur && (
            <p role="alert" className="text-sm text-destructive">
              {erreur}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit">{existant ? 'Enregistrer les changements' : 'Enregistrer le mix'}</Button>
            {existant && (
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
