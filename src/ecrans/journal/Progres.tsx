// Progrès (spec 008) : courbe de chaque exercice (record, moyenne des 5 derniers), records par niveau, minutes par
// semaine, leçons faites par niveau, évolution des notes des mixes. Chaque graphique a son tableau de valeurs.
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Mix } from '@/donnees/db';
import { OPTIONS_PARCOURS } from '@/donnees/progression';
import { NIVEAUX_PARCOURS } from '@/contenu/lecons';
import { CATALOGUE, ORDRE_EXERCICES } from '@/domaine/exercices/catalogue';
import { CRITERES_MIX, LIBELLES_CRITERES_MIX, leconsFaitesParNiveau, progresExercice, recordsParNiveau, type CritereMix } from '@/domaine/journal';
import { avecUnite, ESPACE_INSECABLE, fr, nombre } from '@/domaine/format';
import { NIVEAUX, type Essai, type IdExercice, type Niveau } from '@/domaine/types';
import { Carte, EnTete, Jauge, Mesure, Note } from '@/ecrans/commun/ui';
import { Champ, ChoixSegmente, Selecteur } from '@/ecrans/commun/formulaire';
import { GraphiqueCourbe } from '@/ecrans/commun/graphiques';
import { dateCourte } from '@/ecrans/commun/dates';
import { LIBELLES_NIVEAU, lienExercice } from '@/ecrans/commun/libelles';
import { MinutesParSemaine, NOTE_MAX } from './commun';

/** Essais affichés au plus sur la courbe (les plus récents). */
const POINTS_MAX = 30;

function valeurExercice(id: IdExercice, v: number | null): string {
  if (v === null) return 'aucun essai';
  const p = CATALOGUE[id].principale;
  return avecUnite(v, p.unite, p.decimales);
}

function CourbeExercice({ essais }: { essais: Essai[] }) {
  const idChoix = useId();
  const faits = ORDRE_EXERCICES.filter((id) => essais.some((e) => e.exercice === id));
  const [choix, setChoix] = useState<IdExercice | null>(null);
  const [niveau, setNiveau] = useState<Niveau | 'tous'>('tous');
  const exercice = choix && faits.includes(choix) ? choix : faits[0];
  if (!exercice) {
    return (
      <Carte titre="Exercices">
        <p className="text-sm text-muted-foreground">
          Aucun essai pour l’instant. Les courbes apparaîtront après vos premiers exercices dans l’onglet{' '}
          <Link to="/platines" className="lien">
            Platines
          </Link>
          .
        </p>
      </Carte>
    );
  }
  const fiche = CATALOGUE[exercice];
  const p = fiche.principale;
  const progres = progresExercice(essais, exercice, niveau === 'tous' ? undefined : niveau);
  const points = progres.points.slice(-POINTS_MAX);
  const debut = progres.points.length - points.length;
  const records = recordsParNiveau(essais, exercice);
  const fmt = (v: number) => avecUnite(v, p.unite, p.decimales);
  const reperes = [
    ...(progres.record !== null ? [{ valeur: progres.record, nom: 'record' }] : []),
    ...(progres.moyenne5 !== null && points.length > 1 ? [{ valeur: progres.moyenne5, nom: 'moyenne des 5 derniers' }] : []),
  ];
  return (
    <Carte titre="Exercices">
      <div className="flex flex-col gap-3">
        <Champ id={idChoix} libelle="Exercice">
          <Selecteur id={idChoix} value={exercice} onChange={(e) => setChoix(e.target.value as IdExercice)}>
            {faits.map((id) => (
              <option key={id} value={id}>
                {CATALOGUE[id].titre}
              </option>
            ))}
          </Selecteur>
        </Champ>
        <ChoixSegmente
          legende="Niveau"
          legendeMasquee
          options={[{ v: 'tous' as const, nom: 'Tous' }, ...NIVEAUX.map((n) => ({ v: n, nom: LIBELLES_NIVEAU[n] }))]}
          valeur={niveau}
          onChange={setNiveau}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Mesure valeur={progres.record !== null ? fmt(progres.record) : '–'} nom="Record" />
        <Mesure valeur={progres.moyenne5 !== null ? fmt(progres.moyenne5) : '–'} nom="Moyenne des 5 derniers" />
        <Mesure valeur={progres.dernier !== null ? fmt(progres.dernier) : '–'} nom="Dernier essai" className="col-span-2 sm:col-span-1" />
      </div>
      {points.length > 0 ? (
        <GraphiqueCourbe
          titre={fr(`${fiche.titre} : ${p.libelle.toLowerCase()} par essai`)}
          description={fr(
            `${points.length} essais${niveau === 'tous' ? '' : `, niveau ${LIBELLES_NIVEAU[niveau].toLowerCase()}`}, du plus ancien au plus récent : ${points
              .map((pt) => fmt(pt.valeur))
              .join(', ')}.`,
          )}
          abscisses={points.map((pt, i) => `Essai ${debut + i + 1} (${dateCourte(pt.date)}, ${LIBELLES_NIVEAU[pt.niveau].toLowerCase()})`)}
          series={[{ nom: p.libelle, valeurs: points.map((pt) => pt.valeur), couleur: 'var(--primary)', texte: fmt }]}
          reperes={reperes}
          entete="Essai"
        />
      ) : (
        <p className="text-sm text-muted-foreground">Aucun essai à ce niveau.</p>
      )}
      <Note>
        {p.libelle} en {p.unite}
        {ESPACE_INSECABLE}: {p.plusPetitMieux ? 'plus la valeur est basse, mieux c’est.' : 'plus la valeur est haute, mieux c’est.'}
        {progres.points.length > POINTS_MAX && fr(` La courbe montre les ${POINTS_MAX} derniers essais.`)}
      </Note>
      <div>
        <h3 className="mb-1 text-sm font-semibold">Records par niveau</h3>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          {NIVEAUX.map((n) => (
            <div key={n} className="flex min-w-0 flex-col rounded-lg border px-3 py-2">
              <dt className="text-xs text-muted-foreground">{LIBELLES_NIVEAU[n]}</dt>
              <dd className="font-semibold break-words tabular-nums">{valeurExercice(exercice, records[n])}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Link to={lienExercice(exercice, niveau === 'tous' ? undefined : niveau, undefined, '/journal/progres')} className="lien w-fit text-sm">
        S’entraîner{ESPACE_INSECABLE}: {fiche.titre}
      </Link>
    </Carte>
  );
}

function EvolutionMixes({ mixes }: { mixes: Mix[] }) {
  const idChoix = useId();
  const [critere, setCritere] = useState<CritereMix | 'moyenne'>('moyenne');
  const tries = [...mixes].sort((a, b) => a.date - b.date).slice(-POINTS_MAX);
  const valeur = (m: (typeof tries)[number]) =>
    critere === 'moyenne' ? CRITERES_MIX.reduce((s, c) => s + m.notes[c], 0) / CRITERES_MIX.length : m.notes[critere];
  const nom = critere === 'moyenne' ? 'Moyenne des six critères' : LIBELLES_CRITERES_MIX[critere];
  const fmt = (v: number) => `${nombre(v, 1, { sansZerosInutiles: true })}${ESPACE_INSECABLE}sur${ESPACE_INSECABLE}${NOTE_MAX}`;
  return (
    <Carte titre="Vos mixes">
      <Champ id={idChoix} libelle="Critère">
        <Selecteur id={idChoix} value={critere} onChange={(e) => setCritere(e.target.value as CritereMix | 'moyenne')} className="sm:max-w-xs">
          <option value="moyenne">Moyenne des six critères</option>
          {CRITERES_MIX.map((c) => (
            <option key={c} value={c}>
              {LIBELLES_CRITERES_MIX[c]}
            </option>
          ))}
        </Selecteur>
      </Champ>
      <GraphiqueCourbe
        titre={fr(`${nom} d’un mix à l’autre`)}
        description={fr(`${tries.length} mixes, du plus ancien au plus récent : ${tries.map((m) => fmt(valeur(m))).join(', ')}.`)}
        abscisses={tries.map((m) => `${m.titre} (${dateCourte(m.date)})`)}
        series={[{ nom, valeurs: tries.map(valeur), couleur: 'var(--primary)', min: 1, max: NOTE_MAX, texte: fmt }]}
        entete="Mix"
      />
    </Carte>
  );
}

export default function Progres() {
  const [maintenant] = useState(() => Date.now());
  const essais = useLiveQuery(() => db.essais.toArray(), []);
  const seances = useLiveQuery(() => db.seances.toArray(), []);
  const etats = useLiveQuery(() => db.lecons.toArray(), []);
  const mixes = useLiveQuery(() => db.mixes.toArray(), []);
  const niveaux = etats ? leconsFaitesParNiveau(etats, OPTIONS_PARCOURS) : [];

  return (
    <div className="flex flex-col gap-6">
      <EnTete titre="Progrès" retour={{ vers: '/journal', libelle: 'Journal' }} sousTitre="Vos exercices, vos minutes et vos leçons, semaine après semaine." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">{essais && <CourbeExercice essais={essais} />}</div>
        <div className="flex min-w-0 flex-col gap-4">
          <Carte titre="Minutes par semaine">{seances && <MinutesParSemaine seances={seances} maintenant={maintenant} />}</Carte>
          <Carte titre="Leçons faites par niveau">
            <ul className="flex flex-col gap-3">
              {niveaux.map((n) => {
                const nomNiveau = `${n.niveau} · ${NIVEAUX_PARCOURS.find((x) => x.niveau === n.niveau)?.titre ?? ''}`;
                return (
                  <li key={n.niveau} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                    <span>{nomNiveau}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {n.faites}
                      {ESPACE_INSECABLE}sur{ESPACE_INSECABLE}
                      {n.total}
                    </span>
                    <Jauge valeur={n.faites} max={n.total} libelle={fr(`Niveau ${nomNiveau} : ${n.faites} leçons faites sur ${n.total}`)} className="col-span-2" />
                  </li>
                );
              })}
            </ul>
          </Carte>
          {mixes && mixes.length >= 2 ? (
            <EvolutionMixes mixes={mixes} />
          ) : (
            <Carte titre="Vos mixes">
              <p className="text-sm text-muted-foreground">
                L’évolution des notes apparaît à partir de deux mixes évalués.{' '}
                <Link to="/journal/mix" className="lien">
                  Évaluer un mix
                </Link>
              </p>
            </Carte>
          )}
        </div>
      </div>
    </div>
  );
}
