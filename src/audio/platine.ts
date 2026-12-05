// Comportement d’une platine (spec 003), sans audio : lecture, Cue, hot cues, boucles, sauts, pitch, nudge, sync,
// key lock, quantize. Chaque commande reçoit l’heure audio t et renvoie l’effet que la couche Web Audio doit appliquer.
import { Horloge, modulo, type Boucle } from './horloge';

export type PlagePitch = 8 | 16 | 50;
export const PLAGES_PITCH: readonly PlagePitch[] = [8, 16, 50];
/** Fonctions qu’un exercice peut interdire (grisées avec la raison). */
export type Fonction = 'sync' | 'quantize' | 'keylock';
/** Tailles de boucle automatique, en temps. */
export const TAILLES_BOUCLE: readonly number[] = [0.25, 0.5, 1, 2, 4, 8, 16, 32];
/** Pas fin du pitch : 0,02 %. */
export const PAS_PITCH_FIN = 0.0002;
/** On ne recule pas plus d’une phrase avant le début de la piste (silence). */
export const POSITION_MIN = -32;

/**
 * Effet d’une commande sur le son :
 * - `reancrage` : le tempo, la vitesse de lecture ou la boucle changent, la position continue (on annule ce qui n’a pas
 *   encore commencé et on replanifie) ;
 * - `saut` : la position change d’un coup (on coupe ce qui sonne, on repart de la nouvelle position) ;
 * - `depart` : la lecture commence ; `arret` : elle s’arrête.
 */
export type Effet = 'aucun' | 'reancrage' | 'saut' | 'depart' | 'arret';

export interface OptionsPlatine {
  plagePitch: PlagePitch;
  /** Pas des boutons pitch − et + (fraction) : 0,0002 par défaut, 0,001 pour « Garder le calage ». */
  pasPitch: number;
  /** Arrondit tout réglage du pitch au pas (pitch à pas grossier imposé par un exercice). */
  arrondirPitch: boolean;
  /** Force du nudge (fraction) : 0,04 = ±4 % tant qu’on appuie. */
  forceNudge: number;
  /** Sync aligne aussi la position dans la mesure (sinon au temps près). */
  syncMesure: boolean;
}

export const OPTIONS_PLATINE_DEFAUT: OptionsPlatine = {
  plagePitch: 8,
  pasPitch: PAS_PITCH_FIN,
  arrondirPitch: false,
  forceNudge: 0.04,
  syncMesure: false,
};

/** Écart ramené dans [−periode/2, periode/2[. */
export function ecartReplie(ecart: number, periode: number): number {
  return modulo(ecart + periode / 2, periode) - periode / 2;
}

export class Platine {
  readonly horloge = new Horloge(120);
  chargee = false;
  totalTemps = 0;
  /** Point de cue (temps). */
  cue = 0;
  /** Hot cues 1 à 4 (temps), null = libre. Le hot cue 1 est posé sur le premier temps au chargement. */
  hotCues: (number | null)[] = [0, null, null, null];
  keylock = false;
  sync = false;
  quantize = false;
  /** Taille choisie pour la prochaine boucle automatique (temps). */
  tailleBoucle = 4;
  /** Lecture tant que Cue est maintenu (à l’arrêt, sur le point de cue). */
  apercuCue = false;
  /** Fonctions interdites par l’exercice en cours, avec la raison affichée. */
  restrictions: Partial<Record<Fonction, string>> = {};
  options: OptionsPlatine = { ...OPTIONS_PLATINE_DEFAUT };

  // --- Lecture de l’état -------------------------------------------------------------------

  get lecture(): boolean {
    return this.horloge.lecture;
  }

  position(t: number): number {
    return this.horloge.position(t);
  }

  /** Tempo affiché (BPM, sans nudge). */
  tempoBase(): number {
    return this.horloge.tempoBase();
  }

  /** Tempo réel (BPM, nudge compris). */
  tempo(): number {
    return this.horloge.tempo();
  }

  /** Vitesse de lecture des tampons : rapport de tempo sans key lock, 1 avec (seul l’espacement des notes change). */
  vitesseLecture(): number {
    return rapportLecture(this.horloge.tempo(), this.horloge.tempoOrigine, this.keylock);
  }

  get boucle(): Boucle | null {
    return this.horloge.boucle;
  }

  // --- Chargement --------------------------------------------------------------------------

  /** Charge une piste : arrêt, position 0, cue et hot cue 1 sur le premier temps. Le pitch est gardé. */
  charger(totalTemps: number, tempoOrigine: number, t: number): Effet {
    const etaitEnLecture = this.lecture;
    const h = this.horloge;
    h.lecture = false;
    h.boucle = null;
    h.nudge = 0;
    h.tempoOrigine = tempoOrigine;
    h.ancreP = 0;
    h.ancreT = t;
    this.chargee = true;
    this.totalTemps = totalTemps;
    this.cue = 0;
    this.hotCues = [0, null, null, null];
    this.apercuCue = false;
    return etaitEnLecture ? 'arret' : 'aucun';
  }

  // --- Lecture, pause, Cue -------------------------------------------------------------------

  lire(t: number, autre?: Platine): Effet {
    if (!this.chargee) return 'aucun';
    if (this.lecture) {
      // Lecture pendant un Cue maintenu : la lecture continue quand on relâche Cue.
      this.apercuCue = false;
      return 'aucun';
    }
    if (this.horloge.position(t) >= this.totalTemps) return 'aucun';
    this.horloge.lire(t);
    if (this.sync && autre && autre.chargee && autre.lecture) this.alignerPhase(autre, t);
    return 'depart';
  }

  pause(t: number): Effet {
    if (!this.lecture) return 'aucun';
    this.apercuCue = false;
    this.horloge.pause(t);
    return 'arret';
  }

  basculerLecture(t: number, autre?: Platine): Effet {
    return this.lecture && !this.apercuCue ? this.pause(t) : this.lire(t, autre);
  }

  /**
   * Appui sur Cue, comme dans les logiciels : en lecture, revient au cue et s’arrête ; à l’arrêt hors du cue, pose le cue
   * (sur le temps le plus proche avec quantize) ; à l’arrêt sur le cue, joue tant qu’on appuie.
   */
  cueAppui(t: number): Effet {
    if (!this.chargee) return 'aucun';
    if (this.lecture && !this.apercuCue) {
      this.horloge.pause(t);
      this.allerSansBoucle(this.cue, t);
      return 'arret';
    }
    if (this.lecture) return 'aucun';
    const pos = this.position(t);
    if (Math.abs(pos - this.cue) < 1e-6) {
      this.apercuCue = true;
      this.horloge.lire(t);
      return 'depart';
    }
    this.cue = this.quantize ? Math.round(pos) : pos;
    this.horloge.allerA(this.cue, t);
    return 'aucun';
  }

  /** Relâche Cue : après une écoute maintenue, retour au cue et arrêt. */
  cueRelache(t: number): Effet {
    if (!this.apercuCue) return 'aucun';
    this.apercuCue = false;
    this.horloge.pause(t);
    this.allerSansBoucle(this.cue, t);
    return 'arret';
  }

  // --- Hot cues ----------------------------------------------------------------------------

  /** Appui sur un hot cue (0 à 3) : le pose s’il est libre, sinon y saute (en gardant la phase avec quantize). */
  hotCue(i: number, t: number): Effet {
    if (!this.chargee || i < 0 || i > 3) return 'aucun';
    const point = this.hotCues[i];
    const pos = this.position(t);
    if (point === null) {
      this.hotCues[i] = this.quantize ? Math.round(pos) : pos;
      return 'aucun';
    }
    const cible = this.lecture && this.quantize ? point + (pos - Math.round(pos)) : point;
    return this.allerA(cible, t);
  }

  poserHotCue(i: number, position: number): void {
    if (i >= 0 && i <= 3) this.hotCues[i] = position;
  }

  effacerHotCue(i: number): void {
    if (i >= 0 && i <= 3) this.hotCues[i] = null;
  }

  // --- Déplacements ------------------------------------------------------------------------

  /** Va à une position (temps). Une boucle qui ne la contient pas est quittée. */
  allerA(position: number, t: number): Effet {
    if (!this.chargee) return 'aucun';
    this.allerSansBoucle(position, t);
    return this.lecture ? 'saut' : 'aucun';
  }

  /** Saut de ±n temps (1 temps, 4 = une mesure, 32 = une phrase). En boucle, la boucle se déplace avec la lecture. */
  sauter(n: number, t: number): Effet {
    if (!this.chargee) return 'aucun';
    const pos = this.position(t);
    const cible = this.borner(pos + n);
    const b = this.horloge.boucle;
    if (b) this.horloge.boucle = { debut: b.debut + (cible - pos), fin: b.fin + (cible - pos) };
    this.horloge.allerA(cible, t);
    return this.lecture ? 'saut' : 'aucun';
  }

  /** Décale la phase : se cale au temps le plus proche de la position de référence, puis se met en retard de ms (négatif = en avance). */
  decaler(ms: number, positionReference: number, t: number): Effet {
    if (!this.chargee) return 'aucun';
    const pos = this.position(t);
    const alignee = pos + ecartReplie(positionReference - pos, 1);
    const cible = alignee - (ms / 1000) * (this.tempo() / 60);
    this.horloge.allerA(this.borner(cible), t);
    return this.lecture ? 'saut' : 'aucun';
  }

  // --- Boucles -----------------------------------------------------------------------------

  /** Boucle automatique de la longueur donnée ; la même longueur une deuxième fois la quitte. */
  boucleAuto(longueur: number, t: number): Effet {
    if (!this.chargee) return 'aucun';
    const b = this.horloge.boucle;
    if (b && Math.abs(b.fin - b.debut - longueur) < 1e-9) return this.sortirBoucle(t);
    this.tailleBoucle = longueur;
    if (b) return this.redimensionner(longueur, t);
    const pos = this.position(t);
    const grille = Math.min(1, longueur);
    const debut = this.quantize ? Math.round(pos / grille) * grille : pos;
    this.horloge.poserBoucle({ debut, fin: debut + longueur }, t);
    return this.lecture ? 'reancrage' : 'aucun';
  }

  diviserBoucle(t: number): Effet {
    const nouvelle = Math.max(TAILLES_BOUCLE[0], this.tailleBoucle / 2);
    this.tailleBoucle = nouvelle;
    return this.horloge.boucle ? this.redimensionner(nouvelle, t) : 'aucun';
  }

  doublerBoucle(t: number): Effet {
    const nouvelle = Math.min(TAILLES_BOUCLE[TAILLES_BOUCLE.length - 1], this.tailleBoucle * 2);
    this.tailleBoucle = nouvelle;
    return this.horloge.boucle ? this.redimensionner(nouvelle, t) : 'aucun';
  }

  /** Sortie de boucle sans trou : la lecture continue depuis la position en cours. */
  sortirBoucle(t: number): Effet {
    if (!this.horloge.boucle) return 'aucun';
    this.horloge.poserBoucle(null, t);
    return this.lecture ? 'reancrage' : 'aucun';
  }

  private redimensionner(longueur: number, t: number): Effet {
    const b = this.horloge.boucle;
    if (!b) return 'aucun';
    const avant = this.position(t);
    this.horloge.poserBoucle({ debut: b.debut, fin: b.debut + longueur }, t);
    if (!this.lecture) return 'aucun';
    return Math.abs(this.position(t) - avant) > 1e-9 ? 'saut' : 'reancrage';
  }

  // --- Pitch, nudge, key lock, quantize ---------------------------------------------------

  /** Règle le pitch (fraction), borné à la plage et arrondi au pas si l’exercice l’impose. */
  reglerPitch(pitch: number, t: number): Effet {
    const plage = this.options.plagePitch / 100;
    let p = Math.max(-plage, Math.min(plage, pitch));
    if (this.options.arrondirPitch && this.options.pasPitch > 0) {
      p = Math.round(p / this.options.pasPitch) * this.options.pasPitch;
    }
    p = Math.round(p * 1e9) / 1e9;
    if (p === this.horloge.pitch) return 'aucun';
    this.horloge.reglerPitch(p, t);
    return 'reancrage';
  }

  /** Bouton pitch − (−1) ou + (+1), d’un pas. */
  pitchPas(sens: number, t: number): Effet {
    return this.reglerPitch(this.horloge.pitch + sens * this.options.pasPitch, t);
  }

  reglerPlage(plage: PlagePitch, t: number): Effet {
    this.options.plagePitch = plage;
    return this.reglerPitch(this.horloge.pitch, t);
  }

  /** Nudge tant qu’on appuie : −1 freine, +1 accélère, 0 relâche. */
  nudge(sens: number, t: number): Effet {
    const n = Math.sign(sens) * this.options.forceNudge;
    if (n === this.horloge.nudge) return 'aucun';
    this.horloge.reglerNudge(n, t);
    return this.lecture ? 'reancrage' : 'aucun';
  }

  reglerKeylock(actif: boolean, t: number): Effet {
    const v = actif && !this.restrictions.keylock;
    if (v === this.keylock) return 'aucun';
    this.horloge.reancrer(t);
    this.keylock = v;
    return this.lecture ? 'reancrage' : 'aucun';
  }

  reglerQuantize(actif: boolean): void {
    this.quantize = actif && !this.restrictions.quantize;
  }

  // --- Sync --------------------------------------------------------------------------------

  /** Sync : aligne le tempo sur l’autre platine, puis la phase (au temps, ou à la mesure) si les deux jouent. */
  reglerSync(actif: boolean, autre: Platine | null, t: number): Effet {
    if (!actif || this.restrictions.sync) {
      this.sync = false;
      return 'aucun';
    }
    this.sync = true;
    if (!autre || !autre.chargee || !this.chargee) return 'aucun';
    const effet = this.suivreTempo(autre.tempoBase(), t);
    if (this.lecture && autre.lecture) return this.alignerPhase(autre, t);
    return effet;
  }

  /** Règle le pitch pour atteindre un tempo (borné à la plage). Renvoie l’effet. */
  suivreTempo(tempo: number, t: number): Effet {
    return this.reglerPitch(tempo / this.horloge.tempoOrigine - 1, t);
  }

  /** Aligne la phase sur l’autre platine, au temps près (ou à la mesure près avec l’option « sync de mesure »). */
  alignerPhase(autre: Platine, t: number): Effet {
    const periode = this.options.syncMesure ? 4 : 1;
    const pos = this.position(t);
    const ecart = ecartReplie(autre.position(t) - pos, periode);
    if (Math.abs(ecart) < 1e-9) return 'aucun';
    this.horloge.allerA(pos + ecart, t);
    return this.lecture ? 'saut' : 'aucun';
  }

  // --- Restrictions d’exercice -------------------------------------------------------------

  /** Interdit des fonctions (raison affichée) ; une fonction interdite est coupée. */
  restreindre(restrictions: Partial<Record<Fonction, string>>, t: number): Effet {
    this.restrictions = { ...restrictions };
    if (restrictions.sync) this.sync = false;
    if (restrictions.quantize) this.quantize = false;
    if (restrictions.keylock && this.keylock) {
      this.horloge.reancrer(t);
      this.keylock = false;
      return this.lecture ? 'reancrage' : 'aucun';
    }
    return 'aucun';
  }

  // --- Fin de piste ------------------------------------------------------------------------

  /** Heure audio de la fin de piste si elle arrive en lecture (sans boucle), sinon null. */
  heureFin(): number | null {
    const h = this.horloge;
    if (!h.lecture || h.boucle) return null;
    return h.heureDe(this.totalTemps);
  }

  /** Arrête la platine en fin de piste. */
  arreterEnFin(t: number): Effet {
    const fin = this.heureFin();
    if (fin === null || t < fin) return 'aucun';
    this.apercuCue = false;
    this.horloge.pause(fin);
    this.horloge.ancreP = this.totalTemps;
    return 'arret';
  }

  // --- Interne -----------------------------------------------------------------------------

  private borner(position: number): number {
    return Math.max(POSITION_MIN, Math.min(this.totalTemps, position));
  }

  private allerSansBoucle(position: number, t: number): void {
    const b = this.horloge.boucle;
    const cible = this.borner(position);
    if (b && (cible < b.debut || cible >= b.fin)) this.horloge.boucle = null;
    this.horloge.allerA(cible, t);
  }
}

/** Vitesse de lecture des tampons : tempo / tempo d’origine sans key lock (6 % ≈ un demi-ton), 1 avec. */
export function rapportLecture(tempo: number, tempoOrigine: number, keylock: boolean): number {
  return keylock ? 1 : tempo / tempoOrigine;
}

/** Position lisible : phrase, mesure et temps comptés à partir de 1. */
export interface PositionMusicale {
  phrase: number;
  mesure: number;
  temps: number;
}

export function positionMusicale(position: number): PositionMusicale {
  const p = Math.floor(position + 1e-9);
  return {
    phrase: Math.floor(p / 32) + 1,
    mesure: Math.floor(modulo(p, 32) / 4) + 1,
    temps: modulo(p, 4) + 1,
  };
}

/** « Phrase 5 · mesure 3 · temps 2 » ; « Avant le début » pour une position négative. */
export function textePosition(position: number): string {
  if (position < 0) return 'Avant le début';
  const m = positionMusicale(position);
  return `Phrase ${m.phrase} · mesure ${m.mesure} · temps ${m.temps}`;
}
