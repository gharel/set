// Lecture des champs des outils (nombres à virgule, durées « 6:12 », heures « 22:30 ») et petits accords de mots.

/** Nombre tapé à la française ou à l’anglaise (« 124,5 », « 124.5 ») ; null si vide ou illisible. */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(/\s/g, '').replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** BPM plausible (20 à 400) ou null. */
export function lireBpm(texte: string): number | null {
  const n = lireNombre(texte);
  return n !== null && n >= 20 && n <= 400 ? n : null;
}

/** Durée « 6:12 », « 1:02:03 » ou « 6 » (minutes) en secondes ; null si illisible. */
export function lireDuree(texte: string): number | null {
  const t = texte.trim();
  if (!t) return null;
  if (/^\d+([.,]\d+)?$/.test(t)) return Math.round(Number(t.replace(',', '.')) * 60);
  const m = /^(?:(\d+):)?(\d{1,3}):(\d{1,2})$/.exec(t);
  if (!m) return null;
  const s = Number(m[3]);
  if (s >= 60) return null;
  return (Number(m[1] ?? 0) * 60 + Number(m[2])) * 60 + s;
}

/** Instant du jour (ms) pour une heure « 22:30 » d’un champ `<input type="time">`, aujourd’hui ; null si vide. */
export function lireHeure(texte: string, jour: number): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(texte.trim());
  if (!m) return null;
  const d = new Date(jour);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d.getTime();
}

/** Texte sans accents ni capitales, pour les recherches (« Clé » → « cle »). */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** « demi-ton » ou « demi-tons », accordé au nombre affiché (pluriel à partir de 2). */
export function motDemiTon(n: number): string {
  return Math.abs(n) >= 2 ? 'demi-tons' : 'demi-ton';
}

/** « cent » ou « cents » (centièmes de demi-ton), accordé au nombre affiché. */
export function motCent(n: number): string {
  return Math.abs(n) >= 2 ? 'cents' : 'cent';
}
