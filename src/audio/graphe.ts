// Chaîne de mixage en nœuds Web Audio natifs (spec 002) : couche mince, les valeurs viennent de mixage.ts.
// Par voie : entrée (normalisation) → gain → égaliseur à trois bandes séparées → filtre (passe-bas puis passe-haut)
// → VU-mètre (avant fader) → fader → crossfader → master ; envoi cue avant fader ; echo après crossfader.
// Master : volume → VU-mètre → limiteur → casque (mélange cue/master ou split cue) → sortie.
import type { Bande, Voie } from '@/domaine/types';
import {
  FREQ_GRAVES_MEDIUMS,
  FREQ_MEDIUMS_AIGUS,
  Q_BUTTERWORTH_DB,
  gainEntree,
  gainEq,
  gainFader,
  gainsCrossfader,
  reglageFiltre,
  routageCasque,
  type EtatMixette,
} from './mixage';
import { niveauDe, type Niveau } from './mesures';

/** Constante de temps des réglages (s) : assez court pour suivre le geste, assez long pour éviter les clics. */
const LISSAGE_S = 0.008;
const TAILLE_ANALYSE = 2048;
/** Retour de l’echo (part réinjectée) et niveau de l’echo. */
const RETOUR_ECHO = 0.5;
const NIVEAU_ECHO = 0.7;

interface NoeudsVoie {
  entree: GainNode;
  gain: GainNode;
  bandes: Record<Bande, GainNode>;
  passeBas: BiquadFilterNode;
  passeHaut: BiquadFilterNode;
  analyseur: AnalyserNode;
  envoiCue: GainNode;
  fader: GainNode;
  crossfader: GainNode;
  echoEnvoi: GainNode;
  echoDelai: DelayNode;
}

function regler(param: AudioParam, valeur: number, t: number): void {
  param.setTargetAtTime(valeur, t, LISSAGE_S);
}

export class Graphe {
  readonly voies: Record<Voie, NoeudsVoie>;
  private readonly volumeMaster: GainNode;
  private readonly analyseurMaster: AnalyserNode;
  private readonly masterStereo: GainNode;
  private readonly cueStereo: GainNode;
  private readonly split: GainNode;
  private readonly sortie: GainNode;
  private readonly echantillons = new Float32Array(TAILLE_ANALYSE);

  constructor(private readonly ctx: AudioContext) {
    const bus = ctx.createGain();
    const busCue = ctx.createGain();
    const retourEcho = ctx.createGain();
    retourEcho.gain.value = NIVEAU_ECHO;
    retourEcho.connect(bus);

    this.voies = { A: this.creerVoie(bus, busCue, retourEcho), B: this.creerVoie(bus, busCue, retourEcho) };

    this.volumeMaster = ctx.createGain();
    this.analyseurMaster = ctx.createAnalyser();
    this.analyseurMaster.fftSize = TAILLE_ANALYSE;
    const limiteur = creerLimiteur(ctx);
    bus.connect(this.volumeMaster).connect(this.analyseurMaster).connect(limiteur);

    const limiteurCue = creerLimiteur(ctx);
    busCue.connect(limiteurCue);

    // Casque : une seule sortie stéréo. Mélange (gains stéréo) ou split (fusion : cue mono à gauche, master mono à droite).
    this.sortie = ctx.createGain();
    this.masterStereo = ctx.createGain();
    this.cueStereo = ctx.createGain();
    this.split = ctx.createGain();
    const fusion = ctx.createChannelMerger(2);
    limiteur.connect(this.masterStereo).connect(this.sortie);
    limiteurCue.connect(this.cueStereo).connect(this.sortie);
    limiteurCue.connect(fusion, 0, 0);
    limiteur.connect(fusion, 0, 1);
    fusion.connect(this.split).connect(this.sortie);
    this.sortie.connect(ctx.destination);
  }

  private creerVoie(bus: GainNode, busCue: GainNode, retourEcho: GainNode): NoeudsVoie {
    const ctx = this.ctx;
    const entree = ctx.createGain();
    const gain = ctx.createGain();
    entree.connect(gain);

    // Égaliseur « isolateur » : Linkwitz-Riley d’ordre 4 (deux Butterworth), graves compensés en phase par un
    // passe-tout à la fréquence haute pour que la somme des trois bandes reste plate à 0 dB.
    const filtre = (type: BiquadFilterType, f: number, q: number) => {
      const n = ctx.createBiquadFilter();
      n.type = type;
      n.frequency.value = f;
      n.Q.value = q;
      return n;
    };
    const somme = ctx.createGain();
    const bandes: Record<Bande, GainNode> = { graves: ctx.createGain(), mediums: ctx.createGain(), aigus: ctx.createGain() };
    gain
      .connect(filtre('lowpass', FREQ_GRAVES_MEDIUMS, Q_BUTTERWORTH_DB))
      .connect(filtre('lowpass', FREQ_GRAVES_MEDIUMS, Q_BUTTERWORTH_DB))
      .connect(filtre('allpass', FREQ_MEDIUMS_AIGUS, Math.SQRT1_2))
      .connect(bandes.graves)
      .connect(somme);
    const reste = gain
      .connect(filtre('highpass', FREQ_GRAVES_MEDIUMS, Q_BUTTERWORTH_DB))
      .connect(filtre('highpass', FREQ_GRAVES_MEDIUMS, Q_BUTTERWORTH_DB));
    reste
      .connect(filtre('lowpass', FREQ_MEDIUMS_AIGUS, Q_BUTTERWORTH_DB))
      .connect(filtre('lowpass', FREQ_MEDIUMS_AIGUS, Q_BUTTERWORTH_DB))
      .connect(bandes.mediums)
      .connect(somme);
    reste
      .connect(filtre('highpass', FREQ_MEDIUMS_AIGUS, Q_BUTTERWORTH_DB))
      .connect(filtre('highpass', FREQ_MEDIUMS_AIGUS, Q_BUTTERWORTH_DB))
      .connect(bandes.aigus)
      .connect(somme);

    const neutre = reglageFiltre(0, ctx.sampleRate);
    const passeBas = filtre('lowpass', neutre.passeBas.frequence, neutre.passeBas.qDb);
    const passeHaut = filtre('highpass', neutre.passeHaut.frequence, neutre.passeHaut.qDb);
    const analyseur = ctx.createAnalyser();
    analyseur.fftSize = TAILLE_ANALYSE;
    const envoiCue = ctx.createGain();
    envoiCue.gain.value = 0;
    const fader = ctx.createGain();
    const crossfader = ctx.createGain();
    somme.connect(passeBas).connect(passeHaut).connect(analyseur);
    analyseur.connect(envoiCue).connect(busCue);
    analyseur.connect(fader).connect(crossfader).connect(bus);

    // Echo après le crossfader : couper la voie laisse la traîne de l’echo (echo de sortie).
    const echoEnvoi = ctx.createGain();
    echoEnvoi.gain.value = 0;
    const echoDelai = ctx.createDelay(6);
    const echoRetour = ctx.createGain();
    echoRetour.gain.value = RETOUR_ECHO;
    crossfader.connect(echoEnvoi).connect(echoDelai);
    echoDelai.connect(echoRetour).connect(echoDelai);
    echoDelai.connect(retourEcho);

    return { entree, gain, bandes, passeBas, passeHaut, analyseur, envoiCue, fader, crossfader, echoEnvoi, echoDelai };
  }

  /** Applique tout l’état de la mixette (les tempos servent à l’echo, en temps). */
  appliquer(m: EtatMixette, tempos: Record<Voie, number>, t = this.ctx.currentTime): void {
    const xf = gainsCrossfader(m.crossfader, m.courbeCrossfader);
    for (const voie of ['A', 'B'] as const) {
      const n = this.voies[voie];
      const v = m.voies[voie];
      regler(n.gain.gain, gainEntree(v.gainDb), t);
      for (const bande of ['graves', 'mediums', 'aigus'] as const) regler(n.bandes[bande].gain, gainEq(v.eq[bande]), t);
      const f = reglageFiltre(v.filtre, this.ctx.sampleRate);
      regler(n.passeBas.frequency, f.passeBas.frequence, t);
      regler(n.passeBas.Q, f.passeBas.qDb, t);
      regler(n.passeHaut.frequency, f.passeHaut.frequence, t);
      regler(n.passeHaut.Q, f.passeHaut.qDb, t);
      regler(n.envoiCue.gain, v.cue ? 1 : 0, t);
      regler(n.fader.gain, gainFader(v.fader, m.courbeFader), t);
      regler(n.crossfader.gain, xf[voie], t);
      regler(n.echoEnvoi.gain, v.echo > 0 ? 1 : 0, t);
      if (v.echo > 0) regler(n.echoDelai.delayTime, Math.min(6, (v.echo * 60) / Math.max(1, tempos[voie])), t);
    }
    regler(this.volumeMaster.gain, m.volumeMaster, t);
    const cueActif = m.voies.A.cue || m.voies.B.cue;
    const r = routageCasque(m.modeCasque, m.melangeCue, cueActif);
    regler(this.masterStereo.gain, r.masterStereo, t);
    regler(this.cueStereo.gain, r.cueStereo, t);
    regler(this.split.gain, r.split, t);
    regler(this.sortie.gain, m.volumeCasque, t);
  }

  /** Gain de normalisation d’une voie (sonie de référence de la piste chargée). */
  normaliser(voie: Voie, gain: number): void {
    this.voies[voie].entree.gain.setValueAtTime(gain, this.ctx.currentTime);
  }

  /** Nœud où brancher les sons d’une platine. */
  entree(voie: Voie): AudioNode {
    return this.voies[voie].entree;
  }

  /** Niveaux des `n` derniers échantillons (VU-mètres : voies avant fader, master avant limiteur). */
  niveaux(n: number): Record<Voie | 'master', Niveau> {
    const lire = (a: AnalyserNode): Niveau => {
      a.getFloatTimeDomainData(this.echantillons);
      return niveauDe(this.echantillons, Math.max(64, Math.min(TAILLE_ANALYSE, n)));
    };
    return { A: lire(this.voies.A.analyseur), B: lire(this.voies.B.analyseur), master: lire(this.analyseurMaster) };
  }
}

/** Limiteur : compresseur à seuil haut, taux élevé, attaque rapide. */
function creerLimiteur(ctx: AudioContext): DynamicsCompressorNode {
  const l = ctx.createDynamicsCompressor();
  l.threshold.value = -2;
  l.knee.value = 0;
  l.ratio.value = 20;
  l.attack.value = 0.002;
  l.release.value = 0.1;
  return l;
}
