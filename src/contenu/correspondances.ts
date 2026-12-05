import type { Correspondance } from '@/contenu/types';

/**
 * Table « Serato DJ | rekordbox | ce que c’est » (docs/LOGICIELS.md § C, vérifiée le 2026-12-05 :
 * Serato DJ Pro 5.2.0, rekordbox 7.3.0). Une case absente = non documenté, jamais deviné.
 * `notion` dit ce que c’est ; `note` renvoie à la leçon et garde les réserves.
 */
export const CORRESPONDANCES: Correspondance[] = [
  {
    notion: 'Mixer sur l’ordinateur seul, sans contrôleur',
    serato: 'Practice Mode',
    rekordbox: 'Mode PERFORMANCE sans contrôleur (souris et clavier)',
    lecon: '1.2',
    note: 'Serato : 2 platines et un crossfader à l’écran, pas d’enregistrement ; égaliseur à l’écran non vérifié. rekordbox : mixeur interne avec HIGH, MID, LOW.',
  },
  {
    notion: 'Accès gratuit',
    serato: 'Serato DJ Lite (gratuit)',
    rekordbox: 'Plan Free',
    lecon: '1.2',
    note: 'Le contenu diffère d’un logiciel à l’autre.',
  },
  {
    notion: 'Accès complet payant',
    serato: 'Serato DJ Pro (11,99 USD par mois ou 299 USD)',
    rekordbox: 'Plans Core, Creative, Professional (10, 15 et 30 USD par mois en facturation annuelle)',
    lecon: '1.2',
    note: 'Prix en euros non vérifiés.',
  },
  {
    notion: 'Caler le tempo et les temps sur l’autre platine',
    serato: 'Sync',
    rekordbox: 'BEAT SYNC',
    lecon: '2.1',
    note: 'rekordbox : le morceau doit d’abord être analysé.',
  },
  {
    notion: 'Sync sans grille de beats, par les transitoires',
    serato: 'Simple Sync',
    lecon: '2.1',
    note: 'rekordbox : pas d’équivalent nommé (BEAT SYNC exige une analyse).',
  },
  {
    notion: 'Sync par la grille de beats',
    serato: 'Smart Sync (Pro seulement)',
    rekordbox: 'BEAT SYNC + MASTER',
    lecon: '2.1',
    
  },
  {
    notion: 'Platine de référence du tempo',
    rekordbox: 'MASTER',
    lecon: '2.1',
    note: 'Serato : pas de bouton « maître » trouvé.',
  },
  {
    notion: 'Changer le tempo en gardant la hauteur',
    serato: 'Keylock',
    rekordbox: 'Master Tempo (bouton MT)',
    lecon: '2.6',
    note: 'Key Lock et Master Tempo : la hauteur ne change pas quand le tempo change.',
  },
  {
    notion: 'Caler cues et boucles sur la grille',
    serato: 'Quantize (Pro seulement)',
    rekordbox: 'Q (Quantize)',
    lecon: '2.5',
    
  },
  {
    notion: 'La lecture continue en arrière-plan pendant un scratch, une boucle ou un cue',
    serato: 'Slip Mode',
    rekordbox: 'SLIP',
    lecon: '3.4',
    
  },
  {
    notion: 'Coup de pouce temporaire de vitesse (nudge)',
    serato: 'Pitch bend (touches T et G, Y et H)',
    rekordbox: 'Pitch Bend (maintenir sur le platter)',
    lecon: '2.3',
    
  },
  {
    notion: 'Étendue du curseur de tempo',
    serato: 'Plage de pitch (8, 16, 50 ou 100 % selon le matériel)',
    rekordbox: 'Tempo Range (±6, ±10, ±16, WIDE)',
    lecon: '2.3',
    note: 'Serato : plage non vérifiée pour le logiciel seul.',
  },
  {
    notion: 'Corriger la grille de beats',
    serato: 'Edit Grid, Set Grid Start, Set Beat, Set Bar (version 5)',
    rekordbox: 'GRID EDIT, TAP, 1.1Bars',
    lecon: '2.4',
    note: 'Raccourcis de Serato en version 5 non vérifiés.',
  },
  {
    notion: 'Grille à tempo variable',
    serato: 'Beatgrid Mode Fixed / Flexible, Warp Marker (version 5)',
    rekordbox: 'Grille à plusieurs TEMPO, mode Dynamic à l’analyse',
    lecon: '2.4',
    
  },
  {
    notion: 'Analyse du BPM, de la tonalité et de la grille',
    serato: 'Analyse du lecteur hors ligne, réanalyse',
    rekordbox: 'Analyze Track, Analysis Lock',
    lecon: '1.3',
    note: 'Analysis Lock protège une grille corrigée contre une nouvelle analyse.',
  },
  {
    notion: 'Repères à déclencher',
    serato: 'Cue points (jusqu’à 8 en Pro)',
    rekordbox: 'Hot Cues (A à P, 16 par morceau)',
    lecon: '2.5',
    
  },
  {
    notion: 'Repères mémoire pour les lecteurs CDJ et XDJ',
    rekordbox: 'Memory Cue (10 par morceau)',
    lecon: '4.6',
    note: 'Serato : pas d’équivalent trouvé.',
  },
  {
    notion: 'Un pad = un repère + une boucle',
    serato: 'Cue Loop (version 5)',
    rekordbox: 'Hot Cue Loop',
    lecon: '3.4',
    
  },
  {
    notion: 'Boucle de N temps',
    serato: 'Autoloop',
    rekordbox: 'Auto Beat Loop (bouton AU)',
    lecon: '3.4',
    
  },
  {
    notion: 'Boucle temporaire tant qu’on maintient',
    serato: 'Loop Roll',
    lecon: '3.4',
    note: 'rekordbox : aucune occurrence dans le manuel 7.3.0.',
  },
  {
    notion: 'Boucles rappelables',
    serato: 'Saved Loops (8 par morceau)',
    rekordbox: 'Boucles sauvegardées (10 par morceau, dans MEMORY CUE)',
    lecon: '3.4',
    
  },
  {
    notion: 'Rangement manuel de la bibliothèque',
    serato: 'Crates, Subcrates',
    rekordbox: 'Playlists, dossiers',
    lecon: '1.3',
    note: 'Crate ↔ playlist.',
  },
  {
    notion: 'Listes à règles',
    serato: 'Smart Crates',
    rekordbox: 'Intelligent Playlists',
    lecon: '4.2',
    note: 'Smart Crates : d’après des mots-clés sur les tags. Intelligent Playlists : règles sur le BPM, la tonalité…',
  },
  {
    notion: 'Notation de la tonalité',
    serato: 'Key display : Camelot, Open Key, Musical Key, Original Tag',
    rekordbox: 'Key display format : Classic, Alphanumeric',
    lecon: '4.1',
    note: 'Le manuel de rekordbox ne dit pas que Alphanumeric suit exactement la notation 1A-12B : à vérifier sur un morceau.',
  },
  {
    notion: 'Étiquettes, notes et couleurs',
    rekordbox: 'My Tag, Rating, Color',
    lecon: '4.2',
    note: 'Serato : tags de couleur de la bibliothèque non vérifiés.',
  },
  {
    notion: 'Enregistrer son mix',
    serato: 'REC (Pro seulement)',
    rekordbox: 'Recording, source Master Out (fichier WAV)',
    lecon: '4.5',
    note: 'Pas d’enregistrement en Practice Mode ni avec du streaming.',
  },
  {
    notion: 'Historique des morceaux joués',
    serato: 'History (export .txt, .csv, .m3u d’après un blog de 2014)',
    rekordbox: 'Histories (copie en playlist, puis export .txt ou .m3u8)',
    lecon: '4.5',
    note: 'Export de Serato à revérifier en version 5.2.',
  },
  {
    notion: 'Export lisible de la collection',
    rekordbox: 'Export Collection in xml format',
    lecon: '4.4',
    note: 'Serato : aucun export de bibliothèque lisible trouvé.',
  },
];
