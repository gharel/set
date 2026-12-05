import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export default function Introuvable() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">Ce lien ne mène à aucune page de Set.</p>
      <Button asChild>
        <Link to="/">Revenir au parcours</Link>
      </Button>
    </div>
  );
}
