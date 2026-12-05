// Lecteur compact des démonstrations (spec 002), en attente d’écriture.
import type { Demo } from '@/domaine/types';

export function LecteurDemo({ demo }: { demo: Demo }) {
  return <p className="text-sm text-muted-foreground">{demo.titre}</p>;
}
