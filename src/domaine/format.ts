// Mise en forme des nombres et des textes affichés, en typographie française :
// virgule décimale, signe moins (U+2212), espace insécable (U+00A0) avant : ; ! ? et entre un nombre et son unité,
// guillemets « » avec espaces insécables à l’intérieur.

/** Espace insécable U+00A0 (écrite par son code pour rester visible dans le source). */
export const ESPACE_INSECABLE = String.fromCharCode(0xa0);
/** Signe moins U+2212. */
export const MOINS = String.fromCharCode(0x2212);

export interface OptionsNombre {
  /** Écrire « + » devant les valeurs positives (jamais devant zéro). */
  signe?: boolean;
  /** Retirer les zéros inutiles après la virgule (« 124 » plutôt que « 124,00 »). */
  sansZerosInutiles?: boolean;
}

/** Nombre en français : `nombre(0.05, 2)` → « 0,05 », `nombre(-3.2, 1)` → « −3,2 », `nombre(12500)` → « 12 500 ». */
export function nombre(v: number, decimales = 0, options: OptionsNombre = {}): string {
  if (!Number.isFinite(v)) return '–';
  const facteur = 10 ** decimales;
  const arrondi = Math.round(Math.abs(v) * facteur) / facteur;
  let texte = arrondi.toFixed(decimales);
  if (options.sansZerosInutiles && texte.includes('.')) texte = texte.replace(/\.?0+$/, '');
  const [entier, fraction] = texte.split('.');
  const groupe = entier.length > 4 ? entier.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_INSECABLE) : entier;
  const corps = fraction ? `${groupe},${fraction}` : groupe;
  if (arrondi === 0) return corps;
  if (v < 0) return MOINS + corps;
  return options.signe ? `+${corps}` : corps;
}

/** Nombre suivi de son unité, séparés par une espace insécable : « 12 ms », « 0,05 BPM », « −3 dB ». */
export function avecUnite(v: number, unite: string, decimales = 0, options: OptionsNombre = {}): string {
  return `${nombre(v, decimales, options)}${ESPACE_INSECABLE}${unite}`;
}

/** Pourcentage (valeur déjà en %) : `pourcent(3.2258, 2, { signe: true })` → « +3,23 % ». */
export function pourcent(v: number, decimales = 2, options: OptionsNombre = {}): string {
  return avecUnite(v, '%', decimales, options);
}

/** Texte entre guillemets français : « texte ». */
export function guillemets(texte: string): string {
  return `«${ESPACE_INSECABLE}${texte}${ESPACE_INSECABLE}»`;
}

/**
 * Normalise la typographie d’un texte écrit avec des espaces ordinaires :
 * espace insécable avant : ; ! ?, à l’intérieur des guillemets, et entre un chiffre et le mot ou l’unité qui suit.
 */
export function fr(texte: string): string {
  return texte
    .replace(/ +([:;!?])/g, `${ESPACE_INSECABLE}$1`)
    .replace(/« +/g, `«${ESPACE_INSECABLE}`)
    .replace(/ +»/g, `${ESPACE_INSECABLE}»`)
    .replace(/(\d) (?=[\p{L}%])/gu, `$1${ESPACE_INSECABLE}`);
}

/** Quantité avec le mot accordé : `quantite(1, 'phrase')` → « 1 phrase », `quantite(3, 'phrase')` → « 3 phrases ». */
export function quantite(n: number, singulier: string, pluriel = `${singulier}s`, decimales = 0): string {
  const mot = Math.abs(n) >= 2 ? pluriel : singulier;
  return `${nombre(n, decimales, { sansZerosInutiles: true })}${ESPACE_INSECABLE}${mot}`;
}

/** Durée lisible : « 45 s », « 4 min 32 s », « 1 h 05 min ». */
export function duree(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  const h = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const e = ESPACE_INSECABLE;
  if (h > 0) return `${h}${e}h${e}${String(min).padStart(2, '0')}${e}min`;
  if (min > 0) return sec > 0 ? `${min}${e}min${e}${sec}${e}s` : `${min}${e}min`;
  return `${sec}${e}s`;
}

/** Minutage d’horloge : « 4:32 », « 1:02:03 ». */
export function minutage(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  const h = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(min).padStart(2, '0')}:${sec}` : `${min}:${sec}`;
}

/** Arrondi à n décimales, sans zéro négatif. */
export function arrondir(v: number, decimales = 0): number {
  const facteur = 10 ** decimales;
  const r = Math.round(v * facteur) / facteur;
  return r === 0 ? 0 : r;
}
