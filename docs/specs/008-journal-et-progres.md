# 008 : journal et progrès

Statut : codée (version 0.1.0, 5 décembre 2026).

## Besoin
Garder la trace de ce qu’on a travaillé, dans Set et dans son logiciel, s’écouter avec méthode, et voir sur plusieurs semaines que l’oreille et les mains progressent.

## Comportement

### Séances (lot 1)
- **Automatiques** : une séance s’ouvre au premier exercice, à la première leçon ou au mix libre, et se ferme après 20 min sans activité ; elle garde la durée active, les leçons ouvertes ou faites, les essais d’exercice et leurs verdicts.
- **Saisies** : « Ajouter un entraînement dans mon logiciel » : date, durée, logiciel, thèmes travaillés (calage, phrasé, égaliseur, boucles, effets, harmonie, préparation, set complet), note libre.
- Liste par semaine, la plus récente en haut ; une séance se modifie et se supprime (avec annulation).

### Mixes enregistrés (lot 2)
- « Évaluer un mix » : titre, date, durée, logiciel, où est le fichier (texte libre : le fichier n’est pas stocké), liste des morceaux (facultative, collée ou reprise d’un set de la spec 007).
- **Grille d’auto-évaluation**, six critères notés de 1 à 4, chaque note décrite (« 1 : on entend souvent deux kicks », « 4 : aucun décalage audible ») :
  1. Calage ; 2. Phrasé ; 3. Niveaux ; 4. Basses et égaliseur ; 5. Sélection et harmonie ; 6. Énergie et déroulé.
- Pour chaque transition, on peut noter le minutage (« 12:40 ») et ce qui n’allait pas (mêmes critères).
- **À travailler** : les deux critères les plus bas renvoient vers leur leçon et leur exercice ; la séance du jour (spec 001) en tient compte.
- Comparaison avec le mix précédent : critère par critère, en mieux, pareil ou moins bien.

### Progrès (lot 1 simple, lot 2 complet)
- Lot 1 : minutes par semaine (8 dernières semaines), leçons faites par niveau, record et dernier résultat de chaque exercice.
- Lot 2 : courbe de chaque exercice (mesure principale par essai, record, moyenne des 5 derniers), par niveau de difficulté ; évolution des notes de la grille d’un mix à l’autre.
- Graphiques accessibles : titre, axes nommés, tableau des valeurs dépliable sous chaque graphique.

## Hors périmètre
- Analyse automatique d’un enregistrement audio.
- Partage public, classements, rappels par notification.

## Tests
- Séance automatique : ouverture et fermeture après 20 min d’inactivité (horloge simulée), durée active correcte.
- Grille : critères les plus bas → leçons et exercices proposés ; égalité départagée par l’ordre de la grille.
- Progrès : moyenne des 5 derniers essais, record par niveau.
- E2E : saisir un entraînement, évaluer un mix, retrouver les deux dans le journal.
