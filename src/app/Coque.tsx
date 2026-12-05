// Coque (PLAN § 4, perso/design.md § 7) : barre du haut, barre latérale dès 900 px, cinq onglets en bas sur téléphone.
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { BookOpen, Disc3, NotebookPen, Route, Settings, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BoutonTheme } from './BoutonTheme';
import { LienPerso } from './LienPerso';
import { Logo } from './Logo';
import { PremierLancement } from './PremierLancement';
import { BandeauPwa, BoutonInstaller } from './Pwa';
import { RappelSauvegarde } from './RappelSauvegarde';
import { useReglages } from './reglages';

interface Lien {
  vers: string;
  nom: string;
  icone: typeof BookOpen;
  /** Chemins qui allument l’onglet. */
  actifSi: string[];
}

export const NAVIGATION: Lien[] = [
  { vers: '/', nom: 'Parcours', icone: Route, actifSi: ['/'] },
  { vers: '/lecons', nom: 'Leçons', icone: BookOpen, actifSi: ['/lecons'] },
  { vers: '/platines', nom: 'Platines', icone: Disc3, actifSi: ['/platines', '/piste', '/bilan'] },
  { vers: '/outils', nom: 'Outils', icone: Wrench, actifSi: ['/outils'] },
  { vers: '/journal', nom: 'Journal', icone: NotebookPen, actifSi: ['/journal'] },
];

function estActif(l: Lien, chemin: string) {
  return l.actifSi.some((p) => (p === '/' ? chemin === '/' : chemin === p || chemin.startsWith(p + '/')));
}

export function Coque() {
  const r = useReglages();
  const { pathname } = useLocation();

  return (
    <div className="min-h-dvh">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2">
        Aller au contenu
      </a>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="flex h-14 items-center gap-2 px-3 sm:px-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-md font-semibold" aria-label="Set, accueil du parcours">
            <Logo className="size-7" />
            <span className="text-base">Set</span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <BoutonInstaller />
            <BoutonTheme />
            <Button asChild variant="ghost" size="icon">
              <Link to="/reglages" aria-label="Réglages" title="Réglages" aria-current={pathname.startsWith('/reglages') ? 'page' : undefined}>
                <Settings aria-hidden="true" />
              </Link>
            </Button>
            <LienPerso />
          </div>
        </div>
      </header>

      <div className="min-[900px]:grid min-[900px]:grid-cols-[240px_1fr]">
        <nav aria-label="Navigation principale" className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto border-r bg-sidebar p-3 min-[900px]:block">
          <ul className="flex flex-col gap-0.5">
            {NAVIGATION.map((l) => {
              const actif = estActif(l, pathname);
              return (
                <li key={l.vers}>
                  <NavLink
                    to={l.vers}
                    end={l.vers === '/'}
                    className={cn('flex h-9 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-sidebar-accent', actif && 'bg-sidebar-accent')}
                    aria-current={actif ? 'page' : undefined}
                  >
                    <l.icone className={cn('size-4', actif && 'text-primary')} aria-hidden="true" />
                    {l.nom}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">
          <BandeauPwa />
          <RappelSauvegarde />
          <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 outline-none sm:px-6 min-[900px]:pb-10">
            <Outlet />
          </main>
          <footer className="mx-auto max-w-5xl px-4 pb-28 text-sm text-muted-foreground sm:px-6 min-[900px]:pb-8">Vos données restent sur cet appareil.</footer>
        </div>
      </div>

      <nav aria-label="Navigation principale" className="zone-sure-bas fixed inset-x-0 bottom-0 z-30 border-t bg-background min-[900px]:hidden">
        <ul className="grid grid-cols-5">
          {NAVIGATION.map((l) => {
            const actif = estActif(l, pathname);
            return (
              <li key={l.vers}>
                <NavLink
                  to={l.vers}
                  end={l.vers === '/'}
                  aria-current={actif ? 'page' : undefined}
                  className={cn('flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground', actif && 'text-foreground')}
                >
                  <l.icone className={cn('size-5', actif && 'text-primary')} aria-hidden="true" />
                  <span className="max-w-full truncate px-0.5">{l.nom}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {r.pret && !r.premierLancementFait && <PremierLancement />}
      <ScrollRestoration />
    </div>
  );
}
