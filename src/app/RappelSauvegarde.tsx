// Rappel discret d’exporter (spec 009) : rien exporté depuis 30 jours et au moins 5 séances.
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { db } from '@/donnees/db';
import { doitRappelerSauvegarde } from '@/donnees/sauvegarde';
import { reglerUn, useReglages } from './reglages';

export function RappelSauvegarde() {
  const r = useReglages();
  const seances = useLiveQuery(() => db.seances.count(), [], 0);
  const [maintenant] = useState(() => Date.now());
  if (!r.pret || !doitRappelerSauvegarde(r, seances, maintenant)) return null;
  return (
    <div role="status" className="border-b">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-2 text-sm sm:px-6">
        <span>Pensez à exporter vos données : elles ne sont que sur cet appareil.</span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => reglerUn('rappelSauvegardeVu', maintenant)}>
            Plus tard
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to="/reglages#donnees">Exporter</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
