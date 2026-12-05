// Exercice 3 « Qui va plus vite ? » (spec 004) : deux boucles de 4 temps partent ensemble, l’une un peu plus rapide ;
// escalier adaptatif « deux bonnes, une mauvaise » sur 14 essais (src/domaine/exercices/plusVite.ts).
import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { moteur } from '@/audio';
import { Button } from '@/components/ui/button';
import {
  creerEscalier,
  ecartCourant,
  escalierTermine,
  noterPlusVite,
  pitchsPlusVite,
  repondreEscalier,
  seuilsDe,
  type DetailsEssai,
  type EtatEscalier,
} from '@/domaine/exercices';
import { pourcent } from '@/domaine/format';
import type { Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { Lettre } from '../commun';
import {
  arreterTout,
  BandeauEssai,
  bpmDe,
  CLASSE_GROS_BOUTON,
  departDe,
  VOIES,
  useBoucle,
  usePreparation,
  useTerminer,
  type Etape,
  type PropsDeroule,
} from './commun';

type Phase = 'ecoute' | 'reponse' | 'correction';

export function DeroulePlusVite({ config, reglages, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'plus-vite' }>;
  const { pret, erreur } = usePreparation(config, reglages);
  const [etape, setEtape] = useState<Etape>('pret');
  const [phase, setPhase] = useState<Phase>('ecoute');
  const [escalier, setEscalier] = useState<EtatEscalier>(creerEscalier);
  const [reecoutes, setReecoutes] = useState(d.reecoutes);
  const [correction, setCorrection] = useState<{
    juste: boolean;
    rapide: Voie;
    ecart: number;
  } | null>(null);
  const finEcoute = useRef(0);
  const minuteur = useRef<number | null>(null);
  const fini = useRef(false);
  const essai = escalier.reponses.length;

  useEffect(
    () => () => {
      if (minuteur.current !== null) clearTimeout(minuteur.current);
    },
    [],
  );

  /** Joue l’essai i à l’écart donné : boucles de 4 temps posées au même endroit, lancées ensemble. */
  const jouer = (i: number, ecart: number) => {
    const rapide = d.plusRapide[i % d.plusRapide.length];
    const pitchs = pitchsPlusVite(bpmDe(config, 'A'), bpmDe(config, 'B'), rapide, ecart);
    arreterTout();
    for (const v of VOIES) {
      moteur.sortirBoucle(v);
      moteur.allerA(v, departDe(config, v));
      moteur.pitch(v, pitchs[v]);
      moteur.boucle(v, d.boucleTemps);
    }
    moteur.demarrerAudio();
    const heure = moteur.maintenant() + 0.15;
    for (const v of VOIES) moteur.lire(v, heure);
    finEcoute.current = heure + (d.mesuresEcoute * 4 * 60) / (bpmDe(config, 'A') * (1 + pitchs.A));
    setPhase('ecoute');
  };

  const arreterEcoute = () => {
    arreterTout();
    for (const v of VOIES) moteur.sortirBoucle(v);
  };

  const commencer = () => {
    fini.current = false;
    setEtape('encours');
    onDebut();
    jouer(0, ecartCourant(escalier));
  };

  const terminer = (etat: EtatEscalier = escalier) => {
    if (fini.current) return;
    fini.current = true;
    if (minuteur.current !== null) clearTimeout(minuteur.current);
    arreterEcoute();
    setEtape('fini');
    onFin(noterPlusVite({ justes: etat.reponses.map((r) => r.juste) }, seuilsDe('plus-vite', reglages.seuils)));
  };

  useTerminer(etape === 'encours', () => terminer());
  useBoucle(etape === 'encours' && phase === 'ecoute', () => {
    if (moteur.maintenant() >= finEcoute.current) {
      arreterEcoute();
      setPhase('reponse');
    }
  });

  const repondre = (choix: Voie) => {
    if (etape !== 'encours' || phase === 'correction') return;
    arreterEcoute();
    const rapide = d.plusRapide[essai % d.plusRapide.length];
    const juste = choix === rapide;
    const ecart = ecartCourant(escalier);
    const suivant = repondreEscalier(escalier, juste);
    setEscalier(suivant);
    setCorrection({ juste, rapide, ecart });
    setPhase('correction');
    if (escalierTermine(suivant) || suivant.reponses.length >= d.essais) {
      minuteur.current = window.setTimeout(() => terminer(suivant), 1200);
      return;
    }
    minuteur.current = window.setTimeout(() => {
      minuteur.current = null;
      setReecoutes(d.reecoutes);
      setCorrection(null);
      jouer(suivant.reponses.length, ecartCourant(suivant));
    }, 1400);
  };

  const reecouter = () => {
    if (reecoutes <= 0 || phase !== 'reponse') return;
    setReecoutes((n) => n - 1);
    jouer(essai, ecartCourant(escalier));
  };

  // Raccourcis : A et B pour répondre, R pour réécouter (aucune platine à piloter ici).
  const touches = useRef({ repondre, reecouter });
  useEffect(() => {
    touches.current = { repondre, reecouter };
  });
  useEffect(() => {
    if (etape !== 'encours') return;
    const bas = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'b') {
        e.preventDefault();
        touches.current.repondre(k === 'a' ? 'A' : 'B');
      } else if (k === 'r') {
        e.preventDefault();
        touches.current.reecouter();
      }
    };
    window.addEventListener('keydown', bas);
    return () => window.removeEventListener('keydown', bas);
  }, [etape]);

  const numero = Math.min(d.essais, essai + (phase === 'correction' ? 0 : 1));
  const statut =
    phase === 'correction' && correction
      ? `${correction.juste ? 'Juste' : 'Raté'}\u00a0: ${correction.rapide} allait plus vite (écart ${pourcent(correction.ecart * 100, 2)}).`
      : phase === 'ecoute'
        ? `Essai ${numero} sur ${d.essais}\u00a0: écoutez les deux boucles…`
        : `Essai ${numero} sur ${d.essais}\u00a0: laquelle va plus vite\u00a0?`;

  return (
    <BandeauEssai
      etape={etape}
      pret={pret}
      erreur={erreur}
      onCommencer={commencer}
      statut={statut}
      progression={essai / d.essais}
      nomProgression="Essais faits"
      avant={
        <p className="mb-1">
          {d.essais} essais. Les deux boucles partent ensemble&nbsp;: celle qui va plus vite prend peu à peu de l’avance. L’écart se resserre quand vous
          répondez juste.
        </p>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        {VOIES.map((v) => (
          <Button
            key={v}
            type="button"
            size="lg"
            variant={correction && correction.rapide === v ? 'default' : 'outline'}
            disabled={phase === 'correction'}
            onClick={() => repondre(v)}
            className={cn(CLASSE_GROS_BOUTON, 'gap-2')}
            data-testid={`plus-vite-${v}`}
          >
            <Lettre voie={v} />
            {v} va plus vite
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Touches A et B pour répondre
          {d.reecoutes > 0 ? ', R pour réécouter' : ''}.
        </span>
        {d.reecoutes > 0 && (
          <Button type="button" variant="outline" size="sm" disabled={reecoutes <= 0 || phase !== 'reponse'} onClick={reecouter}>
            <RotateCcw aria-hidden="true" />
            Réécouter ({reecoutes})
          </Button>
        )}
      </div>
    </BandeauEssai>
  );
}
