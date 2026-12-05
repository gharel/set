// Routage par ancre (PLAN § 4) : #/lecons/2.3, retour système respecté. Écrans chargés à la demande.
import { lazy, Suspense, type ReactNode } from 'react';
import { createHashRouter, RouterProvider } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Chargement } from './Chargement';
import { Coque } from './Coque';

const Parcours = lazy(() => import('@/ecrans/Parcours'));
const Lecons = lazy(() => import('@/ecrans/Lecons'));
const FicheLecon = lazy(() => import('@/ecrans/FicheLecon'));
const Platines = lazy(() => import('@/ecrans/Platines'));
const Exercice = lazy(() => import('@/ecrans/Exercice'));
const Bilan = lazy(() => import('@/ecrans/Bilan'));
const FichePiste = lazy(() => import('@/ecrans/FichePiste'));
const Outils = lazy(() => import('@/ecrans/Outils'));
const Roue = lazy(() => import('@/ecrans/outils/Roue'));
const Tempo = lazy(() => import('@/ecrans/outils/Tempo'));
const Compteur = lazy(() => import('@/ecrans/outils/Compteur'));
const PreparerSet = lazy(() => import('@/ecrans/outils/PreparerSet'));
const Correspondances = lazy(() => import('@/ecrans/outils/Correspondances'));
const Raccourcis = lazy(() => import('@/ecrans/outils/Raccourcis'));
const Lexique = lazy(() => import('@/ecrans/outils/Lexique'));
const Journal = lazy(() => import('@/ecrans/Journal'));
const Seance = lazy(() => import('@/ecrans/journal/Seance'));
const Mix = lazy(() => import('@/ecrans/journal/Mix'));
const Progres = lazy(() => import('@/ecrans/journal/Progres'));
const Reglages = lazy(() => import('@/ecrans/Reglages'));
const APropos = lazy(() => import('@/ecrans/APropos'));
const Introuvable = lazy(() => import('@/ecrans/Introuvable'));

const s = (n: ReactNode) => <Suspense fallback={<Chargement />}>{n}</Suspense>;

const routeur = createHashRouter([
  {
    element: <Coque />,
    children: [
      { path: '/', element: s(<Parcours />) },
      { path: '/lecons', element: s(<Lecons />) },
      { path: '/lecons/:id', element: s(<FicheLecon />) },
      { path: '/platines', element: s(<Platines />) },
      { path: '/bilan/:id', element: s(<Bilan />) },
      { path: '/piste/:numero', element: s(<FichePiste />) },
      { path: '/outils', element: s(<Outils />) },
      { path: '/outils/roue', element: s(<Roue />) },
      { path: '/outils/tempo', element: s(<Tempo />) },
      { path: '/outils/compteur', element: s(<Compteur />) },
      { path: '/outils/set', element: s(<PreparerSet />) },
      { path: '/outils/set/:id', element: s(<PreparerSet />) },
      { path: '/outils/correspondances', element: s(<Correspondances />) },
      { path: '/outils/raccourcis', element: s(<Raccourcis />) },
      { path: '/outils/lexique', element: s(<Lexique />) },
      { path: '/journal', element: s(<Journal />) },
      { path: '/journal/seance', element: s(<Seance />) },
      { path: '/journal/mix', element: s(<Mix />) },
      { path: '/journal/mix/:id', element: s(<Mix />) },
      { path: '/journal/progres', element: s(<Progres />) },
      { path: '/reglages', element: s(<Reglages />) },
      { path: '/a-propos', element: s(<APropos />) },
      { path: '*', element: s(<Introuvable />) },
    ],
  },
  // Exercice en cours : plein écran, sans onglets, pour laisser la place aux platines (PLAN § 4).
  { path: '/exercice/:id', element: s(<Exercice />) },
]);

export function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <RouterProvider router={routeur} />
      <Toaster position="top-center" />
    </TooltipProvider>
  );
}
