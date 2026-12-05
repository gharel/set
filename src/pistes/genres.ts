// Genres des pistes (spec 002) : fourchettes de tempo sourcées (docs/LOGICIELS.md § D1) et cœur où sont pris les tempos.
import type { Genre } from '@/domaine/types';

export interface InfoGenre {
  id: Genre;
  libelle: string;
  /** Fourchette de tempo habituelle (BPM), sourcée : un ordre de grandeur, pas une norme. */
  fourchette: readonly [number, number];
  /** Cœur de la fourchette (BPM) : les pistes y prennent leur tempo, pour que deux voisines restent à moins de 6 %. */
  coeur: readonly [number, number];
  source: string;
}

export const GENRES: Readonly<Record<Genre, InfoGenre>> = {
  deep: {
    id: 'deep',
    libelle: 'Deep house',
    fourchette: [110, 125],
    coeur: [118, 123],
    source: 'Wikipédia, « Deep house » (docs/LOGICIELS.md § D1)',
  },
  house: {
    id: 'house',
    libelle: 'House',
    fourchette: [115, 130],
    coeur: [121, 126],
    source: 'Wikipédia, « House music » (docs/LOGICIELS.md § D1)',
  },
  tech: {
    id: 'tech',
    libelle: 'Tech house',
    fourchette: [124, 135],
    coeur: [124, 128],
    source: 'Blog Pioneer DJ (AlphaTheta) (docs/LOGICIELS.md § D1)',
  },
  electro: {
    id: 'electro',
    libelle: 'Electro house',
    fourchette: [125, 135],
    coeur: [126, 130],
    source: 'Wikipédia, « Electro house » ; DJ.Studio (docs/LOGICIELS.md § D1)',
  },
  bigroom: {
    id: 'bigroom',
    libelle: 'Big room house',
    fourchette: [126, 132],
    coeur: [127, 130],
    source: 'Wikipédia, « Big room house » (docs/LOGICIELS.md § D1)',
  },
};

/** Ordre d’affichage, du plus lent au plus rapide. */
export const ORDRE_GENRES: readonly Genre[] = ['deep', 'house', 'tech', 'electro', 'bigroom'];

export function libelleGenre(genre: Genre): string {
  return GENRES[genre].libelle;
}
