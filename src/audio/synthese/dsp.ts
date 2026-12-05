// Briques de synthèse en calcul direct (aucune dépendance au navigateur) : oscillateurs sans repliement, filtres,
// saturation, réverbération légère, fondus. Tout est déterministe : le bruit vient du hasard à graine.
import { hasard } from '@/domaine/hasard';

const DEUX_PI = Math.PI * 2;

/** Bruit blanc reproductible dans [−1, 1[. */
export function bruit(graine: number): () => number {
  const alea = hasard(graine);
  return () => alea() * 2 - 1;
}

/** Correction polyBLEP d’une discontinuité (t : phase dans [0, 1[, dt : incrément par échantillon). */
export function polyBlep(t: number, dt: number): number {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/** Oscillateur en dents de scie ou carré, limité en bande (polyBLEP). */
export class Oscillateur {
  phase: number;
  private dt: number;

  constructor(
    frequence: number,
    private readonly fe: number,
    phase = 0,
  ) {
    this.phase = phase;
    this.dt = frequence / fe;
  }

  frequence(f: number): void {
    this.dt = f / this.fe;
  }

  scie(): number {
    const t = this.phase;
    const y = 2 * t - 1 - polyBlep(t, this.dt);
    this.avancer();
    return y;
  }

  carre(): number {
    const t = this.phase;
    let y = t < 0.5 ? 1 : -1;
    y += polyBlep(t, this.dt);
    y -= polyBlep((t + 0.5) % 1, this.dt);
    this.avancer();
    return y;
  }

  sinus(): number {
    const y = Math.sin(DEUX_PI * this.phase);
    this.avancer();
    return y;
  }

  private avancer(): void {
    this.phase += this.dt;
    if (this.phase >= 1) this.phase -= 1;
  }
}

/** Filtre à variables d’état (topologie TPT) : passe-bas, passe-bande et passe-haut, stable même modulé. */
export class FiltreSVF {
  private ic1 = 0;
  private ic2 = 0;
  private k = 1;
  private a1 = 0;
  private a2 = 0;
  private a3 = 0;
  bas = 0;
  bande = 0;
  haut = 0;

  constructor(private readonly fe: number) {}

  regler(frequence: number, q: number): void {
    const f = Math.max(10, Math.min(frequence, this.fe * 0.45));
    const g = Math.tan((Math.PI * f) / this.fe);
    this.k = 1 / q;
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }

  traiter(v0: number): void {
    const v3 = v0 - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    this.bas = v2;
    this.bande = v1;
    this.haut = v0 - this.k * v1 - v2;
  }
}

/** Biquad du « Audio EQ Cookbook » (R. Bristow-Johnson), Q linéaire. */
export class Biquad {
  private z1 = 0;
  private z2 = 0;

  private constructor(
    private readonly b0: number,
    private readonly b1: number,
    private readonly b2: number,
    private readonly a1: number,
    private readonly a2: number,
  ) {}

  private static creer(fe: number, f: number, q: number, type: 'bas' | 'haut' | 'bande'): Biquad {
    const w0 = (DEUX_PI * Math.min(f, fe * 0.49)) / fe;
    const cos = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * q);
    const a0 = 1 + alpha;
    let b0: number;
    let b1: number;
    let b2: number;
    if (type === 'bas') {
      b0 = (1 - cos) / 2;
      b1 = 1 - cos;
      b2 = b0;
    } else if (type === 'haut') {
      b0 = (1 + cos) / 2;
      b1 = -(1 + cos);
      b2 = b0;
    } else {
      b0 = alpha;
      b1 = 0;
      b2 = -alpha;
    }
    return new Biquad(b0 / a0, b1 / a0, b2 / a0, (-2 * cos) / a0, (1 - alpha) / a0);
  }

  static passeBas(fe: number, f: number, q = Math.SQRT1_2): Biquad {
    return Biquad.creer(fe, f, q, 'bas');
  }

  static passeHaut(fe: number, f: number, q = Math.SQRT1_2): Biquad {
    return Biquad.creer(fe, f, q, 'haut');
  }

  static passeBande(fe: number, f: number, q = 1): Biquad {
    return Biquad.creer(fe, f, q, 'bande');
  }

  traiter(x: number): number {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
}

/** Saturation douce normalisée (un signal de crête 1 reste à crête 1). */
export function saturer(x: number, pousse: number): number {
  if (pousse <= 0) return x;
  const d = 1 + pousse;
  return Math.tanh(d * x) / Math.tanh(d);
}

/** Fréquence d’une note MIDI. */
export function frequenceNote(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

/** Facteur de fréquence pour un désaccord en centièmes de demi-ton. */
export function cents(c: number): number {
  return Math.pow(2, c / 1200);
}

/** Fondu d’entrée et de sortie (s) pour éviter les clics aux bords du tampon. */
export function fondus(canal: Float32Array, fe: number, entreeS: number, sortieS: number): void {
  const ne = Math.min(canal.length, Math.round(entreeS * fe));
  for (let i = 0; i < ne; i++) canal[i] *= i / ne;
  const ns = Math.min(canal.length, Math.round(sortieS * fe));
  for (let i = 0; i < ns; i++) canal[canal.length - 1 - i] *= i / ns;
}

/** Ramène la crête de tous les canaux à la valeur donnée. */
export function normaliser(canaux: Float32Array[], crete: number): void {
  let max = 0;
  for (const c of canaux) for (let i = 0; i < c.length; i++) max = Math.max(max, Math.abs(c[i]));
  if (max <= 0) return;
  const g = crete / max;
  for (const c of canaux) for (let i = 0; i < c.length; i++) c[i] *= g;
}

/** Coupe la fin silencieuse (sous le seuil, en amplitude) pour alléger la mémoire. */
export function rogner(canaux: Float32Array[], fe: number, seuil = 0.0003): Float32Array[] {
  let fin = 0;
  for (const c of canaux) {
    for (let i = c.length - 1; i >= 0; i--) {
      if (Math.abs(c[i]) > seuil) {
        fin = Math.max(fin, i + 1);
        break;
      }
    }
  }
  const longueur = Math.max(Math.min(fin + Math.round(0.005 * fe), canaux[0].length), 1);
  if (longueur >= canaux[0].length) return canaux;
  const res = canaux.map((c) => c.slice(0, longueur));
  for (const c of res) fondus(c, fe, 0, 0.005);
  return res;
}

// Réverbération de Schroeder (peignes amortis en parallèle, passe-tout en série), d’après Freeverb, allégée.
const PEIGNES = [1116, 1188, 1277, 1356];
const PASSE_TOUT = [556, 441];
const ECART_STEREO = 23;

class Peigne {
  private i = 0;
  private memoire = 0;
  private readonly tampon: Float32Array;
  constructor(
    longueur: number,
    private readonly retour: number,
    private readonly amorti: number,
  ) {
    this.tampon = new Float32Array(Math.max(1, longueur));
  }
  traiter(x: number): number {
    const y = this.tampon[this.i];
    this.memoire = y * (1 - this.amorti) + this.memoire * this.amorti;
    this.tampon[this.i] = x + this.memoire * this.retour;
    if (++this.i >= this.tampon.length) this.i = 0;
    return y;
  }
}

class PasseTout {
  private i = 0;
  private readonly tampon: Float32Array;
  constructor(longueur: number) {
    this.tampon = new Float32Array(Math.max(1, longueur));
  }
  traiter(x: number): number {
    const b = this.tampon[this.i];
    this.tampon[this.i] = x + b * 0.5;
    if (++this.i >= this.tampon.length) this.i = 0;
    return b - x;
  }
}

export interface OptionsReverbe {
  /** Part de réverbération (0 à 1). */
  mix: number;
  /** Taille de la pièce (0 à 1). */
  taille?: number;
  /** Amortissement des aigus (0 à 1). */
  amorti?: number;
  /** Queue ajoutée au tampon (s). */
  queueS?: number;
  /** Sortie stéréo (sinon un seul canal). */
  stereo?: boolean;
}

/** Ajoute une réverbération à un son (mono ou stéréo) ; renvoie un son plus long, en stéréo par défaut. */
export function reverberer(canaux: Float32Array[], fe: number, options: OptionsReverbe): Float32Array[] {
  const { mix, taille = 0.5, amorti = 0.45, queueS = 0.8, stereo = true } = options;
  const n = canaux[0].length;
  const total = n + Math.round(queueS * fe);
  const echelle = fe / 44100;
  const retour = 0.7 + 0.26 * taille;
  const nbSorties = stereo ? 2 : 1;
  const sorties: Float32Array[] = [];
  for (let s = 0; s < nbSorties; s++) {
    const decalage = s * ECART_STEREO;
    const peignes = PEIGNES.map((l) => new Peigne(Math.round((l + decalage) * echelle), retour, amorti));
    const passes = PASSE_TOUT.map((l) => new PasseTout(Math.round((l + decalage) * echelle)));
    const sortie = new Float32Array(total);
    const seche = canaux[Math.min(s, canaux.length - 1)];
    for (let i = 0; i < total; i++) {
      let entree = 0;
      if (i < n) {
        for (const c of canaux) entree += c[i];
        entree /= canaux.length;
      }
      let y = 0;
      for (const p of peignes) y += p.traiter(entree * 0.05);
      for (const p of passes) y = p.traiter(y);
      sortie[i] = (i < n ? seche[i] : 0) + mix * 2.2 * y;
    }
    sorties.push(sortie);
  }
  return sorties;
}
