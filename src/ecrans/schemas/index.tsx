// Schémas des leçons (spec 001), dessinés en SVG par le code : un par IdSchema, avec un titre lu par les lecteurs
// d’écran et une légende sous le dessin. Couleurs en jetons du socle, valables en clair et en sombre.
import type { ComponentType } from 'react';
import type { IdSchema } from '@/contenu/types';
import { fr, guillemets } from '@/domaine/format';
import { cn } from '@/lib/utils';
import { SchemaBasculeBasses } from './BasculeBasses';
import { SchemaBoucle } from './Boucle';
import { SchemaControleur } from './Controleur';
import { SchemaCourbeEnergie } from './CourbeEnergie';
import { SchemaCrossfader } from './Crossfader';
import { SchemaCueCasque } from './CueCasque';
import { SchemaEgaliseur } from './Egaliseur';
import { SchemaGrilleTemps } from './GrilleTemps';
import { SchemaHotCues } from './HotCues';
import { SchemaPhrase } from './Phrase';
import { SchemaPitchNudge } from './PitchNudge';
import { SchemaRoue } from './Roue';
import { SchemaStructure } from './Structure';
import { SchemaTransitionLongue } from './TransitionLongue';
import { SchemaVuMetre } from './VuMetre';

interface FicheSchema {
  Dessin: ComponentType;
  /** Une ou deux phrases sous le dessin. */
  legende: string;
  /** Largeur maximale du dessin (32rem par défaut : le texte du dessin reste proche de celui de la page). */
  largeur?: string;
}

export const SCHEMAS: Record<IdSchema, FicheSchema> = {
  'grille-temps': {
    Dessin: SchemaGrilleTemps,
    legende: fr(`Quatre temps font une mesure, huit mesures font une phrase de 32 temps. Le ${guillemets('1')}, premier temps de la mesure, est le repère du DJ.`),
  },
  structure: {
    Dessin: SchemaStructure,
    legende: fr('Exemple de structure : chaque bloc dure une ou plusieurs phrases de 8 mesures, et sa hauteur suit l’énergie. Un repère marque chaque début de phrase.'),
  },
  phrase: {
    Dessin: SchemaPhrase,
    legende: fr('B est lancée sur le premier temps de la deuxième phrase de A : leurs débuts de phrase tombent ensemble, tous les 32 temps.'),
  },
  'vu-metre': {
    Dessin: SchemaVuMetre,
    legende: fr('Sur chaque voie, le gain règle le niveau d’entrée, le fader de voie le dose, le VU-mètre le montre. Visez le haut du vert, autour de 0 dB, sans entrer dans le rouge.'),
  },
  'pitch-nudge': {
    Dessin: SchemaPitchNudge,
    legende: fr('Avec un tempo faux, les grosses caisses de B s’écartent peu à peu de celles de A : on règle le pitch. Avec un tempo juste mais un décalage constant, un coup de nudge suffit.'),
  },
  'cue-casque': {
    Dessin: SchemaCueCasque,
    legende: fr('En mélange, un curseur dose la voie pré-écoutée (cue) et la salle (master) dans les deux oreilles. En split cue, comme dans Set, le cue est à gauche et le master à droite.'),
  },
  'hot-cues': {
    Dessin: SchemaHotCues,
    legende: fr(`Quatre hot cues, chacun sur sa touche : le premier sur le ${guillemets('1')} de la première grosse caisse, les autres sur un début de phrase, un breakdown et un drop. Le cue de travail, lui, est temporaire.`),
  },
  egaliseur: {
    Dessin: SchemaEgaliseur,
    legende: fr('Un égaliseur à trois bandes : aigus et médiums au neutre, graves tournés au minimum, donc coupés. La courbe montre ce qui reste de la voie.'),
  },
  'bascule-basses': {
    Dessin: SchemaBasculeBasses,
    legende: fr(`B joue sans graves au-dessus de A. Sur le ${guillemets('1')} de la phrase suivante, on coupe les graves de A et on ouvre ceux de B : jamais deux basses ensemble.`),
  },
  'transition-longue': {
    Dessin: SchemaTransitionLongue,
    legende: fr('Une transition longue sur quatre phrases : B entre graves coupés et monte, les graves s’échangent au début d’une phrase, puis A baisse et sort.'),
  },
  boucle: {
    Dessin: SchemaBoucle,
    legende: fr('L’outro de A finit trop tôt : ses 8 derniers temps, bouclés quatre fois, remplissent une phrase de 32 temps pendant que B avance.'),
  },
  crossfader: {
    Dessin: SchemaCrossfader,
    legende: fr(`Le crossfader passe de A seule à B seule. Pour une coupe, B démarre sur le ${guillemets('1')} d’un début de phrase ; un echo lancé sur A juste avant remplit le vide.`),
  },
  roue: {
    Dessin: SchemaRoue,
    legende: fr('La roue 1A-12B : mineurs à l’intérieur (A), majeurs à l’extérieur (B). Autour de 8A, les cases compatibles sont 8A, 7A, 9A et 8B.'),
    largeur: 'max-w-sm',
  },
  'courbe-energie': {
    Dessin: SchemaCourbeEnergie,
    legende: fr('Trois courbes d’énergie pour un set de huit morceaux : montée, plateau, montée puis descente. L’énergie est votre note de 1 à 10 pour chaque morceau.'),
  },
  controleur: {
    Dessin: SchemaControleur,
    legende: fr('Un contrôleur type à deux voies, dessin générique : une platine de chaque côté (jog, pitch, cue, play), la mixette au milieu (gain, égaliseur, filtre, faders de voie, crossfader).'),
  },
};

/** Schéma d’une leçon : dessin (rôle image, nommé par son titre) et légende. */
export function Schema({ id, className }: { id: IdSchema; className?: string }) {
  const { Dessin, legende, largeur } = SCHEMAS[id];
  return (
    <figure className={cn('flex flex-col gap-2', className)}>
      <div className={cn('w-full', largeur ?? 'max-w-lg')}>
        <Dessin />
      </div>
      <figcaption className="text-sm text-muted-foreground">{legende}</figcaption>
    </figure>
  );
}
