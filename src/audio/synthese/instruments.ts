// Instruments synthétisés (spec 002) : chaque son est calculé une fois par piste, en tampon, à la fréquence
// d’échantillonnage voulue. Recettes classiques de la house : grosse caisse sinusoïdale à chute de hauteur, clap
// en rafales de bruit filtré, charlestons métalliques (six carrés désaccordés, à la manière des boîtes à rythmes),
// basses soustractives, accords et nappes en dents de scie filtrées, « supersaw » pour l’électro.
import type { Instrument, Timbre } from '@/pistes/types';
import {
  Biquad,
  FiltreSVF,
  Oscillateur,
  bruit,
  cents,
  fondus,
  frequenceNote,
  normaliser,
  reverberer,
  rogner,
  saturer,
} from './dsp';
import { hasard } from '@/domaine/hasard';

/** Ce qu’il faut calculer : un instrument, ses notes, sa durée tenue (s, au tempo d’origine) et sa variante. */
export interface DemandeSon {
  instrument: Instrument;
  notes: readonly number[];
  dureeS: number;
  variante: number;
}

/** Crête de chaque instrument avant vélocité : la balance du mix (la grosse caisse mène). */
export const CRETES: Readonly<Record<Instrument, number>> = {
  grosseCaisse: 0.95,
  clap: 0.5,
  caisseClaire: 0.42,
  charlestonFerme: 0.26,
  charlestonOuvert: 0.22,
  rimshot: 0.32,
  shaker: 0.18,
  conga: 0.36,
  basse: 0.62,
  accord: 0.3,
  nappe: 0.2,
  lead: 0.3,
  cymbale: 0.26,
  montee: 0.26,
};

const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];

/**
 * Les sons tonals (basse, accords, nappe, lead, montée de bruit) ont peu de contenu au-dessus de quelques kHz : ils sont
 * calculés à la moitié de la fréquence d’échantillonnage (moitié moins de calcul et de mémoire), le navigateur les
 * rééchantillonne à la lecture. La batterie garde la fréquence pleine pour ses aigus.
 */
export function frequenceInstrument(instrument: Instrument, fe: number): number {
  switch (instrument) {
    case 'basse':
    case 'accord':
    case 'nappe':
    case 'lead':
    case 'montee':
      return fe / 2;
    default:
      return fe;
  }
}

/** Calcule un son à la fréquence donnée ; renvoie un ou deux canaux. */
export function synthetiser(d: DemandeSon, timbre: Timbre, fe: number, graine: number): Float32Array[] {
  let canaux: Float32Array[];
  switch (d.instrument) {
    case 'grosseCaisse':
      canaux = [grosseCaisse(timbre, fe, graine)];
      break;
    case 'clap':
      canaux = reverberer([clap(timbre, fe, graine)], fe, { mix: timbre.reverbe * 0.7, taille: 0.45, queueS: 0.5 });
      break;
    case 'caisseClaire':
      canaux = reverberer([caisseClaire(fe, graine)], fe, { mix: timbre.reverbe * 0.4, taille: 0.4, queueS: 0.35, stereo: false });
      break;
    case 'charlestonFerme':
      canaux = [charleston(timbre, fe, graine, timbre.charleston.declinFerme)];
      break;
    case 'charlestonOuvert':
      canaux = [charleston(timbre, fe, graine, timbre.charleston.declinOuvert)];
      break;
    case 'rimshot':
      canaux = reverberer([rimshot(fe, graine)], fe, { mix: timbre.reverbe * 0.6, taille: 0.35, queueS: 0.3, stereo: false });
      break;
    case 'shaker':
      canaux = [shaker(fe, graine)];
      break;
    case 'conga':
      canaux = [conga(fe, graine, d.variante)];
      break;
    case 'basse':
      canaux = [basse(timbre, fe, graine, d.notes[0] ?? 36, d.dureeS, d.variante)];
      break;
    case 'accord':
      canaux = reverberer(accord(timbre, fe, graine, d.notes, d.dureeS), fe, { mix: timbre.reverbe, taille: 0.55, queueS: 0.7 });
      break;
    case 'nappe':
      canaux = reverberer(nappe(timbre, fe, graine, d.notes, d.dureeS), fe, { mix: 0.25 + timbre.reverbe, taille: 0.7, queueS: 1 });
      break;
    case 'lead':
      canaux = reverberer(lead(timbre, fe, graine, d.notes[0] ?? 72, d.dureeS), fe, { mix: timbre.reverbe * 0.9, taille: 0.6, queueS: 0.7 });
      break;
    case 'cymbale':
      canaux = cymbale(fe, graine);
      break;
    case 'montee':
      canaux = [montee(fe, graine, d.dureeS)];
      break;
  }
  normaliser(canaux, CRETES[d.instrument]);
  return rogner(canaux, fe);
}

function tampon(fe: number, dureeS: number): Float32Array {
  return new Float32Array(Math.max(1, Math.ceil(dureeS * fe)));
}

// --- Batterie ----------------------------------------------------------------------------------

function grosseCaisse(timbre: Timbre, fe: number, graine: number): Float32Array {
  const p = timbre.grosseCaisse;
  const out = tampon(fe, Math.min(0.9, p.declin * 4 + 0.06));
  const b = bruit(graine);
  const clic = Biquad.passeHaut(fe, 2500);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    const f = p.frequence + (p.attaque - p.frequence) * Math.exp(-t / 0.028) + p.attaque * Math.exp(-t / 0.0025);
    phase += f / fe;
    const corps = Math.sin(2 * Math.PI * phase) * Math.exp(-Math.max(0, t - 0.018) / p.declin);
    const attaque = clic.traiter(b()) * Math.exp(-t / 0.0018) * p.clic;
    out[i] = saturer(corps + attaque, p.saturation * 2.5);
  }
  fondus(out, fe, 0.0005, 0.006);
  return out;
}

function clap(timbre: Timbre, fe: number, graine: number): Float32Array {
  const out = tampon(fe, 0.05 + timbre.clap.queue * 5);
  const b = bruit(graine);
  const bande = Biquad.passeBande(fe, timbre.clap.ton, 1.4);
  const brillance = Biquad.passeHaut(fe, 2500);
  const rafales = [0, 0.0105, 0.0215];
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    let env = 0;
    for (const o of rafales) if (t >= o) env += Math.exp(-(t - o) / 0.0038);
    if (t >= 0.031) env += 0.85 * Math.exp(-(t - 0.031) / timbre.clap.queue);
    const x = b();
    out[i] = (bande.traiter(x) * 1.6 + brillance.traiter(x) * 0.25) * env;
  }
  fondus(out, fe, 0.0003, 0.01);
  return out;
}

function caisseClaire(fe: number, graine: number): Float32Array {
  const out = tampon(fe, 0.32);
  const b = bruit(graine);
  const hp = Biquad.passeHaut(fe, 1800);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    const ton = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t / 0.055) * 0.55 + Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t / 0.035) * 0.3;
    out[i] = ton + hp.traiter(b()) * Math.exp(-t / 0.1) * 0.75;
  }
  fondus(out, fe, 0.0003, 0.01);
  return out;
}

function charleston(timbre: Timbre, fe: number, graine: number, declin: number): Float32Array {
  const out = tampon(fe, Math.min(1.2, declin * 5 + 0.01));
  const b = bruit(graine);
  const alea = hasard(graine ^ 0x9e37);
  const oscs = METAL.map((f) => new Oscillateur(f * 1.7, fe, alea()));
  const bande = Biquad.passeBande(fe, 10000, 0.9);
  const hp1 = Biquad.passeHaut(fe, timbre.charleston.ton);
  const hp2 = Biquad.passeHaut(fe, timbre.charleston.ton);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    let metal = 0;
    for (const o of oscs) metal += o.carre();
    const x = bande.traiter(metal / 6) * 0.9 + b() * 0.45;
    const env = Math.min(1, t / 0.0006) * Math.exp(-t / declin);
    out[i] = hp2.traiter(hp1.traiter(x)) * env;
  }
  fondus(out, fe, 0, 0.004);
  return out;
}

function rimshot(fe: number, graine: number): Float32Array {
  const out = tampon(fe, 0.12);
  const b = bruit(graine);
  const bande = Biquad.passeBande(fe, 2500, 2);
  const hp = Biquad.passeHaut(fe, 300);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    const x =
      Math.sin(2 * Math.PI * 1700 * t) * Math.exp(-t / 0.007) * 0.6 +
      Math.sin(2 * Math.PI * 480 * t) * Math.exp(-t / 0.012) * 0.5 +
      bande.traiter(b()) * Math.exp(-t / 0.005) * 0.8;
    out[i] = hp.traiter(x);
  }
  fondus(out, fe, 0.0002, 0.005);
  return out;
}

function shaker(fe: number, graine: number): Float32Array {
  const out = tampon(fe, 0.13);
  const b = bruit(graine);
  const bande = Biquad.passeBande(fe, 7000, 0.9);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    const env = t < 0.012 ? t / 0.012 : Math.exp(-(t - 0.012) / 0.035);
    out[i] = bande.traiter(b()) * env;
  }
  fondus(out, fe, 0, 0.005);
  return out;
}

function conga(fe: number, graine: number, variante: number): Float32Array {
  const out = tampon(fe, 0.42);
  const b = bruit(graine);
  const f0 = variante === 1 ? 228 : 338;
  const claque = Biquad.passeBande(fe, 1800, 1.2);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    const f = f0 * (1 + 0.16 * Math.exp(-t / 0.012));
    phase += f / fe;
    const corps = (Math.sin(2 * Math.PI * phase) + 0.18 * Math.sin(4 * Math.PI * phase)) * Math.exp(-t / 0.12);
    out[i] = corps + claque.traiter(b()) * Math.exp(-t / 0.003) * 0.5;
  }
  fondus(out, fe, 0.0003, 0.01);
  return out;
}

function cymbale(fe: number, graine: number): Float32Array[] {
  const duree = 2.4;
  const canaux: Float32Array[] = [];
  for (let c = 0; c < 2; c++) {
    const out = tampon(fe, duree);
    const b = bruit(graine + c * 7919);
    const alea = hasard(graine ^ (0x51 + c));
    const oscs = METAL.map((f) => new Oscillateur(f * 2.3 * (1 + c * 0.013), fe, alea()));
    const hp1 = Biquad.passeHaut(fe, 4500);
    const hp2 = Biquad.passeHaut(fe, 4500);
    const pb = Biquad.passeBas(fe, 13000);
    for (let i = 0; i < out.length; i++) {
      const t = i / fe;
      let metal = 0;
      for (const o of oscs) metal += o.carre();
      const x = metal / 6 * 0.5 + b() * 0.7;
      const env = Math.min(1, t / 0.0012) * (0.7 * Math.exp(-t / 0.75) + 0.3 * Math.exp(-t / 0.12));
      out[i] = pb.traiter(hp2.traiter(hp1.traiter(x))) * env;
    }
    fondus(out, fe, 0, 0.05);
    canaux.push(out);
  }
  return canaux;
}

/** Montée de bruit : bruit dans un passe-bande qui s’ouvre de 300 Hz à 8 kHz, de plus en plus fort. */
function montee(fe: number, graine: number, dureeS: number): Float32Array {
  const out = tampon(fe, dureeS);
  const b = bruit(graine);
  const f = new FiltreSVF(fe);
  for (let i = 0; i < out.length; i++) {
    const x = i / out.length;
    if (i % 32 === 0) f.regler(300 * Math.pow(8000 / 300, x), 2.2);
    f.traiter(b());
    out[i] = (f.bande + f.haut * 0.15) * (0.04 + 0.96 * x * x);
  }
  fondus(out, fe, 0.01, 0.012);
  return out;
}

// --- Notes -------------------------------------------------------------------------------------

/** Enveloppe d’amplitude : attaque, déclin vers un palier pendant la note tenue, relâchement après. */
function enveloppe(t: number, tenue: number, attaque: number, palier: number, declin: number, relache: number): number {
  if (t < attaque) return t / attaque;
  const pendant = palier + (1 - palier) * Math.exp(-(t - attaque) / declin);
  if (t < tenue) return pendant;
  const aLaFin = palier + (1 - palier) * Math.exp(-Math.max(0, tenue - attaque) / declin);
  return aLaFin * Math.exp(-(t - tenue) / relache);
}

const OUVERTURES = [0.7, 1, 1.6];

function basse(timbre: Timbre, fe: number, graine: number, note: number, dureeS: number, variante: number): Float32Array {
  const p = timbre.basse;
  const tenue = Math.max(0.03, dureeS * 0.92);
  const out = tampon(fe, tenue + 0.12);
  const f = frequenceNote(note);
  const alea = hasard(graine);
  const ouverture = OUVERTURES[Math.max(0, Math.min(2, variante))];
  const filtre = new FiltreSVF(fe);
  const q = 0.8 + p.resonance * 5;
  const a = new Oscillateur(f, fe, alea());
  const bOsc = new Oscillateur(f * cents(p.type === 'sale' ? 9 : 4), fe, alea());
  const sub = new Oscillateur(p.type === 'sale' ? f / 2 : f, fe, 0);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    let x: number;
    let coupure = p.coupure * ouverture;
    let env: number;
    switch (p.type) {
      case 'ronde':
        x = sub.sinus() * 0.9 + a.scie() * 0.25;
        env = enveloppe(t, tenue, 0.006, 0.85, 0.2, 0.03);
        break;
      case 'orgue':
        x = a.scie() * 0.55 + bOsc.carre() * 0.35 + sub.sinus() * 0.6;
        coupure *= 1 + 2.5 * Math.exp(-t / 0.08);
        env = enveloppe(t, tenue, 0.004, 0.75, 0.15, 0.025);
        break;
      case 'roulante':
        x = a.scie() * 0.7 + sub.sinus() * 0.7;
        coupure *= 1 + 5 * Math.exp(-t / 0.045);
        env = enveloppe(t, tenue, 0.003, 0.45, 0.08, 0.02);
        break;
      case 'sale':
        x = (a.scie() + bOsc.scie()) * 0.4 + sub.sinus() * 0.5;
        coupure *= 1 + 1.5 * Math.exp(-t / 0.1);
        env = enveloppe(t, tenue, 0.004, 0.8, 0.12, 0.025);
        break;
      case 'sub':
        x = sub.sinus() + 0.12 * a.sinus();
        coupure = 2000;
        env = enveloppe(t, tenue, 0.004, 0.7, 0.1, 0.03);
        break;
    }
    if (i % 16 === 0) filtre.regler(coupure, q);
    filtre.traiter(x);
    const y = p.type === 'sub' ? x : filtre.bas;
    out[i] = saturer(y * env, p.type === 'sale' ? 2 : p.type === 'sub' ? 0.6 : 0.3);
  }
  fondus(out, fe, 0.002, 0.008);
  return out;
}

/** Voix d’un accord : les canaux gauche et droit peuvent différer (désaccord, phases). */
function accord(timbre: Timbre, fe: number, graine: number, notes: readonly number[], dureeS: number): Float32Array[] {
  const p = timbre.accord;
  const tenue = Math.max(0.05, dureeS * 0.9);
  const stereo = p.type === 'supersaw';
  const nbCanaux = stereo ? 2 : 1;
  const canaux: Float32Array[] = [];
  const echelle = 1 / Math.sqrt(Math.max(1, notes.length));
  for (let c = 0; c < nbCanaux; c++) {
    const alea = hasard(graine + c * 104729);
    const duree = tenue + (p.type === 'piano' ? 0.5 : 0.25);
    const out = tampon(fe, duree);
    const filtre = new FiltreSVF(fe);
    switch (p.type) {
      case 'piano': {
        // Piano électrique en modulation de fréquence à deux opérateurs (rapport 1, indice qui décroît).
        const freqs = notes.map(frequenceNote);
        const phases = freqs.map(() => alea());
        for (let i = 0; i < out.length; i++) {
          const t = i / fe;
          const indice = 1.6 * Math.exp(-t / 0.22) + 0.25;
          let x = 0;
          for (let k = 0; k < freqs.length; k++) {
            const ph = 2 * Math.PI * (freqs[k] * t + phases[k]);
            x += Math.sin(ph + indice * Math.sin(ph));
          }
          out[i] = x * echelle * enveloppe(t, tenue, 0.002, 0.15, 0.55, 0.12) * (1 + 0.06 * Math.sin(2 * Math.PI * 4.5 * t));
        }
        break;
      }
      case 'orgue': {
        const freqs = notes.map(frequenceNote);
        for (let i = 0; i < out.length; i++) {
          const t = i / fe;
          let x = 0;
          for (const f of freqs) {
            const ph = 2 * Math.PI * f * t;
            x += Math.sin(ph) + 0.55 * Math.sin(2 * ph) + 0.3 * Math.sin(4 * ph) + 0.12 * Math.sin(3 * ph);
          }
          out[i] = x * echelle * enveloppe(t, tenue, 0.002, 0.2, 0.18, 0.05);
        }
        break;
      }
      case 'scie': {
        const oscs = notes.flatMap((n) => [-7, 7].map((d) => new Oscillateur(frequenceNote(n) * cents(d), fe, alea())));
        for (let i = 0; i < out.length; i++) {
          const t = i / fe;
          if (i % 16 === 0) filtre.regler(p.coupure * (0.35 + 1.7 * Math.exp(-t / 0.1)), 1.3);
          let x = 0;
          for (const o of oscs) x += o.scie();
          filtre.traiter(x * echelle * 0.5);
          out[i] = filtre.bas * enveloppe(t, tenue, 0.002, 0.3, 0.2, 0.06);
        }
        break;
      }
      case 'supersaw': {
        const desaccords = c === 0 ? [-19, -8, 0, 10, 17] : [-15, -11, 0, 7, 21];
        const oscs = notes.flatMap((n) => desaccords.map((d) => new Oscillateur(frequenceNote(n) * cents(d), fe, alea())));
        filtre.regler(p.coupure, 0.8);
        for (let i = 0; i < out.length; i++) {
          const t = i / fe;
          let x = 0;
          for (const o of oscs) x += o.scie();
          filtre.traiter(x * echelle * 0.3);
          out[i] = filtre.bas * enveloppe(t, tenue, 0.003, 0.85, 0.15, 0.07);
        }
        break;
      }
    }
    fondus(out, fe, 0.001, 0.02);
    canaux.push(out);
  }
  return canaux;
}

/** Nappe : un canal (trois voix désaccordées par note), élargi en stéréo par la réverbération. */
function nappe(timbre: Timbre, fe: number, graine: number, notes: readonly number[], dureeS: number): Float32Array[] {
  const p = timbre.nappe;
  const tenue = Math.max(0.5, dureeS);
  const attaque = Math.min(0.35, tenue / 3);
  const echelle = 1 / Math.sqrt(Math.max(1, notes.length));
  const alea = hasard(graine);
  const oscs = notes.flatMap((n) => [-p.desaccord, 0, p.desaccord].map((d) => new Oscillateur(frequenceNote(n) * cents(d), fe, alea())));
  const out = tampon(fe, tenue + 0.9);
  const filtre = new FiltreSVF(fe);
  for (let i = 0; i < out.length; i++) {
    const t = i / fe;
    if (i % 32 === 0) filtre.regler(p.coupure * (1 + 0.18 * Math.sin(2 * Math.PI * 0.23 * t)), 0.9);
    let x = 0;
    for (const o of oscs) x += o.scie();
    filtre.traiter(x * echelle * 0.35);
    out[i] = filtre.bas * enveloppe(t, tenue, attaque, 1, 1, 0.3);
  }
  fondus(out, fe, 0.002, 0.05);
  return [out];
}

function lead(timbre: Timbre, fe: number, graine: number, note: number, dureeS: number): Float32Array[] {
  const type = timbre.lead?.type ?? 'supersaw';
  const tenue = Math.max(0.05, dureeS * 0.92);
  const f = frequenceNote(note);
  const canaux: Float32Array[] = [];
  for (let c = 0; c < 2; c++) {
    const alea = hasard(graine + c * 32452843);
    const out = tampon(fe, tenue + 0.2);
    const filtre = new FiltreSVF(fe);
    if (type === 'supersaw') {
      const desaccords = c === 0 ? [-17, -7, 0, 9, 15] : [-13, -9, 0, 6, 19];
      const oscs = desaccords.map((d) => new Oscillateur(f * cents(d), fe, alea()));
      filtre.regler(4500, 0.8);
      for (let i = 0; i < out.length; i++) {
        const t = i / fe;
        let x = 0;
        for (const o of oscs) x += o.scie();
        filtre.traiter(x * 0.3);
        out[i] = filtre.bas * enveloppe(t, tenue, 0.004, 0.8, 0.2, 0.06);
      }
    } else {
      const carre = new Oscillateur(f, fe, alea());
      const scie = new Oscillateur(f * cents(c === 0 ? 6 : -6), fe, alea());
      for (let i = 0; i < out.length; i++) {
        const t = i / fe;
        if (i % 16 === 0) filtre.regler(2600 * (0.55 + 0.9 * Math.exp(-t / 0.14)), 1.5);
        filtre.traiter(carre.carre() * 0.5 + scie.scie() * 0.35);
        out[i] = filtre.bas * enveloppe(t, tenue, 0.003, 0.7, 0.15, 0.05);
      }
    }
    fondus(out, fe, 0.001, 0.02);
    canaux.push(out);
  }
  return canaux;
}
