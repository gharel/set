// Import d’une collection rekordbox au format XML (spec 007), lue sur l’appareil avec DOMParser : rien n’est envoyé.
//
// Format (docs/LOGICIELS.md § B7) : racine DJ_PLAYLISTS ; PRODUCT (Name, Version, Company) ; COLLECTION de TRACK
// (TrackID, Name, Artist, AverageBpm, Tonality, TotalTime en secondes entières, Location en URI file://…) ;
// PLAYLISTS de NODE (Type 0 = dossier, Type 1 = playlist avec KeyType 0 = TrackID ou 1 = Location, membres
// <TRACK Key="…"/>). Non vérifié sur un export de rekordbox 7.3.0 : le format des valeurs de Tonality ; elles sont donc
// lues dans toutes les notations connues (1A-12B, Open Key, Am, A minor…), et une valeur illisible devient une
// tonalité inconnue, signalée dans les avertissements.

import type { Morceau } from '@/donnees/db';
import { cle, lireTonalite } from './harmonie';
import { cheminDepuisLocation } from './set';
import { fr, guillemets } from './format';

/** Énergie donnée aux morceaux importés : le XML n’en a pas, c’est une note personnelle (milieu de l’échelle 1 à 10). */
export const ENERGIE_PAR_DEFAUT = 5;

export interface MorceauImporte {
  /** TrackID du XML. */
  id: string;
  morceau: Morceau;
  /** Valeur brute de l’attribut Tonality, pour contrôle. */
  tonaliteBrute: string;
}

export interface PlaylistImportee {
  nom: string;
  /** Dossiers parents (sans la racine ROOT), puis le nom de la playlist. */
  chemin: string[];
  /** TrackID des morceaux, dans l’ordre de la playlist. */
  ids: string[];
}

export interface CollectionRekordbox {
  produit: { nom: string; version: string } | null;
  morceaux: MorceauImporte[];
  playlists: PlaylistImportee[];
  /** Remarques sans gravité : tonalité illisible, membre de playlist introuvable… */
  avertissements: string[];
}

export type ResultatImportXml = { ok: true; collection: CollectionRekordbox } | { ok: false; erreur: string };

const echec = (erreur: string): ResultatImportXml => ({ ok: false, erreur: fr(erreur) });

function enfants(parent: Element, nom: string): Element[] {
  return Array.from(parent.children).filter((e) => e.tagName === nom);
}

function nombreXml(valeur: string | null): number {
  if (!valeur) return 0;
  const n = Number(valeur.trim().replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Nom de fichier tiré d’un emplacement, pour un morceau sans titre. */
function nomDeFichier(location: string): string {
  const chemin = cheminDepuisLocation(location);
  const nom = chemin.split(/[\\/]/).pop() ?? '';
  return nom.replace(/\.[^.]+$/, '');
}

/** Lit le texte d’un fichier XML exporté par rekordbox (« File > Export Collection in xml format »). */
export function lireXmlRekordbox(texte: string): ResultatImportXml {
  if (!texte.trim()) return echec('Le fichier est vide.');
  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(texte, 'application/xml');
  } catch {
    return echec('Ce fichier n’est pas un XML lisible.');
  }
  if (doc.getElementsByTagName('parsererror').length > 0) {
    return echec('Ce fichier n’est pas un XML lisible : il est peut-être abîmé ou ce n’est pas un export de rekordbox.');
  }
  const racine = doc.documentElement;
  if (!racine || racine.tagName !== 'DJ_PLAYLISTS') {
    return echec('Ce fichier n’est pas une collection rekordbox : la balise DJ_PLAYLISTS manque. Dans rekordbox, utilisez « File > Export Collection in xml format ».');
  }
  const collection = enfants(racine, 'COLLECTION')[0];
  if (!collection) return echec('Ce fichier rekordbox ne contient pas de collection (balise COLLECTION absente).');

  const avertissements: string[] = [];
  const produitXml = enfants(racine, 'PRODUCT')[0];
  const produit = produitXml ? { nom: produitXml.getAttribute('Name') ?? '', version: produitXml.getAttribute('Version') ?? '' } : null;

  const morceaux: MorceauImporte[] = [];
  const parLocation = new Map<string, string>();
  const ids = new Set<string>();
  enfants(collection, 'TRACK').forEach((piste, index) => {
    const location = piste.getAttribute('Location') ?? '';
    let id = piste.getAttribute('TrackID') ?? '';
    if (!id || ids.has(id)) id = `sans-id-${index + 1}`;
    ids.add(id);
    const tonaliteBrute = (piste.getAttribute('Tonality') ?? '').trim();
    const tonalite = lireTonalite(tonaliteBrute);
    const titre = (piste.getAttribute('Name') ?? '').trim() || nomDeFichier(location) || 'Sans titre';
    if (tonaliteBrute && !tonalite) avertissements.push(fr(`Tonalité illisible pour ${guillemets(titre)} : ${guillemets(tonaliteBrute)}.`));
    const morceau: Morceau = {
      titre,
      artiste: (piste.getAttribute('Artist') ?? '').trim(),
      bpm: Math.round(nombreXml(piste.getAttribute('AverageBpm')) * 100) / 100,
      tonalite: tonalite ? cle(tonalite) : '',
      energie: ENERGIE_PAR_DEFAUT,
      dureeS: Math.round(nombreXml(piste.getAttribute('TotalTime'))),
    };
    if (location) {
      morceau.emplacement = location;
      parLocation.set(location, id);
    }
    morceaux.push({ id, morceau, tonaliteBrute });
  });
  if (!morceaux.length) return echec('Ce fichier rekordbox ne contient aucun morceau.');

  const playlists: PlaylistImportee[] = [];
  const parcourir = (noeud: Element, chemin: string[]) => {
    for (const enfant of enfants(noeud, 'NODE')) {
      const nom = enfant.getAttribute('Name') ?? '';
      const type = enfant.getAttribute('Type');
      if (type === '1') {
        const parLocationCle = enfant.getAttribute('KeyType') === '1';
        const membres: string[] = [];
        for (const membre of enfants(enfant, 'TRACK')) {
          const cleMembre = membre.getAttribute('Key') ?? '';
          const id = parLocationCle ? parLocation.get(cleMembre) : ids.has(cleMembre) ? cleMembre : undefined;
          if (id) membres.push(id);
          else avertissements.push(fr(`Un morceau de la playlist ${guillemets(nom)} est absent de la collection.`));
        }
        playlists.push({ nom, chemin: [...chemin, nom], ids: membres });
      } else {
        // Dossier (Type 0) ; la racine « ROOT » n’apparaît pas dans les chemins.
        parcourir(enfant, nom === 'ROOT' && chemin.length === 0 ? chemin : [...chemin, nom]);
      }
    }
  };
  const blocPlaylists = enfants(racine, 'PLAYLISTS')[0];
  if (blocPlaylists) parcourir(blocPlaylists, []);

  return { ok: true, collection: { produit, morceaux, playlists, avertissements } };
}

/** Morceaux d’une playlist, dans son ordre. */
export function morceauxDePlaylist(collection: CollectionRekordbox, playlist: PlaylistImportee): Morceau[] {
  const parId = new Map(collection.morceaux.map((m) => [m.id, m.morceau]));
  return playlist.ids.map((id) => parId.get(id)).filter((m): m is Morceau => m !== undefined);
}
