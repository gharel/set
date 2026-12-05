// Charger une piste (spec 003) : les 24 pistes, filtrables par genre, tempo et tonalité ; « compatible avec l’autre
// platine » met en avant celles en harmonie et à moins de 6 % de tempo.
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { moteur, useMoteur } from '@/audio';
import { GENRES, ORDRE_GENRES, PISTES, nomPiste, tonalitesCompatibles } from '@/pistes';
import type { DefPiste } from '@/pistes';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { formater, TONALITES, cle } from '@/domaine/harmonie';
import type { Genre, Notation, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { Lettre } from './commun';

const TEMPOS: { id: string; nom: string; min: number; max: number }[] = [
  { id: 'tous', nom: 'Tous les tempos', min: 0, max: 999 },
  { id: 'lent', nom: '118 à 122 BPM', min: 118, max: 122 },
  { id: 'moyen', nom: '123 à 126 BPM', min: 123, max: 126 },
  { id: 'rapide', nom: '127 à 130 BPM', min: 127, max: 130 },
];

/** Compatible : tonalités en harmonie et tempo d’origine à moins de 6 % du tempo joué sur l’autre platine. */
export function estCompatibleAvec(def: DefPiste, autre: { def: DefPiste | null; bpm: number }): boolean {
  if (!autre.def) return false;
  const bpm = autre.bpm || autre.def.bpm;
  return tonalitesCompatibles(def.tonalite, autre.def.tonalite) && Math.abs(def.bpm - bpm) / Math.min(def.bpm, bpm) < 0.06 && def.numero !== autre.def.numero;
}

export function ChoixPiste({ voie, ouvert, onOuvert, notation }: { voie: Voie; ouvert: boolean; onOuvert: (o: boolean) => void; notation: Notation }) {
  const autreVoie: Voie = voie === 'A' ? 'B' : 'A';
  const autre = useMoteur(
    useShallow((s) => ({
      def: s.platines[autreVoie].def,
      bpm: s.platines[autreVoie].bpm,
    })),
  );
  const { lecture, actuelle } = useMoteur(
    useShallow((s) => ({
      lecture: s.platines[voie].lecture,
      actuelle: s.platines[voie].def?.numero ?? null,
    })),
  );
  const [genres, setGenres] = useState<Genre[]>([]);
  const [tempo, setTempo] = useState('tous');
  const [tonalite, setTonalite] = useState('toutes');
  const [compatible, setCompatible] = useState(true);

  const liste = useMemo(() => {
    const t = TEMPOS.find((x) => x.id === tempo) ?? TEMPOS[0];
    const filtrees = PISTES.filter(
      (p) => (genres.length === 0 || genres.includes(p.genre)) && p.bpm >= t.min && p.bpm <= t.max && (tonalite === 'toutes' || cle(p.tonalite) === tonalite),
    );
    const avecCompat = filtrees.map((p) => ({
      def: p,
      compatible: estCompatibleAvec(p, autre),
    }));
    if (compatible) avecCompat.sort((a, b) => Number(b.compatible) - Number(a.compatible) || a.def.numero - b.def.numero);
    return avecCompat;
  }, [genres, tempo, tonalite, compatible, autre]);

  const nom = (d: DefPiste) => nomPiste(d, (x) => formater(x, notation));
  const charger = (numero: number) => {
    void moteur.charger(voie, numero).catch(() => undefined);
    onOuvert(false);
  };

  return (
    <Dialog open={ouvert} onOpenChange={onOuvert}>
      <DialogContent showCloseButton={false} className="flex max-h-[90dvh] flex-col gap-3 overflow-y-auto p-4 sm:max-w-xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lettre voie={voie} />
            Charger une piste sur la platine {voie}
          </DialogTitle>
          <DialogDescription>{autre.def ? `Sur la platine ${autreVoie}\u00a0: ${nom(autre.def)}.` : `La platine ${autreVoie} est vide.`}</DialogDescription>
        </DialogHeader>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1 text-sm font-medium">Genre</legend>
          <div className="flex flex-wrap gap-1.5">
            {ORDRE_GENRES.map((g) => {
              const choisi = genres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={choisi}
                  onClick={() => setGenres((l) => (choisi ? l.filter((x) => x !== g) : [...l, g]))}
                  className={cn(
                    'min-h-9 rounded-[12px] border border-input px-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:min-h-11',
                    choisi ? 'border-primary bg-primary-soft' : 'bg-background',
                  )}
                >
                  {GENRES[g].libelle}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Tempo d’origine
            <select
              value={tempo}
              onChange={(e) => setTempo(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm font-normal pointer-coarse:h-11"
            >
              {TEMPOS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nom}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Tonalité
            <select
              value={tonalite}
              onChange={(e) => setTonalite(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm font-normal pointer-coarse:h-11"
            >
              <option value="toutes">Toutes les tonalités</option>
              {TONALITES.map((t) => (
                <option key={cle(t)} value={cle(t)}>
                  {formater(t, notation)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex min-h-11 items-center justify-between gap-3">
          <label htmlFor={`compatible-${voie}`} className="text-sm">
            Compatible avec l’autre platine
            <span className="block text-xs text-muted-foreground">En harmonie et à moins de 6&nbsp;% de tempo&nbsp;: en tête de liste.</span>
          </label>
          <Switch id={`compatible-${voie}`} checked={compatible} onCheckedChange={setCompatible} />
        </div>

        {lecture && <p className="rounded-lg bg-warning-soft p-2 text-sm">La platine {voie} joue&nbsp;: arrêtez-la avant de charger une autre piste.</p>}

        <ul className="flex flex-col divide-y rounded-lg border" aria-label="Pistes">
          {liste.length === 0 && <li className="p-3 text-sm text-muted-foreground">Aucune piste ne répond à ces filtres.</li>}
          {liste.map(({ def, compatible: c }) => (
            <li key={def.numero} className="flex flex-wrap items-center gap-2 p-2 pl-3">
              <span className="min-w-0 flex-1 text-sm">
                <span className="chiffres">{nom(def)}</span>
                {c && compatible && <span className="ml-2 inline-block rounded-[12px] bg-primary-soft px-2 py-0.5 text-xs font-medium">Compatible</span>}
                {actuelle === def.numero && <span className="ml-2 text-xs text-muted-foreground">(chargée)</span>}
              </span>
              <span className="flex gap-1">
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/piste/${def.numero}`} aria-label={`Fiche de la piste ${def.numero}`}>
                    Fiche
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={lecture}
                  onClick={() => charger(def.numero)}
                  aria-label={`Charger la piste ${def.numero} sur ${voie}`}
                >
                  Charger
                </Button>
              </span>
            </li>
          ))}
        </ul>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Fermer
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
