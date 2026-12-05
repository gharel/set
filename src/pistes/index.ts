// API publique des pistes générées.
export { PISTES, pisteNumero, pisteJumelle, nomPiste, ecartTempo, tonalitesCompatibles } from './catalogue';
export { GENRES, ORDRE_GENRES, libelleGenre } from './genres';
export type { InfoGenre } from './genres';
export {
  genererPiste,
  sectionA,
  dureeSecondes,
  LIBELLES_SECTIONS,
  TEMPS_PAR_MESURE,
  TEMPS_PAR_PHRASE,
  VERSION_GENERATEUR,
} from './generateur';
export { formaterCamelot, toniqueDe, tonaliteDecalee, demiTonsDe } from './tonalites';
export type { FormateurTonalite } from './tonalites';
export type { DefPiste, Evenement, Instrument, Piste, Section, Timbre, TypeSection } from './types';
