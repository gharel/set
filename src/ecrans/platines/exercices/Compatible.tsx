// Exercice 9 « Compatible ou pas ? » (spec 004) : deux suites d’accords de 2 mesures, l’une après l’autre puis
// ensemble ; « ça s’accorde » ou « ça frotte » (en difficile, nommer la relation). Correction après chaque réponse,
// avec les deux tonalités dans la notation choisie et leur place sur la roue.
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { moteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { corrigerReponse, noterCompatible, seuilsDe, type DetailsEssai, type PaireTonalites, type ReponseCompatible } from '@/domaine/exercices';
import { depuisClasse, formater, LIBELLES_RELATION, RELATIONS, suiteAccords } from '@/domaine/harmonie';
import type { Notation, Tonalite } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { BandeauEssai, CLASSE_GROS_BOUTON, usePreparation, useTerminer, type Etape, type PropsDeroule } from './commun';

type Partie = 'suite1' | 'suite2' | 'ensemble' | 'silence';

const LIBELLES_PARTIE: Record<Partie, string> = {
  suite1: 'première suite',
  suite2: 'deuxième suite',
  ensemble: 'les deux ensemble',
  silence: 'à vous de répondre',
};

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// --- Roue miniature ------------------------------------------------------------------------------------------------

function point(cx: number, cy: number, r: number, degres: number): [number, number] {
  const a = (degres * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

function secteur(cx: number, cy: number, r0: number, r1: number, centre: number): string {
  const [a0, a1] = [centre - 15, centre + 15];
  const p = (r: number, a: number) =>
    point(cx, cy, r, a)
      .map((v) => v.toFixed(2))
      .join(' ');
  return `M ${p(r1, a0)} A ${r1} ${r1} 0 0 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

/** Roue harmonique réduite : 12 numéros, A à l’intérieur (mineur), B à l’extérieur (majeur) ; 1 et 2 marquent la paire. */
function RoueMini({ a, b, notation, description }: { a: Tonalite; b: Tonalite; notation: Notation; description: string }) {
  const cx = 80;
  const cy = 80;
  const anneau = (t: Tonalite): [number, number] => (t.lettre === 'A' ? [34, 54] : [56, 76]);
  const cellules = [];
  for (let n = 1; n <= 12; n++) {
    for (const lettre of ['A', 'B'] as const) {
      const [r0, r1] = lettre === 'A' ? [34, 54] : [56, 76];
      const estA = a.num === n && a.lettre === lettre;
      const estB = b.num === n && b.lettre === lettre;
      cellules.push(
        <path
          key={`${n}${lettre}`}
          d={secteur(cx, cy, r0, r1, (n % 12) * 30)}
          className={cn(estA ? 'fill-primary' : estB ? 'fill-primary-soft' : 'fill-muted', 'stroke-background')}
          strokeWidth={estB && !estA ? 0 : 1.5}
        />,
      );
    }
  }
  const marque = (t: Tonalite, texte: string, plein: boolean) => {
    const [r0, r1] = anneau(t);
    const [x, y] = point(cx, cy, (r0 + r1) / 2, (t.num % 12) * 30);
    return (
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        className={cn('text-[11px] font-semibold', plein ? 'fill-primary-foreground' : 'fill-foreground')}
      >
        {texte}
      </text>
    );
  };
  const memes = a.num === b.num && a.lettre === b.lettre;
  return (
    <figure className="flex items-center gap-3">
      <svg viewBox="0 0 160 160" className="size-32 shrink-0" role="img" aria-label={description}>
        {cellules}
        {!memes && <path d={secteur(cx, cy, ...anneau(b), (b.num % 12) * 30)} className="fill-none stroke-primary" strokeWidth={2} />}
        {marque(a, memes ? '1 = 2' : '1', true)}
        {!memes && marque(b, '2', false)}
        <text x={cx} y={cy - 6} textAnchor="middle" className="fill-muted-foreground text-[9px]">
          A dedans
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" className="fill-muted-foreground text-[9px]">
          B dehors
        </text>
      </svg>
      <figcaption className="chiffres text-sm">
        <span className="block">1&nbsp;: {formater(a, notation)}</span>
        <span className="block">2&nbsp;: {formater(b, notation)}</span>
      </figcaption>
    </figure>
  );
}

// --- Déroulé -------------------------------------------------------------------------------------------------------

export function DerouleCompatible({ config, reglages, notation, onDebut, onFin }: PropsDeroule) {
  const d = config.details as Extract<DetailsEssai, { exercice: 'compatible' }>;
  const { pret, erreur } = usePreparation(config, reglages);
  const [etape, setEtape] = useState<Etape>('pret');
  const [i, setI] = useState(0);
  const [partie, setPartie] = useState<Partie>('silence');
  const [reponses, setReponses] = useState<ReponseCompatible[]>([]);
  const minuteurs = useRef<number[]>([]);
  const fini = useRef(false);
  const paire: PaireTonalites | undefined = d.paires[i];
  const repondue = reponses.length > i;
  const correction = paire && repondue ? corrigerReponse(paire, reponses[i], notation) : null;

  const arreterSons = () => {
    for (const id of minuteurs.current) clearTimeout(id);
    minuteurs.current = [];
  };
  useEffect(() => arreterSons, []);

  /** Suite 1 (2 mesures), suite 2, puis les deux ensemble : un accord tous les 2 temps à 120 BPM. */
  const jouer = (p: PaireTonalites) => {
    arreterSons();
    moteur.demarrerAudio();
    const pasMs = ((d.mesuresParSuite * 4) / 4) * 500;
    const sa = suiteAccords(p.a);
    const sb = suiteAccords(p.b);
    const accord = (x: { fondamentale: number; mineur: boolean }) => moteur.jouerAccord(depuisClasse(x.fondamentale, x.mineur));
    const plan: [number, () => void][] = [[0, () => setPartie('suite1')]];
    sa.forEach((x, k) => plan.push([k * pasMs, () => accord(x)]));
    plan.push([4 * pasMs, () => setPartie('suite2')]);
    sb.forEach((x, k) => plan.push([(4 + k) * pasMs, () => accord(x)]));
    plan.push([8 * pasMs, () => setPartie('ensemble')]);
    sa.forEach((x, k) =>
      plan.push([
        (8 + k) * pasMs,
        () => {
          accord(x);
          accord(sb[k]);
        },
      ]),
    );
    plan.push([12 * pasMs + 400, () => setPartie('silence')]);
    minuteurs.current = plan.map(([t, f]) => window.setTimeout(f, t));
  };

  const commencer = () => {
    fini.current = false;
    setEtape('encours');
    onDebut();
    if (d.paires[0]) jouer(d.paires[0]);
  };

  const terminer = (liste: ReponseCompatible[] = reponses) => {
    if (fini.current) return;
    fini.current = true;
    arreterSons();
    setEtape('fini');
    const completes = d.paires.map((_, k) => liste[k] ?? null);
    onFin(noterCompatible({ paires: d.paires, reponses: completes }, config.niveau, seuilsDe('compatible', reglages.seuils)));
  };
  useTerminer(etape === 'encours', () => terminer());

  const repondre = (r: ReponseCompatible) => {
    if (etape !== 'encours' || repondue) return;
    arreterSons();
    setPartie('silence');
    setReponses((l) => [...l.slice(0, i), r]);
  };

  const suivant = () => {
    if (i + 1 >= d.paires.length) return terminer(reponses);
    setI(i + 1);
    jouer(d.paires[i + 1]);
  };

  const choix: { valeur: ReponseCompatible; libelle: string }[] = d.nommerRelation
    ? RELATIONS.map((r) => ({
        valeur: r,
        libelle: majuscule(LIBELLES_RELATION[r]),
      }))
    : [
        { valeur: true, libelle: 'Ça s’accorde' },
        { valeur: false, libelle: 'Ça frotte' },
      ];

  const statut = correction
    ? `${correction.juste ? 'Juste' : 'Raté'}\u00a0: ${correction.explication}`
    : `Essai ${i + 1} sur ${d.paires.length}\u00a0: ${LIBELLES_PARTIE[partie]}.`;

  return (
    <BandeauEssai
      etape={etape}
      pret={pret}
      erreur={erreur}
      onCommencer={commencer}
      statut={statut}
      progression={reponses.length / d.paires.length}
      nomProgression="Essais faits"
      avant={
        <p className="mb-1">
          {d.paires.length} essais&nbsp;: deux suites d’accords l’une après l’autre, puis ensemble.{' '}
          {d.nommerRelation ? 'Nommez la relation entre les deux tonalités.' : 'Dites si elles s’accordent ou si elles frottent.'}
        </p>
      }
    >
      <div className={cn('grid gap-2', d.nommerRelation ? 'grid-cols-2' : 'grid-cols-1 min-[420px]:grid-cols-2')}>
        {choix.map((c) => {
          const choisi = repondue && reponses[i] === c.valeur;
          return (
            <Button
              key={String(c.valeur)}
              type="button"
              size="lg"
              variant={choisi ? 'default' : 'outline'}
              aria-pressed={choisi}
              disabled={repondue}
              onClick={() => repondre(c.valeur)}
              className={cn(CLASSE_GROS_BOUTON, d.nommerRelation && 'h-12 text-sm sm:h-14 sm:text-base')}
            >
              {c.libelle}
            </Button>
          );
        })}
      </div>
      {correction && paire && <RoueMini a={paire.a} b={paire.b} notation={notation} description={correction.explication} />}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => paire && jouer(paire)}>
          <RotateCcw aria-hidden="true" />
          Réécouter
        </Button>
        {repondue && (
          <Button type="button" size="sm" onClick={suivant} data-testid="essai-suivant">
            {i + 1 >= d.paires.length ? 'Voir le bilan' : 'Essai suivant'}
            <ChevronRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </BandeauEssai>
  );
}
