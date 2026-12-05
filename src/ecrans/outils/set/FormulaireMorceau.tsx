// Ajouter ou modifier un morceau du set (spec 007) : titre, artiste, BPM, tonalité tapée ou choisie, énergie, durée.
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Morceau } from '@/donnees/db';
import { cle, formater, formaterTexte, lireTonalite, nomFrancais, TONALITES } from '@/domaine/harmonie';
import { fr, minutage, nombre } from '@/domaine/format';
import type { Notation } from '@/domaine/types';
import { lireBpm, lireDuree } from '../saisie';

interface Props {
  ouvert: boolean;
  onOuvert: (o: boolean) => void;
  /** Morceau à modifier ; absent pour un ajout. */
  morceau?: Morceau;
  notation: Notation;
  onValider: (m: Morceau) => void;
}

function Erreur({ id, texte }: { id: string; texte: string | null }) {
  if (!texte) return null;
  return (
    <p id={id} className="text-xs text-destructive">
      {texte}
    </p>
  );
}

function Formulaire({ morceau, notation, onValider, onAnnuler }: Omit<Props, 'ouvert' | 'onOuvert'> & { onAnnuler: () => void }) {
  const id = useId();
  const [titre, setTitre] = useState(morceau?.titre ?? '');
  const [artiste, setArtiste] = useState(morceau?.artiste ?? '');
  const [bpm, setBpm] = useState(morceau && morceau.bpm > 0 ? nombre(morceau.bpm, 2, { sansZerosInutiles: true }) : '');
  const [tonalite, setTonalite] = useState(morceau?.tonalite ? formaterTexte(morceau.tonalite, notation) || morceau.tonalite : '');
  const [energie, setEnergie] = useState(String(morceau?.energie ?? 5));
  const [dureeTexte, setDureeTexte] = useState(morceau && morceau.dureeS > 0 ? minutage(morceau.dureeS) : '');
  const [essaye, setEssaye] = useState(false);

  const bpmLu = lireBpm(bpm);
  const tonaliteLue = lireTonalite(tonalite);
  const energieLue = Number(energie);
  const dureeLue = lireDuree(dureeTexte);
  const erreurs = {
    titre: titre.trim() ? null : 'Donnez un titre au morceau.',
    bpm: bpm.trim() && bpmLu === null ? fr('BPM illisible : tapez un nombre entre 20 et 400, par exemple 124 ou 124,5.') : null,
    tonalite: tonalite.trim() && !tonaliteLue ? fr('Tonalité illisible : écrivez par exemple 8A, Am ou la mineur.') : null,
    energie: Number.isInteger(energieLue) && energieLue >= 1 && energieLue <= 10 ? null : fr('L’énergie est une note entière de 1 à 10.'),
    duree: dureeTexte.trim() && dureeLue === null ? fr('Durée illisible : écrivez minutes et secondes, par exemple 6:12.') : null,
  };
  const valide = Object.values(erreurs).every((e) => e === null);
  const montrer = (cleErreur: keyof typeof erreurs) => (essaye || cleErreur !== 'titre' ? erreurs[cleErreur] : null);

  function valider(e: FormEvent) {
    e.preventDefault();
    setEssaye(true);
    if (!valide) return;
    const m: Morceau = {
      titre: titre.trim(),
      artiste: artiste.trim(),
      bpm: bpmLu ?? 0,
      tonalite: tonaliteLue ? cle(tonaliteLue) : '',
      energie: energieLue,
      dureeS: dureeLue ?? 0,
    };
    if (morceau?.emplacement) m.emplacement = morceau.emplacement;
    onValider(m);
  }

  const champ = (nom: string) => `${id}-${nom}`;
  const decrit = (nom: keyof typeof erreurs, aide?: string) => [montrer(nom) ? `${champ(nom)}-e` : '', aide ?? ''].filter(Boolean).join(' ') || undefined;

  return (
    <form onSubmit={valider} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={champ('titre')}>Titre</Label>
        <Input
          id={champ('titre')}
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          autoComplete="off"
          required
          aria-invalid={!!montrer('titre') || undefined}
          aria-describedby={decrit('titre')}
        />
        <Erreur id={`${champ('titre')}-e`} texte={montrer('titre')} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={champ('artiste')}>Artiste (facultatif)</Label>
        <Input id={champ('artiste')} value={artiste} onChange={(e) => setArtiste(e.target.value)} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={champ('bpm')}>BPM</Label>
          <Input
            id={champ('bpm')}
            value={bpm}
            onChange={(e) => setBpm(e.target.value)}
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={!!montrer('bpm') || undefined}
            aria-describedby={decrit('bpm')}
          />
          <Erreur id={`${champ('bpm')}-e`} texte={montrer('bpm')} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={champ('tonalite')}>Tonalité</Label>
          <Input
            id={champ('tonalite')}
            value={tonalite}
            onChange={(e) => setTonalite(e.target.value)}
            list={`${champ('tonalite')}-liste`}
            autoComplete="off"
            placeholder="8A, Am, la mineur"
            aria-invalid={!!montrer('tonalite') || undefined}
            aria-describedby={decrit('tonalite')}
          />
          <datalist id={`${champ('tonalite')}-liste`}>
            {TONALITES.map((t) => (
              <option key={cle(t)} value={formater(t, notation)} label={nomFrancais(t)} />
            ))}
          </datalist>
          <Erreur id={`${champ('tonalite')}-e`} texte={montrer('tonalite')} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={champ('energie')}>Énergie, de 1 à 10</Label>
          <Input
            id={champ('energie')}
            type="number"
            min={1}
            max={10}
            step={1}
            value={energie}
            onChange={(e) => setEnergie(e.target.value)}
            aria-invalid={!!montrer('energie') || undefined}
            aria-describedby={decrit('energie', `${champ('energie')}-a`)}
          />
          <p id={`${champ('energie')}-a`} className="text-xs text-muted-foreground">
            Votre note personnelle.
          </p>
          <Erreur id={`${champ('energie')}-e`} texte={montrer('energie')} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={champ('duree')}>Durée (facultatif)</Label>
          <Input
            id={champ('duree')}
            value={dureeTexte}
            onChange={(e) => setDureeTexte(e.target.value)}
            inputMode="numeric"
            placeholder="6:12"
            autoComplete="off"
            aria-invalid={!!montrer('duree') || undefined}
            aria-describedby={decrit('duree')}
          />
          <Erreur id={`${champ('duree')}-e`} texte={montrer('duree')} />
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onAnnuler}>
          Annuler
        </Button>
        <Button type="submit">{morceau ? 'Enregistrer' : 'Ajouter le morceau'}</Button>
      </DialogFooter>
    </form>
  );
}

export function FormulaireMorceau({ ouvert, onOuvert, morceau, notation, onValider }: Props) {
  return (
    <Dialog open={ouvert} onOpenChange={onOuvert}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{morceau ? 'Modifier le morceau' : 'Ajouter un morceau'}</DialogTitle>
          <DialogDescription>
            {fr('La tonalité se tape dans n’importe quelle notation : 8A, 1m, Am ou la mineur. Les fichiers audio ne sont jamais lus.')}
          </DialogDescription>
        </DialogHeader>
        {ouvert && (
          <Formulaire
            morceau={morceau}
            notation={notation}
            onAnnuler={() => onOuvert(false)}
            onValider={(m) => {
              onValider(m);
              onOuvert(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
