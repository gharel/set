# ADR 0001 : React, Vite, TypeScript et shadcn/ui

Date : 5 décembre 2026. Statut : proposé (à valider avec la maquette).

## Contexte

L’utilisateur demande une appli « dark mode et responsive avec shadcn ». Set a beaucoup d’écrans riches (onglets, tiroirs, dialogues, curseurs, graphiques, glisser-déposer) et une partie temps réel (platines, VU-mètres, formes d’onde). Acro a déjà pris shadcn/ui officiel sur React pour les mêmes raisons ; Fonte est resté sur le socle CSS avec Preact.

## Décision

- **Pile** : Vite, React 19, TypeScript strict, Tailwind CSS v4, composants shadcn/ui copiés dans `src/components/ui/` (style « new-york », base « neutral »), icônes `lucide-react`, Inter (`@fontsource-variable/inter`), Zustand pour l’état, Dexie pour IndexedDB, `vite-plugin-pwa`, graphiques shadcn (Recharts).
- **Jetons** : ceux du socle perso (`perso/socle/socle-shadcn.css`) reportés dans `src/index.css` au format shadcn, avec les trois écarts voulus pour l’AA et la marque aqua (`oklch(0.5 0.092 178)`, sombre `oklch(0.8 0.14 178)`). Rayons 8 px (contrôles), 14 px (cartes), 12 px (pastilles, jamais 999px).
- **Temps réel hors de React** : le moteur audio, les formes d’onde (canvas) et les VU-mètres tournent dans `requestAnimationFrame` et lisent l’état du moteur directement ; React ne rend que l’interface, pour ne pas rerendre 60 fois par seconde.
- **Routage** par ancre pour GitHub Pages ; **tests** Vitest et Playwright avec axe-core ; publication par Actions (actions épinglées par SHA).

## Conséquences

- Composants shadcn ajustés aux règles perso (pastilles, cibles de 44 px au doigt) dans `src/components/ui/`.
- Le thème commun aux outils (`skazy-outils:theme`, trois états, `darkreader-lock`) est repris tel quel.
