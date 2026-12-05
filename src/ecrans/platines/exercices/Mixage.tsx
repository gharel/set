// Exercices de mixette (spec 004) : « Régler les niveaux » (RMS des voies sur 4 mesures, crêtes du master) et
// « Bascule des basses » (graves qui passent, une valeur par 1/16 de temps, tirées du journal des commandes).
import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { moteur, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { depuisDb, noterBasses, noterNiveaux, PAS_TRANCHE, pitchPourCaler, seuilsDe, type DetailsEssai } from '@/domaine/exercices';
import type { Voie } from '@/domaine/types';
import { Pupitre } from '../Pupitre';
import {
  arreterTout,
  BandeauEssai,
  bpmDe,
  departDe,
  dureeMesureS,
  lancerEnsemble,
  useBoucle,
  usePermissions,
  usePreparation,
  useTerminer,
  type Etape,
  type PropsDeroule,
} from './commun';

// --- 6. Régler les niveaux -----------------------------------------------------------------------------------------

export function DerouleNiveaux({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'niveaux' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    moteur.pitch('A', 0);
    moteur.pitch('B', pitchPourCaler(bpmDe(config, 'A'), bpmDe(config, 'B')));
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [mesure, setMesure] = useState(false);
  const [avance, setAvance] = useState(0);
  const permissions = usePermissions(config, etape !== 'encours' || mesure);
  const fenetre = useRef({ debut: 0, fin: 0 });
  const fini = useRef(false);

  const commencer = () => {
    fini.current = false;
    lancerEnsemble(['A', 'B']);
    setEtape('encours');
    onDebut();
  };

  const cEstRegle = () => {
    const debut = moteur.maintenant();
    fenetre.current = {
      debut,
      fin: debut + d.mesuresMesure * dureeMesureS('A'),
    };
    moteur.marquerJournal('c’est réglé');
    setMesure(true);
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const depuis = mesure ? fenetre.current.debut : moteur.maintenant() - d.mesuresMesure * dureeMesureS('A');
    const tranches = moteur.niveauxParSeizieme('A', depuis);
    arreterTout();
    setEtape('fini');
    onFin(
      noterNiveaux(
        {
          rmsA: tranches.map((t) => depuisDb(t.A.rmsDb)),
          rmsB: tranches.map((t) => depuisDb(t.B.rmsDb)),
          cretesMaster: tranches.map((t) => depuisDb(t.master.creteDb)),
        },
        seuilsDe('niveaux', reglages.seuils),
      ),
    );
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours' && mesure, () => {
    const { debut, fin } = fenetre.current;
    const t = moteur.maintenant();
    const v = Math.max(0, Math.min(1, (t - debut) / (fin - debut)));
    setAvance((x) => (Math.abs(x - v) > 0.01 ? v : x));
    if (t >= fin) terminer();
  });

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={
          mesure
            ? `Mesure des niveaux sur ${d.mesuresMesure} mesures\u00a0: ne touchez à rien.`
            : 'Réglez le gain de B pour que les deux voies sonnent pareil, puis touchez « C’est réglé ».'
        }
        progression={mesure ? avance : undefined}
        nomProgression="Mesure des niveaux"
        avant={<p className="mb-1">A et B jouent calées, faders en haut&nbsp;; le gain de B est décalé. Comparez au casque avec la pré-écoute.</p>}
      >
        {!mesure && (
          <Button type="button" size="lg" onClick={cEstRegle} data-testid="c-est-regle">
            <Check aria-hidden="true" />
            C’est réglé
          </Button>
        )}
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="mixette" />
    </div>
  );
}

// --- 7. Bascule des basses -----------------------------------------------------------------------------------------

/** Graves qui passent pour chaque voie à l’heure `h`, d’après le journal (dernier état connu avant h). */
function gravesAuMoment(h: number, initial: Record<Voie, number>): Record<Voie, number> {
  const j = moteur.journal;
  for (let i = j.length - 1; i >= 0; i--) if (j[i].t <= h) return j[i].mixage.gravesDb;
  return initial;
}

export function DerouleBasses({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'basses' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    moteur.pitch('A', 0);
    moteur.pitch('B', pitchPourCaler(bpmDe(config, 'A'), bpmDe(config, 'B')));
    moteur.eq('B', 'graves', -Infinity);
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [avance, setAvance] = useState(0);
  // Temps qui restent avant le début de la phrase annoncée (décompte à l’écran, sauf en difficile).
  const [restant, setRestant] = useState<number | null>(null);
  const phrase = useMoteur((s) => s.platines.A.phrase);
  const permissions = usePermissions(config, etape !== 'encours');
  const debut = useRef(0);
  const initial = useRef<Record<Voie, number>>({ A: 0, B: -Infinity });
  const fini = useRef(false);
  const fin = d.debutPhraseTemps + 16;

  const commencer = () => {
    fini.current = false;
    debut.current = departDe(config, 'A');
    initial.current = {
      A: moteur.niveauGravesDb('A'),
      B: moteur.niveauGravesDb('B'),
    };
    lancerEnsemble(['A', 'B']);
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const p = moteur.position('A') ?? debut.current;
    const n = Math.max(0, Math.floor((Math.min(p, fin) - debut.current) / PAS_TRANCHE));
    const A: number[] = [];
    const B: number[] = [];
    for (let k = 0; k < n; k++) {
      const h = moteur.heureDePosition('A', debut.current + k * PAS_TRANCHE);
      if (h === null) break;
      const g = gravesAuMoment(h, initial.current);
      A.push(g.A);
      B.push(g.B);
    }
    arreterTout();
    setEtape('fini');
    onFin(
      noterBasses(
        {
          gravesDbA: A,
          gravesDbB: B,
          debut: debut.current,
          pas: PAS_TRANCHE,
          debutPhrase: d.debutPhraseTemps,
        },
        config.niveau,
        seuilsDe('basses', reglages.seuils),
      ),
    );
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', () => {
    const p = moteur.position('A');
    if (p === null) return;
    const v = Math.max(0, Math.min(1, (p - debut.current) / (fin - debut.current)));
    setAvance((x) => (Math.abs(x - v) > 0.004 ? v : x));
    setRestant(Math.ceil(d.debutPhraseTemps - p));
    if (p >= fin) terminer();
  });

  const decompte = d.annonce !== 'oreille' && restant !== null && restant >= 1 && restant <= 4 ? restant : null;
  const statutAnnonce =
    restant === null || restant > 4
      ? `Phrase ${phrase}00a0: échangez les graves au début de la phrase ${d.phraseAnnoncee}, dans ${Math.max(1, Math.ceil((restant ?? 0) / 4))} ${Math.ceil((restant ?? 0) / 4) > 1 ? 'mesures' : 'mesure'}.`
      : restant >= 1
        ? `Préparez-vous00a0: ${restant}…`
        : restant > -4
          ? 'Maintenant00a0!'
          : 'Laissez jouer B avec ses basses.';
  const statutAncien =
    d.annonce === 'oreille'
      ? 'Échangez les graves de A et B à la prochaine phrase.'
      : phrase < d.phraseAnnoncee
        ? `Phrase ${phrase}\u00a0: échangez les graves au début de la phrase ${d.phraseAnnoncee}.`
        : `Phrase ${d.phraseAnnoncee}\u00a0: c’est maintenant ou jamais.`;

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={d.annonce === 'oreille' ? statutAncien : statutAnnonce}
        progression={avance}
        avant={
          <p className="mb-1">
            A et B jouent calées et en phase de phrase&nbsp;; les graves de B sont coupés.{' '}
            {d.mode === 'franche' ? 'Coupez A et ouvrez B d’un coup, sur le 1.' : 'Bascule progressive permise, sur une mesure au plus.'}
          </p>
        }
      >
        {decompte !== null && (
          <p aria-hidden="true" className="text-center text-5xl leading-none font-semibold text-primary tabular-nums">
            {decompte}
          </p>
        )}
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="mixette" couperGraves />
    </div>
  );
}
