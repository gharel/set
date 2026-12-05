// Magasin React du moteur (zustand) : l’état publié au plus une fois par image, et les commandes.
// Lire de préférence des valeurs simples : useMoteur((s) => s.platines.A.bpm), ou useShallow pour plusieurs champs.
import { create } from 'zustand';
import { moteur, type InstantaneMoteur, type Moteur } from './moteur';

const COMMANDES = [
  // Audio et pistes
  'demarrerAudio',
  'charger',
  'vider',
  // Platines
  'lire',
  'pause',
  'basculerLecture',
  'cueAppui',
  'cueRelache',
  'hotCue',
  'poserHotCue',
  'effacerHotCue',
  'allerA',
  'sauter',
  'boucle',
  'diviserBoucle',
  'doublerBoucle',
  'sortirBoucle',
  'pitch',
  'pitchPas',
  'plagePitch',
  'nudge',
  'keylock',
  'quantize',
  'sync',
  'syncMesure',
  'decaler',
  'optionsPlatine',
  'restreindre',
  // Mixette
  'gain',
  'eq',
  'filtre',
  'fader',
  'crossfader',
  'cueCasque',
  'echo',
  'volumeMaster',
  'modeCasque',
  'melangeCue',
  'volumeCasque',
  'courbeFader',
  'courbeCrossfader',
  'reglerReperesPhrase',
  'mixetteAuNeutre',
  'reinitialiser',
  // Démonstrations
  'jouerDemo',
  'pauseDemo',
  'reprendreDemo',
  'arreterDemo',
  // Outils
  'jouerAccord',
  'jouerClic',
  // Mesures (lecture immédiate, hors rendu)
  'maintenant',
  'position',
  'positions',
  'tempo',
  'piste',
  'heureDePosition',
  'decalageMs',
  'niveaux',
  'niveauxParSeizieme',
  'niveauGravesDb',
  'etatMixette',
  'heureAudioDe',
  'viderMesures',
  'marquerJournal',
] as const;

type NomCommande = (typeof COMMANDES)[number];
export type CommandesMoteur = { [K in NomCommande]: Moteur[K] };
export type EtatMagasinMoteur = InstantaneMoteur & CommandesMoteur;

function lier(): CommandesMoteur {
  const commandes: Partial<Record<NomCommande, unknown>> = {};
  for (const nom of COMMANDES) {
    const methode = moteur[nom] as (...args: unknown[]) => unknown;
    commandes[nom] = methode.bind(moteur);
  }
  return commandes as CommandesMoteur;
}

/** État du moteur (rafraîchi au plus une fois par image) et commandes. */
export const useMoteur = create<EtatMagasinMoteur>()(() => ({ ...moteur.instantane(), ...lier() }));

moteur.abonner((etat) => useMoteur.setState(etat));
