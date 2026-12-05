// API publique du moteur audio (voir API.md).
export { moteur, memeDefinition } from './moteur';
export type { EtatDemoUi, EtatMixetteUi, EtatPlatineUi, InstantaneMoteur } from './moteur';
export { useMoteur } from './store';
export type { CommandesMoteur, EtatMagasinMoteur } from './store';
export { textePosition, positionMusicale, rapportLecture, TAILLES_BOUCLE, PLAGES_PITCH, PAS_PITCH_FIN } from './platine';
export type { Fonction, OptionsPlatine, PlagePitch } from './platine';
export {
  EQ_MIN_DB,
  EQ_MAX_DB,
  GAIN_MIN_DB,
  GAIN_MAX_DB,
  FREQ_GRAVES_MEDIUMS,
  FREQ_MEDIUMS_AIGUS,
  dbVersGain,
  gainVersDb,
  gainEq,
  gainFader,
  gainsCrossfader,
  routageCasque,
  niveauGravesDb,
} from './mixage';
export type { CourbeCrossfader, CourbeFader, EtatMixette, EtatVoie, ModeCasque } from './mixage';
export { decalageMs, parSeizieme, combinerNiveaux, SILENCE_DB } from './mesures';
export type { EntreeJournal, InstantaneMixage, Niveau, Releve, Seizieme } from './mesures';
export { formeApprochee, formeOnde, VALEURS_PAR_TEMPS, VERSION_MOTEUR } from './formeOnde';
export type { FormeOnde } from './formeOnde';
