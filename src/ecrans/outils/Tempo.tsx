// Calculateur de tempo (spec 006) : pitch nécessaire pour passer d’un BPM à un autre, plages ±8 et ±16 %,
// décalage de tonalité sans key lock, et repère « à moitié ou au double ».
import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useReglages } from '@/app/reglages';
import { formater, lireTonalite, nomFrancais, tonaliteSousPitch } from '@/domaine/harmonie';
import { calculerTempo, tempoDoubleOuMoitie } from '@/domaine/tempo';
import { avecUnite, ESPACE_INSECABLE, fr, nombre, pourcent } from '@/domaine/format';
import { Carte, EnTete, Etiquette, Mesure, Note } from '@/ecrans/commun/ui';
import { lireBpm, motCent, motDemiTon } from './saisie';

export default function Tempo() {
  const id = useId();
  const { notation } = useReglages();
  const [depart, setDepart] = useState('124');
  const [vise, setVise] = useState('128');
  const [cle, setCle] = useState('');
  const bDepart = lireBpm(depart);
  const bVise = lireBpm(vise);
  const tonalite = lireTonalite(cle);
  const cleInvalide = cle.trim() !== '' && !tonalite;
  const calcul = bDepart && bVise ? calculerTempo(bDepart, bVise, tonalite ?? undefined) : null;
  const sousPitch = calcul && tonalite ? tonaliteSousPitch(tonalite, calcul.pitch) : null;
  const double = bDepart && bVise ? tempoDoubleOuMoitie(bDepart, bVise, 8) : null;
  const bpm = (v: number) => avecUnite(v, 'BPM', 2, { sansZerosInutiles: true });

  const erreurBpm = (texte: string, valeur: number | null) => texte.trim() !== '' && valeur === null;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <EnTete
        retour={{ vers: '/outils', libelle: 'Outils' }}
        titre="Calculateur de tempo"
        sousTitre="Le pitch à donner à un morceau pour l’amener au tempo d’un autre."
      />
      <Carte titre="Vos deux tempos">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`${id}-d`}>BPM de départ</Label>
            <Input
              id={`${id}-d`}
              value={depart}
              onChange={(e) => setDepart(e.target.value)}
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={erreurBpm(depart, bDepart) || undefined}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`${id}-v`}>BPM visé</Label>
            <Input
              id={`${id}-v`}
              value={vise}
              onChange={(e) => setVise(e.target.value)}
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={erreurBpm(vise, bVise) || undefined}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`${id}-t`}>Tonalité (facultatif)</Label>
            <Input
              id={`${id}-t`}
              value={cle}
              onChange={(e) => setCle(e.target.value)}
              placeholder="8A"
              autoComplete="off"
              aria-invalid={cleInvalide || undefined}
              aria-describedby={`${id}-ta`}
            />
          </div>
        </div>
        <p id={`${id}-ta`} className={cleInvalide ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
          {cleInvalide
            ? fr('Tonalité illisible : écrivez par exemple 8A, Am ou la mineur.')
            : fr('La tonalité du morceau de départ, pour savoir ce qu’elle devient sans key lock. Les BPM s’écrivent avec une virgule ou un point.')}
        </p>
        {(erreurBpm(depart, bDepart) || erreurBpm(vise, bVise)) && (
          <p className="text-sm text-destructive">{fr('Un BPM se tape en chiffres, entre 20 et 400 : par exemple 124 ou 124,5.')}</p>
        )}
      </Carte>

      {calcul && bDepart && bVise && (
        <Carte titre="Résultat">
          <div aria-live="polite" className="flex flex-col gap-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <Mesure valeur={pourcent(calcul.pourcent, 2, { signe: true })} nom={fr(`Pitch pour passer de ${bpm(bDepart)} à ${bpm(bVise)}`)} />
              <Mesure
                valeur={`${nombre(calcul.demiTons, 2, { signe: true })}${ESPACE_INSECABLE}${motDemiTon(calcul.demiTons)}`}
                nom="Décalage de hauteur sans key lock"
              />
            </div>
            <ul className="flex flex-col gap-2" aria-label="Plages de pitch">
              {([8, 16] as const).map((plage) => (
                <li key={plage} className="flex flex-wrap items-center gap-2 text-sm">
                  <Etiquette ton={calcul.dansPlage[plage] ? 'succes' : 'attention'}>
                    {calcul.dansPlage[plage] ? fr(`Dans ±${plage} %`) : fr(`Hors de ±${plage} %`)}
                  </Etiquette>
                  <span>
                    {calcul.dansPlage[plage]
                      ? fr(`Un curseur de pitch réglé sur ±${plage} % y arrive.`)
                      : fr(`Un curseur de pitch réglé sur ±${plage} % n’y arrive pas.`)}
                  </span>
                </li>
              ))}
            </ul>
            {tonalite && sousPitch && (
              <p className="text-sm">
                {sousPitch.demiTonsArrondis === 0
                  ? sousPitch.cents === 0
                    ? fr(`Sans key lock, ${formater(tonalite, notation)} reste ${formater(tonalite, notation)}.`)
                    : fr(
                        `Sans key lock, ${formater(tonalite, notation)} reste au plus près de ${formater(sousPitch.tonalite, notation)} (${nombre(sousPitch.cents, 0, { signe: true })} ${motCent(sousPitch.cents)}, en centièmes de demi-ton).`,
                      )
                  : fr(
                      `Sans key lock, ${formater(tonalite, notation)} sonne au plus près de ${formater(sousPitch.tonalite, notation)} (${nomFrancais(sousPitch.tonalite)}). Avec key lock, la tonalité ne bouge pas.`,
                    )}
              </p>
            )}
            {double && (
              <p className="text-sm">
                {fr(
                  `${double.facteur === 2 ? 'Au double' : 'À la moitié'}, ${bpm(bDepart)} se compte comme ${bpm(double.bpmEquivalent)} : le pitch n’est plus que de ${pourcent(double.pitch * 100, 2, { signe: true })}. Utile quand un morceau rapide se cale en tempo ${double.facteur === 2 ? 'double' : 'moitié'}, sans obligation.`,
                )}
              </p>
            )}
          </div>
        </Carte>
      )}
      <Note>
        {fr(
          'Un demi-ton vaut environ 6 % de pitch (exactement 5,95 %). Les plages de pitch dépendent du logiciel et du contrôleur : rekordbox propose ±6, ±10, ±16 % ou WIDE avec Tempo Range.',
        )}
      </Note>
    </div>
  );
}
