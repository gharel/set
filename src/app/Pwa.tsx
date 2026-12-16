// Installation et mises à jour (spec 009) : bouton « Installer », aide iPhone, bandeau « Nouvelle version prête ».
import { useEffect, useState, useSyncExternalStore } from 'react';
import { abonnerMaj, appliquerMaj, etatMaj, majOccupee, rechercherMaj, TEXTES_MAJ } from './maj';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface EvenementInstallation extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let invite: EvenementInstallation | null = null;
const abonnes = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    invite = e as EvenementInstallation;
    abonnes.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    invite = null;
    abonnes.forEach((f) => f());
  });
}

const estIphone = () => typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent);
const estInstallee = () => typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches;

export function BoutonInstaller() {
  const [, maj] = useState(0);
  const [aide, setAide] = useState(false);
  useEffect(() => {
    const f = () => maj((n) => n + 1);
    abonnes.add(f);
    return () => {
      abonnes.delete(f);
    };
  }, []);
  if (estInstallee() || (!invite && !estIphone())) return null;
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          if (!invite) return setAide(true);
          await invite.prompt();
          invite = null;
          maj((n) => n + 1);
        }}
      >
        <Download aria-hidden="true" />
        <span className="max-sm:sr-only">Installer</span>
      </Button>
      <Dialog open={aide} onOpenChange={setAide}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Installer Set sur l’iPhone</DialogTitle>
            <DialogDescription>Touchez le bouton Partager du navigateur, puis « Sur l’écran d’accueil ». Set s’ouvrira ensuite comme une appli, même hors ligne.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function BandeauPwa() {
  const etat = useSyncExternalStore(abonnerMaj, etatMaj);
  const [plusTard, setPlusTard] = useState(false);

  // Première visite : prévenir quand tout est gardé pour le hors-ligne.
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator) || navigator.serviceWorker.controller) return;
    let parti = false;
    void navigator.serviceWorker.getRegistration().then((deja) => {
      if (deja?.active || parti) return;
      void navigator.serviceWorker.ready.then(() => !parti && toast('Set marche maintenant hors ligne.'));
    });
    return () => {
      parti = true;
    };
  }, []);

  // Jamais de rechargement automatique : la mise à jour attend le geste de l’utilisateur (une piste peut jouer).
  if (etat !== 'prete' || plusTard) return null;
  return (
    <div role="status" className="border-b bg-primary-soft">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-2 text-sm sm:px-6">
        <span className="font-medium">Nouvelle version prête.</span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setPlusTard(true)}>
            Plus tard
          </Button>
          <Button size="sm" onClick={() => void appliquerMaj()}>
            Recharger
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Réglages, carte « Version » (spec 011) : recherche d’une mise à jour à la demande. */
export function RechercheMaj() {
  const etat = useSyncExternalStore(abonnerMaj, etatMaj);
  const prete = etat === 'prete';
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant={prete ? 'default' : 'outline'} aria-disabled={majOccupee(etat)} onClick={() => void (prete ? appliquerMaj() : rechercherMaj())}>
        {prete ? 'Mettre à jour' : 'Rechercher une mise à jour'}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {TEXTES_MAJ[etat]}
      </p>
    </div>
  );
}
