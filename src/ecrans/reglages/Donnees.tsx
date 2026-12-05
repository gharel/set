// Données (spec 009) : exporter un fichier JSON daté, importer une sauvegarde (aperçu puis confirmation), tout effacer
// (en tapant « effacer »), vider le cache des formes d’onde. Tout reste sur l’appareil.
import { useId, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Download, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { reglerUn } from '@/app/reglages';
import { db } from '@/donnees/db';
import {
  effacerTout,
  exporterDonnees,
  importerDonnees,
  lireSauvegarde,
  nomFichierSauvegarde,
  sauvegardeEnTexte,
  viderCacheFormes,
  type ApercuSauvegarde,
  type Sauvegarde,
} from '@/donnees/sauvegarde';
import { ESPACE_INSECABLE, fr, guillemets, quantite } from '@/domaine/format';
import { dateLongue, heure } from '@/ecrans/commun/dates';
import { telecharger } from '@/lib/utils';

const MOT_EFFACER = 'effacer';

function resumer(a: ApercuSauvegarde): string {
  return [
    quantite(a.lecons, 'leçon suivie', 'leçons suivies'),
    quantite(a.essais, 'essai', 'essais'),
    quantite(a.seances, 'séance', 'séances'),
    quantite(a.mixes, 'mix', 'mixes'),
    quantite(a.sets, 'set', 'sets'),
  ].join(', ');
}

export function Donnees({ derniereSauvegarde }: { derniereSauvegarde: number | null }) {
  const idFichier = useId();
  const idEffacer = useId();
  const fichier = useRef<HTMLInputElement>(null);
  const [lue, setLue] = useState<{ sauvegarde: Sauvegarde; apercu: ApercuSauvegarde; nom: string } | null>(null);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [confirmer, setConfirmer] = useState(false);
  const [mot, setMot] = useState('');
  const formes = useLiveQuery(() => db.formes.count(), [], 0);

  async function exporter() {
    const s = await exporterDonnees();
    telecharger(nomFichierSauvegarde(s.exporteLe), sauvegardeEnTexte(s), 'application/json');
    await reglerUn('derniereSauvegarde', s.exporteLe);
    toast.success('Sauvegarde exportée.');
  }

  async function choisir(f: File | undefined) {
    setErreur('');
    setMessage('');
    setLue(null);
    if (!f) return;
    const r = lireSauvegarde(await f.text());
    if (r.ok) setLue({ sauvegarde: r.sauvegarde, apercu: r.apercu, nom: f.name });
    else setErreur(r.erreur);
    if (fichier.current) fichier.current.value = '';
  }

  async function importer() {
    if (!lue) return;
    await importerDonnees(lue.sauvegarde);
    setConfirmer(false);
    setLue(null);
    setMessage(fr(`Données importées : ${resumer(lue.apercu)}.`));
    toast.success('Données importées.');
  }

  async function toutEffacer() {
    await effacerTout();
    try {
      for (const cle of Object.keys(localStorage)) if (cle.startsWith('set:')) localStorage.removeItem(cle);
    } catch {
      /* stockage indisponible */
    }
    setMot('');
    toast.success('Toutes vos données sont effacées.');
  }

  async function viderCache() {
    await viderCacheFormes();
    toast.success('Cache des formes d’onde vidé.');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Exporter</h3>
        <p className="text-sm text-muted-foreground">
          Un fichier JSON daté avec votre profil, vos réglages, votre progression, votre journal et vos sets.{' '}
          {derniereSauvegarde
            ? fr(`Dernier export : ${dateLongue(derniereSauvegarde)} à ${heure(derniereSauvegarde)}.`)
            : 'Aucun export pour l’instant.'}
        </p>
        <Button variant="outline" className="self-start" onClick={exporter}>
          <Download aria-hidden="true" />
          Exporter mes données
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Importer</h3>
        <p className="text-sm text-muted-foreground">L’import remplace toutes les données de cet appareil par celles de la sauvegarde. Vous verrez son contenu avant de confirmer.</p>
        <input
          ref={fichier}
          id={idFichier}
          type="file"
          accept="application/json,.json"
          tabIndex={-1}
          aria-label="Fichier de sauvegarde à importer"
          className="sr-only"
          onChange={(e) => void choisir(e.target.files?.[0])}
        />
        <Button variant="outline" className="self-start" onClick={() => fichier.current?.click()}>
          <Upload aria-hidden="true" />
          Choisir une sauvegarde
        </Button>
        {erreur && (
          <p role="alert" className="rounded-lg bg-destructive-soft px-3 py-2.5 text-sm text-destructive">
            {erreur}
          </p>
        )}
        {lue && (
          <div className="flex flex-col gap-3 rounded-lg border px-3 py-3 text-sm">
            <p>
              <span className="font-semibold">{lue.nom}</span>
              <br />
              {lue.apercu.exporteLe ? fr(`Exportée le ${dateLongue(lue.apercu.exporteLe)} à ${heure(lue.apercu.exporteLe)}`) : 'Date d’export inconnue'}
              {lue.sauvegarde.version ? fr(` par Set ${lue.sauvegarde.version}`) : ''}.
            </p>
            <p>Elle contient {resumer(lue.apercu)}.</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setConfirmer(true)}>Remplacer mes données</Button>
              <Button variant="ghost" onClick={() => setLue(null)}>
                Annuler
              </Button>
            </div>
          </div>
        )}
        {message && (
          <p role="status" className="rounded-lg bg-success-soft px-3 py-2.5 text-sm text-success">
            {message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Cache des formes d’onde</h3>
        <p className="text-sm text-muted-foreground">
          {formes > 0 ? fr(`${quantite(formes, 'forme d’onde', 'formes d’onde')} en cache.`) : 'Le cache est vide.'} Elles se recalculent quand une piste est chargée.
        </p>
        <Button variant="outline" className="self-start" onClick={viderCache} disabled={formes === 0}>
          Vider le cache
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Tout effacer</h3>
        <p className="text-sm text-muted-foreground">Efface votre profil, vos réglages, votre progression, votre journal et vos sets sur cet appareil. Exportez-les avant si vous voulez les garder.</p>
        <label htmlFor={idEffacer} className="text-sm font-medium">
          Pour confirmer, tapez {guillemets(MOT_EFFACER)}
        </label>
        <div className="flex flex-wrap gap-2">
          <Input id={idEffacer} value={mot} onChange={(e) => setMot(e.target.value)} autoComplete="off" className="w-40" />
          <Button
            onClick={toutEffacer}
            disabled={mot.trim().toLowerCase() !== MOT_EFFACER}
            className="bg-destructive-soft text-destructive hover:bg-destructive/15"
          >
            <Trash2 aria-hidden="true" />
            Tout effacer
          </Button>
        </div>
      </div>

      <Dialog open={confirmer} onOpenChange={setConfirmer}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Remplacer vos données{ESPACE_INSECABLE}?</DialogTitle>
            <DialogDescription>
              {lue ? fr(`Les données de cet appareil seront remplacées par la sauvegarde : ${resumer(lue.apercu)}. `) : ''}
              Cette action ne s’annule pas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Annuler</Button>
            </DialogClose>
            <Button onClick={importer}>Remplacer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
