// Hasard reproductible (spec 002 et 004) : même graine, même suite de nombres.

/** Générateur mulberry32 : renvoie une fonction qui donne un nombre dans [0, 1). */
export function hasard(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entier dans [min, max]. */
export function entre(alea: () => number, min: number, max: number): number {
  return min + Math.floor(alea() * (max - min + 1));
}

/** Réel dans [min, max). */
export function reel(alea: () => number, min: number, max: number): number {
  return min + alea() * (max - min);
}

export function choisir<T>(alea: () => number, liste: readonly T[]): T {
  return liste[Math.floor(alea() * liste.length)];
}

/** Nouvelle graine (pour un essai) : tirée de l’heure, gardée dans le journal pour rejouer l’essai. */
export function nouvelleGraine(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
}
