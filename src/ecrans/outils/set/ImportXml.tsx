// Import d’une collection rekordbox au format XML (spec 007) : lu sur l’appareil, on choisit une playlist ou toute la
// collection, on voit ce qui sera ajouté, puis on ajoute à la fin du set.
import { useId, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import type { Morceau } from '@/donnees/db';
import { fr, guillemets, quantite } from '@/domaine/format';
import { lireXmlRekordbox, morceauxDePlaylist, type CollectionRekordbox } from '@/domaine/rekordboxXml';

const TOUTE_LA_COLLECTION = 'collection';

function morceauxChoisis(collection: CollectionRekordbox, choix: string): Morceau[] {
  if (choix === TOUTE_LA_COLLECTION) return collection.morceaux.map((m) => m.morceau);
  const playlist = collection.playlists[Number(choix)];
  return playlist ? morceauxDePlaylist(collection, playlist) : [];
}

function Contenu({ onAjouter, onAnnuler }: { onAjouter: (m: Morceau[]) => void; onAnnuler: () => void }) {
  const id = useId();
  const [erreur, setErreur] = useState<string | null>(null);
  const [nomFichier, setNomFichier] = useState('');
  const [collection, setCollection] = useState<CollectionRekordbox | null>(null);
  const [choix, setChoix] = useState(TOUTE_LA_COLLECTION);

  async function lire(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    setErreur(null);
    setCollection(null);
    if (!fichier) return;
    setNomFichier(fichier.name);
    let texte: string;
    try {
      texte = await fichier.text();
    } catch {
      setErreur('Ce fichier n’a pas pu être lu.');
      return;
    }
    const resultat = lireXmlRekordbox(texte);
    if (!resultat.ok) {
      setErreur(resultat.erreur);
      return;
    }
    setCollection(resultat.collection);
    setChoix(resultat.collection.playlists.length ? '0' : TOUTE_LA_COLLECTION);
  }

  const choisis = collection ? morceauxChoisis(collection, choix) : [];
  const apercu = choisis.slice(0, 5);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-f`}>Fichier XML exporté par rekordbox</Label>
        <input
          id={`${id}-f`}
          type="file"
          accept=".xml,text/xml,application/xml"
          onChange={lire}
          aria-describedby={`${id}-aide`}
          className="block w-full min-w-0 text-sm file:mr-3 file:h-9 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:text-sm file:font-medium file:text-foreground hover:file:bg-accent pointer-coarse:file:h-11"
        />
        <p id={`${id}-aide`} className="text-xs text-muted-foreground">
          {fr('Dans rekordbox : « File », puis « Export Collection in xml format ». Le fichier est lu sur cet appareil, rien n’est envoyé.')}
        </p>
      </div>

      {erreur && (
        <p role="alert" className="rounded-lg bg-destructive-soft px-3 py-2 text-sm text-destructive">
          {erreur}
        </p>
      )}

      {collection && (
        <div className="flex flex-col gap-3">
          <p className="text-sm">
            {fr(
              `${guillemets(nomFichier)}${collection.produit?.version ? ` (rekordbox ${collection.produit.version})` : ''} : ${quantite(collection.morceaux.length, 'morceau', 'morceaux')}, ${quantite(collection.playlists.length, 'playlist')}.`,
            )}
          </p>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-p`}>Morceaux à ajouter</Label>
            <select
              id={`${id}-p`}
              value={choix}
              onChange={(e) => setChoix(e.target.value)}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm shadow-xs pointer-coarse:h-11 dark:bg-input/30"
            >
              {collection.playlists.map((p, i) => (
                <option key={i} value={String(i)}>
                  {fr(`Playlist ${p.chemin.join(' / ')} (${quantite(p.ids.length, 'morceau', 'morceaux')})`)}
                </option>
              ))}
              <option value={TOUTE_LA_COLLECTION}>{fr(`Toute la collection (${quantite(collection.morceaux.length, 'morceau', 'morceaux')})`)}</option>
            </select>
          </div>
          <div aria-live="polite" className="flex flex-col gap-1.5 text-sm">
            <p className="font-medium">{choisis.length === 0
                ? 'Cette playlist est vide.'
                : fr(`${quantite(choisis.length, 'morceau', 'morceaux')} ${choisis.length > 1 ? 'seront ajoutés' : 'sera ajouté'} à la fin du set, dans cet ordre.`)}</p>
            {apercu.length > 0 && (
              <ol className="list-decimal pl-5 text-muted-foreground">
                {apercu.map((m, i) => (
                  <li key={i}>{m.artiste ? `${m.artiste}, ${m.titre}` : m.titre}</li>
                ))}
                {choisis.length > apercu.length && <li className="list-none">{fr(`et ${choisis.length - apercu.length} de plus`)}</li>}
              </ol>
            )}
            <p className="text-xs text-muted-foreground">
              {fr('L’énergie n’est pas dans le fichier : chaque morceau reçoit 5 sur 10, à ajuster ensuite.')}
            </p>
          </div>
          {collection.avertissements.length > 0 && (
            <details className="text-sm">
              <summary className="flex min-h-9 cursor-pointer items-center text-warning pointer-coarse:min-h-11">
                {quantite(collection.avertissements.length, 'remarque')}
              </summary>
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 text-xs text-muted-foreground">
                {collection.avertissements.slice(0, 50).map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onAnnuler}>
          Annuler
        </Button>
        <Button type="button" disabled={!choisis.length} onClick={() => onAjouter(choisis)}>
          {choisis.length ? `Ajouter ${quantite(choisis.length, 'morceau', 'morceaux')}` : 'Ajouter'}
        </Button>
      </DialogFooter>
    </div>
  );
}

export function ImportXml({ ouvert, onOuvert, onAjouter }: { ouvert: boolean; onOuvert: (o: boolean) => void; onAjouter: (m: Morceau[]) => void }) {
  return (
    <Dialog open={ouvert} onOpenChange={onOuvert}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Importer depuis rekordbox</DialogTitle>
          <DialogDescription>
            {fr('Titre, artiste, BPM, tonalité, durée et emplacement du fichier sont repris. L’emplacement sert à l’export M3U8.')}
          </DialogDescription>
        </DialogHeader>
        {ouvert && (
          <Contenu
            onAnnuler={() => onOuvert(false)}
            onAjouter={(m) => {
              onAjouter(m);
              onOuvert(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
