// Réglages (spec 009) : profil, affichage, audio, latence, seuils des exercices, données. Tout s’enregistre tout de
// suite dans la base (reglerUn), sans bouton « Enregistrer ».
import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ChevronRight, Info } from 'lucide-react';
import { RechercheMaj } from '@/app/Pwa';
import { reglerUn, useReglages } from '@/app/reglages';
import type { Depart, Logiciel, Materiel, Notation } from '@/domaine/types';
import { PLAGES_PITCH } from '@/domaine/tempo';
import { ESPACE_INSECABLE, fr, pourcent } from '@/domaine/format';
import { Input } from '@/components/ui/input';
import { Carte, EnTete, Note } from '@/ecrans/commun/ui';
import { Champ, ChoixSegmente, Curseur, LigneInterrupteur } from '@/ecrans/commun/formulaire';
import { LIBELLES_NOTATION } from '@/ecrans/commun/libelles';
import { Latence } from './reglages/Latence';
import { Seuils } from './reglages/Seuils';
import { Donnees } from './reglages/Donnees';

const SECTIONS = [
  { id: 'profil', nom: 'Profil' },
  { id: 'affichage', nom: 'Affichage' },
  { id: 'audio', nom: 'Audio' },
  { id: 'latence', nom: 'Latence' },
  { id: 'seuils', nom: 'Seuils' },
  { id: 'donnees', nom: 'Données' },
  { id: 'version', nom: 'Version' },
] as const;

const LOGICIELS: { v: Logiciel | 'aucun'; nom: string; detail?: string }[] = [
  { v: 'serato-lite', nom: 'Serato DJ Lite' },
  { v: 'serato-pro', nom: 'Serato DJ Pro' },
  { v: 'rekordbox', nom: 'rekordbox' },
  { v: 'les-deux', nom: 'Les deux', detail: 'Les leçons ouvrent l’onglet Serato DJ d’abord.' },
  { v: 'aucun', nom: 'Pas encore choisi', detail: 'La leçon 1.2 vous aide à choisir.' },
];
const MATERIELS: { v: Materiel; nom: string; detail: string }[] = [
  { v: 'sans', nom: 'Rien', detail: 'Clavier et souris, ou l’écran tactile.' },
  { v: 'controleur', nom: 'Un contrôleur', detail: 'Deux platines et une mixette reliées en USB.' },
  { v: 'club', nom: 'Des platines de club', detail: 'Lecteurs et table de mixage séparés.' },
];
const DEPARTS: { v: Depart; nom: string; detail: string }[] = [
  { v: 'jamais', nom: 'Je n’ai jamais mixé', detail: fr('Départ conseillé : leçon 1.1.') },
  { v: 'sync', nom: 'Je cale avec Sync', detail: fr('Départ conseillé : leçon 2.3, caler à l’oreille.') },
  { v: 'oreille', nom: 'Je cale à l’oreille', detail: fr('Départ conseillé : leçon 3.1, le phrasé.') },
];

/** Modèle du contrôleur : champ libre enregistré à la frappe, recalé sur la base hors saisie. */
function ChampModele({ valeur }: { valeur: string }) {
  const id = useId();
  const [texte, setTexte] = useState(valeur);
  const [saisie, setSaisie] = useState(false);
  useEffect(() => {
    if (!saisie) setTexte(valeur);
  }, [valeur, saisie]);
  return (
    <Champ id={id} libelle="Modèle du contrôleur (facultatif)">
      <Input
        id={id}
        value={texte}
        autoComplete="off"
        className="sm:max-w-sm"
        onFocus={() => setSaisie(true)}
        onBlur={() => setSaisie(false)}
        onChange={(e) => {
          setTexte(e.target.value);
          void reglerUn('modeleControleur', e.target.value.trim());
        }}
      />
    </Champ>
  );
}

export default function Reglages() {
  const r = useReglages();
  const { hash } = useLocation();

  // Lien vers une section (« /reglages#donnees », rappel de sauvegarde) : défilement une fois l’écran rempli.
  useEffect(() => {
    if (!r.pret || !hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' });
  }, [r.pret, hash]);

  const p = (v: number) => pourcent(v * 100, 0);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <EnTete titre="Réglages" sousTitre="Tout s’enregistre dès que vous changez une valeur, sur cet appareil seulement." />
      <nav aria-label="Sections des réglages">
        <ul className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <Link
                to={{ hash: s.id }}
                className="inline-flex min-h-8 items-center rounded-[12px] border border-input px-3 py-1 text-sm font-medium hover:bg-accent pointer-coarse:min-h-11"
              >
                {s.nom}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Carte id="profil" titre="Profil" className="scroll-mt-20">
        <ChoixSegmente
          legende="Votre logiciel"
          colonne
          options={LOGICIELS}
          valeur={r.logiciel ?? 'aucun'}
          onChange={(v) => void reglerUn('logiciel', v === 'aucun' ? null : v)}
          aide="Son onglet s’ouvre d’abord dans les leçons."
        />
        <ChoixSegmente legende="Votre matériel" colonne options={MATERIELS} valeur={r.materiel} onChange={(v) => void reglerUn('materiel', v)} />
        {r.materiel === 'controleur' && r.pret && <ChampModele valeur={r.modeleControleur} />}
        <ChoixSegmente
          legende={fr('Où en êtes-vous ?')}
          colonne
          options={DEPARTS}
          valeur={r.depart}
          onChange={(v) => void reglerUn('depart', v)}
          aide={fr('Le point de départ de « Reprendre » dans le parcours. Toutes les leçons restent ouvertes.')}
        />
      </Carte>

      <Carte id="affichage" titre="Affichage" className="scroll-mt-20">
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Le thème (clair, sombre ou celui du système) se change avec le bouton en haut de l’écran.
        </p>
        <ChoixSegmente
          legende="Notation des tonalités"
          options={(['camelot', 'openkey', 'classique'] as Notation[]).map((v) => ({ v, nom: LIBELLES_NOTATION[v] }))}
          valeur={r.notation}
          onChange={(v) => void reglerUn('notation', v)}
          aide={fr('Pour la roue harmonique, les sets et les exercices. Serato DJ propose Camelot, Open Key ou les noms de notes ; rekordbox, Classic ou Alphanumeric.')}
        />
        <LigneInterrupteur
          libelle="Aides visuelles par défaut"
          description="Formes d’onde, grille et BPM affichés en mix libre. Masquez-les pour vous entraîner à l’oreille."
          coche={r.aidesVisuelles}
          onChange={(v) => void reglerUn('aidesVisuelles', v)}
        />
        <LigneInterrupteur
          libelle="Repères de phrase audibles"
          description="Un son marque le début de chaque phrase dans les pistes d’entraînement."
          coche={r.reperesPhrase}
          onChange={(v) => void reglerUn('reperesPhrase', v)}
        />
      </Carte>

      <Carte id="audio" titre="Audio" className="scroll-mt-20">
        <ChoixSegmente
          legende="Mode casque"
          options={[
            { v: 'melange' as const, nom: 'Mélange' },
            { v: 'split' as const, nom: 'Split cue' },
          ]}
          valeur={r.modeCasque}
          onChange={(v) => void reglerUn('modeCasque', v)}
          aide={
            r.modeCasque === 'split'
              ? 'La pré-écoute dans l’oreille gauche, la salle dans la droite, comme les DJ qui n’ont qu’un casque.'
              : 'Vous dosez dans le casque la part de la pré-écoute (cue) et celle de la salle (master).'
          }
        />
        {r.modeCasque === 'melange' && (
          <Curseur
            libelle="Part de la pré-écoute dans le casque"
            min={0}
            max={1}
            pas={0.05}
            valeur={r.melangeCue}
            onChange={(v) => void reglerUn('melangeCue', v)}
            texte={(v) => fr(`${p(v)} cue, ${p(1 - v)} master`)}
          />
        )}
        <Curseur libelle="Volume master" min={0} max={1} pas={0.05} valeur={r.volumeMaster} onChange={(v) => void reglerUn('volumeMaster', v)} texte={p} />
        <ChoixSegmente
          legende="Courbe du crossfader"
          options={[
            { v: 'douce' as const, nom: 'Douce' },
            { v: 'franche' as const, nom: 'Franche' },
          ]}
          valeur={r.courbeCrossfader}
          onChange={(v) => void reglerUn('courbeCrossfader', v)}
          aide={
            r.courbeCrossfader === 'franche'
              ? 'Les deux platines restent pleines jusqu’au bout de la course : pour les coupes nettes.'
              : 'Le son passe en douceur d’une platine à l’autre, sans creux au milieu : pour les transitions longues.'
          }
        />
        <ChoixSegmente
          legende="Plage du pitch par défaut"
          options={PLAGES_PITCH.map((v) => ({ v, nom: `±${v}${ESPACE_INSECABLE}%` }))}
          valeur={r.plagePitch}
          onChange={(v) => void reglerUn('plagePitch', v)}
          aide="Une petite plage permet des réglages plus fins."
        />
        <Curseur
          libelle="Force du nudge"
          min={0.01}
          max={0.1}
          pas={0.005}
          valeur={r.forceNudge}
          onChange={(v) => void reglerUn('forceNudge', v)}
          texte={(v) => pourcent(v * 100, 1, { sansZerosInutiles: true })}
          aide="De combien la platine accélère ou freine tant que vous maintenez le nudge."
        />
      </Carte>

      <Carte id="latence" titre="Latence" surtitre="Tapez sur le clic" className="scroll-mt-20">
        <Latence latenceMs={r.latenceMs} volume={r.volumeMaster} />
      </Carte>

      <Carte id="seuils" titre="Seuils des exercices" className="scroll-mt-20">
        <Note className="text-sm">{fr('Seuils de l’appli : ce sont des choix de Set, pas des valeurs scientifiques. Changez-les ici selon votre niveau.')}</Note>
        <Seuils seuils={r.seuils} />
      </Carte>

      <Carte id="donnees" titre="Données" className="scroll-mt-20">
        <Donnees derniereSauvegarde={r.derniereSauvegarde} />
      </Carte>

      <Carte id="version" titre="Version" className="scroll-mt-20">
        <p className="text-sm">Set {typeof __VERSION__ === 'string' ? __VERSION__ : ''}</p>
        <RechercheMaj />
      </Carte>

      <Link to="/a-propos" className="-mx-2 flex min-h-13 items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
        <Info className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-medium">À propos de Set</span>
          <span className="text-xs text-muted-foreground">
            Version, logiciels vérifiés, sources et licences.
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </div>
  );
}
