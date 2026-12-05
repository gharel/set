// Onglet Outils (PLAN § 4 et § 10) : la liste des outils.
import { Link } from 'react-router';
import { ArrowLeftRight, BookA, ChevronRight, CircleDot, Gauge, Keyboard, ListMusic, Timer } from 'lucide-react';

const OUTILS = [
  { vers: '/outils/roue', nom: 'Roue harmonique', detail: 'Les 24 tonalités, leurs voisines et l’effet du pitch.', icone: CircleDot },
  { vers: '/outils/tempo', nom: 'Calculateur de tempo', detail: 'Le pitch pour passer d’un BPM à un autre.', icone: Gauge },
  { vers: '/outils/compteur', nom: 'Compteur de temps et de phrases', detail: 'Tap tempo, puis temps, mesure et phrase en cours.', icone: Timer },
  { vers: '/outils/set', nom: 'Préparer un set', detail: 'Vos morceaux, l’ordre, les enchaînements, l’import rekordbox.', icone: ListMusic },
  { vers: '/outils/correspondances', nom: 'Correspondances Serato DJ et rekordbox', detail: 'Le même geste sous deux noms.', icone: ArrowLeftRight },
  { vers: '/outils/raccourcis', nom: 'Raccourcis clavier', detail: 'Les touches de Set et leurs équivalents.', icone: Keyboard },
  { vers: '/outils/lexique', nom: 'Lexique', detail: 'Les mots du mix, expliqués.', icone: BookA },
];

export default function Outils() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Outils</h1>
      <ul className="flex flex-col divide-y rounded-lg border">
        {OUTILS.map((o) => (
          <li key={o.vers}>
            <Link to={o.vers} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <o.icone className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{o.nom}</span>
                <span className="text-sm text-muted-foreground">{o.detail}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
