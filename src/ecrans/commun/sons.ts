// Petits sons des outils (roue, compteur, test de latence), synthétisés sur place en Web Audio. Indépendant du
// moteur des platines (src/audio) : un seul contexte partagé, créé au premier geste de l’utilisateur.
import { frequenceMidi } from '@/domaine/harmonie';

let contexte: AudioContext | null = null;

/** Contexte audio partagé, repris s’il était suspendu. À appeler dans un gestionnaire d’évènement (geste). */
export function contexteAudio(): AudioContext {
  if (!contexte || contexte.state === 'closed') contexte = new AudioContext({ latencyHint: 'interactive' });
  if (contexte.state === 'suspended') void contexte.resume();
  return contexte;
}

/** Heure courante du contexte audio (s), 0 s’il n’existe pas encore. */
export function heureAudio(): number {
  return contexte?.currentTime ?? 0;
}

/**
 * Joue un accord (notes MIDI, la première en basse) : ondes triangle douces, attaque courte, extinction lente.
 * `debut` en secondes de contexte (par défaut tout de suite) ; renvoie l’instant de fin.
 */
export function jouerAccord(notes: readonly number[], options: { debut?: number; duree?: number; volume?: number } = {}): number {
  const ctx = contexteAudio();
  const t0 = Math.max(ctx.currentTime + 0.02, options.debut ?? 0);
  const duree = options.duree ?? 1.6;
  const volume = options.volume ?? 0.5;
  const sortie = ctx.createGain();
  sortie.gain.value = volume / Math.max(1, notes.length);
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.value = 2800;
  sortie.connect(filtre).connect(ctx.destination);
  notes.forEach((note, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 0 ? 'sine' : 'triangle';
    osc.frequency.value = frequenceMidi(note);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(i === 0 ? 1.4 : 1, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    osc.connect(g).connect(sortie);
    osc.start(t0);
    osc.stop(t0 + duree + 0.05);
  });
  return t0 + duree;
}

export type ForceClic = 'fort' | 'moyen' | 'faible';

/** Un clic de métronome à l’instant `t` (s, contexte audio) : aigu et fort, moyen, ou grave et faible. */
export function jouerClic(t: number, force: ForceClic = 'faible', volume = 0.5): void {
  const ctx = contexteAudio();
  const debut = Math.max(ctx.currentTime, t);
  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.value = force === 'fort' ? 1760 : force === 'moyen' ? 1320 : 880;
  const g = ctx.createGain();
  const crete = (force === 'fort' ? 0.5 : force === 'moyen' ? 0.35 : 0.25) * volume;
  g.gain.setValueAtTime(0.0001, debut);
  g.gain.exponentialRampToValueAtTime(crete, debut + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, debut + 0.05);
  osc.connect(g).connect(ctx.destination);
  osc.start(debut);
  osc.stop(debut + 0.06);
}

/**
 * Ordonnanceur de clics réguliers (compteur, test de latence) : appelle `planifier(debut, fin)` toutes les 25 ms avec
 * la fenêtre à venir (s, contexte audio), pour que l’appelant pose ses clics à l’avance. Renvoie la fonction d’arrêt.
 */
export function ordonnancer(planifier: (debut: number, fin: number) => void, avance = 0.12): () => void {
  const ctx = contexteAudio();
  let jusqua = ctx.currentTime;
  const tic = () => {
    const fin = ctx.currentTime + avance;
    if (fin > jusqua) {
      planifier(jusqua, fin);
      jusqua = fin;
    }
  };
  tic();
  const id = window.setInterval(tic, 25);
  return () => window.clearInterval(id);
}
