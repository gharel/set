// Premier lancement (spec 009) : trois questions facultatives, puis le point de départ conseillé et « Tester le son ».
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ecrireReglages } from '@/donnees/db';
import type { Depart, Logiciel, Materiel } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

/** Leçon de départ selon la réponse « Où en êtes-vous ? » (spec 001). */
export const LECON_DE_DEPART: Record<Depart, string> = { jamais: '1.1', sync: '2.3', oreille: '3.1' };

const LOGICIELS: { v: Logiciel | null; nom: string; detail?: string }[] = [
  { v: 'serato-lite', nom: 'Serato DJ Lite' },
  { v: 'serato-pro', nom: 'Serato DJ Pro' },
  { v: 'rekordbox', nom: 'rekordbox' },
  { v: 'les-deux', nom: 'Les deux' },
  { v: null, nom: 'Pas encore choisi', detail: 'La leçon 1.2 vous aide à choisir.' },
];
const MATERIELS: { v: Materiel; nom: string; detail: string }[] = [
  { v: 'sans', nom: 'Rien', detail: 'Clavier et souris, ou l’écran tactile.' },
  { v: 'controleur', nom: 'Un contrôleur', detail: 'Deux platines et une mixette reliées en USB.' },
  { v: 'club', nom: 'Des platines de club', detail: 'Lecteurs et table de mixage séparés.' },
];
const DEPARTS: { v: Depart; nom: string; detail: string }[] = [
  { v: 'jamais', nom: 'Je n’ai jamais mixé', detail: 'Départ conseillé : leçon 1.1.' },
  { v: 'sync', nom: 'Je cale avec Sync', detail: 'Départ conseillé : leçon 2.3, caler à l’oreille.' },
  { v: 'oreille', nom: 'Je cale à l’oreille', detail: 'Départ conseillé : leçon 3.1, le phrasé.' },
];

function Choix<T>({ options, valeur, onChoix }: { options: { v: T; nom: string; detail?: string }[]; valeur: T | undefined; onChoix: (v: T) => void }) {
  return (
    <ul className="flex flex-col gap-2">
      {options.map((o) => {
        const actif = valeur === o.v;
        return (
          <li key={o.nom}>
            <button
              type="button"
              aria-pressed={actif}
              onClick={() => onChoix(o.v)}
              className={cn(
                'flex min-h-11 w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                actif && 'border-primary bg-primary-soft hover:bg-primary-soft',
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{o.nom}</span>
                {o.detail && <span className="text-sm text-muted-foreground">{o.detail}</span>}
              </span>
              {actif && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Une mesure de kick et de charleston, synthétisée sur place, pour régler le volume du casque. */
function testerLeSon() {
  const ctx = new AudioContext();
  const t0 = ctx.currentTime + 0.05;
  const temps = 60 / 124;
  for (let i = 0; i < 4; i++) {
    const t = t0 + i * temps;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
    const bruit = ctx.createBufferSource();
    const tampon = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const d = tampon.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length);
    bruit.buffer = tampon;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    const gb = ctx.createGain();
    gb.gain.value = 0.15;
    bruit.connect(hp).connect(gb).connect(ctx.destination);
    bruit.start(t + temps / 2);
  }
  setTimeout(() => void ctx.close(), 3000);
}

export function PremierLancement() {
  const naviguer = useNavigate();
  const [etape, setEtape] = useState(0);
  const [logiciel, setLogiciel] = useState<Logiciel | null>();
  const [materiel, setMateriel] = useState<Materiel>();
  const [modele, setModele] = useState('');
  const [depart, setDepart] = useState<Depart>();

  const titres = ['Votre logiciel', 'Votre matériel', 'Où en êtes-vous ?', 'Votre point de départ'];
  const suivant = () => setEtape((e) => e + 1);
  const lecon = LECON_DE_DEPART[depart ?? 'jamais'];

  async function terminer(versLecon: boolean) {
    await ecrireReglages({
      premierLancementFait: true,
      logiciel: logiciel ?? null,
      materiel: materiel ?? null,
      modeleControleur: modele.trim(),
      depart: depart ?? null,
    });
    naviguer(versLecon ? `/lecons/${lecon}` : '/');
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="premier-titre" className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo className="size-9" />
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{etape < 3 ? `Étape ${etape + 1} sur 3` : 'C’est prêt'}</p>
            <h1 id="premier-titre" className="text-2xl font-semibold">
              {titres[etape]}
            </h1>
          </div>
        </div>

        {etape === 0 && (
          <>
            <p className="text-muted-foreground">Set montre chaque geste dans Serato DJ et dans rekordbox. Choisissez le vôtre : son onglet s’ouvrira d’abord.</p>
            <Choix options={LOGICIELS} valeur={logiciel} onChoix={setLogiciel} />
          </>
        )}
        {etape === 1 && (
          <>
            <p className="text-muted-foreground">Les platines de Set marchent sans matériel. Votre réponse adapte les étapes des leçons.</p>
            <Choix options={MATERIELS} valeur={materiel} onChoix={setMateriel} />
            {materiel === 'controleur' && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="modele">Modèle (facultatif)</Label>
                <Input id="modele" value={modele} onChange={(e) => setModele(e.target.value)} autoComplete="off" />
              </div>
            )}
          </>
        )}
        {etape === 2 && (
          <>
            <p className="text-muted-foreground">Set vous propose un point de départ. Toutes les leçons restent ouvertes, l’ordre n’est qu’un conseil.</p>
            <Choix options={DEPARTS} valeur={depart} onChoix={setDepart} />
          </>
        )}
        {etape === 3 && (
          <>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Départ conseillé</p>
              <p className="text-lg font-semibold">Leçon {lecon}</p>
            </div>
            <div className="flex flex-col gap-2">
              <p>Avant de commencer, réglez le volume de votre casque ou de vos enceintes à un niveau modéré.</p>
              <Button variant="outline" className="self-start" onClick={testerLeSon}>
                <Volume2 aria-hidden="true" />
                Tester le son
              </Button>
            </div>
          </>
        )}

        <div className="mt-auto flex flex-wrap justify-end gap-2 pt-4">
          {etape < 3 ? (
            <>
              <Button variant="ghost" onClick={suivant}>
                Passer
              </Button>
              <Button onClick={suivant}>Continuer</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => terminer(false)}>
                Voir le parcours
              </Button>
              <Button onClick={() => terminer(true)}>Commencer la leçon {lecon}</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
