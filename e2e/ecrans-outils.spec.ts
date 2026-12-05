// Outils (spec 005, 006, 007) : roue, calculateur, compteur, préparer un set, correspondances, lexique.
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Premier lancement déjà fait : pose les réglages dans la base, puis recharge l’appli. */
async function profilPret(page: Page) {
  await page.goto('./');
  // La base est créée par l’appli à son ouverture : on attend le premier lancement avant d’y écrire.
  await expect(page.getByRole('heading', { name: 'Votre logiciel' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
          if (!db.objectStoreNames.contains('reglages')) {
            db.close();
            return ok();
          }
          const t = db.transaction('reglages', 'readwrite');
          t.objectStore('reglages').put({ id: 'reglages', premierLancementFait: true, logiciel: 'rekordbox', materiel: 'sans', depart: 'jamais' });
          t.oncomplete = () => {
            db.close();
            ok();
          };
        };
      }),
  );
}

/** Un set de six morceaux, posé directement dans la base ; renvoie son identifiant. */
async function poserSet(page: Page): Promise<number> {
  const set = {
    nom: 'Vendredi au Lagon',
    modifieLe: Date.now(),
    courbe: 'montee',
    morceaux: [
      { titre: 'Lagon', artiste: 'Essai', bpm: 122, tonalite: '8A', energie: 4, dureeS: 372 },
      { titre: 'Alizé', artiste: 'Essai', bpm: 123, tonalite: '9A', energie: 5, dureeS: 400 },
      { titre: 'Corail', artiste: 'Essai', bpm: 124, tonalite: '9B', energie: 6, dureeS: 355 },
      { titre: 'Récif', artiste: 'Essai', bpm: 126, tonalite: '3A', energie: 8, dureeS: 390 },
      { titre: 'Mangrove', artiste: 'Essai', bpm: 125, tonalite: '10A', energie: 7, dureeS: 365 },
      { titre: 'Atoll', artiste: 'Essai', bpm: 127, tonalite: '11A', energie: 9, dureeS: 420 },
    ],
  };
  return page.evaluate(
    (set) =>
      new Promise<number>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const t = r.result.transaction('sets', 'readwrite');
          const ajout = t.objectStore('sets').add(set);
          t.oncomplete = () => {
            r.result.close();
            ok(Number(ajout.result));
          };
          t.onerror = () => ko(t.error);
        };
      }),
    set,
  );
}

async function ouvrir(page: Page, route: string) {
  await profilPret(page);
  await page.goto('./#' + route);
  await page.reload();
  await expect(page.locator('h1').first()).toBeVisible();
}

async function sansDefilementHorizontal(page: Page) {
  const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(large, 'défilement horizontal').toBeLessThanOrEqual(0);
}

async function sansViolation(page: Page) {
  const axe = await new AxeBuilder({ page }).exclude('[data-sonner-toaster]').analyze();
  expect(axe.violations.map((v) => `${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`)).toEqual([]);
}

const XML_REKORDBOX = `<?xml version="1.0" encoding="UTF-8"?>
<DJ_PLAYLISTS Version="1.0.0">
  <PRODUCT Name="rekordbox" Version="7.3.0" Company="AlphaTheta"/>
  <COLLECTION Entries="3">
    <TRACK TrackID="1" Name="Mangrove" Artist="Essai" AverageBpm="125.00" Tonality="2A" TotalTime="372" Location="file://localhost/C:/Musique/Mangrove.mp3"/>
    <TRACK TrackID="2" Name="Alizé" Artist="Essai" AverageBpm="123.00" Tonality="Em" TotalTime="400" Location="file://localhost/C:/Musique/Aliz%C3%A9.mp3"/>
    <TRACK TrackID="3" Name="Lagune" Artist="Essai" AverageBpm="122.00" Tonality="8A" TotalTime="350" Location="file://localhost/C:/Musique/Lagune.mp3"/>
  </COLLECTION>
  <PLAYLISTS>
    <NODE Type="0" Name="ROOT" Count="1">
      <NODE Name="Vendredi" Type="1" KeyType="0" Entries="2">
        <TRACK Key="2"/>
        <TRACK Key="1"/>
      </NODE>
    </NODE>
  </PLAYLISTS>
</DJ_PLAYLISTS>`;

test('roue : une case choisie allume ses compatibles, dans la notation choisie', async ({ page }) => {
  await ouvrir(page, '/outils/roue');
  await expect(page.getByRole('heading', { level: 1, name: 'Roue harmonique' })).toBeVisible();
  await page.getByRole('button', { name: /^9A, mi mineur/ }).click();
  await expect(page.getByRole('button', { name: /^9A, mi mineur/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: /9A · mi mineur/ })).toBeVisible();
  const compatibles = page.getByRole('list', { name: 'Tonalités compatibles' });
  await expect(compatibles).toContainText(/8A, 10A · voisines/);
  await expect(compatibles).toContainText(/9B · sol majeur, relative/);
  await expect(page.getByRole('button', { name: /^10A, si mineur, compatible/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^3A, si♭ mineur, compatible/ })).toHaveCount(0);

  // Au clavier : flèche droite = numéro suivant.
  await page.getByRole('button', { name: /^9A, mi mineur/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: /^10A, si mineur/ })).toHaveAttribute('aria-pressed', 'true');

  // Notation Open Key : 10A s’écrit 3m.
  await page.getByRole('radio', { name: 'Open Key' }).click();
  await expect(page.getByRole('button', { name: /^3m, si mineur/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('radio', { name: '1A-12B' }).click();

  // Deux morceaux.
  await page.getByLabel('Tonalité', { exact: true }).first().fill('8A');
  await page.getByLabel('Tonalité', { exact: true }).nth(1).fill('3A');
  await expect(page.getByText('Incompatible', { exact: true })).toBeVisible();
  await page.getByLabel('Tonalité', { exact: true }).nth(1).fill('Am');
  await expect(page.getByText(/8A → 8A\s:\smême case de la roue/)).toBeVisible();
  await sansDefilementHorizontal(page);
  await sansViolation(page);
});

test('calculateur de tempo : 124 → 128 = +3,23 %, 120 → 132 hors de ±8 %', async ({ page }) => {
  await ouvrir(page, '/outils/tempo');
  await page.getByLabel('BPM de départ').fill('124');
  await page.getByLabel('BPM visé').fill('128');
  await expect(page.getByText(/^\+3,23\s%$/)).toBeVisible();
  await expect(page.getByText(/^Dans ±8\s%$/)).toBeVisible();
  await page.getByLabel('BPM de départ').fill('120');
  await page.getByLabel('BPM visé').fill('132');
  await expect(page.getByText(/^\+10,00\s%$/)).toBeVisible();
  await expect(page.getByText(/^Hors de ±8\s%$/)).toBeVisible();
  await page.getByLabel('Tonalité (facultatif)').fill('8A');
  await expect(page.getByText(/Sans key lock, 8A sonne au plus près de/)).toBeVisible();
  await page.getByLabel('BPM de départ').fill('87');
  await page.getByLabel('BPM visé').fill('174');
  await expect(page.getByText(/^\+100,00\s%$/)).toBeVisible();
  await page.getByLabel('BPM visé').fill('172');
  await expect(page.getByText(/Au double, 87\sBPM se compte comme 174\sBPM/)).toBeVisible();
  await sansDefilementHorizontal(page);
});

test('compteur : tap tempo à la barre d’espace, puis temps, mesure et phrase', async ({ page }) => {
  await ouvrir(page, '/outils/compteur');
  await page.locator('h1').click();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Space');
    await page.waitForTimeout(500);
  }
  await expect(page.getByText(/^1[01]\d,\d\d\sBPM$|^12\d,\d\d\sBPM$|^13\d,\d\d\sBPM$/)).toBeVisible();
  await expect(page.getByText(/^Temps \d sur 4$/)).toBeVisible();
  await expect(page.getByText(/^Mesure \d sur 8$/)).toBeVisible();
  await page.getByRole('button', { name: 'Remettre à zéro' }).click();
  await expect(page.getByText(/au moins 4\sfois/)).toBeVisible();
  await sansDefilementHorizontal(page);
});

test('préparer un set : morceaux, enchaînements, ordre proposé, import rekordbox, export', async ({ page }) => {
  await ouvrir(page, '/outils/set');
  await page.getByRole('button', { name: 'Nouveau set' }).click();
  await expect(page).toHaveURL(/#\/outils\/set\/\d+$/);
  await expect(page.getByRole('heading', { level: 1, name: /^Set du / })).toBeVisible();

  const morceaux = [
    { titre: 'Lagon', bpm: '124', cle: '8A', energie: '4' },
    { titre: 'Corail', bpm: '128', cle: '3A', energie: '8' },
    { titre: 'Récif', bpm: '125', cle: 'mi mineur', energie: '5' },
  ];
  for (const m of morceaux) {
    await page.getByRole('button', { name: 'Ajouter un morceau' }).click();
    const dialogue = page.getByRole('dialog', { name: 'Ajouter un morceau' });
    await dialogue.getByLabel('Titre').fill(m.titre);
    await dialogue.getByLabel('BPM').fill(m.bpm);
    await dialogue.getByLabel('Tonalité').fill(m.cle);
    await dialogue.getByLabel('Énergie, de 1 à 10').fill(m.energie);
    await dialogue.getByLabel('Durée (facultatif)').fill('6:00');
    await dialogue.getByRole('button', { name: 'Ajouter le morceau' }).click();
    await expect(dialogue).toBeHidden();
  }
  const liste = page.locator('ol').filter({ has: page.getByRole('button', { name: /^Déplacer/ }) });
  await expect(liste.getByRole('button', { name: /^Déplacer/ })).toHaveCount(3);
  await expect(liste.getByText('Risqué', { exact: true }).first()).toBeVisible();
  await expect(liste).toContainText(/8A → 3A\s:\stonalités incompatibles/);
  await expect(page.getByText(/3\smorceaux · 18\smin/).first()).toBeVisible();

  // Ordre proposé, puis gardé.
  await page.getByRole('button', { name: 'Proposer un ordre' }).click();
  const proposition = page.getByRole('region', { name: 'Ordre proposé' });
  await expect(proposition).toContainText(/Enchaînements faciles/);
  const titresProposes = await proposition.locator('ol li [data-titre]').allTextContents();
  expect(titresProposes).toHaveLength(3);
  await proposition.getByRole('button', { name: 'Garder cet ordre' }).click();
  await expect(proposition).toBeHidden();
  await expect(liste.locator('li [data-titre]')).toHaveText(titresProposes);

  // Monter et descendre au bouton.
  const premier = titresProposes[0];
  // Écran étroit : les actions passent par un menu ; écran large : un bouton par action.
  const menu = liste.getByRole('button', { name: new RegExp(`^Actions pour «.${premier}.»$`) });
  if (await menu.isVisible()) {
    await menu.click();
    await page.getByRole('menuitem', { name: 'Descendre' }).click();
  } else {
    await liste.getByRole('button', { name: new RegExp(`^Descendre «.${premier}.»$`) }).click();
  }
  await expect(liste.locator('li [data-titre]').nth(1)).toHaveText(premier);

  // Import d’un XML rekordbox : fichier invalide, puis une playlist.
  await page.getByRole('button', { name: 'Importer (XML)' }).click();
  const dialogue = page.getByRole('dialog', { name: 'Importer depuis rekordbox' });
  await dialogue.getByLabel('Fichier XML exporté par rekordbox').setInputFiles({ name: 'faux.xml', mimeType: 'text/xml', buffer: Buffer.from('pas du xml') });
  await expect(dialogue.getByRole('alert')).toContainText(/XML lisible/);
  await dialogue
    .getByLabel('Fichier XML exporté par rekordbox')
    .setInputFiles({ name: 'collection.xml', mimeType: 'text/xml', buffer: Buffer.from(XML_REKORDBOX, 'utf-8') });
  await expect(dialogue.getByLabel('Morceaux à ajouter')).toHaveValue('0');
  await expect(dialogue).toContainText(/2\smorceaux seront ajoutés/);
  await dialogue.getByRole('button', { name: /^Ajouter 2\smorceaux$/ }).click();
  await expect(dialogue).toBeHidden();
  await expect(liste.getByRole('button', { name: /^Déplacer/ })).toHaveCount(5);
  await expect(liste.locator('li [data-titre]').nth(3)).toHaveText('Alizé');
  await expect(liste.locator('li [data-titre]').nth(4)).toHaveText('Mangrove');
  await expect(page.getByText(/omet 3\smorceaux sans emplacement/)).toBeVisible();

  // Export texte.
  const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Texte (.txt)' }).click()]);
  expect(telechargement.suggestedFilename()).toMatch(/^set-du-.*\.txt$/);
  const texte = await readFile(await telechargement.path(), 'utf-8');
  expect(texte).toContain('4. Essai, Alizé (123, 9A)');
  const [m3u] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Playlist (.m3u8)' }).click()]);
  expect(await readFile(await m3u.path(), 'utf-8')).toContain('C:\\Musique\\Alizé.mp3');

  await sansDefilementHorizontal(page);
  await sansViolation(page);

  // Le set apparaît dans la liste.
  await page.getByRole('link', { name: 'Vos sets' }).click();
  await expect(page.getByRole('link', { name: /Set du .*5\smorceaux/ })).toBeVisible();
});

test('correspondances : « master tempo » mène à Keylock ; lexique cherchable', async ({ page }) => {
  await ouvrir(page, '/outils/correspondances');
  await page.getByLabel('Chercher un terme').fill('master tempo');
  await expect(page.getByText('Keylock', { exact: true })).toBeVisible();
  await expect(page.getByText(/^\d+\scorrespondances? sur \d+$/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leçon 2.6' })).toHaveAttribute('href', '#/lecons/2.6');
  await page.getByLabel('Chercher un terme').fill('keylock');
  await expect(page.getByText(/^1\scorrespondance sur \d+$/)).toBeVisible();
  await page.getByLabel('Chercher un terme').fill('xyzzy');
  await expect(page.getByText('Aucune correspondance pour cette recherche.')).toBeVisible();
  await sansDefilementHorizontal(page);

  await page.goto('./#/outils/lexique');
  await page.getByLabel('Chercher un mot').fill('phrase');
  await expect(page.getByText('Phrase', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leçon 1.5' }).first()).toBeVisible();
  await sansDefilementHorizontal(page);

  await page.goto('./#/outils/raccourcis');
  await expect(page.getByRole('heading', { name: /Lecture \/ pause/ })).toBeVisible();
  await sansDefilementHorizontal(page);
});

const ECRANS_OUTILS: [string, RegExp][] = [
  ['/outils/roue', /^Roue harmonique$/],
  ['/outils/tempo', /^Calculateur de tempo$/],
  ['/outils/compteur', /^Compteur de temps et de phrases$/],
  ['/outils/set', /^Préparer un set$/],
  ['/outils/correspondances', /^Correspondances Serato DJ et rekordbox$/],
  ['/outils/raccourcis', /^Raccourcis clavier$/],
  ['/outils/lexique', /^Lexique$/],
];

for (const schema of ['light', 'dark'] as const) {
  test(`outils en mode ${schema === 'dark' ? 'sombre' : 'clair'} : un seul titre, pas de défilement horizontal, axe sans violation`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    await profilPret(page);
    const id = await poserSet(page);
    await page.goto('./#/outils');
    await page.reload();
    for (const [route, titre] of [...ECRANS_OUTILS, [`/outils/set/${id}`, /^Vendredi au Lagon$/] as [string, RegExp]]) {
      await page.goto('./#' + route);
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
      await sansDefilementHorizontal(page);
      await sansViolation(page);
    }
  });
}
