// Horloge d’une platine (spec 002) : position en temps musicaux, calculée depuis l’heure audio.
// position(t) = position(t0) + (t − t0) × tempo / 60, avec tempo = tempo d’origine × (1 + pitch) × (1 + nudge).
// Tout changement (pitch, nudge, lecture, saut, boucle) réancre l’horloge à l’heure du changement : la position
// est toujours recalculée depuis la dernière ancre, jamais additionnée pas à pas (aucun cumul d’arrondis).

export interface Boucle {
  debut: number;
  fin: number;
}

export class Horloge {
  /** Tempo d’origine de la piste (BPM). */
  tempoOrigine: number;
  /** Pitch en fraction (0,02 = +2 %). */
  pitch = 0;
  /** Nudge en cours en fraction (0,04 = +4 % tant qu’on appuie), 0 au repos. */
  nudge = 0;
  lecture = false;
  /** Heure audio de l’ancre (s). En lecture, la position ne bouge pas avant cette heure (départ planifié). */
  ancreT = 0;
  /** Position à l’ancre (temps), toujours ramenée dans la boucle si une boucle est active. */
  ancreP = 0;
  boucle: Boucle | null = null;

  constructor(tempoOrigine: number) {
    this.tempoOrigine = tempoOrigine;
  }

  /** Tempo sans nudge (BPM) : ce qu’affiche la platine. */
  tempoBase(): number {
    return this.tempoOrigine * (1 + this.pitch);
  }

  /** Tempo réel en cours (BPM), nudge compris. */
  tempo(): number {
    return this.tempoBase() * (1 + this.nudge);
  }

  /** Rapport de vitesse par rapport au tempo d’origine. */
  rapport(): number {
    return this.tempo() / this.tempoOrigine;
  }

  /** Position « déroulée » (sans repli de boucle) à l’heure t, comptée depuis l’ancre. */
  positionDeroulee(t: number): number {
    if (!this.lecture) return this.ancreP;
    return this.ancreP + (Math.max(0, t - this.ancreT) * this.tempo()) / 60;
  }

  /** Ramène une position déroulée dans la boucle active. */
  replier(u: number): number {
    const b = this.boucle;
    if (!b || u < b.fin) return u;
    const longueur = b.fin - b.debut;
    return b.debut + modulo(u - b.debut, longueur);
  }

  /** Position (temps) à l’heure audio t. */
  position(t: number): number {
    return this.replier(this.positionDeroulee(t));
  }

  /** Heure audio à laquelle la position déroulée u est atteinte (en lecture). */
  heureDe(u: number): number {
    return this.ancreT + ((u - this.ancreP) * 60) / this.tempo();
  }

  /** Réancre à l’heure t : la position ne bouge pas. */
  reancrer(t: number): void {
    this.ancreP = this.position(t);
    this.ancreT = t;
  }

  lire(t: number): void {
    if (this.lecture) return;
    this.ancreT = t;
    this.lecture = true;
  }

  pause(t: number): void {
    if (!this.lecture) return;
    this.reancrer(t);
    this.lecture = false;
  }

  /** Saut à une position donnée à l’heure t. */
  allerA(position: number, t: number): void {
    this.ancreP = position;
    this.ancreT = t;
  }

  reglerPitch(pitch: number, t: number): void {
    this.reancrer(t);
    this.pitch = pitch;
  }

  reglerNudge(nudge: number, t: number): void {
    this.reancrer(t);
    this.nudge = nudge;
  }

  reglerTempoOrigine(tempo: number, t: number): void {
    this.reancrer(t);
    this.tempoOrigine = tempo;
  }

  poserBoucle(boucle: Boucle | null, t: number): void {
    this.reancrer(t);
    this.boucle = boucle;
    // Une boucle posée en arrière de la position (diviser par 2) ramène la lecture dedans.
    this.ancreP = this.replier(this.ancreP);
  }
}

export function modulo(a: number, n: number): number {
  return ((a % n) + n) % n;
}
