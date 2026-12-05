// Roue harmonique (spec 006) : 24 tonalités sur deux anneaux, compatibles de la case choisie, écoute de l’accord,
// effet du pitch sans key lock, et accès rapide « Deux morceaux ».
import { useId, useState, type KeyboardEvent } from 'react';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { reglerUn, useReglages } from '@/app/reglages';
import {
  accordDeTonalite,
  compatibles,
  egales,
  estMonteeEnergie,
  formater,
  lireTonalite,
  nomFrancais,
  relation,
  RAISONS_RELATION,
  tonaliteSousPitch,
} from '@/domaine/harmonie';
import { pitchPour } from '@/domaine/tempo';
import { niveauTempo } from '@/domaine/set';
import { fr, nombre, pourcent } from '@/domaine/format';
import type { Notation, Tonalite } from '@/domaine/types';
import { ChoixSegmente } from '@/ecrans/commun/choix';
import { jouerAccord } from '@/ecrans/commun/sons';
import { Carte, EnTete, Etiquette, Note, type Ton } from '@/ecrans/commun/ui';
import { cn } from '@/lib/utils';
import { lireBpm, motCent, motDemiTon } from './saisie';

const NOTATIONS: { valeur: Notation; libelle: string }[] = [
  { valeur: 'camelot', libelle: '1A-12B' },
  { valeur: 'openkey', libelle: 'Open Key' },
  { valeur: 'classique', libelle: 'Classique' },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Nom lu par les lecteurs d’écran : « 8A, la mineur ». */
function nomAccessible(t: Tonalite, notation: Notation): string {
  return `${formater(t, notation)}, ${nomFrancais(t)}`;
}

/** Libellé secondaire d’une case : le nom français court (« lam »), ou le code 1A-12B en notation classique. */
function sousLibelle(t: Tonalite, notation: Notation): string {
  return notation === 'classique' ? `${t.num}${t.lettre}` : nomFrancais(t, true);
}

function chemin(r1: number, r2: number, a1: number, a2: number): string {
  const p = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  return `M${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
}

function RoueSvg({
  choisie,
  notation,
  onChoisir,
}: {
  choisie: Tonalite;
  notation: Notation;
  onChoisir: (t: Tonalite) => void;
}) {
  const voisines = compatibles(choisie).map((c) => c.tonalite);
  const anneaux = [
    { lettre: 'B' as const, r1: 70, r2: 106 },
    { lettre: 'A' as const, r1: 36, r2: 70 },
  ];

  function clavier(e: KeyboardEvent<SVGGElement>, t: Tonalite) {
    let suivante: Tonalite | null = null;
    if (e.key === 'ArrowRight') suivante = { num: mod(t.num, 12) + 1, lettre: t.lettre };
    else if (e.key === 'ArrowLeft') suivante = { num: mod(t.num - 2, 12) + 1, lettre: t.lettre };
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') suivante = { num: t.num, lettre: t.lettre === 'A' ? 'B' : 'A' };
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChoisir(t);
      return;
    }
    if (suivante) {
      e.preventDefault();
      onChoisir(suivante);
      const cible = e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(`[data-case="${suivante.num}${suivante.lettre}"]`);
      cible?.focus();
    }
  }

  const centreMineur = notation === 'camelot' ? 'mineur (A)' : notation === 'openkey' ? 'mineur (m)' : 'mineur';
  const cases = Array.from({ length: 12 }, (_, i) => i + 1).flatMap((num) => {
    const centre = ((num * 30 - 90) * Math.PI) / 180;
    return anneaux.map(({ lettre, r1, r2 }) => {
      const t: Tonalite = { num, lettre };
      const estChoisie = egales(t, choisie);
      return {
        t,
        r1,
        r2,
        a1: centre - Math.PI / 12,
        a2: centre + Math.PI / 12,
        x: Math.cos(centre) * ((r1 + r2) / 2),
        y: Math.sin(centre) * ((r1 + r2) / 2),
        estChoisie,
        estCompatible: !estChoisie && voisines.some((v) => egales(v, t)),
        estRisquee: estMonteeEnergie(choisie, t),
      };
    });
  });
  return (
    <svg viewBox="-110 -110 220 220" role="group" aria-label="Roue harmonique : 24 tonalités" className="mx-auto block h-auto w-full max-w-[340px] select-none">
      {cases.map(({ t, r1, r2, a1, a2, estChoisie, estCompatible, estRisquee }) => (
        <g
          key={`${t.num}${t.lettre}`}
          data-case={`${t.num}${t.lettre}`}
          role="button"
          tabIndex={0}
          aria-pressed={estChoisie}
          aria-label={nomAccessible(t, notation) + (estCompatible ? ', compatible' : estRisquee ? ', plus risqué' : '')}
          onClick={() => onChoisir(t)}
          onKeyDown={(e) => clavier(e, t)}
          className="group cursor-pointer outline-none"
        >
          <path
            d={chemin(r1, r2, a1, a2)}
            strokeWidth={2}
            className={cn(
              'stroke-card transition-colors group-focus-visible:stroke-ring group-focus-visible:[stroke-width:3]',
              estChoisie
                ? 'fill-primary'
                : estCompatible
                  ? 'fill-[color-mix(in_oklab,var(--primary)_38%,var(--card))]'
                  : estRisquee
                    ? 'fill-[color-mix(in_oklab,var(--warning)_26%,var(--card))]'
                    : 'fill-muted group-hover:fill-accent',
            )}
          />
          {estRisquee && (
            <path d={chemin(r1 + 2, r2 - 2, a1 + 0.035, a2 - 0.035)} fill="none" strokeWidth={1} strokeDasharray="2.5 2" className="stroke-warning" />
          )}
        </g>
      ))}
      {/* Libellés à part : le nom accessible de chaque case est déjà complet, ces textes ne font que le montrer. */}
      <g aria-hidden="true" className="pointer-events-none">
        {cases.map(({ t, x, y, estChoisie, estCompatible }) => (
          <g key={`${t.num}${t.lettre}`}>
            <text
              x={x.toFixed(1)}
              y={(y - 4).toFixed(1)}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn('text-[10px] font-semibold', estChoisie ? 'fill-primary-foreground' : 'fill-foreground')}
            >
              {formater(t, notation)}
            </text>
            <text
              x={x.toFixed(1)}
              y={(y + 7).toFixed(1)}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn('text-[7.5px]', estChoisie ? 'fill-primary-foreground' : estCompatible ? 'fill-foreground' : 'fill-muted-foreground')}
            >
              {sousLibelle(t, notation)}
            </text>
          </g>
        ))}
      </g>
      <circle r="34" className="fill-card" />
      <text y="-5" textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[9px] font-medium">
        intérieur
      </text>
      <text y="7" textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[9px] font-medium">
        {centreMineur}
      </text>
    </svg>
  );
}

function CarteCompatibles({ choisie, notation }: { choisie: Tonalite; notation: Notation }) {
  const liste = compatibles(choisie);
  const voisines = liste.filter((c) => c.relation === 'voisine').map((c) => c.tonalite);
  const relative = liste.find((c) => c.relation === 'relative')!.tonalite;
  const montee: Tonalite = { num: mod(choisie.num + 1, 12) + 1, lettre: choisie.lettre };
  const f = (t: Tonalite) => formater(t, notation);
  const lignes: { texte: string; ton: Ton; etiquette: string }[] = [
    { texte: fr(`${f(choisie)} · même tonalité`), ton: 'succes', etiquette: 'Compatible' },
    { texte: fr(`${voisines.map(f).join(', ')} · voisines (un numéro d’écart)`), ton: 'succes', etiquette: 'Compatible' },
    { texte: fr(`${f(relative)} · ${nomFrancais(relative)}, relative`), ton: 'succes', etiquette: 'Compatible' },
    { texte: fr(`${f(montee)} · montée d’énergie (+2)`), ton: 'attention', etiquette: 'Plus risqué' },
  ];
  return (
    <Carte
      titre={fr(`${f(choisie)} · ${nomFrancais(choisie)}`)}
      action={
        <Button variant="outline" size="sm" onClick={() => jouerAccord(accordDeTonalite(choisie).notes)}>
          <Play aria-hidden="true" />
          Écouter
        </Button>
      }
    >
      <ul className="flex flex-col" aria-label="Tonalités compatibles">
        {lignes.map((l) => (
          <li key={l.texte} className="flex min-h-10 items-center justify-between gap-3 border-b py-1.5 last:border-b-0">
            <span className="min-w-0 text-sm font-medium">{l.texte}</span>
            <Etiquette ton={l.ton}>{l.etiquette}</Etiquette>
          </li>
        ))}
      </ul>
      <Note>
        {fr(
          'Les autres cases risquent de frotter. Ces règles viennent de Mixed In Key, l’éditeur qui a créé la notation 1A-12B : ce sont des points de départ, l’oreille décide. La montée d’énergie (+2) est à utiliser avec modération.',
        )}
      </Note>
    </Carte>
  );
}

function CartePitch({ choisie, notation }: { choisie: Tonalite; notation: Notation }) {
  const id = useId();
  const [pitch, setPitch] = useState(6);
  const r = tonaliteSousPitch(choisie, pitch / 100);
  const f = (t: Tonalite) => formater(t, notation);
  const signeDemi = nombre(r.demiTons, 2, { signe: true });
  return (
    <Carte titre="Pitch sans key lock">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={id}>Pitch</Label>
          <output htmlFor={id} className="text-sm font-semibold tabular-nums">
            {pourcent(pitch, 1, { signe: true })}
          </output>
        </div>
        <input
          id={id}
          type="range"
          min={-8}
          max={8}
          step={0.5}
          value={pitch}
          onChange={(e) => setPitch(Number(e.target.value))}
          aria-valuetext={pourcent(pitch, 1, { signe: true })}
          className="h-11 w-full accent-[var(--primary)]"
        />
      </div>
      <p className="text-sm">
        {pitch === 0
          ? fr(`Sans pitch, ${f(choisie)} reste ${f(choisie)}.`)
          : fr(
              `${f(choisie)} joué à ${pourcent(pitch, 1, { signe: true })} sonne au plus près de ${f(r.tonalite)} (${nomFrancais(r.tonalite)}).`,
            )}
      </p>
      <p className="text-sm text-muted-foreground">
        {r.cents === 0
          ? fr(`Décalage exact : ${signeDemi} ${motDemiTon(r.demiTons)}.`)
          : fr(
              `Décalage exact : ${signeDemi} ${motDemiTon(r.demiTons)}, soit ${nombre(r.demiTonsArrondis, 0, { signe: true })} ${motDemiTon(r.demiTonsArrondis)} et ${nombre(r.cents, 0, { signe: true })} ${motCent(r.cents)} (centièmes de demi-ton).`,
            )}
      </p>
      <div>
        <Button variant="outline" size="sm" onClick={() => jouerAccord(accordDeTonalite(choisie).notes.map((n) => n + r.demiTons))}>
          <Play aria-hidden="true" />
          Écouter avec ce pitch
        </Button>
      </div>
      <Note>{fr('Un demi-ton vaut environ 6 % de pitch : +6 % sans key lock monte la piste d’un demi-ton, soit +7 sur la roue.')}</Note>
    </Carte>
  );
}

function CarteDeuxMorceaux({ notation, choisie }: { notation: Notation; choisie: Tonalite }) {
  const id = useId();
  const [cle1, setCle1] = useState('');
  const [cle2, setCle2] = useState('');
  const [bpm1, setBpm1] = useState('');
  const [bpm2, setBpm2] = useState('');
  const t1 = lireTonalite(cle1) ?? (cle1.trim() ? null : choisie);
  const t2 = lireTonalite(cle2);
  const b1 = lireBpm(bpm1);
  const b2 = lireBpm(bpm2);
  const f = (t: Tonalite) => formater(t, notation);

  let resultat: { ton: Ton; etiquette: string; texte: string } | null = null;
  if (t1 && t2) {
    const rel = relation(t1, t2);
    if (rel !== 'aucune') resultat = { ton: 'succes', etiquette: 'Compatible', texte: fr(`${f(t1)} → ${f(t2)} : ${RAISONS_RELATION[rel]}.`) };
    else if (estMonteeEnergie(t1, t2)) resultat = { ton: 'attention', etiquette: 'Plus risqué', texte: fr(`${f(t1)} → ${f(t2)} : montée d’énergie (+2), à utiliser avec modération.`) };
    else resultat = { ton: 'danger', etiquette: 'Incompatible', texte: fr(`${f(t1)} → ${f(t2)} : ${RAISONS_RELATION.aucune}.`) };
  }
  let tempo: string | null = null;
  if (b1 && b2) {
    const ecart = pitchPour(b1, b2) * 100;
    const niveau = niveauTempo(ecart);
    const mot = niveau === 'confortable' ? 'confortable' : niveau === 'possible' ? 'possible' : 'à changer de tempo progressivement ou à couper';
    tempo = fr(`Tempo : ${pourcent(ecart, 2, { signe: true })} de pitch pour passer du premier au second (${mot}).`);
  }
  const invalide1 = cle1.trim() !== '' && !lireTonalite(cle1);
  const invalide2 = cle2.trim() !== '' && !t2;

  function ecouterLesDeux() {
    if (!t1 || !t2) return;
    const fin1 = jouerAccord(accordDeTonalite(t1).notes, { duree: 1.2 });
    const fin2 = jouerAccord(accordDeTonalite(t2).notes, { debut: fin1 + 0.1, duree: 1.2 });
    jouerAccord(accordDeTonalite(t1).notes, { debut: fin2 + 0.2, duree: 2 });
    jouerAccord(accordDeTonalite(t2).notes, { debut: fin2 + 0.2, duree: 2 });
  }

  return (
    <Carte titre="Deux morceaux">
      <p className="text-sm text-muted-foreground">
        {fr('Tapez deux tonalités (8A, Am, la mineur) et, si vous voulez, leurs BPM. Sans première tonalité, la case choisie sur la roue est prise.')}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">Premier morceau</legend>
          <Label htmlFor={`${id}-c1`}>Tonalité</Label>
          <Input
            id={`${id}-c1`}
            value={cle1}
            onChange={(e) => setCle1(e.target.value)}
            placeholder={f(choisie)}
            autoComplete="off"
            aria-invalid={invalide1 || undefined}
            aria-describedby={invalide1 ? `${id}-e1` : undefined}
          />
          {invalide1 && (
            <p id={`${id}-e1`} className="text-xs text-destructive">
              {fr('Tonalité illisible : écrivez par exemple 8A, Am ou la mineur.')}
            </p>
          )}
          <Label htmlFor={`${id}-b1`}>BPM (facultatif)</Label>
          <Input id={`${id}-b1`} value={bpm1} onChange={(e) => setBpm1(e.target.value)} inputMode="decimal" autoComplete="off" />
        </fieldset>
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">Second morceau</legend>
          <Label htmlFor={`${id}-c2`}>Tonalité</Label>
          <Input
            id={`${id}-c2`}
            value={cle2}
            onChange={(e) => setCle2(e.target.value)}
            autoComplete="off"
            aria-invalid={invalide2 || undefined}
            aria-describedby={invalide2 ? `${id}-e2` : undefined}
          />
          {invalide2 && (
            <p id={`${id}-e2`} className="text-xs text-destructive">
              {fr('Tonalité illisible : écrivez par exemple 9A, Em ou mi mineur.')}
            </p>
          )}
          <Label htmlFor={`${id}-b2`}>BPM (facultatif)</Label>
          <Input id={`${id}-b2`} value={bpm2} onChange={(e) => setBpm2(e.target.value)} inputMode="decimal" autoComplete="off" />
        </fieldset>
      </div>
      <div aria-live="polite" className="flex flex-col gap-2">
        {resultat && (
          <div className="flex flex-wrap items-center gap-2">
            <Etiquette ton={resultat.ton}>{resultat.etiquette}</Etiquette>
            <span className="text-sm">{resultat.texte}</span>
          </div>
        )}
        {tempo && <p className="text-sm">{tempo}</p>}
      </div>
      <div>
        <Button variant="outline" size="sm" onClick={ecouterLesDeux} disabled={!t1 || !t2}>
          <Play aria-hidden="true" />
          Écouter les deux
        </Button>
      </div>
    </Carte>
  );
}

export default function Roue() {
  const r = useReglages();
  const [choisie, setChoisie] = useState<Tonalite>({ num: 8, lettre: 'A' });
  const notation = r.notation;
  return (
    <div className="flex flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Roue harmonique"
        sousTitre={fr('Touchez une tonalité : ses compatibles s’allument. Mineures à l’intérieur, majeures à l’extérieur.')}
      />
      <div className="flex max-w-md flex-col gap-2">
        <span className="text-sm font-medium" id="roue-notation">
          Notation
        </span>
        <ChoixSegmente
          libelle="Notation des tonalités"
          options={NOTATIONS}
          valeur={notation}
          onChange={(v) => void reglerUn('notation', v)}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-2">
          <RoueSvg choisie={choisie} notation={notation} onChoisir={setChoisie} />
          <Note className="text-center">{fr('Au clavier : Tab pour aller de case en case, flèches pour tourner ou changer d’anneau.')}</Note>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <CarteCompatibles choisie={choisie} notation={notation} />
          <CartePitch choisie={choisie} notation={notation} />
          <CarteDeuxMorceaux notation={notation} choisie={choisie} />
        </div>
      </div>
    </div>
  );
}
