// Libellés partagés par les écrans : logiciels, matériel, niveaux, liens d’exercice, versions vérifiées.
import type { Logiciel, Materiel, Niveau, IdExercice, Notation } from '@/domaine/types';
import { ESPACE_INSECABLE } from '@/domaine/format';

export const NOMS_LOGICIEL: Record<Logiciel, string> = {
  'serato-lite': 'Serato DJ Lite',
  'serato-pro': 'Serato DJ Pro',
  rekordbox: 'rekordbox',
  'les-deux': 'Serato DJ et rekordbox',
};

export const NOMS_MATERIEL: Record<Materiel, string> = {
  sans: 'sans contrôleur',
  controleur: 'avec un contrôleur',
  club: 'platines de club',
};

export const LIBELLES_NIVEAU: Record<Niveau, string> = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' };

export const LIBELLES_NOTATION: Record<Notation, string> = {
  camelot: '1A-12B',
  openkey: 'Open Key',
  classique: 'Classique (Am, C)',
};

/** Lien vers un exercice (spec 004) : `/exercice/caler?niveau=moyen&variante=longue`. */
export function lienExercice(id: IdExercice, niveau?: Niveau, variante?: string): string {
  const p = new URLSearchParams();
  if (niveau) p.set('niveau', niveau);
  if (variante) p.set('variante', variante);
  const q = p.toString();
  return `/exercice/${id}${q ? `?${q}` : ''}`;
}

/** Versions de Serato DJ et de rekordbox vérifiées pour les leçons (docs/LOGICIELS.md, recherche du 2026-12-05). */
export const VERSIONS_VERIFIEES = {
  serato: 'Serato DJ Pro 5.2.0',
  rekordbox: 'rekordbox 7.3.0',
  /** Date de vérification, AAAA-MM-JJ. */
  le: '2026-12-05',
} as const;

/** « 5 décembre 2026 » à partir de « 2026-12-05 » (ou « décembre 2026 » à partir de « 2026-12 »). */
export function dateIso(iso: string): string {
  const [a, m, j] = iso.split('-').map(Number);
  if (!a || !m) return iso;
  const mois = new Date(a, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long' });
  return j ? `${j}${ESPACE_INSECABLE}${mois}${ESPACE_INSECABLE}${a}` : `${mois}${ESPACE_INSECABLE}${a}`;
}

/** L’onglet logiciel à ouvrir d’abord (spec 005) : rekordbox pour un profil rekordbox, Serato DJ sinon. */
export function ongletParDefaut(logiciel: Logiciel | null): 'serato' | 'rekordbox' {
  return logiciel === 'rekordbox' ? 'rekordbox' : 'serato';
}
