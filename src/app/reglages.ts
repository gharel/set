// Réglages (spec 009) lus en direct depuis la base : chaque écran suit les changements sans rechargement.
import { useLiveQuery } from 'dexie-react-hooks';
import { db, ecrireReglages, REGLAGES_DEFAUT, type Reglages } from '@/donnees/db';

export function useReglages(): Reglages & { pret: boolean } {
  // null si la ligne n’existe pas encore, undefined tant que la lecture n’est pas faite.
  const r = useLiveQuery(async () => (await db.reglages.get('reglages')) ?? null, []);
  return { ...REGLAGES_DEFAUT, ...(r ?? {}), pret: r !== undefined };
}

export function reglerUn<K extends keyof Reglages>(cle: K, valeur: Reglages[K]) {
  return ecrireReglages({ [cle]: valeur } as Partial<Reglages>);
}
