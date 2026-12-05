# 004 : exercices notés

Statut : codée (version 0.2.0, 5 décembre 2026 : introduction, exemple, échauffement et décompte ajoutés après le premier essai réel ; version 0.3.0 : retours selon l’écran d’origine, un oubli admis dans « Taper les temps »).

## Besoin
S’entraîner aux gestes du mix jusqu’à ce qu’ils deviennent sûrs, et savoir objectivement où l’on en est : un écart en millisecondes, en BPM ou en décibels, pas une note flatteuse.

## Comportement

### Commun à tous les exercices
- **Écran** : consigne en une phrase, niveau (facile, moyen, difficile), platines dans la disposition de la spec 003 réduite aux commandes utiles, bouton « Commencer », puis bilan.
- **Avant l’essai** : « Comment ça se passe » en trois étapes, puis un exemple à écouter, puis « Commencer l’essai ». L’essai part dès que les pistes sont prêtes.
  - L’exemple montre le geste lui-même pour « Taper les temps » et « Repérer les phrases » : un clic là où il faut taper. Pour les autres exercices, c’est la démonstration de la leçon liée.
  - « Recommencer » et « Rejouer cet essai », depuis le bilan, sautent cette introduction ; « Revoir les étapes et l’exemple » la rouvre.
- **Recommencer** : pendant l’essai, un bouton relance l’essai depuis le début sans le noter (essai abandonné).
- **Retours selon l’origine** : l’exercice garde l’écran d’où il a été lancé (fiche leçon, parcours, platines, journal, progrès ; paramètre `depuis`). « Quitter » et le lien de retour du bilan y ramènent, et le nomment (« Leçon 1.1 »). Recommencer, Rejouer et Niveau suivant gardent cette origine. Lancé d’une fiche leçon, le bilan dit si l’essai compte pour la leçon et propose « Revenir à la leçon » en premier. Sans origine connue, retour aux platines.
- **Niveaux** : ils changent l’écart de départ, les aides visuelles (formes d’onde, grille, BPM) et les commandes permises (sync toujours interdit, sauf en facile de « Caler le tempo » pour comparer).
- **Bilan** : les mesures, leur sens (« 6 ms : calé, on n’entend qu’un seul kick »), un verdict parmi **calé ou réussi / presque / à retravailler**, le record, la leçon liée, « Recommencer » et « Niveau suivant ».
- **Seuils** : ce sont des choix de Set, affichés comme tels (« seuils de l’appli ») et réglables dans Réglages ; valeurs par défaut ci-dessous.
- **Latence** : les mesures de taps sont corrigées par la latence mesurée dans Réglages (spec 009).
- **Enregistrement** : chaque essai terminé va dans le journal (date, exercice, niveau, mesures, verdict, durée). Un essai abandonné n’est pas noté.
- **Hasard** : chaque essai tire pistes et écarts d’une graine enregistrée, pour pouvoir le rejouer à l’identique.

### Les dix exercices

**1. Taper les temps** (lot 1, leçons 1.1 et 1.4)
- Une piste joue. **Échauffement** de 3 mesures (environ 5 s) : on tape déjà, chaque appui reçoit un retour (« Pile », « En avance de 40 ms », « En retard de 30 ms », « Ce n’est pas le 1 ») et rien ne compte. **Décompte** d’une mesure : 4, 3, 2, 1 en grand, un clic par temps. Puis **4 mesures notées** : taper sur chaque temps (16 taps), ou seulement sur le 1 en moyen, ou sur le 1 sans repères de phrase en difficile.
- Les quatre cases des temps s’allument pendant l’échauffement et le décompte. En facile, elles restent visibles pendant les taps notés, avec le retour sur chaque appui. En moyen et difficile, il n’y a plus de retour avant le bilan.
- Mesures : écart moyen absolu au temps le plus proche (ms), régularité (écart type), taps hors du bon temps (en moyen et difficile, un tap sur un autre temps que le 1 compte comme raté).
- Seuils : réussi ≤ 25 ms avec au plus 1 temps oublié ou tap en trop, et aucun tap hors du 1 ; presque ≤ 50 ms avec au plus 2 fautes. Le bilan dit en une phrase pourquoi un essai n’est pas réussi (« Pas encore réussi : 2 temps oubliés, pour 1 admis au plus. »).

**2. Repérer les phrases** (lot 1, leçon 1.5)
- La piste démarre à un endroit tiré au hasard (jamais sur un début de phrase) ; toucher « Nouvelle phrase » au début de chacune des 4 phrases suivantes.
- Facile : repères de phrase audibles ; moyen : repères coupés, changements d’arrangement gardés ; difficile : repères coupés, section la plus répétitive.
- Mesures : phrases trouvées (à ±1 temps), écart moyen en temps, fausses alertes.
- Seuils : réussi = 4 sur 4 sans fausse alerte, presque = 3 sur 4.

**3. Qui va plus vite ?** (lot 1, leçon 2.3)
- Deux boucles partent ensemble, l’une légèrement plus rapide ; répondre « A va plus vite » ou « B va plus vite » (4 mesures d’écoute, réécoute permise une fois).
- Escalier adaptatif : écart de départ 2 % ; deux bonnes réponses de suite réduisent l’écart, une erreur l’augmente (pas de 0,1 % puis de 0,05 % sous 0,5 %) ; 14 essais.
- Mesures : seuil estimé (moyenne des 6 derniers renversements), bonnes réponses.
- Seuils : réussi ≤ 0,5 %, presque ≤ 1 %.

**4. Caler le tempo** (lot 1, leçons 2.1 et 2.3)
- A joue ; B est chargée avec un écart de tempo tiré (facile 1 à 3 %, moyen 2 à 5 %, difficile 3 à 8 %, de signe au hasard) et lancée hors phase. Régler le pitch et le nudge de B, puis toucher « C’est calé ».
- Facile : BPM et formes d’onde visibles ; moyen : BPM masqué ; difficile : tout masqué.
- Mesures, sur les 8 mesures qui suivent « C’est calé » sans toucher à rien : écart de tempo final (BPM), décalage moyen entre les temps de A et B (ms) et sa dérive, temps mis.
- Seuils : calé = écart ≤ 0,05 BPM et décalage ≤ 10 ms ; presque = ≤ 0,15 BPM et ≤ 25 ms. Au-delà de 25 ms, le bilan dit « on entend deux kicks (effet de galop) ».

**5. Lancer au bon moment** (lot 1, leçons 2.2, 2.5 et 3.1)
- A joue ; B est calée au tempo et arrêtée sur son hot cue 1 (premier temps). Lancer B sur le 1 de la prochaine **mesure** (facile) ou de la prochaine **phrase** (moyen, difficile) de A. Quantize désactivé.
- Difficile : aides visuelles masquées, compteur de phrase masqué.
- Mesures : décalage du premier temps de B au temps de A le plus proche (ms), mesure ou phrase respectée (oui ou non, et de combien de temps on s’est trompé).
- Seuils : réussi = bonne mesure ou phrase et ≤ 20 ms ; presque = bonne mesure ou phrase et ≤ 50 ms.

**6. Régler les niveaux** (lot 1, leçon 1.6)
- A et B jouent calées, faders en haut, B avec un gain décalé de ±3 à ±9 dB. Régler le gain de B pour que les deux voies sonnent au même niveau, sans passer dans le rouge.
- Moyen : VU-mètre de B masqué (comparer à l’oreille avec la pré-écoute) ; difficile : les deux masqués.
- Mesures : écart de niveau RMS entre les voies sur 4 mesures (dB), crêtes au-dessus de 0 dB au master.
- Seuils : réussi ≤ 1 dB sans crête, presque ≤ 2 dB.

**7. Bascule des basses** (lot 1, leçon 3.2)
- A et B jouent calées et en phase de phrase, faders en haut, graves de B coupés. Consigne : échanger les graves au début de la phrase annoncée (« au début de la phrase 9 »).
- Facile : bascule franche (on coupe l’un et on ouvre l’autre sur le 1) ; moyen : bascule progressive permise sur 1 mesure ; difficile : aides masquées et phrase annoncée seulement à l’oreille (« à la prochaine phrase »).
- Facile et moyen : le nombre de mesures avant la phrase annoncée s’affiche, puis un décompte 4, 3, 2, 1 et « Maintenant ! ».
- Une voie « a ses basses » quand son égaliseur grave et son fader laissent passer plus que −6 dB de graves.
- Mesures : moment de la bascule par rapport au début de la phrase (temps), durée avec les deux basses ensemble, durée sans aucune basse (temps).
- Seuils : réussi = bascule à ±1 temps du début de phrase, chevauchement et trou ≤ 1 temps (≤ 4 temps en moyen) ; presque = ±2 temps.

**8. Garder le calage** (lot 1, leçon 3.3)
- A et B jouent calées ; le pitch de B n’a qu’un pas grossier de 0,1 %, donc B dérive lentement. Garder B calée pendant 32 mesures avec le nudge.
- Mesures : part du temps à moins de 10 ms (et à moins de 25 ms), nombre de corrections, plus grand écart.
- Seuils : réussi ≥ 90 % du temps sous 10 ms, presque ≥ 75 %.

**9. Compatible ou pas ?** (lot 2, leçon 4.1)
- Deux suites d’accords de 2 mesures jouent l’une après l’autre puis ensemble ; répondre « ça s’accorde » ou « ça frotte ». 10 essais, moitié compatibles (même case, ±1, A ↔ B), moitié non.
- Difficile : nommer la relation (même tonalité, voisine, relative, aucune).
- Après chaque réponse : les deux tonalités dans la notation choisie et leur place sur la roue.
- Seuils : réussi ≥ 8 sur 10, presque ≥ 6.

**10. Transition complète** (lot 2, leçons 3.3, 3.4, 3.5 et 4.3)
- A joue depuis son groove ; B est chargée, non calée. Faire la transition de A vers B en 16 à 32 mesures, puis laisser jouer B seule 8 mesures.
- Variantes : longue (blend), avec boucle (prolonger l’outro de A), courte (coupe, filtre), entre deux genres (house vers électro, tempos différents).
- Critères, chacun noté réussi, presque ou à retravailler :
  - **Calage** : décalage moyen quand les deux voies s’entendent (≤ 10 ms, ≤ 25 ms) ;
  - **Phrasé** : les débuts de phrase de B tombent sur ceux de A pendant le recouvrement ;
  - **Niveaux** : variation de niveau du master pendant la transition (≤ 3 dB, ≤ 6 dB), aucune crête ;
  - **Basses** : chevauchement et trou de graves (≤ 1 temps, ≤ 4 temps) ;
  - **Sortie** : A coupée avant la fin de sa piste, transition dans la durée demandée.
- **Frise** du bilan : une ligne par mesure avec faders, crossfader, graves de A et B, décalage ; on peut la rejouer.

## Hors périmètre
- Classements, comparaison avec d’autres personnes, défi quotidien partagé.
- Notation d’un mix fait dans Serato ou rekordbox (on s’auto-évalue : spec 008).

## Tests
- Domaine, sur des cas construits : taps parfaits → 0 ms ; taps décalés de 20 ms → 20 ms ; tap sur le temps 3 en mode « le 1 » → raté ; escalier adaptatif qui converge vers le seuil d’un répondant simulé ; calage à 0,03 BPM et 8 ms → calé ; lancement un temps trop tôt → phrase non respectée, « 1 temps trop tôt » ; bascule en retard de 2 temps → presque ; chevauchement de graves de 3 temps → à retravailler en facile ; transition sans crête avec variation de 2 dB → niveaux réussis.
- Graine : même graine → même essai.
- E2E : chaque exercice jouable au clavier jusqu’au bilan (horloge simulée), bilan enregistré dans le journal.

## Sources
- Escalier adaptatif « deux bonnes, une mauvaise » : méthode classique de psychophysique (Levitt, 1971, « Transformed up-down methods in psychoacoustics », JASA 49), seuil visé à 70,7 % de bonnes réponses.
- Les seuils en ms, dB et % sont des choix de Set, pas des valeurs tirées d’études.
