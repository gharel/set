// Pupitre (spec 003) : formes d’onde en haut, puis, dès 900 px et en paysage, platine A à gauche, mixette au centre,
// platine B à droite ; en portrait (téléphone), onglets « A · Mixette · B » et barre fixe des gestes de calage.
// Sert au mix libre et aux exercices (réduit aux commandes permises, aides selon le niveau).
import { useCallback, useId, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Keyboard } from 'lucide-react';
import { decalageMs, useMoteur } from '@/audio';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AidesVisuelles, Commande } from '@/domaine/exercices';
import { ESPACE_INSECABLE, nombre } from '@/domaine/format';
import type { Notation, Voie } from '@/domaine/types';
import { cn } from '@/lib/utils';
import { BarreGestes } from './BarreGestes';
import { AideClavier, useClavier } from './Clavier';
import { Lettre, permis, texteBpm, texteDecalage, texteTonalite, useBureau, type Permissions } from './commun';
import { FormesOnde } from './FormesOnde';
import { CouperGraves, Mixette, RotatifEq, RotatifFiltre, RotatifGain } from './Mixette';
import { Platine } from './Platine';

export const VOIES_AB: readonly Voie[] = ['A', 'B'];
export const VOIE_A: readonly Voie[] = ['A'];

const COMMANDES_MIXETTE: Commande[] = ['gain', 'egaliseur', 'filtre', 'fader', 'preEcoute'];

/** Ligne d’état sous les formes d’onde : positions et calage (texte de remplacement des formes d’onde). */
function InfoCalage({
  id,
  aides,
  notation,
  voies,
  telephone,
}: {
  id: string;
  aides: AidesVisuelles;
  notation: Notation;
  voies: readonly Voie[];
  telephone: boolean;
}) {
  const s = useMoteur(
    useShallow((x) => ({
      posA: x.platines.A.position,
      posB: x.platines.B.position,
      txtA: x.platines.A.textePosition,
      txtB: x.platines.B.textePosition,
      bpmA: x.platines.A.bpm,
      bpmB: x.platines.B.bpm,
      reelA: x.platines.A.bpmReel,
      reelB: x.platines.B.bpmReel,
      lectA: x.platines.A.lecture,
      lectB: x.platines.B.lecture,
      tonA: x.platines.A.tonaliteEntendue,
      tonB: x.platines.B.tonaliteEntendue,
      videA: x.platines.A.etat === 'vide',
      videB: x.platines.B.etat === 'vide',
    })),
  );
  const deux = voies.length > 1;
  let milieu: string;
  let cale = false;
  if (!deux) milieu = s.lectA ? 'A joue' : 'A à l’arrêt';
  else if (!s.lectA || !s.lectB) milieu = 'Lancez les deux platines (W et S)';
  else if (!aides.bpm) milieu = 'Écoutez : un seul kick, ou un galop ?';
  else {
    const ms = decalageMs(s.posA, s.posB, s.reelA, s.reelB);
    const ecart = (s.bpmB / s.bpmA - 1) * 100;
    cale = Math.abs(ecart) < 0.05 && Math.abs(ms) < 10;
    milieu = `${cale ? 'Calé · ' : ''}Tempo ${nombre(ecart, 2, { signe: true })}${ESPACE_INSECABLE}% · ${texteDecalage(ms)}`;
  }
  const cote = (v: Voie) => {
    if (v === 'A' ? s.videA : s.videB) return `${v} · vide`;
    if (telephone) {
      const bpm = v === 'A' ? s.bpmA : s.bpmB;
      const ton = texteTonalite(v === 'A' ? s.tonA : s.tonB, notation);
      return aides.bpm ? `${texteBpm(bpm)} ${ton}` : ton;
    }
    if (!aides.compteurPhrase) return `${v}`;
    return `${v} · ${(v === 'A' ? s.txtA : s.txtB).toLowerCase()}`;
  };
  const message = (
    <span className={cn('chiffres min-w-0 text-center font-medium', cale && 'text-success')} data-testid="info-calage">
      {milieu}
    </span>
  );
  const gauche = (
    <span className="chiffres flex min-w-0 items-center gap-1.5 truncate text-muted-foreground">
      {telephone && <Lettre voie="A" petite />}
      <span className="truncate">{cote('A')}</span>
    </span>
  );
  const droite = deux && (
    <span className="chiffres flex min-w-0 items-center justify-end gap-1.5 truncate text-right text-muted-foreground">
      <span className="truncate">{cote('B')}</span>
      {telephone && <Lettre voie="B" petite />}
    </span>
  );
  // Téléphone : A et B sur une ligne, le message de calage en entier sur la suivante.
  if (telephone) {
    return (
      <p id={id} className="flex flex-col gap-0.5 text-xs">
        <span className="flex items-center justify-between gap-2">
          {gauche}
          {droite}
        </span>
        {message}
      </p>
    );
  }
  return (
    <p id={id} className="flex items-center justify-between gap-2 text-sm">
      {gauche}
      {message}
      {droite}
    </p>
  );
}

/** Mixette rapide de l’onglet d’une platine (téléphone) : graves des deux voies, filtre et gain de la platine. */
function MixetteRapide({ voie, permissions, couperGraves }: { voie: Voie; permissions: Permissions; couperGraves: boolean }) {
  const eqA = permissions.A.has('egaliseur');
  const eqB = permissions.B.has('egaliseur');
  const filtre = permissions[voie].has('filtre');
  const gain = permissions[voie].has('gain');
  if (!eqA && !eqB && !filtre && !gain) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">Mixette rapide</p>
        <span className="text-[11px] text-muted-foreground">tout dans l’onglet Mixette</span>
      </div>
      <div className="grid grid-cols-4 justify-items-center gap-1">
        {eqA && <RotatifEq voie="A" bande="graves" nom="Graves" actif={permis(permissions, 'A', 'egaliseur')} taille="petit" avecVoie />}
        {eqB && <RotatifEq voie="B" bande="graves" nom="Graves" actif={permis(permissions, 'B', 'egaliseur')} taille="petit" avecVoie />}
        {filtre && <RotatifFiltre voie={voie} actif={permis(permissions, voie, 'filtre')} taille="petit" avecVoie />}
        {gain && <RotatifGain voie={voie} actif={permis(permissions, voie, 'gain')} taille="petit" avecVoie />}
      </div>
      {couperGraves && (eqA || eqB) && (
        <div className="grid grid-cols-2 gap-1.5">
          {eqA && <CouperGraves voie="A" actif={permis(permissions, 'A', 'egaliseur')} />}
          {eqB && <CouperGraves voie="B" actif={permis(permissions, 'B', 'egaliseur')} />}
        </div>
      )}
    </div>
  );
}

export interface PropsPupitre {
  permissions: Permissions;
  aides: AidesVisuelles;
  notation: Notation;
  /** Barre fixe du téléphone : au-dessus des onglets de la coque, ou en bas (plein écran). */
  barre: 'coque' | 'plein';
  voies?: readonly Voie[];
  /** Afficher la mixette (par défaut : si une commande de mixette est permise). */
  mixette?: boolean;
  couperGraves?: boolean;
  pitchBoutonsSeulement?: readonly Voie[];
  ongletInitial?: 'A' | 'mixette' | 'B';
  onCharger?: (voie: Voie) => void;
  clavierActif?: boolean;
}

export function Pupitre({
  permissions,
  aides,
  notation,
  barre,
  voies = VOIES_AB,
  mixette,
  couperGraves = false,
  pitchBoutonsSeulement = [],
  ongletInitial,
  onCharger,
  clavierActif = true,
}: PropsPupitre) {
  const bureau = useBureau();
  const idInfo = useId();
  const [aide, setAide] = useState(false);
  const [onglet, setOnglet] = useState<string>(ongletInitial ?? (voies.includes('B') && permissions.B.size > 0 && permissions.A.size === 0 ? 'B' : 'A'));
  const [derniere, setDerniere] = useState<Voie>(onglet === 'B' ? 'B' : 'A');
  const ouvrirAide = useCallback(() => setAide(true), []);
  useClavier({
    permissions,
    actif: clavierActif && !aide,
    onAide: ouvrirAide,
    onCharger,
  });

  const avecMixette = mixette ?? COMMANDES_MIXETTE.some((c) => permissions.A.has(c) || permissions.B.has(c));
  const nudge = {
    A: permis(permissions, 'A', 'nudge'),
    B: permis(permissions, 'B', 'nudge'),
  };
  const deux = voies.length > 1;

  const formes = (
    <div className="flex flex-col gap-1.5">
      <FormesOnde
        voies={voies}
        formes={aides.formesOnde}
        grille={aides.grille}
        nudge={nudge}
        hauteur={bureau ? (deux ? 150 : 110) : deux ? 104 : 80}
        descriptionId={idInfo}
      />
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <InfoCalage id={idInfo} aides={aides} notation={notation} voies={voies} telephone={!bureau} />
        </div>
        {bureau && (
          <Button type="button" variant="ghost" size="icon-sm" onClick={ouvrirAide} aria-label="Raccourcis clavier (touche ?)" title="Raccourcis clavier (?)">
            <Keyboard aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );

  const platine = (v: Voie, mode: 'bureau' | 'onglet') => (
    <Platine
      voie={v}
      permissions={permissions}
      aides={aides}
      notation={notation}
      mode={mode}
      pitchBoutonsSeulement={pitchBoutonsSeulement.includes(v)}
      onCharger={onCharger ? () => onCharger(v) : undefined}
      enPlus={mode === 'onglet' ? <MixetteRapide voie={v} permissions={permissions} couperGraves={couperGraves} /> : undefined}
    />
  );

  if (bureau) {
    return (
      <div className="flex flex-col gap-3">
        {formes}
        <div
          className={cn(
            'grid items-start gap-3',
            deux && avecMixette && 'grid-cols-[minmax(0,1fr)_minmax(196px,280px)_minmax(0,1fr)]',
            deux && !avecMixette && 'grid-cols-2',
            !deux && avecMixette && 'grid-cols-[minmax(0,1fr)_minmax(196px,280px)]',
            !deux && !avecMixette && 'grid-cols-1',
          )}
        >
          {platine(voies[0], 'bureau')}
          {avecMixette && <Mixette permissions={permissions} aides={aides} mode="bureau" couperGraves={couperGraves} />}
          {deux && platine(voies[1], 'bureau')}
        </div>
        <AideClavier ouvert={aide} onOuvert={setAide} />
      </div>
    );
  }

  const onglets: { valeur: string; nom: string; voie?: Voie }[] = [
    ...voies.slice(0, 1).map((v) => ({ valeur: v, nom: 'Platine', voie: v })),
    ...(avecMixette ? [{ valeur: 'mixette', nom: 'Mixette' }] : []),
    ...voies.slice(1).map((v) => ({ valeur: v, nom: 'Platine', voie: v })),
  ];
  const voieBarre: Voie = onglet === 'A' || onglet === 'B' ? onglet : derniere;
  return (
    <div className="flex flex-col gap-3">
      {formes}
      <Tabs
        value={onglet}
        onValueChange={(v) => {
          setOnglet(v);
          if (v === 'A' || v === 'B') setDerniere(v);
        }}
      >
        {onglets.length > 1 && (
          <TabsList className="w-full" aria-label="Platine ou mixette">
            {onglets.map((o) => (
              <TabsTrigger key={o.valeur} value={o.valeur} aria-label={o.voie ? `Platine ${o.voie}` : 'Mixette'}>
                {o.nom}
                {o.voie && ' '}
                {o.voie && <Lettre voie={o.voie} petite />}
              </TabsTrigger>
            ))}
          </TabsList>
        )}
        {voies.map((v) => (
          <TabsContent key={v} value={v}>
            {platine(v, 'onglet')}
          </TabsContent>
        ))}
        {avecMixette && (
          <TabsContent value="mixette">
            <Mixette permissions={permissions} aides={aides} mode="onglet" couperGraves={couperGraves} />
          </TabsContent>
        )}
      </Tabs>
      <BarreGestes voie={voieBarre} permissions={permissions} position={barre} pitchBoutonsSeulement={pitchBoutonsSeulement.includes(voieBarre)} />
      <AideClavier ouvert={aide} onOuvert={setAide} />
    </div>
  );
}
