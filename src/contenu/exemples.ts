// Avant chaque exercice (spec 004) : les étapes en trois lignes et un exemple à écouter, pour savoir ce qu’on attend
// de vous avant que ça compte. Les exemples de « Taper les temps » et « Repérer les phrases » montrent le geste lui-même
// (un clic là où Set tape) ; les autres reprennent la démonstration de la leçon liée.
import { fr } from "@/domaine/format";
import type { Demo, IdExercice, Niveau } from "@/domaine/types";
import { leconParId } from "./lecons";

export interface Exemple {
  /** Le déroulé en trois étapes courtes. */
  etapes: string[];
  demo?: Demo;
}

const ETAPES: Record<IdExercice, (niveau: Niveau) => string[]> = {
  taper: (n) => [
    "Écoutez l’exemple : le clic tombe pile sur le kick.",
    n === "facile"
      ? "Échauffez-vous quelques secondes en tapant sur chaque temps : rien ne compte encore."
      : "Échauffez-vous quelques secondes en tapant sur le 1 : rien ne compte encore.",
    "Après le décompte 4, 3, 2, 1, tapez pendant quatre mesures : c’est noté.",
  ],
  phrases: () => [
    "Écoutez l’exemple : une phrase dure 32 temps, soit 8 mesures.",
    "Comptez les mesures de 1 à 8 dans votre tête ; la 9e ouvre une nouvelle phrase.",
    "Touchez « Nouvelle phrase » sur le 1 de cette mesure, quatre fois.",
  ],
  "plus-vite": () => [
    "Écoutez l’exemple : les kicks de la platine la plus rapide passent devant.",
    "À chaque essai, écoutez si le galop arrive par A ou par B.",
    "Répondez sans vous presser : l’écart se réduit quand vous répondez juste.",
  ],
  caler: () => [
    "Écoutez l’exemple : d’abord deux kicks qui se décalent, puis un seul.",
    "Réglez d’abord le pitch de B jusqu’à ce que le décalage ne grandisse plus.",
    "Recalez ensuite au nudge, puis touchez « C’est calé » et ne touchez plus à rien.",
  ],
  lancer: (n) => [
    "Écoutez l’exemple : B entre sur le 1, comme si elle avait toujours été là.",
    n === "facile"
      ? "Comptez 1, 2, 3, 4 sur A en suivant le compteur."
      : "Comptez les mesures de A jusqu’à la fin de la phrase.",
    n === "facile"
      ? "Lancez B pile sur le 1 suivant."
      : "Lancez B pile sur le 1 de la phrase suivante.",
  ],
  niveaux: () => [
    "Écoutez l’exemple : une platine trop forte, puis deux au même niveau.",
    "Passez de A à B dans le casque avec la pré-écoute pour comparer.",
    "Tournez le gain de B, sans jamais passer dans le rouge.",
  ],
  basses: () => [
    "Écoutez l’exemple : deux basses ensemble sonnent brouillées.",
    "Attendez la phrase annoncée en comptant les mesures.",
    "Sur son 1, coupez les graves de A et ouvrez ceux de B.",
  ],
  garder: () => [
    "Écoutez l’exemple : un léger décalage s’installe, puis il est corrigé.",
    "Dès que vous entendez deux kicks, donnez un petit coup de nudge.",
    "Corrigez souvent et peu : 32 mesures, c’est long.",
  ],
  compatible: () => [
    "Écoutez l’exemple : des accords qui s’accordent, puis d’autres qui frottent.",
    "Chaque suite joue seule, puis les deux ensemble.",
    "Répondez à l’oreille ; la roue vous montre ensuite pourquoi.",
  ],
  transition: () => [
    "Écoutez l’exemple : une transition complète, de A vers B.",
    "Calez B au casque, puis faites-la entrer sur un début de phrase.",
    "Échangez les basses, faites sortir A, puis laissez B jouer seule.",
  ],
};

function clics(depart: number, nombre: number, pas: number): Demo["actions"] {
  return Array.from({ length: nombre }, (_, i) => ({
    temps: depart + i * pas,
    action: "clic" as const,
    aigu: (depart + i * pas) % 4 === 0,
  }));
}

function demoTaper(niveau: Niveau): Demo {
  const unSeul = niveau !== "facile";
  return {
    titre: unSeul ? "Taper sur le 1" : "Taper sur chaque temps",
    description: unSeul
      ? "Set tape le 1 de chaque mesure : un clic aigu sur le premier kick, puis trois kicks sans clic."
      : "Set tape chaque temps : un clic sur chaque kick, plus aigu sur le 1.",
    pistes: { A: 5 },
    departs: { A: 64 },
    reperesPhrase: false,
    actions: [
      { temps: 0, action: "lire", voie: "A" },
      { temps: 0, action: "texte", libelle: "Écoutez d’abord le kick seul." },
      {
        temps: 4,
        action: "texte",
        libelle: unSeul
          ? "Set tape le 1 : 1, 2, 3, 4…"
          : "Set tape chaque temps : 1, 2, 3, 4…",
      },
      ...(unSeul ? clics(4, 3, 4) : clics(4, 12, 1)),
    ],
    dureeTemps: 16,
  };
}

const DEMO_PHRASES: Demo = {
  titre: "Deux débuts de phrase",
  description:
    "Un clic aigu marque chaque nouvelle phrase, là où il faut toucher « Nouvelle phrase ».",
  pistes: { A: 9 },
  departs: { A: 48 },
  reperesPhrase: true,
  actions: [
    { temps: 0, action: "lire", voie: "A" },
    {
      temps: 0,
      action: "texte",
      libelle: "Fin d’une phrase : mesures 5, 6, 7, 8…",
    },
    { temps: 16, action: "clic", aigu: true },
    {
      temps: 16,
      action: "texte",
      libelle: "Nouvelle phrase : c’est ici qu’on touche.",
    },
    {
      temps: 20,
      action: "texte",
      libelle: "Comptez : mesure 2, 3… jusqu’à 8.",
    },
    { temps: 48, action: "clic", aigu: true },
    { temps: 48, action: "texte", libelle: "Encore une, 32 temps plus tard." },
  ],
  dureeTemps: 56,
};

const DEMO_PLUS_VITE: Demo = {
  titre: "B va plus vite",
  description:
    "B est réglée 2 % plus vite : ses kicks passent peu à peu devant ceux de A.",
  pistes: { A: 15, B: 16 },
  pitchs: { B: 0.02 },
  reperesPhrase: false,
  actions: [
    { temps: 0, action: "lire", voie: "A" },
    { temps: 0, action: "lire", voie: "B" },
    { temps: 0, action: "texte", libelle: "Au début, un seul kick…" },
    {
      temps: 8,
      action: "texte",
      libelle: "… puis B passe devant : c’est elle la plus rapide.",
    },
  ],
  dureeTemps: 20,
};

/** Leçon dont la démonstration sert d’exemple. */
const LECON_EXEMPLE: Partial<Record<IdExercice, string>> = {
  caler: "2.3",
  lancer: "2.2",
  niveaux: "1.6",
  basses: "3.2",
  garder: "3.3",
  compatible: "4.1",
  transition: "3.4",
};

/** Typographie française dans les textes d’une démonstration (espaces insécables). */
function typo(demo: Demo): Demo {
  return {
    ...demo,
    description: fr(demo.description),
    actions: demo.actions.map((a) =>
      a.libelle ? { ...a, libelle: fr(a.libelle) } : a,
    ),
  };
}

export function exempleDe(id: IdExercice, niveau: Niveau): Exemple {
  const etapes = ETAPES[id](niveau).map(fr);
  if (id === "taper") return { etapes, demo: typo(demoTaper(niveau)) };
  if (id === "phrases") return { etapes, demo: typo(DEMO_PHRASES) };
  if (id === "plus-vite") return { etapes, demo: typo(DEMO_PLUS_VITE) };
  const lecon = LECON_EXEMPLE[id];
  return { etapes, demo: lecon ? leconParId(lecon)?.demo : undefined };
}
