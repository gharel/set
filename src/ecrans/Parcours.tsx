// Onglet Parcours (PLAN § 4, spec 001) : reprendre la prochaine leçon, séance du jour suivie pas à pas, avancement par
// niveau, cette semaine, dernier résultat.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, CheckCircle2, Circle, ExternalLink, Play } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useReglages } from '@/app/reglages';
import { LECONS, leconParId, NIVEAUX_PARCOURS } from '@/contenu/lecons';
import { db, type EtatLecon } from '@/donnees/db';
import { clorePasseeDb, noterActiviteDb, OPTIONS_PARCOURS, terminerSeanceDb } from '@/donnees/progression';
import { CATALOGUE, LIBELLES_VARIANTE, type VarianteTransition } from '@/domaine/exercices/catalogue';
import { libelleVerdict } from '@/domaine/exercices/commun';
import { avecUnite, fr, quantite } from '@/domaine/format';
import { debutSemaine, leconsFaitesParNiveau, minutesParSemaine } from '@/domaine/journal';
import { dernierEssai } from '@/domaine/historique';
import { exercicesDeLecon, niveauDeLecon, reprendre, seanceDuJour, type DureeSeance, type EtapeSeance } from '@/domaine/parcours';
import type { Essai, Logiciel } from '@/domaine/types';
import { ChoixSegmente } from './commun/choix';
import { jourRelatif } from './commun/dates';
import { lienExercice, LIBELLES_NIVEAU, NOMS_LOGICIEL, NOMS_MATERIEL } from './commun/libelles';
import { Carte, EnTete, Etiquette, Jauge, Mesure, Note, Numero, TON_VERDICT } from './commun/ui';
import { cn } from '@/lib/utils';

// --- Séance du jour suivie : gardée dans localStorage pour survivre à la navigation vers une leçon ou un exercice. ---

const CLE_SEANCE = 'set:seance-du-jour';

interface SeanceEnCours {
  duree: DureeSeance;
  etapes: EtapeSeance[];
  /** Étape en cours (0 à n − 1). */
  index: number;
  debut: number;
}

function lireSeance(): SeanceEnCours | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLE_SEANCE) ?? 'null') as SeanceEnCours | null;
    if (!s || !Array.isArray(s.etapes) || typeof s.index !== 'number') return null;
    // Une séance laissée la veille n’est plus « du jour » : le journal l’a déjà enregistrée (séance automatique).
    if (new Date(s.debut).toDateString() !== new Date().toDateString()) return null;
    return s;
  } catch {
    return null;
  }
}

function ecrireSeance(s: SeanceEnCours | null) {
  try {
    if (s) localStorage.setItem(CLE_SEANCE, JSON.stringify(s));
    else localStorage.removeItem(CLE_SEANCE);
  } catch {
    /* stockage refusé : la séance n’est suivie que dans cet écran */
  }
}

/** Titre, précision et lien d’une étape de séance. */
function decrireEtape(e: EtapeSeance, logiciel: Logiciel | null): { titre: string; sous: string; vers: string } {
  const lecon = e.leconId ? leconParId(e.leconId) : undefined;
  const niveau = e.niveau ? `niveau ${LIBELLES_NIVEAU[e.niveau].toLowerCase()}` : '';
  const variante = e.variante ? LIBELLES_VARIANTE[e.variante as VarianteTransition] : '';
  const minutes = avecUnite(e.dureeMin, 'min');
  const joindre = (...parts: string[]) => fr(parts.filter(Boolean).join(' · '));
  const versExercice = e.exercice ? lienExercice(e.exercice, e.niveau, e.variante) : '/platines';
  switch (e.type) {
    case 'echauffement':
      return { titre: fr(CATALOGUE[e.exercice!].titre), sous: joindre('Échauffer l’oreille', niveau, minutes), vers: versExercice };
    case 'lecon':
      return {
        titre: fr(lecon ? `${lecon.id} ${lecon.titre}` : e.libelle),
        sous: joindre('Leçon à reprendre', minutes),
        vers: `/lecons/${e.leconId}`,
      };
    case 'exercice':
      return {
        titre: fr(CATALOGUE[e.exercice!].titre),
        sous: joindre(e.leconId ? `Exercice de la leçon ${e.leconId}` : 'Exercice', variante, niveau, minutes),
        vers: versExercice,
      };
    case 'exercice-faible':
      return { titre: fr(CATALOGUE[e.exercice!].titre), sous: joindre('Votre résultat le plus faible', niveau, minutes), vers: versExercice };
    case 'logiciel': {
      const nom = logiciel && logiciel !== 'les-deux' ? NOMS_LOGICIEL[logiciel] : 'votre logiciel';
      return {
        titre: fr(`Dans ${nom} : leçon ${e.leconId}`),
        sous: joindre(lecon ? lecon.titre : '', 'étapes à cocher', minutes),
        vers: `/lecons/${e.leconId}?etapes=1`,
      };
    }
    case 'transition':
      return { titre: 'Transition complète', sous: joindre(variante, niveau, minutes), vers: versExercice };
    case 'mix-libre':
      return { titre: 'Mix libre sur les platines', sous: joindre('Enchaîner à votre rythme', minutes), vers: '/platines' };
  }
}

function SeanceDuJourCarte({ etats, essais }: { etats: EtatLecon[]; essais: Essai[] }) {
  const r = useReglages();
  const [duree, setDuree] = useState<DureeSeance>(30);
  const [enCours, setEnCours] = useState<SeanceEnCours | null>(lireSeance);

  const proposee = useMemo(() => seanceDuJour(duree, { etats, essais, depart: r.depart, ...OPTIONS_PARCOURS }), [duree, etats, essais, r.depart]);

  function changer(s: SeanceEnCours | null) {
    ecrireSeance(s);
    setEnCours(s);
  }

  async function demarrer() {
    const s: SeanceEnCours = { duree, etapes: proposee.etapes, index: 0, debut: Date.now() };
    changer(s);
    await noterActiviteDb('seance-du-jour', fr(`Séance du jour de ${duree} min`));
  }

  async function terminer(message: string) {
    changer(null);
    await terminerSeanceDb();
    toast.success(message);
  }

  async function etapeFaite() {
    if (!enCours) return;
    const etape = enCours.etapes[enCours.index];
    await noterActiviteDb('seance-du-jour', etape.libelle);
    if (enCours.index + 1 >= enCours.etapes.length) {
      await terminer('Séance terminée, elle est enregistrée dans le journal.');
    } else {
      changer({ ...enCours, index: enCours.index + 1 });
    }
  }

  const etapes = enCours?.etapes ?? proposee.etapes;
  const total = etapes.reduce((s, e) => s + e.dureeMin, 0);

  return (
    <Carte
      titre="Séance du jour"
      action={
        enCours ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {fr(`Étape ${enCours.index + 1} sur ${enCours.etapes.length} · ${enCours.duree} min`)}
          </span>
        ) : undefined
      }
    >
      {!enCours && (
        <ChoixSegmente<`${DureeSeance}`>
          libelle="Durée de la séance"
          options={[15, 30, 45].map((d) => ({ valeur: `${d}` as `${DureeSeance}`, libelle: avecUnite(d, 'min') }))}
          valeur={`${duree}`}
          onChange={(v) => setDuree(Number(v) as DureeSeance)}
        />
      )}
      <ol className="flex flex-col" aria-label={fr(`Étapes de la séance, ${total} min en tout`)}>
        {etapes.map((e, i) => {
          const d = decrireEtape(e, r.logiciel);
          const faite = enCours !== null && i < enCours.index;
          const courante = enCours !== null && i === enCours.index;
          return (
            <li
              key={i}
              className={cn('flex min-h-11 items-center gap-3 border-b py-2 last:border-b-0', faite && 'text-muted-foreground')}
              aria-current={courante ? 'step' : undefined}
            >
              {faite ? (
                <span className="inline-grid size-[26px] shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                  <Check className="size-4" aria-hidden="true" />
                  <span className="sr-only">Faite :</span>
                </span>
              ) : (
                <Numero marque={courante}>{i + 1}</Numero>
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn('text-sm leading-snug font-medium break-words', faite && 'line-through decoration-muted-foreground/60')}>{d.titre}</span>
                <span className="text-xs text-muted-foreground">{d.sous}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {enCours ? (
        <div className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link to={decrireEtape(enCours.etapes[enCours.index], r.logiciel).vers}>
              <ExternalLink aria-hidden="true" />
              Ouvrir l’étape {enCours.index + 1}
            </Link>
          </Button>
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            <Button variant="outline" onClick={etapeFaite}>
              <Check aria-hidden="true" />
              {enCours.index + 1 >= enCours.etapes.length ? 'Dernière étape faite' : 'Étape faite'}
            </Button>
            <Button variant="ghost" onClick={() => terminer('Séance arrêtée, elle est enregistrée dans le journal.')}>
              Terminer la séance
            </Button>
          </div>
          <Note>Même interrompue, la séance s’enregistre dans le journal.</Note>
        </div>
      ) : (
        <Button variant="outline" className="w-full" onClick={demarrer}>
          <Play aria-hidden="true" />
          Démarrer la séance
        </Button>
      )}
    </Carte>
  );
}

function Marque({ fait, texte }: { fait: boolean; texte: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {fait ? <CheckCircle2 className="size-3.5 text-primary" aria-hidden="true" /> : <Circle className="size-3.5" aria-hidden="true" />}
      {texte}
    </span>
  );
}

function ReprendreCarte({ etats }: { etats: EtatLecon[] }) {
  const r = useReglages();
  const id = reprendre(etats, r.depart, OPTIONS_PARCOURS);
  const lecon = id ? leconParId(id) : undefined;
  if (!lecon) {
    return (
      <Carte titre="Toutes les leçons sont faites">
        <p className="text-sm text-muted-foreground">Revoyez une leçon, entraînez-vous sur les platines ou évaluez votre dernier mix.</p>
        <Button asChild variant="outline" className="w-full">
          <Link to="/lecons">Voir les leçons</Link>
        </Button>
      </Carte>
    );
  }
  const etat = etats.find((e) => e.id === lecon.id);
  const niveau = NIVEAUX_PARCOURS[niveauDeLecon(lecon.id) - 1];
  const avecExercice = exercicesDeLecon(lecon.id, OPTIONS_PARCOURS).length > 0;
  return (
    <Carte titre={fr(`${lecon.id} ${lecon.titre}`)} surtitre={fr(`Reprendre · niveau ${niveau.niveau}, ${niveau.titre}`)}>
      <p className="text-sm">{fr(lecon.objectif)}</p>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <span className="tabular-nums">{avecUnite(lecon.dureeMin, 'min')}</span>
        <Marque fait={!!etat?.quizReussi} texte={etat?.quizReussi ? 'Quiz réussi' : 'Quiz à faire'} />
        {avecExercice && <Marque fait={!!etat?.exerciceBon} texte={etat?.exerciceBon ? 'Exercice réussi' : 'Exercice à faire'} />}
      </p>
      <Button asChild className="w-full">
        <Link to={`/lecons/${lecon.id}`}>
          <Play aria-hidden="true" />
          {etat ? 'Continuer la leçon' : 'Commencer la leçon'}
        </Link>
      </Button>
    </Carte>
  );
}

function NiveauxCarte({ etats }: { etats: EtatLecon[] }) {
  const niveaux = leconsFaitesParNiveau(etats, OPTIONS_PARCOURS);
  return (
    <Carte
      titre="Niveaux"
      action={
        <Link to="/lecons" className="lien text-sm">
          Toutes les leçons
        </Link>
      }
    >
      <ul className="grid gap-3">
        {niveaux.map((n) => {
          const nom = `${n.niveau} · ${NIVEAUX_PARCOURS[n.niveau - 1].titre}`;
          return (
            <li key={n.niveau} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
              <span>{nom}</span>
              <span className="text-muted-foreground tabular-nums">
                {n.faites} sur {n.total}
              </span>
              <Jauge className="col-span-2" valeur={n.faites} max={n.total} libelle={fr(`Niveau ${nom} : ${n.faites} leçons faites sur ${n.total}`)} />
            </li>
          );
        })}
      </ul>
    </Carte>
  );
}

function SemaineCarte({ essais, maintenant }: { essais: Essai[]; maintenant: number }) {
  const seances = useLiveQuery(() => db.seances.toArray(), []);
  const minutes = seances ? minutesParSemaine(seances, maintenant, 1)[0].minutes : 0;
  const lundi = debutSemaine(maintenant);
  const exercices = essais.filter((e) => e.date >= lundi).length;
  return (
    <Carte
      titre="Cette semaine"
      action={
        <Link to="/journal" className="lien text-sm">
          Journal
        </Link>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <Mesure valeur={avecUnite(minutes, 'min')} nom="d’entraînement enregistré" />
        <Mesure valeur={exercices} nom={exercices > 1 ? 'exercices notés' : 'exercice noté'} />
      </div>
      <Note>Une séance s’enregistre après 20 minutes sans activité, ou quand vous la terminez.</Note>
    </Carte>
  );
}

function DernierResultatCarte({ essais, maintenant }: { essais: Essai[]; maintenant: number }) {
  const e = dernierEssai(essais);
  if (!e) {
    return (
      <Carte titre="Dernier résultat">
        <p className="text-sm text-muted-foreground">Aucun exercice noté pour l’instant.</p>
        <Button asChild variant="outline" className="w-full">
          <Link to="/platines">Voir les exercices</Link>
        </Button>
      </Carte>
    );
  }
  const fiche = CATALOGUE[e.exercice];
  const p = fiche.principale;
  return (
    <Carte titre="Dernier résultat" action={<Etiquette ton={TON_VERDICT[e.verdict]}>{libelleVerdict(e.verdict, e.exercice)}</Etiquette>}>
      <div className="flex flex-col">
        <p className="text-sm font-medium">{fr(fiche.titre)}</p>
        <p className="text-xs text-muted-foreground">{fr(`${jourRelatif(e.date, maintenant)} · niveau ${LIBELLES_NIVEAU[e.niveau].toLowerCase()}`)}</p>
      </div>
      <Mesure valeur={avecUnite(e.principal, p.unite, p.decimales)} nom={p.libelle} />
      {e.id !== undefined && (
        <Button asChild variant="outline" className="w-full">
          <Link to={`/bilan/${e.id}`}>Voir le bilan</Link>
        </Button>
      )}
    </Carte>
  );
}

export default function Parcours() {
  const r = useReglages();
  const etats = useLiveQuery(() => db.lecons.toArray(), []);
  const essais = useLiveQuery(() => db.essais.toArray(), []);
  const [maintenant] = useState(() => Date.now());

  // Au démarrage : la séance automatique laissée ouverte est enregistrée si elle est close (spec 008).
  useEffect(() => {
    void clorePasseeDb();
  }, []);

  const profil = [r.logiciel ? NOMS_LOGICIEL[r.logiciel] : null, r.materiel ? NOMS_MATERIEL[r.materiel] : null].filter(Boolean).join(' · ');
  const faites = etats ? leconsFaitesParNiveau(etats, OPTIONS_PARCOURS).reduce((s, n) => s + n.faites, 0) : 0;

  return (
    <div className="flex flex-col gap-6">
      <EnTete
        titre="Parcours"
        sousTitre={
          <>
            {profil || (
              <>
                Profil à compléter dans{' '}
                <Link to="/reglages" className="lien">
                  Réglages
                </Link>
              </>
            )}
            {etats && <span className="tabular-nums">{fr(` · ${quantite(faites, 'leçon faite', 'leçons faites')} sur ${LECONS.length}`)}</span>}
          </>
        }
      />
      {etats && essais && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="flex min-w-0 flex-col gap-4">
            <ReprendreCarte etats={etats} />
            <SeanceDuJourCarte etats={etats} essais={essais} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <NiveauxCarte etats={etats} />
            <SemaineCarte essais={essais} maintenant={maintenant} />
            <DernierResultatCarte essais={essais} maintenant={maintenant} />
          </div>
        </div>
      )}
    </div>
  );
}
