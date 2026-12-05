// Ordonnanceur à anticipation (principe « deux horloges », Chris Wilson, « A Tale of Two Clocks ») :
// une minuterie toutes les 25 ms planifie à leur heure audio exacte les événements des 100 ms suivantes.
// Un réancrage annule ce qui n’a pas encore commencé et replanifie depuis la position du moment ; un saut coupe aussi
// ce qui sonne. Les boucles rejouent leur début comme un vrai extrait : à chaque tour, ce qui sonne est coupé et les
// sons en cours au début de la boucle repartent du bon endroit.
import type { Evenement } from '@/pistes/types';
import { modulo, type Horloge } from './horloge';
import type { Effet } from './platine';

export const PERIODE_MINUTERIE_S = 0.025;
export const ANTICIPATION_S = 0.1;

export type Ordre =
  | { type: 'jouer'; ev: Evenement; heure: number; decalageTemps: number }
  | { type: 'couper'; heure: number };

export interface SourcePlanif {
  /** Événements triés par temps. */
  evenements: readonly Evenement[];
  /** Durée audible d’un événement (son et queue compris), en temps à la vitesse d’origine. */
  longueurTemps: (ev: Evenement) => number;
  /** Plus grande durée audible, en temps. */
  longueurMax: number;
  /** Événements à jouer (par exemple, sans les repères de phrase). */
  filtre?: (ev: Evenement) => boolean;
}

/** Premier indice dont le temps est ≥ x (recherche dichotomique). */
export function indiceDepuis(evenements: readonly Evenement[], x: number): number {
  let bas = 0;
  let haut = evenements.length;
  while (bas < haut) {
    const m = (bas + haut) >>> 1;
    if (evenements[m].temps < x) bas = m + 1;
    else haut = m;
  }
  return bas;
}

/** Sons commencés avant la position et encore audibles à cette position, avec le décalage où les reprendre. */
export function evenementsEnCours(source: SourcePlanif, position: number): { ev: Evenement; decalageTemps: number }[] {
  const evs = source.evenements;
  const resultat: { ev: Evenement; decalageTemps: number }[] = [];
  for (let i = indiceDepuis(evs, position - source.longueurMax); i < evs.length && evs[i].temps < position; i++) {
    const ev = evs[i];
    if (source.filtre && !source.filtre(ev)) continue;
    const decalage = position - ev.temps;
    if (decalage > 1e-9 && decalage < source.longueurTemps(ev)) resultat.push({ ev, decalageTemps: decalage });
  }
  return resultat;
}

/**
 * Ordres de la fenêtre [uDebut, uFin[ en positions déroulées de l’horloge (voir Horloge.positionDeroulee) :
 * les événements à jouer à leur heure audio et, à chaque tour de boucle, une coupure suivie des sons en cours.
 */
export function planifierFenetre(h: Horloge, source: SourcePlanif, uDebut: number, uFin: number): Ordre[] {
  const ordres: Ordre[] = [];
  const evs = source.evenements;
  const b = h.boucle;
  let u = uDebut;
  let garde = 0;
  while (u < uFin - 1e-12 && garde++ < 100000) {
    let w: number;
    let fin: number;
    if (!b || u < b.fin) {
      w = u;
      fin = b ? Math.min(uFin, b.fin) : uFin;
    } else {
      const longueur = b.fin - b.debut;
      let r = modulo(u - b.debut, longueur);
      if (longueur - r < 1e-9) r = 0;
      w = b.debut + r;
      fin = Math.min(uFin, u + (b.fin - w));
      if (r < 1e-9) {
        // Tour de boucle : ce qui sonne s’arrête, les sons en cours au début de la boucle repartent.
        const heure = h.heureDe(u);
        ordres.push({ type: 'couper', heure });
        for (const { ev, decalageTemps } of evenementsEnCours(source, b.debut)) {
          ordres.push({ type: 'jouer', ev, heure, decalageTemps });
        }
      }
    }
    const wFin = w + (fin - u);
    for (let i = indiceDepuis(evs, w); i < evs.length && evs[i].temps < wFin; i++) {
      const ev = evs[i];
      if (source.filtre && !source.filtre(ev)) continue;
      ordres.push({ type: 'jouer', ev, heure: h.heureDe(u + (ev.temps - w)), decalageTemps: 0 });
    }
    u = fin;
  }
  return ordres;
}

/** Ce que la couche audio sait faire d’un son planifié (poignée H). */
export interface Joueur<H> {
  /** Planifie un son à l’heure donnée, repris à `decalageTemps` temps de son début ; null si rien à jouer. */
  jouer(ev: Evenement, heure: number, decalageTemps: number, vitesse: number): H | null;
  /** Coupe un son à l’heure donnée (fondu très court s’il sonne déjà). */
  couper(h: H, heure: number): void;
  /** Annule une coupure planifiée qui n’a pas encore eu lieu. */
  retablir(h: H, heure: number): void;
  /** Annule un son qui n’a pas encore commencé. */
  annuler(h: H): void;
  /** Change la vitesse de lecture d’un son en cours. */
  vitesse(h: H, vitesse: number, heure: number): void;
}

interface Actif<H> {
  h: H;
  heure: number;
  /** Heure audio au-delà de laquelle le son est sûrement fini (pour l’oublier). */
  finAuPlusTard: number;
  coupeA: number | null;
}

/** Ordonnanceur d’une platine : à appeler à chaque tic de minuterie et après chaque commande qui a un effet. */
export class Ordonnanceur<H> {
  private actifs: Actif<H>[] = [];
  /** Position déroulée jusqu’où tout est planifié. */
  private curseurU = 0;
  source: SourcePlanif | null = null;

  constructor(
    private readonly horloge: Horloge,
    private readonly joueur: Joueur<H>,
    private readonly vitesse: () => number,
    private readonly anticipation = ANTICIPATION_S,
  ) {}

  /** Nombre de sons planifiés ou en cours (pour les tests et la mise au point). */
  get nombreActifs(): number {
    return this.actifs.length;
  }

  /** Change les événements joués ; si la platine tourne déjà, la lecture reprend depuis la position du moment. */
  changerSource(source: SourcePlanif | null, t: number, maintenant = t): void {
    this.toutCouper(t);
    this.source = source;
    const h = this.horloge;
    if (h.lecture && t >= h.ancreT) h.reancrer(t);
    this.curseurU = h.ancreP;
    if (h.lecture && source) {
      this.reprendreEnCours(Math.max(t, h.ancreT), maintenant);
      this.tic(maintenant);
    }
  }

  /** Tic de minuterie : planifie jusqu’à maintenant + anticipation. */
  tic(maintenant: number): void {
    this.oublierFinis(maintenant);
    const h = this.horloge;
    if (!this.source || !h.lecture) return;
    const uFin = h.positionDeroulee(maintenant + this.anticipation);
    if (uFin <= this.curseurU) return;
    this.executer(planifierFenetre(h, this.source, this.curseurU, uFin), maintenant);
    this.curseurU = uFin;
  }

  /** Applique l’effet d’une commande survenue à l’heure t (l’horloge est déjà réancrée à t). */
  appliquer(effet: Effet, t: number, maintenant = t): void {
    const h = this.horloge;
    switch (effet) {
      case 'aucun':
        return;
      case 'reancrage':
        this.annulerAVenir(t);
        this.retablirCoupes(t);
        for (const a of this.actifs) this.joueur.vitesse(a.h, this.vitesse(), t);
        this.curseurU = h.ancreP;
        break;
      case 'arret':
        this.toutCouper(t);
        this.curseurU = h.ancreP;
        return;
      case 'saut':
        this.toutCouper(t);
        this.curseurU = h.ancreP;
        this.reprendreEnCours(h.ancreT, maintenant);
        break;
      case 'depart':
        this.annulerAVenir(t);
        this.curseurU = h.ancreP;
        this.reprendreEnCours(h.ancreT, maintenant);
        break;
    }
    this.tic(maintenant);
  }

  /** Coupe tout (changement de piste, arrêt). */
  toutCouper(t: number): void {
    for (const a of this.actifs) {
      if (a.heure >= t - 1e-9) this.joueur.annuler(a.h);
      else this.joueur.couper(a.h, t);
    }
    this.actifs = [];
  }

  private reprendreEnCours(heure: number, maintenant: number): void {
    if (!this.source) return;
    const ordres: Ordre[] = evenementsEnCours(this.source, this.horloge.ancreP).map(({ ev, decalageTemps }) => ({
      type: 'jouer' as const,
      ev,
      heure,
      decalageTemps,
    }));
    this.executer(ordres, maintenant);
  }

  private executer(ordres: Ordre[], maintenant: number): void {
    if (!this.source) return;
    const tempoParS = this.horloge.tempo() / 60;
    for (const o of ordres) {
      if (o.type === 'couper') {
        for (const a of this.actifs) {
          if (a.heure < o.heure - 1e-9 && a.coupeA === null) {
            this.joueur.couper(a.h, o.heure);
            a.coupeA = o.heure;
          }
        }
        continue;
      }
      let { heure, decalageTemps } = o;
      const longueur = this.source.longueurTemps(o.ev);
      if (heure < maintenant) {
        // Minuterie en retard : on reprend le son là où il devrait en être, ou on l’oublie s’il est déjà fini.
        decalageTemps += (maintenant - heure) * tempoParS;
        heure = maintenant;
        if (decalageTemps >= longueur) continue;
      }
      const h = this.joueur.jouer(o.ev, heure, decalageTemps, this.vitesse());
      if (h === null) continue;
      const resteS = ((longueur - decalageTemps) * 60) / Math.max(1, this.horloge.tempoOrigine * 0.4);
      this.actifs.push({ h, heure, finAuPlusTard: heure + resteS + 1, coupeA: null });
    }
  }

  private annulerAVenir(t: number): void {
    const restants: Actif<H>[] = [];
    for (const a of this.actifs) {
      if (a.heure >= t - 1e-9) this.joueur.annuler(a.h);
      else restants.push(a);
    }
    this.actifs = restants;
  }

  private retablirCoupes(t: number): void {
    for (const a of this.actifs) {
      if (a.coupeA !== null && a.coupeA > t) {
        this.joueur.retablir(a.h, t);
        a.coupeA = null;
      }
    }
  }

  private oublierFinis(maintenant: number): void {
    if (this.actifs.length === 0) return;
    this.actifs = this.actifs.filter((a) => a.finAuPlusTard > maintenant && (a.coupeA === null || a.coupeA + 0.1 > maintenant));
  }
}
