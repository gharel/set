// Exercices de calage (spec 004) : « Caler le tempo », « Lancer au bon moment », « Garder le calage ».
// Le moteur donne le décalage positif quand B est en retard ; la notation l’attend positif quand B est en avance.
import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { moteur, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { noterCaler, noterGarder, noterLancer, pitchAvecDerive, pitchPourCaler, pitchsDeDepart, seuilsDe, type DetailsEssai } from '@/domaine/exercices';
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

/** Décalage au temps `temps` de A, dans la convention de la notation (positif = B en avance) ; null si l’une est arrêtée. */
function decalageAuTemps(temps: number): number | null {
  const h = moteur.heureDePosition('A', temps);
  if (h === null) return null;
  const ms = moteur.decalageMs(h);
  return ms === null ? null : -ms;
}

/** Relève le décalage à chaque temps de A franchi depuis `prochain` ; renvoie le prochain temps à relever. */
function releverTemps(prochain: number, sortie: number[], max: number): number {
  const p = moteur.position('A');
  if (p === null) return prochain;
  let n = prochain;
  while (n <= p && sortie.length < max) {
    const d = decalageAuTemps(n);
    if (d !== null) sortie.push(d);
    n++;
  }
  return n;
}

// --- 4. Caler le tempo ---------------------------------------------------------------------------------------------

export function DerouleCaler({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'caler' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    const p = pitchsDeDepart(bpmDe(config, 'A'), bpmDe(config, 'B'), d.ecartTempo, reglages.plagePitch);
    moteur.pitch('A', p.A);
    moteur.pitch('B', p.B);
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [mesure, setMesure] = useState(false);
  const [releves, setReleves] = useState(0);
  const permissions = usePermissions(config, etape !== 'encours' || mesure);
  const debut = useRef(0);
  const cale = useRef({ bpmA: 0, bpmB: 0, tempsMisS: 0 });
  const decalages = useRef<number[]>([]);
  const prochain = useRef(0);
  const fini = useRef(false);
  const total = d.mesuresMesure * 4;

  const commencer = () => {
    fini.current = false;
    lancerEnsemble(['A', 'B']);
    debut.current = performance.now();
    setEtape('encours');
    onDebut();
  };

  const cEstCale = () => {
    moteur.nudge('B', 0);
    moteur.marquerJournal('c’est calé');
    cale.current = {
      bpmA: moteur.tempo('A'),
      bpmB: moteur.tempo('B'),
      tempsMisS: (performance.now() - debut.current) / 1000,
    };
    decalages.current = [];
    prochain.current = Math.ceil(moteur.position('A') ?? 0);
    setMesure(true);
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    let entree = { ...cale.current, decalagesMs: decalages.current };
    if (!mesure) {
      // Fin forcée avant « C’est calé » : l’état du moment.
      const ms = moteur.decalageMs();
      entree = {
        bpmA: moteur.tempo('A'),
        bpmB: moteur.tempo('B'),
        tempsMisS: (performance.now() - debut.current) / 1000,
        decalagesMs: ms === null ? [] : [-ms],
      };
    }
    arreterTout();
    setEtape('fini');
    onFin(noterCaler(entree, seuilsDe('caler', reglages.seuils)));
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours' && mesure, () => {
    prochain.current = releverTemps(prochain.current, decalages.current, total);
    setReleves(decalages.current.length);
    if (decalages.current.length >= total) terminer();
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
            ? `Mesure en cours\u00a0: ${Math.min(d.mesuresMesure, Math.floor(releves / 4) + 1)} sur ${d.mesuresMesure}, ne touchez à rien.`
            : 'Réglez le pitch et le nudge de B, puis touchez « C’est calé ».'
        }
        progression={mesure ? releves / total : undefined}
        nomProgression="Mesure du calage"
        avant={<p className="mb-1">A joue&nbsp;; B part avec un autre tempo et hors phase. Écoutez au casque, réglez B, puis validez.</p>}
      >
        {!mesure && (
          <Button type="button" size="lg" onClick={cEstCale} data-testid="c-est-cale">
            <Check aria-hidden="true" />
            C’est calé
          </Button>
        )}
      </BandeauEssai>
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="B" />
    </div>
  );
}

// --- 5. Lancer au bon moment ---------------------------------------------------------------------------------------

export function DerouleLancer({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'lancer' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    moteur.pitch('A', 0);
    moteur.pitch('B', pitchPourCaler(bpmDe(config, 'A'), bpmDe(config, 'B')));
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [lance, setLance] = useState(false);
  const permissions = usePermissions(config, etape !== 'encours' || lance);
  const arretB = useRef(0);
  const resultat = useRef<{
    positionA: number;
    bpmA: number;
    fin: number;
  } | null>(null);
  const fini = useRef(false);

  const commencer = () => {
    fini.current = false;
    resultat.current = null;
    arretB.current = moteur.position('B') ?? 0;
    lancerEnsemble(['A']);
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const r = resultat.current ?? {
      positionA: moteur.position('A') ?? 0,
      bpmA: moteur.tempo('A'),
      fin: 0,
    };
    arreterTout();
    setEtape('fini');
    onFin(noterLancer({ positionA: r.positionA, bpmA: r.bpmA }, config.niveau, seuilsDe('lancer', reglages.seuils)));
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', () => {
    const b = useMoteur.getState().platines.B;
    if (!resultat.current) {
      if (!b.lecture) {
        // B à l’arrêt : on retient d’où elle partira (cue ou hot cue).
        arretB.current = moteur.position('B') ?? arretB.current;
        return;
      }
      if (b.apercuCue) return;
      // B est lancée : son premier temps est le premier temps entier depuis son point de départ.
      const premier = Math.ceil(arretB.current - 1e-6);
      const h = moteur.heureDePosition('B', premier) ?? moteur.maintenant();
      resultat.current = {
        positionA: moteur.position('A', h) ?? 0,
        bpmA: moteur.tempo('A'),
        fin: h + 2 * dureeMesureS('A'),
      };
      moteur.marquerJournal('B lancée');
      setLance(true);
      return;
    }
    if (moteur.maintenant() >= resultat.current.fin) terminer();
  });

  const cible = d.cible === 'mesure' ? 'de la prochaine mesure' : 'de la prochaine phrase';
  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={lance ? 'B est lancée : écoutez deux mesures.' : `Lancez B (Lecture, ou S au clavier) sur le 1 ${cible} de A.`}
        avant={<p className="mb-1">B est calée au tempo de A et attend sur son premier temps. Quantize est coupé.</p>}
      />
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="B" />
    </div>
  );
}

// --- 8. Garder le calage -------------------------------------------------------------------------------------------

const VOIE_B = ['B'] as const;

export function DerouleGarder({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'garder' }>;
  const { pret, erreur } = usePreparation(config, reglages, () => {
    moteur.pitch('A', 0);
    moteur.pitch('B', pitchAvecDerive(bpmDe(config, 'A'), bpmDe(config, 'B'), d.deriveTempo));
  });
  const [etape, setEtape] = useState<Etape>('pret');
  const [releves, setReleves] = useState(0);
  const permissions = usePermissions(config, etape !== 'encours');
  const decalages = useRef<number[]>([]);
  const prochain = useRef(0);
  const debutAudio = useRef(0);
  const fini = useRef(false);
  const total = d.mesures * 4;

  const commencer = () => {
    fini.current = false;
    decalages.current = [];
    prochain.current = departDe(config, 'A');
    debutAudio.current = lancerEnsemble(['A', 'B']);
    setEtape('encours');
    onDebut();
  };

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    const corrections = moteur.journal.filter(
      (e) =>
        e.voie === 'B' && e.t >= debutAudio.current && ((e.commande === 'nudge' && e.valeur !== 0) || e.commande === 'pitch' || e.commande === 'pitch pas'),
    ).length;
    arreterTout();
    setEtape('fini');
    onFin(noterGarder({ decalagesMs: decalages.current, corrections }, seuilsDe('garder', reglages.seuils)));
  };

  useTerminer(etape === 'encours', terminer);
  useBoucle(etape === 'encours', () => {
    prochain.current = releverTemps(prochain.current, decalages.current, total);
    setReleves(decalages.current.length);
    if (decalages.current.length >= total) terminer();
  });

  return (
    <div className="flex flex-col gap-4">
      <BandeauEssai
        etape={etape}
        pret={pret}
        erreur={erreur}
        onCommencer={commencer}
        statut={`Mesure ${Math.min(d.mesures, Math.floor(releves / 4) + 1)} sur ${d.mesures}\u00a0: gardez B calée avec le nudge.`}
        progression={releves / total}
        nomProgression="Mesures jouées"
        avant={<p className="mb-1">A et B partent calées, mais le pitch de B n’a qu’un pas de 0,1&nbsp;%&nbsp;: B dérive lentement. Corrigez au nudge.</p>}
      />
      <Pupitre permissions={permissions} aides={config.aides} notation={reglages.notation} barre="plein" ongletInitial="B" pitchBoutonsSeulement={VOIE_B} />
    </div>
  );
}
