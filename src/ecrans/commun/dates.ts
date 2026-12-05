// Dates en français pour les écrans : « mercredi 3 décembre », « Hier », « 14 h 05 ».
import { ESPACE_INSECABLE } from '@/domaine/format';

const e = ESPACE_INSECABLE;
const JOUR_MS = 24 * 60 * 60 * 1000;

function minuit(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** « 3 décembre 2026 ». */
export function dateLongue(t: number): string {
  const d = new Date(t);
  return `${d.getDate()}${e}${d.toLocaleDateString('fr-FR', { month: 'long' })}${e}${d.getFullYear()}`;
}

/** « mercredi 3 décembre ». */
export function dateJour(t: number): string {
  const d = new Date(t);
  return `${d.toLocaleDateString('fr-FR', { weekday: 'long' })} ${d.getDate()}${e}${d.toLocaleDateString('fr-FR', { month: 'long' })}`;
}

/** « 3 déc. » (axes des graphiques). */
export function dateCourte(t: number): string {
  const d = new Date(t);
  return `${d.getDate()}${e}${d.toLocaleDateString('fr-FR', { month: 'short' })}`;
}

/** « 14 h 05 ». */
export function heure(t: number): string {
  const d = new Date(t);
  return `${d.getHours()}${e}h${e}${String(d.getMinutes()).padStart(2, '0')}`;
}

/** « Aujourd’hui », « Hier », « Mardi » (moins d’une semaine), sinon « 3 décembre » (« 3 décembre 2025 » une autre année). */
export function jourRelatif(t: number, maintenant: number): string {
  const ecart = Math.round((minuit(maintenant) - minuit(t)) / JOUR_MS);
  if (ecart === 0) return 'Aujourd’hui';
  if (ecart === 1) return 'Hier';
  const d = new Date(t);
  if (ecart > 1 && ecart < 7) {
    const jour = d.toLocaleDateString('fr-FR', { weekday: 'long' });
    return jour.charAt(0).toUpperCase() + jour.slice(1);
  }
  const memeAnnee = d.getFullYear() === new Date(maintenant).getFullYear();
  return memeAnnee ? `${d.getDate()}${e}${d.toLocaleDateString('fr-FR', { month: 'long' })}` : dateLongue(t);
}

/** Valeur d’un champ `<input type="date">` (AAAA-MM-JJ, heure locale). */
export function versChampDate(t: number): string {
  const d = new Date(t);
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

/** Instant (midi, heure locale) d’une valeur de champ date ; null si vide ou illisible. */
export function depuisChampDate(valeur: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valeur);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).getTime();
}
