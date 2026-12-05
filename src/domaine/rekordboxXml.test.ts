import { describe, expect, it } from 'vitest';
import { ESPACE_INSECABLE as NB } from './format';
import { ENERGIE_PAR_DEFAUT, lireXmlRekordbox, morceauxDePlaylist, type CollectionRekordbox } from './rekordboxXml';
import { exporterM3u8 } from './set';

// Collection fictive écrite à la main sur le modèle de docs/LOGICIELS.md § B7 (morceaux inventés).
const XML = `<?xml version="1.0" encoding="UTF-8"?>
<DJ_PLAYLISTS Version="1.0.0">
  <PRODUCT Name="rekordbox" Version="7.3.0" Company="AlphaTheta"/>
  <COLLECTION Entries="7">
    <TRACK TrackID="11" Name="Aube" Artist="Collectif Fictif" AverageBpm="122.00" Tonality="Am" TotalTime="372"
      Location="file://localhost/C:/Musique/House/Aube.mp3"/>
    <TRACK TrackID="12" Name="Béton" Artist="Duo Imaginaire" AverageBpm="124.50" Tonality="8A" TotalTime="301"
      Location="file://localhost/C:/Musique/House/B%C3%A9ton%20(mix).mp3"/>
    <TRACK TrackID="13" Name="Cendre" Artist="Collectif Fictif" AverageBpm="126.00" Tonality="F#m" TotalTime="288"
      Location="file://localhost/Users/dj/Music/Cendre.wav"/>
    <TRACK TrackID="14" Name="Dune" Artist="" AverageBpm="125.00" Tonality="1d" TotalTime="0"/>
    <TRACK TrackID="15" Name="" Artist="Inconnu" AverageBpm="" Tonality="zz9" TotalTime="245"
      Location="file://localhost/C:/Musique/Sans%20nom.aiff"/>
    <TRACK TrackID="16" Name="Écho" Artist="Duo Imaginaire" AverageBpm="128" Tonality="" TotalTime="310"/>
    <TRACK TrackID="17" Name="Fer" Artist="Duo Imaginaire" AverageBpm="127,00" Tonality="Ebm" TotalTime="299"/>
  </COLLECTION>
  <PLAYLISTS>
    <NODE Type="0" Name="ROOT" Count="2">
      <NODE Type="0" Name="Soirées" Count="1">
        <NODE Type="1" Name="Samedi" KeyType="0" Entries="4">
          <TRACK Key="12"/>
          <TRACK Key="11"/>
          <TRACK Key="99"/>
          <TRACK Key="13"/>
        </NODE>
      </NODE>
      <NODE Type="1" Name="Par emplacement" KeyType="1" Entries="2">
        <TRACK Key="file://localhost/Users/dj/Music/Cendre.wav"/>
        <TRACK Key="file://localhost/C:/Musique/House/Aube.mp3"/>
      </NODE>
    </NODE>
  </PLAYLISTS>
</DJ_PLAYLISTS>`;

function lire(texte: string): CollectionRekordbox {
  const r = lireXmlRekordbox(texte);
  if (!r.ok) throw new Error(r.erreur);
  return r.collection;
}

describe('import XML rekordbox', () => {
  const collection = lire(XML);

  it('lit le produit et les morceaux', () => {
    expect(collection.produit).toEqual({ nom: 'rekordbox', version: '7.3.0' });
    expect(collection.morceaux.map((x) => x.id)).toEqual(['11', '12', '13', '14', '15', '16', '17']);
    expect(collection.morceaux[1]).toEqual({
      id: '12',
      tonaliteBrute: '8A',
      morceau: {
        titre: 'Béton',
        artiste: 'Duo Imaginaire',
        bpm: 124.5,
        tonalite: '8A',
        energie: ENERGIE_PAR_DEFAUT,
        dureeS: 301,
        emplacement: 'file://localhost/C:/Musique/House/B%C3%A9ton%20(mix).mp3',
      },
    });
    expect(collection.morceaux[3].morceau.emplacement).toBeUndefined();
    expect(collection.morceaux[6].morceau.bpm).toBe(127);
  });

  it('convertit les tonalités de toutes les notations en 1A-12B', () => {
    expect(collection.morceaux.map((x) => x.morceau.tonalite)).toEqual(['8A', '8A', '11A', '8B', '', '', '2A']);
  });

  it('nomme un morceau sans titre d’après son fichier et signale une tonalité illisible', () => {
    expect(collection.morceaux[4].morceau).toMatchObject({ titre: 'Sans nom', bpm: 0, dureeS: 245 });
    expect(collection.avertissements).toContain(`Tonalité illisible pour «${NB}Sans nom${NB}»${NB}: «${NB}zz9${NB}».`);
  });

  it('lit les playlists par TrackID (KeyType 0) et par emplacement (KeyType 1), sans la racine', () => {
    expect(collection.playlists).toEqual([
      { nom: 'Samedi', chemin: ['Soirées', 'Samedi'], ids: ['12', '11', '13'] },
      { nom: 'Par emplacement', chemin: ['Par emplacement'], ids: ['13', '11'] },
    ]);
    expect(collection.avertissements).toContain(`Un morceau de la playlist «${NB}Samedi${NB}» est absent de la collection.`);
    expect(morceauxDePlaylist(collection, collection.playlists[0]).map((x) => x.titre)).toEqual(['Béton', 'Aube', 'Cendre']);
  });

  it('export M3U8 : chemins repris du XML, en UTF-8', () => {
    const m3u8 = exporterM3u8(morceauxDePlaylist(collection, collection.playlists[0]));
    expect(m3u8).toBe(
      [
        '#EXTM3U',
        '#EXTINF:301,Duo Imaginaire - Béton',
        'C:\\Musique\\House\\Béton (mix).mp3',
        '#EXTINF:372,Collectif Fictif - Aube',
        'C:\\Musique\\House\\Aube.mp3',
        '#EXTINF:288,Collectif Fictif - Cendre',
        '/Users/dj/Music/Cendre.wav',
        '',
      ].join('\n'),
    );
    const octets = new TextEncoder().encode(m3u8);
    expect(new TextDecoder('utf-8', { fatal: true }).decode(octets)).toBe(m3u8);
    expect(octets[0]).toBe(0x23);
  });

  it('donne des identifiants uniques aux morceaux sans TrackID ou en double', () => {
    const c = lire('<DJ_PLAYLISTS><COLLECTION><TRACK Name="A"/><TRACK TrackID="1" Name="B"/><TRACK TrackID="1" Name="C"/></COLLECTION></DJ_PLAYLISTS>');
    expect(c.morceaux.map((x) => x.id)).toEqual(['sans-id-1', '1', 'sans-id-3']);
    expect(c.produit).toBeNull();
    expect(c.playlists).toEqual([]);
  });
});

describe('fichier invalide → message clair', () => {
  const erreur = (texte: string) => {
    const r = lireXmlRekordbox(texte);
    return r.ok ? null : r.erreur;
  };

  it('refuse un fichier vide, abîmé ou qui n’est pas une collection rekordbox', () => {
    expect(erreur('  ')).toBe('Le fichier est vide.');
    expect(erreur('<DJ_PLAYLISTS><COLLECTION>')).toMatch(/^Ce fichier n’est pas un XML lisible/);
    expect(erreur('{"morceaux": []}')).toMatch(/^Ce fichier n’est pas un XML lisible/);
    expect(erreur('<?xml version="1.0"?><plist><dict/></plist>')).toBe(
      `Ce fichier n’est pas une collection rekordbox${NB}: la balise DJ_PLAYLISTS manque. Dans rekordbox, utilisez «${NB}File > Export Collection in xml format${NB}».`,
    );
    expect(erreur('<DJ_PLAYLISTS><PLAYLISTS/></DJ_PLAYLISTS>')).toMatch(/COLLECTION absente/);
    expect(erreur('<DJ_PLAYLISTS><COLLECTION Entries="0"/></DJ_PLAYLISTS>')).toBe('Ce fichier rekordbox ne contient aucun morceau.');
  });
});
