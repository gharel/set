// Exercice 10 « Transition complète » (spec 004) : toutes les commandes sauf Sync ; l’essai est échantillonné à pas
// fixe (1/16 de temps de A) jusqu’à 8 mesures de B seule, ou jusqu’à « Terminer » (src/domaine/exercices/transition.ts).
import { useRef, useState } from 'react';
import { Flag } from 'lucide-react';
import { gainFader, gainsCrossfader, moteur, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { depuisDb, LIBELLES_VARIANTE, noterTransition, SEUIL_AUDIBLE, seuilsDe, type DetailsEssai, type EntreeTransition } from '@/domaine/exercices';
import type { Voie } from '@/domaine/types';
import { Pupitre } from '../Pupitre';
import { arreterTout, BandeauEssai, lancerEnsemble, useBoucle, usePermissions, usePreparation, useTerminer, type Etape, type PropsDeroule } from './commun';

/** Au-delà, l’essai s’arrête de lui-même (10 minutes). */
const DUREE_MAX_S = 600;

type Suites = {
  -readonly [
    K in keyof Omit<EntreeTransition, 'pasS' | 'bpm' | 'finPisteA' | 'dureeMinMesures' | 'dureeMaxMesures'>
  ]: EntreeTransition[K] extends readonly (infer T)[] ? T[] : never;
};

const suitesVides = (): Suites => ({
  positionA: [],
  positionB: [],
  gainA: [],
  gainB: [],
  faderA: [],
  faderB: [],
  crossfader: [],
  gravesDbA: [],
  gravesDbB: [],
  rmsMaster: [],
  creteMaster: [],
});

type Moment = 'attente' | 'entree' | 'recouvrement' | 'seule';

export function DerouleTransition({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'transition' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    // B attend au casque, fader en bas ; à vous de la caler et de la faire entrer.
    moteur.pitch('A', 0);
    moteur.pitch('B', 0);
    moteur.fader('B', 0);
    moteur.cueCasque('B', true);
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [moment, setMoment] = useState<Moment>('attente');
  const [seuleMesures, setSeuleMesures] = useState(0);
  const permissions = usePermissions(config, etape !== 'encours');
  const suites = useRef(suitesVides());
  const echantillon = useRef({
    t0: 0,
    pasS: 0.03,
    bpm: 120,
    k: 0,
    seuleDepuis: null as number | null,
  });
  const fini = useRef(false);

  const commencer = () => {
    fini.current = false;
    suites.current = suitesVides();
    const bpm = moteur.tempo('A') || 120;
    const t0 = lancerEnsemble(['A']);
    echantillon.current = {
      t0,
      pasS: 60 / bpm / 16,
      bpm,
      k: 0,
      seuleDepuis: null,
    };
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    arreterTout();
    setEtape('fini');
    const e = echantillon.current;
    onFin(
      noterTransition(
        {
          ...suites.current,
          pasS: e.pasS,
          bpm: e.bpm,
          finPisteA: moteur.piste('A')?.totalTemps ?? 0,
          dureeMinMesures: d.dureeMinMesures,
          dureeMaxMesures: d.dureeMaxMesures,
        },
        seuilsDe('transition', reglages.seuils),
      ),
    );
  };

  /** Ajoute les échantillons dus jusqu’à maintenant, avec l’état courant des platines et de la mixette. */
  const echantillonner = () => {
    const e = echantillon.current;
    const maintenant = moteur.maintenant();
    const etat = useMoteur.getState().platines;
    const m = moteur.etatMixette();
    const xf = gainsCrossfader(m.crossfader, m.courbeCrossfader);
    const gain = (v: Voie) => gainFader(m.voies[v].fader, m.courbeFader) * xf[v] * Math.sqrt(Math.max(0, 1 - Math.abs(m.voies[v].filtre)));
    const master = moteur.niveaux().master;
    const s = suites.current;
    let ajoute = false;
    while (e.t0 + e.k * e.pasS <= maintenant) {
      const t = e.t0 + e.k * e.pasS;
      s.positionA.push(etat.A.lecture ? moteur.position('A', t) : null);
      s.positionB.push(etat.B.lecture ? moteur.position('B', t) : null);
      s.gainA.push(gain('A'));
      s.gainB.push(gain('B'));
      s.faderA.push(m.voies.A.fader);
      s.faderB.push(m.voies.B.fader);
      s.crossfader.push(m.crossfader);
      s.gravesDbA.push(moteur.niveauGravesDb('A'));
      s.gravesDbB.push(moteur.niveauGravesDb('B'));
      s.rmsMaster.push(depuisDb(master.rmsDb));
      s.creteMaster.push(depuisDb(master.creteDb));
      e.k++;
      ajoute = true;
    }
    if (!ajoute) return;
    const i = s.gainA.length - 1;
    const entendA = s.positionA[i] !== null && s.gainA[i] > SEUIL_AUDIBLE;
    const entendB = s.positionB[i] !== null && s.gainB[i] > SEUIL_AUDIBLE;
    setMoment(entendB ? (entendA ? 'recouvrement' : 'seule') : etat.B.lecture ? 'entree' : 'attente');
    if (entendB && !entendA) {
      if (e.seuleDepuis === null) e.seuleDepuis = maintenant;
      const mesures = ((maintenant - e.seuleDepuis) * (moteur.tempo('B') || e.bpm)) / 240;
      setSeuleMesures(Math.floor(mesures));
      if (mesures >= d.mesuresBSeule) terminer();
    } else {
      e.seuleDepuis = null;
      setSeuleMesures(0);
    }
    if (maintenant - e.t0 > DUREE_MAX_S) terminer();
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', echantillonner);

  const statut =
    moment === 'attente'
      ? 'A joue. Préparez B au casque : tempo, puis lancement sur un début de phrase.'
      : moment === 'entree'
        ? 'B joue au casque : faites-la entrer quand elle est calée.'
        : moment === 'recouvrement'
          ? 'Transition en cours : A et B s’entendent ensemble.'
          : `B seule\u00a0: mesure ${Math.min(d.mesuresBSeule, seuleMesures + 1)} sur ${d.mesuresBSeule}.`;

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={statut}
        progression={moment === 'seule' ? seuleMesures / d.mesuresBSeule : undefined}
        nomProgression="B seule"
        avant={
          <p className="mb-1">
            Variante&nbsp;: {LIBELLES_VARIANTE[d.variante].toLowerCase()}. B attend au casque, fader en bas. Sync est interdit&nbsp;; tout le reste est à vous.
          </p>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            L’essai se termine après {d.mesuresBSeule} mesures de B seule, ou quand vous touchez «&nbsp;Terminer&nbsp;».
          </p>
          <Button type="button" variant="outline" size="sm" onClick={terminer} data-testid="terminer-transition">
            <Flag aria-hidden="true" />
            Terminer
          </Button>
        </div>
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="B" />
    </div>
  );
}
