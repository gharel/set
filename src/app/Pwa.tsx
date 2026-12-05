// Installation et mises à jour (spec 009) : bouton « Installer », aide iPhone, bandeau « Nouvelle version prête ».
import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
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
  const {
    needRefresh: [aMettreAJour, setAMettreAJour],
    offlineReady: [pret, setPret],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });

  useEffect(() => {
    if (pret) {
      toast('Set marche maintenant hors ligne.');
      setPret(false);
    }
  }, [pret, setPret]);

  // Jamais de rechargement automatique : la mise à jour attend le geste de l’utilisateur (une piste peut jouer).
  if (!aMettreAJour) return null;
  return (
    <div role="status" className="border-b bg-primary-soft">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-2 text-sm sm:px-6">
        <span className="font-medium">Nouvelle version prête.</span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setAMettreAJour(false)}>
            Plus tard
          </Button>
          <Button size="sm" onClick={() => updateServiceWorker(true)}>
            Recharger
          </Button>
        </div>
      </div>
    </div>
  );
}
