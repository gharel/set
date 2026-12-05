// Moteur audio (spec 002 et 003) : un seul AudioContext, deux platines, la mixette, l’ordonnanceur, les mesures,
// le journal des commandes et les démonstrations. Les écrans passent par le magasin useMoteur (store.ts).
import type { ActionDemo, Bande, Demo, Tonalite, Voie } from '@/domaine/types';
import { pisteNumero } from '@/pistes/catalogue';
import { genererPiste, sectionA } from '@/pistes/generateur';
import { demiTonsDe, modulo, tonaliteDecalee, toniqueDe } from '@/pistes/tonalites';
import type { DefPiste, Evenement, Piste, Timbre, TypeSection } from '@/pistes/types';
import { formeApprochee, formeOnde, type FormeOnde } from './formeOnde';
import { Graphe } from './graphe';
import { Horloge } from './horloge';
import {
  borner,
  bornerEq,
  GAIN_MAX_DB,
  GAIN_MIN_DB,
  mixetteNeutre,
  niveauGravesDb,
  type CourbeCrossfader,
  type CourbeFader,
  type EtatMixette,
  type ModeCasque,
} from './mixage';
import {
  NIVEAU_SILENCE,
  decalageMs,
  parSeizieme,
  type EntreeJournal,
  type InstantaneMixage,
  type Niveau,
  type Releve,
  type Seizieme,
} from './mesures';
import { ANTICIPATION_S, Ordonnanceur, PERIODE_MINUTERIE_S, type Joueur, type SourcePlanif } from './ordonnanceur';
import {
  PLAGES_PITCH,
  Platine,
  positionMusicale,
  textePosition,
  type Effet,
  type Fonction,
  type OptionsPlatine,
  type PlagePitch,
} from './platine';
import { gainNormalisation, mesurerSonieDb } from './rendu';
import { cleSon, longueurTemps, preparerBanque, rendreLaMain, type Banque } from './sons';
import { synthetiser } from './synthese/instruments';

/** Silence au bout duquel l’AudioContext est suspendu (s). */
const SUSPENSION_APRES_S = 30;
/** Relevés de niveaux gardés (environ 10 min à un relevé toutes les 25 ms). */
const RELEVES_MAX = 24000;
const JOURNAL_MAX = 5000;

// --- État publié pour les écrans ---------------------------------------------------------------

export interface EtatPlatineUi {
  voie: Voie;
  etat: 'vide' | 'chargement' | 'prete';
  def: DefPiste | null;
  piste: Piste | null;
  /** Forme d’onde : approchée pendant le calcul, puis exacte. */
  forme: FormeOnde | null;
  lecture: boolean;
  /** Lecture tant que Cue est maintenu. */
  apercuCue: boolean;
  bpmOrigine: number;
  /** BPM affiché (sans nudge). */
  bpm: number;
  /** BPM réel, nudge compris. */
  bpmReel: number;
  /** Pitch en fraction (0,02 = +2 %). */
  pitch: number;
  plagePitch: PlagePitch;
  pasPitch: number;
  nudge: number;
  /** Position en temps (nombre réel). */
  position: number;
  phrase: number;
  mesure: number;
  temps: number;
  /** « Phrase 5 · mesure 3 · temps 2 ». */
  textePosition: string;
  section: TypeSection | null;
  /** Temps écoulé au tempo d’origine (s). */
  ecouleS: number;
  /** Temps restant au tempo en cours (s). */
  restantS: number;
  /** Durée de la piste au tempo d’origine (s). */
  dureeS: number;
  totalTemps: number;
  cue: number;
  hotCues: (number | null)[];
  boucle: { debut: number; fin: number; longueur: number } | null;
  tailleBoucle: number;
  keylock: boolean;
  sync: boolean;
  syncMesure: boolean;
  quantize: boolean;
  restrictions: Partial<Record<Fonction, string>>;
  tonalite: Tonalite | null;
  /** Tonalité entendue : suit le pitch sans key lock (un demi-ton ≈ 6 %). */
  tonaliteEntendue: Tonalite | null;
  /** Décalage de hauteur en demi-tons (0 avec key lock). */
  demiTons: number;
  /** Niveau avant fader (dernier relevé). */
  niveau: Niveau;
}

export interface EtatMixetteUi extends EtatMixette {
  niveauMaster: Niveau;
  /** Niveau de graves effectif par voie (dB). */
  gravesDb: Record<Voie, number>;
}

export interface EtatDemoUi {
  titre: string;
  etat: 'chargement' | 'lecture' | 'pause' | 'finie';
  /** Position dans la démonstration (temps). */
  temps: number;
  dureeTemps: number;
  progression: number;
  /** Dernier libellé affiché par une action. */
  libelle: string | null;
}

export interface InstantaneMoteur {
  /** absent : pas encore de geste ; suspendu : en veille (silence, arrière-plan) ; actif. */
  audio: 'absent' | 'suspendu' | 'actif';
  reperesPhrase: boolean;
  platines: Record<Voie, EtatPlatineUi>;
  mixette: EtatMixetteUi;
  demo: EtatDemoUi | null;
}

// --- Platine côté audio ------------------------------------------------------------------------

interface SourceJouee {
  src: AudioBufferSourceNode;
  gain: GainNode;
  velocite: number;
}

interface Deck {
  voie: Voie;
  platine: Platine;
  etat: 'vide' | 'chargement' | 'prete';
  def: DefPiste | null;
  piste: Piste | null;
  banque: Banque | null;
  tampons: Map<string, AudioBuffer> | null;
  normalisation: number;
  forme: FormeOnde | null;
  source: SourcePlanif | null;
  ordonnanceur: Ordonnanceur<SourceJouee>;
  abandon: AbortController | null;
}

interface DemoEnCours {
  demo: Demo;
  horloge: Horloge;
  reference: Voie;
  /** Tempo de A au départ : référence des pitchs de B (0 = tempo de A). */
  tempoReference: number;
  actions: ActionDemo[];
  faites: boolean[];
  etat: EtatDemoUi['etat'];
  libelle: string | null;
  enPause: Voie[];
  reperesAvant: boolean;
}

type Ecouteur = (etat: InstantaneMoteur) => void;

export class Moteur {
  private ctx: AudioContext | null = null;
  private graphe: Graphe | null = null;
  private readonly decks: Record<Voie, Deck>;
  private mixette: EtatMixette = mixetteNeutre();
  private reperes = true;
  private minuterie: ReturnType<typeof setInterval> | null = null;
  private dernierSon = 0;
  private dernierTic = 0;
  private niveauxCourants: Record<Voie | 'master', Niveau> = { A: NIVEAU_SILENCE, B: NIVEAU_SILENCE, master: NIVEAU_SILENCE };
  private demo: DemoEnCours | null = null;
  private readonly ecouteurs = new Set<Ecouteur>();
  private image: ReturnType<typeof setTimeout> | number | null = null;
  private publierJusqua = 0;
  private visibiliteBranchee = false;
  /** Heure des réglages de mixette : maintenant, ou l’heure exacte d’une action de démonstration. */
  private heureReglage: number | null = null;
  /** Relevés de niveaux (environ toutes les 25 ms en lecture), du plus ancien au plus récent. */
  readonly releves: Releve[] = [];
  /** Journal horodaté des commandes. */
  readonly journal: EntreeJournal[] = [];

  constructor() {
    this.decks = { A: this.creerDeck('A'), B: this.creerDeck('B') };
  }

  private creerDeck(voie: Voie): Deck {
    const platine = new Platine();
    return {
      voie,
      platine,
      etat: 'vide',
      def: null,
      piste: null,
      banque: null,
      tampons: null,
      normalisation: 1,
      forme: null,
      source: null,
      ordonnanceur: new Ordonnanceur<SourceJouee>(platine.horloge, this.joueur(voie), () => platine.vitesseLecture()),
      abandon: null,
    };
  }

  // --- Contexte audio ------------------------------------------------------------------------

  /** Heure audio (s) : AudioContext.currentTime, ou l’horloge de la page tant que l’audio n’existe pas. */
  maintenant(): number {
    return this.ctx ? this.ctx.currentTime : performance.now() / 1000;
  }

  get etatAudio(): InstantaneMoteur['audio'] {
    if (!this.ctx) return 'absent';
    return this.ctx.state === 'running' ? 'actif' : 'suspendu';
  }

  /**
   * Crée ou réveille l’AudioContext. À appeler dans un geste de l’utilisateur (règle des navigateurs) : les actions de
   * lecture l’appellent d’elles-mêmes. Renvoie faux si le navigateur n’a pas de Web Audio.
   */
  demarrerAudio(): boolean {
    if (!this.ctx) {
      const Contexte = typeof window !== 'undefined' ? window.AudioContext : undefined;
      if (!Contexte) return false;
      const avant = this.maintenant();
      const ctx = new Contexte({ latencyHint: 'interactive' });
      this.ctx = ctx;
      this.graphe = new Graphe(ctx);
      // Les ancres étaient sur l’horloge de la page : on les reporte sur l’heure audio.
      const apres = ctx.currentTime;
      for (const d of Object.values(this.decks)) {
        const h = d.platine.horloge;
        h.ancreP = h.position(avant);
        h.ancreT = apres;
        this.creerTampons(d);
        this.graphe.normaliser(d.voie, d.normalisation);
      }
      this.appliquerMixette();
      this.debloquerIos(ctx);
      this.brancherVisibilite();
      ctx.addEventListener('statechange', () => this.marquer());
    }
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => undefined);
      this.dernierSon = this.ctx.currentTime;
    }
    this.demarrerMinuterie();
    this.marquer();
    return true;
  }

  private debloquerIos(ctx: AudioContext): void {
    // iPhone : jouer même avec le bouton silencieux (Safari 16.4 et plus), et un échantillon muet pour déverrouiller.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      try {
        nav.audioSession.type = 'playback';
      } catch {
        // Réglage facultatif.
      }
    }
    const muet = ctx.createBufferSource();
    muet.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    muet.connect(ctx.destination);
    muet.start();
  }

  private brancherVisibilite(): void {
    if (this.visibiliteBranchee || typeof document === 'undefined') return;
    this.visibiliteBranchee = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        // Arrière-plan : tout se fige (les positions dépendent de l’heure audio, qui s’arrête aussi).
        this.ctx.suspend().catch(() => undefined);
        this.arreterMinuterie();
      } else if (this.quelqueChoseJoue()) {
        this.ctx.resume().catch(() => undefined);
        this.demarrerMinuterie();
      }
      this.marquer();
    });
  }

  private demarrerMinuterie(): void {
    if (this.minuterie !== null) return;
    this.minuterie = setInterval(() => this.tic(), PERIODE_MINUTERIE_S * 1000);
  }

  private arreterMinuterie(): void {
    if (this.minuterie === null) return;
    clearInterval(this.minuterie);
    this.minuterie = null;
  }

  private quelqueChoseJoue(): boolean {
    return this.decks.A.platine.lecture || this.decks.B.platine.lecture || this.demo?.etat === 'lecture';
  }

  // --- Minuterie -------------------------------------------------------------------------------

  /** Tic de la minuterie (25 ms) : démonstration, fins de piste, ordonnancement, relevé des niveaux, mise en veille. */
  tic(): void {
    const t = this.maintenant();
    this.ticDemo(t);
    for (const d of Object.values(this.decks)) {
      const effet = d.platine.arreterEnFin(t);
      if (effet !== 'aucun') {
        this.appliquerEffet(d, effet, t);
        this.noter('fin de piste', d.voie);
      }
      d.ordonnanceur.tic(t);
    }
    this.relever(t);
    if (this.quelqueChoseJoue()) {
      this.dernierSon = t;
      this.publierJusqua = t + 1;
      this.planifierImage();
    } else if (this.ctx && this.ctx.state === 'running' && t - this.dernierSon > SUSPENSION_APRES_S) {
      this.ctx.suspend().catch(() => undefined);
      this.arreterMinuterie();
      this.marquer();
    }
  }

  private relever(t: number): void {
    if (!this.graphe || !this.ctx || this.ctx.state !== 'running') return;
    const ecoule = this.dernierTic > 0 ? t - this.dernierTic : PERIODE_MINUTERIE_S;
    this.dernierTic = t;
    const n = Math.round(Math.max(PERIODE_MINUTERIE_S, Math.min(0.05, ecoule)) * this.ctx.sampleRate);
    const niveaux = this.graphe.niveaux(n);
    this.niveauxCourants = niveaux;
    if (!this.quelqueChoseJoue()) return;
    this.releves.push({ t, positions: this.positions(t), A: niveaux.A, B: niveaux.B, master: niveaux.master });
    if (this.releves.length > RELEVES_MAX) this.releves.splice(0, this.releves.length - RELEVES_MAX);
  }

  // --- Joueur Web Audio d’une platine ---------------------------------------------------------

  private joueur(voie: Voie): Joueur<SourceJouee> {
    return {
      jouer: (ev: Evenement, heure: number, decalageTemps: number, vitesse: number) => {
        const deck = this.decks[voie];
        const ctx = this.ctx;
        const graphe = this.graphe;
        const tampon = deck.tampons?.get(cleSon(ev));
        if (!ctx || !graphe || !tampon || !deck.piste) return null;
        const decalageS = (decalageTemps * 60) / deck.piste.def.bpm;
        if (decalageS >= tampon.duration) return null;
        const src = ctx.createBufferSource();
        src.buffer = tampon;
        src.playbackRate.value = vitesse;
        const gain = ctx.createGain();
        gain.gain.value = ev.velocite;
        src.connect(gain).connect(graphe.entree(voie));
        src.onended = () => {
          src.disconnect();
          gain.disconnect();
        };
        src.start(Math.max(heure, ctx.currentTime), decalageS);
        return { src, gain, velocite: ev.velocite };
      },
      couper: (s, heure) => {
        s.gain.gain.setTargetAtTime(0, heure, 0.0025);
        try {
          s.src.stop(heure + 0.03);
        } catch {
          // Déjà arrêté.
        }
      },
      retablir: (s, heure) => {
        s.gain.gain.cancelScheduledValues(heure);
        s.gain.gain.setValueAtTime(s.velocite, heure);
        try {
          s.src.stop(heure + 3600);
        } catch {
          // Déjà arrêté.
        }
      },
      annuler: (s) => {
        try {
          s.src.stop();
        } catch {
          // Pas encore démarré ou déjà arrêté.
        }
        s.src.disconnect();
        s.gain.disconnect();
      },
      vitesse: (s, v, heure) => {
        s.src.playbackRate.setValueAtTime(v, Math.max(heure, this.ctx?.currentTime ?? heure));
      },
    };
  }

  private creerTampons(deck: Deck): void {
    if (!this.ctx || !deck.banque || deck.tampons) return;
    const tampons = new Map<string, AudioBuffer>();
    for (const [cle, son] of deck.banque.sons) {
      const b = this.ctx.createBuffer(son.canaux.length, son.canaux[0].length, son.fe);
      son.canaux.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
      tampons.set(cle, b);
    }
    deck.tampons = tampons;
    // Les tampons audio suffisent : on libère les échantillons calculés.
    deck.banque = { ...deck.banque, sons: new Map() };
  }

  // --- Chargement ------------------------------------------------------------------------------

  /** Charge une piste du catalogue (numéro 1 à 24) ou une définition libre. Résout quand la piste peut jouer. */
  async charger(voie: Voie, piste: number | DefPiste): Promise<Piste> {
    const deck = this.decks[voie];
    const def = typeof piste === 'number' ? pisteNumero(piste) : piste;
    const t = this.maintenant();
    if (deck.etat === 'prete' && deck.piste && deck.def && memeDefinition(deck.def, def)) {
      // Même piste : on la remet au début sans recalculer ses sons.
      this.appliquerEffet(deck, deck.platine.charger(deck.piste.totalTemps, def.bpm, t), t);
      deck.ordonnanceur.changerSource(deck.source, t, t);
      this.noter('charger', voie, def.numero);
      this.marquer();
      return deck.piste;
    }
    deck.abandon?.abort();
    const abandon = new AbortController();
    deck.abandon = abandon;
    const generee = genererPiste(def);
    this.appliquerEffet(deck, deck.platine.charger(generee.totalTemps, def.bpm, t), t);
    deck.ordonnanceur.changerSource(null, t);
    deck.etat = 'chargement';
    deck.def = def;
    deck.piste = generee;
    deck.banque = null;
    deck.tampons = null;
    deck.source = null;
    deck.forme = formeApprochee(generee);
    this.marquer();

    const fe = this.ctx ? this.ctx.sampleRate : 48000;
    const banque = await preparerBanque(generee, fe, { pause: rendreLaMain, signal: abandon.signal });
    if (deck.abandon !== abandon) throw new DOMException('Chargement remplacé', 'AbortError');
    const normalisation = gainNormalisation(mesurerSonieDb(generee, banque));
    const longueurs = new Map<string, number>();
    for (const ev of generee.evenements) {
      const cle = cleSon(ev);
      if (!longueurs.has(cle)) longueurs.set(cle, longueurTemps(banque, ev, def.bpm));
    }
    deck.banque = banque;
    deck.normalisation = normalisation;
    this.creerTampons(deck);
    this.graphe?.normaliser(voie, normalisation);
    deck.source = {
      evenements: generee.evenements,
      longueurTemps: (ev) => longueurs.get(cleSon(ev)) ?? ev.duree,
      longueurMax: (banque.dureeMaxS * def.bpm) / 60,
      filtre: (ev) => this.reperes || !ev.repere,
    };
    const maintenant = this.maintenant();
    deck.ordonnanceur.changerSource(deck.source, maintenant, maintenant);
    deck.etat = 'prete';
    deck.abandon = null;
    this.noter('charger', voie, def.numero);
    this.marquer();

    formeOnde(generee)
      .then((forme) => {
        if (deck.piste === generee) {
          deck.forme = forme;
          this.marquer();
        }
      })
      .catch(() => undefined);
    return generee;
  }

  /** Vide une platine. */
  vider(voie: Voie): void {
    const deck = this.decks[voie];
    deck.abandon?.abort();
    const t = this.maintenant();
    this.appliquerEffet(deck, deck.platine.pause(t), t);
    deck.ordonnanceur.changerSource(null, t);
    deck.platine.chargee = false;
    deck.etat = 'vide';
    deck.def = null;
    deck.piste = null;
    deck.banque = null;
    deck.tampons = null;
    deck.source = null;
    deck.forme = null;
    deck.abandon = null;
    this.marquer();
  }

  // --- Commandes des platines ------------------------------------------------------------------

  private commande(
    voie: Voie,
    nom: string,
    action: (p: Platine, t: number) => Effet,
    valeur?: number | boolean | string,
    heure?: number,
  ): void {
    const deck = this.decks[voie];
    const t = heure ?? this.maintenant();
    const tempoAvant = deck.platine.tempoBase();
    const effet = action(deck.platine, t);
    this.appliquerEffet(deck, effet, t);
    if (deck.platine.tempoBase() !== tempoAvant) this.suivreSync(voie, t);
    this.noter(nom, voie, valeur, t);
    this.marquer();
  }

  private appliquerEffet(deck: Deck, effet: Effet, t: number): void {
    if (effet === 'aucun') return;
    deck.ordonnanceur.appliquer(effet, t, this.maintenant());
    if (effet === 'depart') this.dernierSon = this.maintenant();
  }

  /** Une platine en sync suit le tempo de l’autre quand il change. */
  private suivreSync(voie: Voie, t: number): void {
    const autre = this.decks[voie === 'A' ? 'B' : 'A'];
    const source = this.decks[voie].platine;
    if (!autre.platine.sync || !autre.platine.chargee || !source.chargee) return;
    this.appliquerEffet(autre, autre.platine.suivreTempo(source.tempoBase(), t), t);
  }

  private autre(voie: Voie): Platine {
    return this.decks[voie === 'A' ? 'B' : 'A'].platine;
  }

  /** Lance la lecture (à l’heure audio donnée si précisée, pour un départ exact). Sans effet pendant le chargement. */
  lire(voie: Voie, heure?: number): void {
    this.demarrerAudio();
    if (this.decks[voie].etat !== 'prete') return;
    this.commande(voie, 'lire', (p, t) => p.lire(t, this.autre(voie)), undefined, heure);
  }

  pause(voie: Voie, heure?: number): void {
    this.commande(voie, 'pause', (p, t) => p.pause(t), undefined, heure);
  }

  basculerLecture(voie: Voie): void {
    this.demarrerAudio();
    if (this.decks[voie].etat !== 'prete') return;
    this.commande(voie, 'lecture/pause', (p, t) => p.basculerLecture(t, this.autre(voie)));
  }

  /** Appui sur Cue (comportement des logiciels, voir Platine.cueAppui). */
  cueAppui(voie: Voie): void {
    this.demarrerAudio();
    this.commande(voie, 'cue', (p, t) => p.cueAppui(t));
  }

  cueRelache(voie: Voie): void {
    this.commande(voie, 'cue relâché', (p, t) => p.cueRelache(t));
  }

  /** Hot cue 0 à 3 : pose s’il est libre, sinon saute. */
  hotCue(voie: Voie, i: number): void {
    this.demarrerAudio();
    this.commande(voie, 'hot cue', (p, t) => p.hotCue(i, t), i + 1);
  }

  poserHotCue(voie: Voie, i: number, position: number): void {
    this.commande(
      voie,
      'poser hot cue',
      (p) => {
        p.poserHotCue(i, position);
        return 'aucun';
      },
      i + 1,
    );
  }

  effacerHotCue(voie: Voie, i: number): void {
    this.commande(
      voie,
      'effacer hot cue',
      (p) => {
        p.effacerHotCue(i);
        return 'aucun';
      },
      i + 1,
    );
  }

  allerA(voie: Voie, position: number): void {
    this.commande(voie, 'aller à', (p, t) => p.allerA(position, t), position);
  }

  /** Saut de ±n temps (1, 4 = mesure, 32 = phrase). */
  sauter(voie: Voie, n: number): void {
    this.commande(voie, 'saut', (p, t) => p.sauter(n, t), n);
  }

  /** Boucle automatique (1/4 à 32 temps) ; la même longueur une deuxième fois la quitte. */
  boucle(voie: Voie, longueur: number, heure?: number): void {
    this.commande(voie, 'boucle', (p, t) => p.boucleAuto(longueur, t), longueur, heure);
  }

  diviserBoucle(voie: Voie): void {
    this.commande(voie, 'boucle ÷ 2', (p, t) => p.diviserBoucle(t));
  }

  doublerBoucle(voie: Voie): void {
    this.commande(voie, 'boucle × 2', (p, t) => p.doublerBoucle(t));
  }

  sortirBoucle(voie: Voie, heure?: number): void {
    this.commande(voie, 'sortie de boucle', (p, t) => p.sortirBoucle(t), undefined, heure);
  }

  /** Pitch en fraction (0,02 = +2 %). Toucher le pitch coupe la sync de cette platine. */
  pitch(voie: Voie, valeur: number): void {
    this.commande(
      voie,
      'pitch',
      (p, t) => {
        p.sync = false;
        return p.reglerPitch(valeur, t);
      },
      valeur,
    );
  }

  /** Bouton pitch − (−1) ou + (+1), d’un pas de la platine. */
  pitchPas(voie: Voie, sens: number): void {
    this.commande(
      voie,
      'pitch pas',
      (p, t) => {
        p.sync = false;
        return p.pitchPas(sens, t);
      },
      sens,
    );
  }

  plagePitch(voie: Voie, plage: PlagePitch): void {
    this.commande(voie, 'plage pitch', (p, t) => p.reglerPlage(plage, t), plage);
  }

  /** Nudge tant qu’on appuie : −1 freine, +1 accélère, 0 au relâchement. */
  nudge(voie: Voie, sens: number): void {
    this.commande(voie, 'nudge', (p, t) => p.nudge(sens, t), sens);
  }

  keylock(voie: Voie, actif: boolean, heure?: number): void {
    this.commande(voie, 'key lock', (p, t) => p.reglerKeylock(actif, t), actif, heure);
  }

  quantize(voie: Voie, actif: boolean): void {
    this.commande(
      voie,
      'quantize',
      (p) => {
        p.reglerQuantize(actif);
        return 'aucun';
      },
      actif,
    );
  }

  sync(voie: Voie, actif: boolean, heure?: number): void {
    this.commande(voie, 'sync', (p, t) => p.reglerSync(actif, this.autre(voie), t), actif, heure);
  }

  /** Sync de mesure : la sync aligne aussi la position dans la mesure. */
  syncMesure(voie: Voie, actif: boolean): void {
    this.optionsPlatine(voie, { syncMesure: actif });
  }

  /**
   * Décale la phase de la platine par rapport à l’autre : elle se cale au temps le plus proche, puis se met en retard
   * de `ms` (négatif = en avance). 0 = calée.
   */
  decaler(voie: Voie, ms: number, positionReference?: number, heure?: number): void {
    this.commande(
      voie,
      'décaler',
      (p, t) => {
        const autre = this.autre(voie);
        const ref = positionReference ?? (autre.chargee ? autre.position(t) : p.position(t));
        return p.decaler(ms, ref, t);
      },
      ms,
      heure,
    );
  }

  /** Options d’une platine (plage et pas du pitch, arrondi du pitch, force du nudge, sync de mesure). */
  optionsPlatine(voie: Voie, options: Partial<OptionsPlatine>): void {
    this.commande(voie, 'options', (p, t) => {
      p.options = { ...p.options, ...options };
      return p.reglerPitch(p.horloge.pitch, t);
    });
  }

  /** Interdit des fonctions pour un exercice : { sync: 'Raison affichée' }. Un objet vide lève les restrictions. */
  restreindre(voie: Voie, restrictions: Partial<Record<Fonction, string>>): void {
    this.commande(voie, 'restrictions', (p, t) => p.restreindre(restrictions, t));
  }

  // --- Mixette ---------------------------------------------------------------------------------

  private regler(nom: string, voie: Voie | undefined, valeur: number | boolean | string, modifier: (m: EtatMixette) => void): void {
    modifier(this.mixette);
    const heure = this.heureReglage ?? undefined;
    this.appliquerMixette(heure);
    this.noter(nom, voie, valeur, heure);
    this.marquer();
  }

  private appliquerMixette(heure?: number): void {
    if (!this.graphe || !this.ctx) return;
    const t = Math.max(heure ?? 0, this.ctx.currentTime);
    this.graphe.appliquer(this.mixette, { A: this.decks.A.platine.tempo(), B: this.decks.B.platine.tempo() }, t);
  }

  gain(voie: Voie, db: number): void {
    this.regler('gain', voie, db, (m) => {
      m.voies[voie].gainDb = borner(db, GAIN_MIN_DB, GAIN_MAX_DB);
    });
  }

  /** Égaliseur (dB, −26 à +6 ; le minimum ou −Infinity coupe la bande). */
  eq(voie: Voie, bande: Bande, db: number): void {
    this.regler(`eq ${bande}`, voie, db, (m) => {
      m.voies[voie].eq[bande] = bornerEq(db);
    });
  }

  /** Filtre : −1 passe-bas … 0 neutre … +1 passe-haut. */
  filtre(voie: Voie, valeur: number): void {
    this.regler('filtre', voie, valeur, (m) => {
      m.voies[voie].filtre = borner(valeur, -1, 1);
    });
  }

  fader(voie: Voie, valeur: number): void {
    this.regler('fader', voie, valeur, (m) => {
      m.voies[voie].fader = borner(valeur, 0, 1);
    });
  }

  /** Crossfader : −1 (A) à +1 (B). */
  crossfader(valeur: number): void {
    this.regler('crossfader', undefined, valeur, (m) => {
      m.crossfader = borner(valeur, -1, 1);
    });
  }

  /** Bouton de pré-écoute (cue casque) d’une voie. */
  cueCasque(voie: Voie, actif: boolean): void {
    this.regler('cue casque', voie, actif, (m) => {
      m.voies[voie].cue = actif;
    });
  }

  /** Echo préparé : durée en temps (1, 2, 4…), 0 pour l’arrêter (la traîne s’éteint d’elle-même). */
  echo(voie: Voie, temps: number): void {
    this.regler('echo', voie, temps, (m) => {
      m.voies[voie].echo = Math.max(0, temps);
    });
  }

  volumeMaster(valeur: number): void {
    this.regler('volume master', undefined, valeur, (m) => {
      m.volumeMaster = borner(valeur, 0, 1);
    });
  }

  modeCasque(mode: ModeCasque): void {
    this.regler('mode casque', undefined, mode, (m) => {
      m.modeCasque = mode;
    });
  }

  /** Part du cue dans le casque en mode mélange (0 = master seul, 1 = cue seul). */
  melangeCue(valeur: number): void {
    this.regler('mélange cue', undefined, valeur, (m) => {
      m.melangeCue = borner(valeur, 0, 1);
    });
  }

  volumeCasque(valeur: number): void {
    this.regler('volume casque', undefined, valeur, (m) => {
      m.volumeCasque = borner(valeur, 0, 1);
    });
  }

  courbeFader(courbe: CourbeFader): void {
    this.regler('courbe fader', undefined, courbe, (m) => {
      m.courbeFader = courbe;
    });
  }

  courbeCrossfader(courbe: CourbeCrossfader): void {
    this.regler('courbe crossfader', undefined, courbe, (m) => {
      m.courbeCrossfader = courbe;
    });
  }

  /** Repères de phrase audibles (réglage « Repères de phrase »). */
  reglerReperesPhrase(actif: boolean): void {
    this.reperes = actif;
    const t = this.maintenant();
    for (const d of Object.values(this.decks)) if (d.platine.lecture) this.appliquerEffet(d, 'reancrage', t);
    this.noter('repères de phrase', undefined, actif);
    this.marquer();
  }

  /** Remet la mixette au neutre (faders en haut, crossfader au centre) en gardant les réglages du casque et du master. */
  mixetteAuNeutre(): void {
    const garde = this.mixette;
    this.mixette = {
      ...mixetteNeutre(),
      volumeMaster: garde.volumeMaster,
      modeCasque: garde.modeCasque,
      melangeCue: garde.melangeCue,
      volumeCasque: garde.volumeCasque,
      courbeFader: garde.courbeFader,
      courbeCrossfader: garde.courbeCrossfader,
    };
    this.appliquerMixette();
    this.noter('mixette au neutre');
    this.marquer();
  }

  /** Tout arrêter et revenir au neutre (début d’exercice) : platines arrêtées, restrictions levées, mesures vidées. */
  reinitialiser(): void {
    this.arreterDemo();
    const t = this.maintenant();
    for (const d of Object.values(this.decks)) {
      this.appliquerEffet(d, d.platine.pause(t), t);
      d.platine.restreindre({}, t);
      d.platine.sync = false;
      d.platine.nudge(0, t);
      d.platine.reglerPitch(0, t);
      d.platine.sortirBoucle(t);
    }
    this.mixetteAuNeutre();
    this.viderMesures();
  }

  // --- Mesures ---------------------------------------------------------------------------------

  /** Position d’une platine (temps) à l’heure audio donnée (maintenant par défaut) ; null si vide. */
  position(voie: Voie, heure = this.maintenant()): number | null {
    const d = this.decks[voie];
    return d.etat === 'vide' ? null : d.platine.position(heure);
  }

  positions(heure = this.maintenant()): Record<Voie, number | null> {
    return { A: this.position('A', heure), B: this.position('B', heure) };
  }

  /** Tempo réel (BPM, nudge compris). */
  tempo(voie: Voie): number {
    return this.decks[voie].platine.tempo();
  }

  /** La piste générée chargée sur une platine (sections, événements), ou null. */
  piste(voie: Voie): Piste | null {
    return this.decks[voie].piste;
  }

  /** Heure audio à laquelle la platine atteint une position, en lecture sans boucle ; null sinon. */
  heureDePosition(voie: Voie, position: number): number | null {
    const h = this.decks[voie].platine.horloge;
    if (!h.lecture || h.boucle) return null;
    return h.heureDe(position);
  }

  /** Décalage entre les temps de B et de A (ms, positif = B en retard) ; null si l’une ne joue pas. */
  decalageMs(heure = this.maintenant()): number | null {
    const a = this.decks.A.platine;
    const b = this.decks.B.platine;
    if (!a.chargee || !b.chargee || !a.lecture || !b.lecture) return null;
    return decalageMs(a.position(heure), b.position(heure), a.tempo(), b.tempo());
  }

  /** Niveaux du dernier relevé (voies avant fader, master avant limiteur). */
  niveaux(): Record<Voie | 'master', Niveau> {
    return this.niveauxCourants;
  }

  /** Relevés depuis une heure audio, regroupés par 1/16 de temps de la platine de référence. */
  niveauxParSeizieme(reference: Voie, depuis = 0): Seizieme[] {
    return parSeizieme(
      this.releves.filter((r) => r.t >= depuis),
      reference,
    );
  }

  /** Niveau de graves effectif d’une voie (dB) : égaliseur graves × fader × crossfader. */
  niveauGravesDb(voie: Voie): number {
    return niveauGravesDb(this.mixette, voie);
  }

  /** État de la mixette (copie). */
  etatMixette(): EtatMixette {
    return { ...this.mixette, voies: { A: { ...this.mixette.voies.A }, B: { ...this.mixette.voies.B } } };
  }

  /**
   * Heure audio entendue à un instant de la page (performance.now() ou event.timeStamp, en ms) : pour dater un tap
   * sur ce qu’on entendait. Tient compte de la latence de sortie quand le navigateur la donne.
   */
  heureAudioDe(instantPageMs: number): number {
    const ctx = this.ctx;
    if (!ctx) return instantPageMs / 1000;
    const ts = ctx.getOutputTimestamp();
    if (ts.contextTime !== undefined && ts.performanceTime !== undefined && ts.performanceTime > 0) {
      return ts.contextTime + (instantPageMs - ts.performanceTime) / 1000;
    }
    const latence = (ctx.outputLatency || 0) + (ctx.baseLatency || 0);
    return ctx.currentTime - latence + (instantPageMs - performance.now()) / 1000;
  }

  /** Vide le journal et les relevés (début d’un essai). */
  viderMesures(): void {
    this.journal.length = 0;
    this.releves.length = 0;
  }

  /** Ajoute une marque au journal (« début de l’essai », « c’est calé »…). */
  marquerJournal(commande: string, valeur?: number | boolean | string): void {
    this.noter(commande, undefined, valeur);
  }

  private instantaneMixage(): InstantaneMixage {
    const m = this.mixette;
    return {
      faders: { A: m.voies.A.fader, B: m.voies.B.fader },
      crossfader: m.crossfader,
      gravesDb: { A: niveauGravesDb(m, 'A'), B: niveauGravesDb(m, 'B') },
      gainsDb: { A: m.voies.A.gainDb, B: m.voies.B.gainDb },
      filtres: { A: m.voies.A.filtre, B: m.voies.B.filtre },
      cues: { A: m.voies.A.cue, B: m.voies.B.cue },
    };
  }

  private noter(commande: string, voie?: Voie, valeur?: number | boolean | string, heure = this.maintenant()): void {
    this.journal.push({
      t: heure,
      commande,
      voie,
      valeur,
      positions: this.positions(heure),
      tempos: {
        A: this.decks.A.platine.chargee ? this.decks.A.platine.tempo() : null,
        B: this.decks.B.platine.chargee ? this.decks.B.platine.tempo() : null,
      },
      mixage: this.instantaneMixage(),
    });
    if (this.journal.length > JOURNAL_MAX) this.journal.splice(0, this.journal.length - JOURNAL_MAX);
  }

  // --- Sons ponctuels (outils) -----------------------------------------------------------------

  /** Joue un accord de la tonalité (roue harmonique) : tonique, tierce, quinte et octave, en piano électrique. */
  jouerAccord(tonalite: Tonalite): void {
    if (!this.demarrerAudio() || !this.ctx) return;
    const base = 57 + modulo(toniqueDe(tonalite) - 9, 12);
    const notes = [base, base + (tonalite.lettre === 'A' ? 3 : 4), base + 7, base + 12];
    const son = synthetiser({ instrument: 'accord', notes, dureeS: 1.6, variante: 0 }, timbreOutils(), this.ctx.sampleRate, 7);
    this.jouerPonctuel(son, 0.9);
  }

  /** Clic de métronome : aigu (début de mesure) ou grave. */
  /** Clic de métronome, tout de suite ou à une heure audio donnée (exemples des exercices). */
  jouerClic(aigu: boolean, heure?: number): void {
    if (!this.demarrerAudio() || !this.ctx) return;
    const fe = this.ctx.sampleRate;
    const canal = new Float32Array(Math.round(fe * 0.05));
    const f = aigu ? 1760 : 1100;
    for (let i = 0; i < canal.length; i++) canal[i] = Math.sin((2 * Math.PI * f * i) / fe) * Math.exp(-i / (fe * 0.008)) * 0.5;
    this.jouerPonctuel([canal], 1, heure);
  }

  private jouerPonctuel(canaux: Float32Array[], gain: number, heure?: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const b = ctx.createBuffer(canaux.length, canaux[0].length, ctx.sampleRate);
    canaux.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
    const src = ctx.createBufferSource();
    src.buffer = b;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(ctx.destination);
    const debut = Math.max(ctx.currentTime, heure ?? 0);
    src.start(debut);
    this.dernierSon = Math.max(this.dernierSon, debut + b.duration);
  }

  // --- Démonstrations --------------------------------------------------------------------------

  /**
   * Joue une démonstration. À appeler dans un geste (bouton Lire). Charge les pistes, remet la mixette au neutre,
   * cale B sur A (même tempo, temps et phrases alignés à partir des départs), puis exécute chaque action à son heure
   * exacte. Les temps des actions comptent depuis le début de la démonstration, au tempo de A.
   */
  async jouerDemo(demo: Demo): Promise<void> {
    this.demarrerAudio();
    this.arreterDemo();
    const t0 = this.maintenant();
    for (const d of Object.values(this.decks)) {
      this.appliquerEffet(d, d.platine.pause(t0), t0);
      d.platine.restreindre({}, t0);
      d.platine.sync = false;
      d.platine.nudge(0, t0);
      d.platine.reglerKeylock(false, t0);
      d.platine.sortirBoucle(t0);
    }
    this.mixetteAuNeutre();
    const reference: Voie = demo.pistes.A ? 'A' : 'B';
    const en: DemoEnCours = {
      demo,
      horloge: new Horloge(120),
      reference,
      tempoReference: 120,
      actions: [...demo.actions].sort((a, b) => a.temps - b.temps),
      faites: demo.actions.map(() => false),
      etat: 'chargement',
      libelle: null,
      enPause: [],
      reperesAvant: this.reperes,
    };
    this.demo = en;
    this.marquer();

    const chargements: Promise<Piste>[] = [];
    for (const voie of ['A', 'B'] as const) {
      const numero = demo.pistes[voie];
      if (numero) chargements.push(this.charger(voie, numero));
    }
    await Promise.all(chargements);
    if (this.demo !== en) return;

    const t = this.maintenant();
    for (const voie of ['A', 'B'] as const) {
      if (demo.pistes[voie]) this.decks[voie].platine.horloge.allerA(demo.departs?.[voie] ?? 0, t);
    }
    // Tempo : A garde le sien (pitchs.A) ; B prend le tempo de départ de A, et pitchs.B s’y ajoute.
    const ref = this.decks[reference].platine;
    this.reglerPitchDemo(reference, demo.pitchs?.[reference] ?? 0, t, true);
    en.tempoReference = ref.tempoBase();
    if (reference === 'A' && demo.pistes.B) this.reglerPitchDemo('B', demo.pitchs?.B ?? 0, t, false);
    this.reperes = demo.reperesPhrase ?? true;

    const debut = t + 0.12;
    en.horloge = new Horloge(ref.horloge.tempoOrigine);
    en.horloge.pitch = ref.horloge.pitch;
    en.horloge.ancreP = 0;
    en.horloge.lire(debut);
    en.etat = 'lecture';
    this.demarrerMinuterie();
    this.ticDemo(this.maintenant());
    this.marquer();
  }

  /** Pitch en démonstration : pour B (si A est chargée), relatif au tempo de départ de A (0 = même tempo que A). */
  private reglerPitchDemo(voie: Voie, valeur: number, t: number, propre: boolean): void {
    const deck = this.decks[voie];
    const p = deck.platine;
    const pitch = propre || !this.demo ? valeur : (this.demo.tempoReference * (1 + valeur)) / p.horloge.tempoOrigine - 1;
    const plage = PLAGES_PITCH.find((x) => Math.abs(pitch) <= x / 100 + 1e-9) ?? 50;
    if (plage > p.options.plagePitch) p.options.plagePitch = plage;
    p.sync = false;
    this.appliquerEffet(deck, p.reglerPitch(pitch, t), t);
    this.noter('pitch', voie, valeur, t);
  }

  /** Met la démonstration en pause (les platines qui jouaient s’arrêtent ensemble). */
  pauseDemo(): void {
    const en = this.demo;
    if (!en || en.etat !== 'lecture') return;
    const t = this.maintenant();
    en.enPause = (['A', 'B'] as const).filter((v) => this.decks[v].platine.lecture);
    for (const v of en.enPause) this.appliquerEffet(this.decks[v], this.decks[v].platine.pause(t), t);
    en.horloge.pause(t);
    en.etat = 'pause';
    this.marquer();
  }

  /** Reprend la démonstration là où elle s’était arrêtée, platines toujours calées. */
  reprendreDemo(): void {
    const en = this.demo;
    if (!en || en.etat !== 'pause') return;
    this.demarrerAudio();
    const t = this.maintenant() + 0.05;
    for (const v of en.enPause) {
      const d = this.decks[v];
      this.appliquerEffet(d, d.platine.lire(t), t);
    }
    en.horloge.lire(t);
    en.etat = 'lecture';
    this.demarrerMinuterie();
    this.marquer();
  }

  /** Arrête la démonstration et les platines. */
  arreterDemo(): void {
    const en = this.demo;
    if (!en) return;
    this.demo = null;
    const t = this.maintenant();
    for (const d of Object.values(this.decks)) this.appliquerEffet(d, d.platine.pause(t), t);
    this.reperes = en.reperesAvant;
    this.marquer();
  }

  private ticDemo(maintenant: number): void {
    const en = this.demo;
    if (!en || en.etat !== 'lecture') return;
    const h = en.horloge;
    // L’horloge de démonstration suit le tempo de la platine de référence.
    const ref = this.decks[en.reference].platine;
    if (Math.abs(ref.horloge.pitch - h.pitch) > 1e-12) h.reglerPitch(ref.horloge.pitch, Math.max(maintenant, h.ancreT));
    const horizon = h.positionDeroulee(maintenant + ANTICIPATION_S);
    en.actions.forEach((a, i) => {
      if (en.faites[i] || a.temps > horizon + 1e-9) return;
      en.faites[i] = true;
      this.executerAction(en, a, h.heureDe(a.temps));
    });
    if (h.positionDeroulee(maintenant) >= en.demo.dureeTemps) {
      for (const d of Object.values(this.decks)) this.appliquerEffet(d, d.platine.pause(maintenant), maintenant);
      en.etat = 'finie';
      this.reperes = en.reperesAvant;
      this.marquer();
    }
  }

  /** Exécute une action de démonstration à son heure audio exacte (dans la fenêtre d’anticipation). */
  private executerAction(en: DemoEnCours, a: ActionDemo, heure: number): void {
    if (a.libelle) en.libelle = a.libelle;
    this.heureReglage = heure;
    try {
      switch (a.action) {
        case 'texte':
          break;
        case 'clic':
          this.jouerClic(a.aigu ?? false, heure);
          break;
        case 'lire': {
          const d = this.decks[a.voie];
          this.appliquerEffet(d, d.platine.lire(heure), heure);
          this.noter('lire', a.voie, undefined, heure);
          break;
        }
        case 'pause':
          this.pause(a.voie, heure);
          break;
        case 'sortirBoucle':
          this.sortirBoucle(a.voie, heure);
          break;
        case 'sync':
          this.sync(a.voie, true, heure);
          break;
        case 'pitch':
          this.reglerPitchDemo(a.voie, a.valeur, heure, a.voie === en.reference || !en.demo.pistes.A);
          this.suivreSync(a.voie, heure);
          break;
        case 'keylock':
          this.keylock(a.voie, a.valeur, heure);
          break;
        case 'cueCasque':
          this.cueCasque(a.voie, a.valeur);
          break;
        case 'gain':
          this.gain(a.voie, a.valeur);
          break;
        case 'eq':
          this.eq(a.voie, a.bande, a.valeur);
          break;
        case 'filtre':
          this.filtre(a.voie, a.valeur);
          break;
        case 'fader':
          this.fader(a.voie, a.valeur);
          break;
        case 'crossfader':
          this.crossfader(a.valeur);
          break;
        case 'boucle': {
          const b = this.decks[a.voie].platine.boucle;
          if (!b || Math.abs(b.fin - b.debut - a.valeur) > 1e-9) this.boucle(a.voie, a.valeur, heure);
          break;
        }
        case 'decaler': {
          const autre = this.decks[a.voie === 'A' ? 'B' : 'A'].platine;
          const reference = autre.chargee && autre.lecture ? autre.position(heure) : en.horloge.position(heure);
          this.decaler(a.voie, a.valeur, reference, heure);
          break;
        }
        case 'echo':
          this.echo(a.voie, a.valeur);
          break;
      }
    } finally {
      this.heureReglage = null;
    }
    this.marquer();
  }

  // --- Publication -----------------------------------------------------------------------------

  /** S’abonne à l’état publié (au plus une fois par image). Renvoie la fonction de désabonnement. */
  abonner(ecouteur: Ecouteur): () => void {
    this.ecouteurs.add(ecouteur);
    ecouteur(this.instantane());
    return () => {
      this.ecouteurs.delete(ecouteur);
    };
  }

  /** Demande une publication à la prochaine image. */
  marquer(): void {
    this.planifierImage();
  }

  private planifierImage(): void {
    if (this.image !== null || this.ecouteurs.size === 0) return;
    const publier = () => {
      this.image = null;
      const etat = this.instantane();
      for (const e of this.ecouteurs) e(etat);
      if (this.quelqueChoseJoue() || this.maintenant() < this.publierJusqua) this.planifierImage();
    };
    const visible = typeof document === 'undefined' || !document.hidden;
    this.image = typeof requestAnimationFrame !== 'undefined' && visible ? requestAnimationFrame(publier) : setTimeout(publier, 16);
  }

  /** État complet, pour les écrans. */
  instantane(): InstantaneMoteur {
    const t = this.maintenant();
    const m = this.mixette;
    const en = this.demo;
    return {
      audio: this.etatAudio,
      reperesPhrase: this.reperes,
      platines: { A: this.etatPlatine(this.decks.A, t), B: this.etatPlatine(this.decks.B, t) },
      mixette: {
        ...m,
        voies: { A: { ...m.voies.A, eq: { ...m.voies.A.eq } }, B: { ...m.voies.B, eq: { ...m.voies.B.eq } } },
        niveauMaster: this.niveauxCourants.master,
        gravesDb: { A: niveauGravesDb(m, 'A'), B: niveauGravesDb(m, 'B') },
      },
      demo: en
        ? {
            titre: en.demo.titre,
            etat: en.etat,
            temps: Math.min(en.demo.dureeTemps, Math.max(0, en.horloge.position(t))),
            dureeTemps: en.demo.dureeTemps,
            progression: en.demo.dureeTemps > 0 ? Math.min(1, Math.max(0, en.horloge.position(t) / en.demo.dureeTemps)) : 1,
            libelle: en.libelle,
          }
        : null,
    };
  }

  private etatPlatine(d: Deck, t: number): EtatPlatineUi {
    const p = d.platine;
    const h = p.horloge;
    const chargee = d.etat !== 'vide';
    const position = chargee ? p.position(t) : 0;
    const m = positionMusicale(Math.max(0, position));
    const b = h.boucle;
    const demiTons = p.keylock ? 0 : demiTonsDe(p.vitesseLecture());
    const tonalite = d.def?.tonalite ?? null;
    return {
      voie: d.voie,
      etat: d.etat,
      def: d.def,
      piste: d.piste,
      forme: d.forme,
      lecture: p.lecture,
      apercuCue: p.apercuCue,
      bpmOrigine: d.def?.bpm ?? 0,
      bpm: chargee ? p.tempoBase() : 0,
      bpmReel: chargee ? p.tempo() : 0,
      pitch: h.pitch,
      plagePitch: p.options.plagePitch,
      pasPitch: p.options.pasPitch,
      nudge: h.nudge,
      position,
      phrase: m.phrase,
      mesure: m.mesure,
      temps: m.temps,
      textePosition: chargee ? textePosition(position) : '',
      section: d.piste ? (sectionA(d.piste, position)?.type ?? null) : null,
      ecouleS: d.def ? (Math.max(0, position) * 60) / d.def.bpm : 0,
      restantS: d.def ? (Math.max(0, p.totalTemps - position) * 60) / Math.max(1, p.tempoBase()) : 0,
      dureeS: d.def ? (p.totalTemps * 60) / d.def.bpm : 0,
      totalTemps: chargee ? p.totalTemps : 0,
      cue: p.cue,
      hotCues: [...p.hotCues],
      boucle: b ? { debut: b.debut, fin: b.fin, longueur: Math.round((b.fin - b.debut) * 1e6) / 1e6 } : null,
      tailleBoucle: p.tailleBoucle,
      keylock: p.keylock,
      sync: p.sync,
      syncMesure: p.options.syncMesure,
      quantize: p.quantize,
      restrictions: { ...p.restrictions },
      tonalite,
      tonaliteEntendue: tonalite ? tonaliteDecalee(tonalite, Math.round(demiTons)) : null,
      demiTons,
      niveau: this.niveauxCourants[d.voie],
    };
  }
}

let timbreDesOutils: Timbre | null = null;

/** Timbre des sons ponctuels des outils (accord de la roue) : celui de la piste 1, en piano électrique. */
function timbreOutils(): Timbre {
  timbreDesOutils ??= genererPiste(pisteNumero(1)).timbre;
  return timbreDesOutils;
}

/** Deux définitions donnent-elles la même piste ? */
export function memeDefinition(a: DefPiste, b: DefPiste): boolean {
  return (
    a.graine === b.graine &&
    a.genre === b.genre &&
    a.bpm === b.bpm &&
    a.tonalite.num === b.tonalite.num &&
    a.tonalite.lettre === b.tonalite.lettre
  );
}

/** Le moteur unique de l’application. */
export const moteur = new Moteur();
