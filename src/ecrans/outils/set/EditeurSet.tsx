// Un set à préparer (spec 007) : nom, courbe, morceaux, enchaînements, ordre proposé, courbes, durée et exports.
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { arrayMove } from '@dnd-kit/sortable';
import { Copy, Download, ListOrdered, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useReglages } from '@/app/reglages';
import { db, type Morceau, type SetPrepare } from '@/donnees/db';
import { avecUnite, duree, fr, guillemets, nombre, quantite } from '@/domaine/format';
import {
  cibleEnergie,
  COURBES,
  dureeTotale,
  exporterCsv,
  exporterM3u8,
  exporterTexte,
  heureDeFin,
  LIBELLES_COURBE,
  morceauxAvecEmplacement,
  proposerOrdre,
  verifierSet,
  type Courbe,
  type PropositionOrdre,
} from '@/domaine/set';
import type { Notation } from '@/domaine/types';
import { ChoixSegmente } from '@/ecrans/commun/formulaire';
import { heure } from '@/ecrans/commun/dates';
import { GraphiqueCourbe } from '@/ecrans/commun/graphiques';
import { Carte, EnTete, Note, Numero } from '@/ecrans/commun/ui';
import { telecharger } from '@/lib/utils';
import { lireHeure } from '../saisie';
import { Confirmer, detailMorceau, nomDeFichier, resumeSet } from './commun';
import { FormulaireMorceau } from './FormulaireMorceau';
import { ImportXml } from './ImportXml';
import { ListeMorceaux } from './ListeMorceaux';

const OPTIONS_COURBE = COURBES.map((c) => ({ v: c, nom: LIBELLES_COURBE[c] }));

function Courbes({ morceaux, courbe }: { morceaux: Morceau[]; courbe: Courbe }) {
  const n = morceaux.length;
  const bpms = morceaux.map((m) => (m.bpm > 0 ? m.bpm : null));
  const connus = bpms.filter((b): b is number => b !== null);
  const energies = morceaux.map((m) => m.energie);
  const eMin = Math.min(...energies);
  const eMax = Math.max(...energies);
  const cible = courbe === 'plateau' || courbe === 'libre' ? null : morceaux.map((_, i) => cibleEnergie(courbe, i, n, eMin, eMax));
  const bpmTexte = (v: number) => avecUnite(v, 'BPM', 2, { sansZerosInutiles: true });
  const tempoMin = connus.length ? Math.min(...connus) : 0;
  const tempoMax = connus.length ? Math.max(...connus) : 0;
  const description = fr(
    `${connus.length ? `Tempo de ${bpmTexte(tempoMin)} à ${bpmTexte(tempoMax)}` : 'Tempo inconnu'}, énergie de ${eMin} à ${eMax} sur ${quantite(n, 'morceau', 'morceaux')}${cible ? `, courbe visée : ${LIBELLES_COURBE[courbe].toLowerCase()}` : ''}.`,
  );
  return (
    <Carte titre="Tempo et énergie le long du set">
      <GraphiqueCourbe
        titre="Tempo et énergie le long du set"
        description={description}
        abscisses={morceaux.map((m, i) => `${i + 1}. ${m.titre}`)}
        entete="Morceau"
        series={[
          {
            nom: 'Tempo',
            valeurs: bpms,
            couleur: 'var(--primary)',
            min: tempoMin - 1,
            max: tempoMax + 1,
            texte: bpmTexte,
          },
          { nom: 'Énergie', valeurs: energies, couleur: 'var(--foreground)', min: 0, max: 10, texte: (v) => fr(`${v} sur 10`) },
          ...(cible
            ? [
                {
                  nom: 'Énergie visée',
                  valeurs: cible,
                  couleur: 'var(--muted-foreground)',
                  pointille: true,
                  min: 0,
                  max: 10,
                  texte: (v: number) => fr(`${nombre(v, 1)} sur 10`),
                },
              ]
            : []),
        ]}
      />
    </Carte>
  );
}

function Proposition({
  proposition,
  notation,
  onGarder,
  onAnnuler,
}: {
  proposition: PropositionOrdre;
  notation: Notation;
  onGarder: () => void;
  onAnnuler: () => void;
}) {
  const inchange = proposition.ordre.every((k, i) => k === i);
  const total = Math.max(0, proposition.morceaux.length - 1);
  return (
    <Carte titre="Ordre proposé" className="border-primary">
      <p className="text-sm" aria-live="polite">
        {inchange
          ? fr('L’ordre actuel est déjà le meilleur que Set ait trouvé pour cette courbe.')
          : fr(`Enchaînements faciles : ${proposition.facilesAvant} sur ${total} avant, ${proposition.facilesApres} sur ${total} après.`)}
      </p>
      <ol className="flex flex-col">
        {proposition.morceaux.map((m, i) => (
          <li key={i} className="flex items-center gap-3 border-b py-1.5 last:border-b-0">
            <Numero>{i + 1}</Numero>
            <span className="flex min-w-0 flex-1 flex-col">
              <span data-titre className="text-sm leading-snug font-medium break-words">{m.titre}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{detailMorceau(m, notation)}</span>
            </span>
          </li>
        ))}
      </ol>
      <Note>
        {fr(
          'Set cherche l’ordre qui évite les tonalités incompatibles, les grands écarts de tempo et les sauts d’énergie, en suivant la courbe choisie. C’est une proposition : votre oreille décide.',
        )}
      </Note>
      <div className="flex flex-wrap gap-2">
        <Button onClick={onGarder} disabled={inchange}>
          Garder cet ordre
        </Button>
        <Button variant="outline" onClick={onAnnuler}>
          Annuler
        </Button>
      </div>
    </Carte>
  );
}

function Exports({ set, notation }: { set: SetPrepare; notation: Notation }) {
  const base = nomDeFichier(set.nom);
  const avecEmplacement = morceauxAvecEmplacement(set.morceaux).length;
  const omis = set.morceaux.length - avecEmplacement;
  const vide = set.morceaux.length === 0;
  async function copier() {
    try {
      await navigator.clipboard.writeText(exporterTexte(set.morceaux, notation));
      toast.success('Liste copiée.');
    } catch {
      toast.error('La copie n’est pas permise ici : utilisez l’export en texte.');
    }
  }
  return (
    <Carte titre="Exporter">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={vide} onClick={() => telecharger(`${base}.txt`, `${exporterTexte(set.morceaux, notation)}\n`)}>
          <Download aria-hidden="true" />
          Texte (.txt)
        </Button>
        <Button variant="outline" size="sm" disabled={vide} onClick={() => telecharger(`${base}.csv`, exporterCsv(set.morceaux, notation), 'text/csv;charset=utf-8')}>
          <Download aria-hidden="true" />
          Tableur (.csv)
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={avecEmplacement === 0}
          onClick={() => telecharger(`${base}.m3u8`, exporterM3u8(set.morceaux), 'audio/x-mpegurl;charset=utf-8')}
        >
          <Download aria-hidden="true" />
          Playlist (.m3u8)
        </Button>
        <Button variant="ghost" size="sm" disabled={vide} onClick={copier}>
          <Copy aria-hidden="true" />
          Copier la liste
        </Button>
      </div>
      <Note>
        {avecEmplacement === 0
          ? fr('La playlist M3U8 demande l’emplacement des fichiers : seuls les morceaux importés d’un XML rekordbox l’ont.')
          : omis > 0
            ? fr(`La playlist M3U8 omet ${quantite(omis, 'morceau', 'morceaux')} sans emplacement de fichier (saisis à la main).`)
            : fr('La playlist M3U8 s’importe dans votre logiciel pour retrouver cet ordre.')}
      </Note>
    </Carte>
  );
}

export function EditeurSet({ set }: { set: SetPrepare & { id: number } }) {
  const id = useId();
  const naviguer = useNavigate();
  const { notation } = useReglages();
  const [nom, setNom] = useState(set.nom);
  const [debut, setDebut] = useState(set.heureDebut ?? '');
  const [visee, setVisee] = useState(set.dureeViseeMin ? String(set.dureeViseeMin) : '');
  const [premierEpingle, setPremierEpingle] = useState(false);
  const [proposition, setProposition] = useState<PropositionOrdre | null>(null);
  const [formulaire, setFormulaire] = useState<{ index: number | null } | null>(null);
  const [importer, setImporter] = useState(false);
  const [supprimer, setSupprimer] = useState(false);
  const [maintenant] = useState(() => Date.now());

  const morceaux = set.morceaux;
  const enchainements = verifierSet(morceaux, notation);
  const total = dureeTotale(morceaux);
  const instantDebut = lireHeure(debut, maintenant);
  const viseeMin = Number(visee) > 0 ? Math.round(Number(visee)) : null;
  const ecartVisee = viseeMin !== null && total > 0 ? Math.round(total / 60 - viseeMin) : null;

  function enregistrer(modif: Partial<SetPrepare>) {
    setProposition(null);
    void db.sets.update(set.id, { ...modif, modifieLe: Date.now() });
  }
  const changerMorceaux = (liste: Morceau[]) => enregistrer({ morceaux: liste });

  function retirer(index: number) {
    const avant = morceaux;
    const retire = morceaux[index];
    changerMorceaux(morceaux.filter((_, i) => i !== index));
    toast(fr(`${guillemets(retire.titre)} retiré du set.`), {
      action: { label: 'Annuler', onClick: () => changerMorceaux(avant) },
    });
  }

  const enEdition = formulaire && formulaire.index !== null ? morceaux[formulaire.index] : undefined;

  return (
    <div className="flex flex-col gap-6">
      <EnTete retour={{ vers: '/outils/set', libelle: 'Vos sets' }} titre={set.nom.trim() || 'Set sans nom'} sousTitre={resumeSet(set)} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setFormulaire({ index: null })}>
              <Plus aria-hidden="true" />
              Ajouter un morceau
            </Button>
            <Button variant="outline" onClick={() => setImporter(true)}>
              <Upload aria-hidden="true" />
              Importer (XML)
            </Button>
            <Button
              disabled={morceaux.length < 3}
              onClick={() => setProposition(proposerOrdre(morceaux, set.courbe, { premierEpingle }))}
            >
              <ListOrdered aria-hidden="true" />
              Proposer un ordre
            </Button>
          </div>
          <Label className="-mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-3 font-normal">
            <Checkbox checked={premierEpingle} onCheckedChange={(v) => setPremierEpingle(v === true)} />
            Garder le premier morceau en tête
          </Label>

          {proposition && (
            <Proposition
              proposition={proposition}
              notation={notation}
              onAnnuler={() => setProposition(null)}
              onGarder={() => {
                changerMorceaux(proposition.morceaux);
                toast.success('Nouvel ordre gardé.');
              }}
            />
          )}

          <Carte titre={proposition ? 'Ordre actuel' : 'Morceaux'}>
            {morceaux.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {fr('Aucun morceau pour l’instant. Ajoutez-les à la main ou importez une collection rekordbox au format XML.')}
              </p>
            ) : (
              <ListeMorceaux
                morceaux={morceaux}
                enchainements={enchainements}
                notation={notation}
                onDeplacer={(de, vers) => changerMorceaux(arrayMove(morceaux, de, vers))}
                onModifier={(index) => setFormulaire({ index })}
                onRetirer={retirer}
              />
            )}
            {morceaux.length > 1 && (
              <Note>
                {fr(
                  'Repères de l’appli : tempo confortable jusqu’à 3 % d’écart, possible jusqu’à 6 % ; un saut d’énergie de 3 points ou plus est signalé ; harmonie d’après la roue 1A-12B.',
                )}
              </Note>
            )}
          </Carte>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Carte titre="Le set">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-nom`}>Nom</Label>
              <Input
                id={`${id}-nom`}
                value={nom}
                autoComplete="off"
                onChange={(e) => {
                  setNom(e.target.value);
                  enregistrer({ nom: e.target.value });
                }}
              />
            </div>
            <ChoixSegmente legende="Courbe d’énergie" options={OPTIONS_COURBE} valeur={set.courbe} onChange={(c) => enregistrer({ courbe: c })} />
            <div className="grid grid-cols-2 gap-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor={`${id}-debut`}>Heure de début</Label>
                <Input
                  id={`${id}-debut`}
                  type="time"
                  value={debut}
                  onChange={(e) => {
                    setDebut(e.target.value);
                    enregistrer({ heureDebut: e.target.value || undefined });
                  }}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor={`${id}-visee`}>Durée visée (min)</Label>
                <Input
                  id={`${id}-visee`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={720}
                  placeholder="Facultative"
                  value={visee}
                  onChange={(e) => {
                    setVisee(e.target.value);
                    const n = Math.round(Number(e.target.value));
                    enregistrer({ dureeViseeMin: n > 0 ? n : undefined });
                  }}
                />
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Durée totale</span>
              <span className="text-sm font-semibold tabular-nums">
                {total > 0 ? duree(total) : '–'}
                {viseeMin !== null && <span className="font-normal text-muted-foreground">{fr(` (visée : ${duree(viseeMin * 60)})`)}</span>}
              </span>
              {ecartVisee !== null && ecartVisee !== 0 && (
                <span className="text-sm">
                  {ecartVisee < 0
                    ? fr(`Il manque environ ${avecUnite(-ecartVisee, 'min')} de musique.`)
                    : fr(`Environ ${avecUnite(ecartVisee, 'min')} de trop.`)}
                </span>
              )}
            </div>
            <p className="text-sm" aria-live="polite">
              {instantDebut !== null && total > 0
                ? fr(`Fin prévue vers ${heure(heureDeFin(instantDebut, morceaux))}.`)
                : fr('Tapez l’heure de début pour connaître l’heure de fin.')}
            </p>
          </Carte>
          {morceaux.length >= 2 && <Courbes morceaux={morceaux} courbe={set.courbe} />}
          <Exports set={set} notation={notation} />
          <div>
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setSupprimer(true)}>
              <Trash2 aria-hidden="true" />
              Supprimer ce set
            </Button>
          </div>
        </div>
      </div>

      <FormulaireMorceau
        ouvert={formulaire !== null}
        onOuvert={(o) => !o && setFormulaire(null)}
        morceau={enEdition}
        notation={notation}
        onValider={(m) => {
          if (formulaire && formulaire.index !== null) changerMorceaux(morceaux.map((x, i) => (i === formulaire.index ? m : x)));
          else changerMorceaux([...morceaux, m]);
        }}
      />
      <ImportXml ouvert={importer} onOuvert={setImporter} onAjouter={(liste) => changerMorceaux([...morceaux, ...liste])} />
      <Confirmer
        ouvert={supprimer}
        onOuvert={setSupprimer}
        titre={fr('Supprimer ce set ?')}
        description={fr(`${guillemets(set.nom.trim() || 'Set sans nom')} et sa liste de morceaux seront effacés de cet appareil.`)}
        action="Supprimer"
        onConfirmer={() => {
          void db.sets.delete(set.id).then(() => naviguer('/outils/set'));
        }}
      />
    </div>
  );
}
