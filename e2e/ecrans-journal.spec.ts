// Journal, mixes, progrès, réglages et données (spec 008 et 009).
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Premier lancement déjà fait : pose les réglages dans la base avant d’ouvrir l’appli. Attend que Dexie ait créé la
 * base (le serveur de dev est plus lent que la construction), puis quitte la page pour que la navigation suivante
 * recharge vraiment l’appli au lieu de changer seulement l’ancre.
 */
async function profilPret(page: Page) {
  await page.goto('./');
  await page.waitForFunction(
    () =>
      new Promise<boolean>((ok) => {
        const r = indexedDB.open('set');
        r.onerror = () => ok(false);
        r.onsuccess = () => {
          const pret = r.result.objectStoreNames.contains('reglages');
          r.result.close();
          ok(pret);
        };
      }),
  );
  await page.evaluate(
    () =>
      new Promise<void>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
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

/** Données d’exemple : séances, essais et deux mixes, écrits directement dans la base. */
async function donneesExemple(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const t = db.transaction(['seances', 'essais', 'mixes'], 'readwrite');
          const jour = 24 * 3600 * 1000;
          const maintenant = Date.now();
          t.objectStore('seances').put({ id: 1, date: maintenant - 2 * 3600 * 1000, dureeMin: 32, type: 'auto', origine: 'lecon', themes: ['Leçon 2.3', 'Caler le tempo'] });
          t.objectStore('seances').put({ id: 2, date: maintenant - jour, dureeMin: 40, type: 'saisie', origine: 'logiciel', themes: ['calage', 'phrasé'], logiciel: 'rekordbox' });
          t.objectStore('seances').put({ id: 4, date: maintenant - 5 * 3600 * 1000, dureeMin: 16, type: 'auto', origine: 'seance-du-jour', themes: ['Séance du jour de 15 min'] });
          t.objectStore('seances').put({ id: 3, date: maintenant - 9 * jour, dureeMin: 25, type: 'auto', origine: 'exercice', themes: ['Taper les temps'] });
          [41, 33, 29, 22, 24, 15, 11, 8].forEach((v, i) =>
            t.objectStore('essais').put({
              id: i + 1,
              exercice: 'caler',
              niveau: i < 4 ? 'facile' : 'moyen',
              date: maintenant - (8 - i) * jour,
              graine: i,
              dureeS: 60,
              mesures: [],
              verdict: v <= 10 ? 'reussi' : v <= 25 ? 'presque' : 'retravailler',
              principal: v,
            }),
          );
          const notes = { calage: 3, phrase: 3, niveaux: 4, basses: 2, selection: 3, energie: 3 };
          t.objectStore('mixes').put({ id: 1, date: maintenant - 10 * jour, titre: 'Premier essai', dureeMin: 30, logiciel: 'rekordbox', morceaux: '', emplacement: '', notes, aTravailler: '' });
          t.objectStore('mixes').put({
            id: 2,
            date: maintenant - 2 * jour,
            titre: 'Warm-up de vendredi, prise 2',
            dureeMin: 38,
            logiciel: 'rekordbox',
            morceaux: '1. Lagon\n2. Alizé',
            emplacement: 'Musique/Mixes',
            notes: { ...notes, calage: 4, basses: 2, niveaux: 3 },
            aTravailler: '12:40, deux kicks',
          });
          t.oncomplete = () => {
            db.close();
            ok();
          };
        };
      }),
  );
}

/** Ouvre une route de l’appli par un vrai chargement (et non un simple changement d’ancre). */
async function ouvrir(page: Page, route: string) {
  await page.goto('about:blank');
  await page.goto('./#' + route);
}

async function sansDefilementHorizontal(page: Page) {
  const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(large, 'défilement horizontal').toBeLessThanOrEqual(0);
}

test('journal : saisir un entraînement et le retrouver dans le journal', async ({ page }) => {
  await profilPret(page);
  await ouvrir(page, '/journal');
  await page.getByRole('link', { name: 'Ajouter un entraînement' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajouter un entraînement' })).toBeVisible();
  await page.getByLabel('Durée (minutes)').fill('40');
  await page.getByRole('group', { name: 'Logiciel' }).getByText('rekordbox', { exact: true }).click();
  await page.getByRole('button', { name: 'Calage' }).click();
  await page.getByRole('button', { name: 'Phrasé' }).click();
  await expect(page.getByRole('button', { name: 'Calage' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Note (facultative)').fill('Grille de la piste 3 corrigée.');
  await page.getByRole('button', { name: 'Ajouter au journal' }).click();
  await expect(page).toHaveURL(/#\/journal$/);
  await expect(page.getByText(/^rekordbox, 40\smin$/)).toBeVisible();
  await expect(page.getByText(/Aujourd’hui · calage, phrasé/)).toBeVisible();
  await expect(page.getByRole('link', { name: /^Modifier rekordbox, 40\smin/ })).toHaveAttribute('href', /#\/journal\/seance\?id=\d+$/);
  await sansDefilementHorizontal(page);
  // Supprimer puis annuler depuis le message.
  await page.getByRole('button', { name: /^Supprimer rekordbox, 40\smin/ }).click();
  await expect(page.getByText(/^rekordbox, 40\smin$/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByText(/^rekordbox, 40\smin$/)).toBeVisible();
});

test('journal : évaluer un mix et retrouver « À travailler » dans le journal', async ({ page }) => {
  await profilPret(page);
  await ouvrir(page, '/journal/mix');
  await expect(page.getByRole('heading', { level: 1, name: 'Évaluer un mix' })).toBeVisible();
  await page.getByLabel('Titre').fill('Warm-up de vendredi');
  const notes: [string, number][] = [
    ['Calage', 4],
    ['Phrasé', 3],
    ['Niveaux', 4],
    ['Basses et égaliseur', 2],
    ['Sélection et harmonie', 3],
    ['Énergie et déroulé', 4],
  ];
  for (const [critere, n] of notes) {
    // Le bouton radio est masqué derrière sa pastille : on clique la pastille, comme une personne.
    const groupe = page.getByRole('group', { name: critere, exact: true });
    const nom = new RegExp(`^${n} sur 4`);
    await groupe.locator('label', { has: page.getByRole('radio', { name: nom }) }).click();
    await expect(groupe.getByRole('radio', { name: nom })).toBeChecked();
  }
  await expect(page.getByText('À travailler')).toBeVisible();
  await sansDefilementHorizontal(page);
  await page.getByRole('button', { name: 'Enregistrer le mix' }).click();
  await expect(page).toHaveURL(/#\/journal$/);
  await expect(page.getByRole('heading', { name: 'Warm-up de vendredi' })).toBeVisible();
  // Les deux critères les plus bas : basses (2), puis phrasé (3, premier dans l’ordre de la grille).
  await expect(page.getByRole('link', { name: /^leçon 3\.2/ })).toHaveAttribute('href', '#/lecons/3.2');
  await expect(page.getByRole('link', { name: /^leçon 3\.1/ })).toHaveAttribute('href', '#/lecons/3.1');
  await expect(page.getByRole('link', { name: 'Bascule des basses', exact: true })).toHaveAttribute('href', '#/exercice/basses');
  await expect(page.getByRole('link', { name: /Warm-up de vendredi/ }).first()).toBeVisible();
});

test('journal, progrès et mix : données d’exemple, sans défilement horizontal ni violation axe-core', async ({ page }) => {
  await profilPret(page);
  await donneesExemple(page);
  for (const route of ['/journal', '/journal/progres', '/journal/mix/2', '/journal/seance?id=2', '/reglages', '/a-propos']) {
    await ouvrir(page, route);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await sansDefilementHorizontal(page);
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      const axe = await new AxeBuilder({ page }).exclude('[data-sonner-toaster]').analyze();
      expect(axe.violations.map((v) => `${route} (${colorScheme}) : ${v.id} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`)).toEqual([]);
    }
    await page.emulateMedia({ colorScheme: 'light' });
  }
  await ouvrir(page, '/journal');
  await expect(page.getByText(/^Séance du jour, 16\smin$/)).toBeVisible();
  await expect(page.getByText('Séance du jour de 15 min')).toHaveCount(0);
  await ouvrir(page, '/journal/mix/2');
  await expect(page.getByRole('heading', { name: 'Par rapport au mix précédent' })).toBeVisible();
  await expect(page.getByText('En mieux')).toBeVisible();
  await ouvrir(page, '/journal/progres');
  await expect(page.getByText('Record', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: /Caler le tempo/ })).toBeVisible();
});

test('réglages : exporter puis réimporter les données', async ({ page }, info) => {
  await profilPret(page);
  await ouvrir(page, '/reglages#donnees');
  const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter mes données' }).click()]);
  expect(telechargement.suggestedFilename()).toMatch(/^set-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/);
  const chemin = info.outputPath('sauvegarde.json');
  await telechargement.saveAs(chemin);
  await expect(page.getByText(/Dernier export/)).toBeVisible();

  await page.getByLabel('Fichier de sauvegarde à importer').setInputFiles({ name: 'abime.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByRole('alert')).toContainText('n’est pas une sauvegarde de Set');

  await page.getByLabel('Fichier de sauvegarde à importer').setInputFiles(chemin);
  await expect(page.getByText(/Elle contient/)).toBeVisible();
  await page.getByRole('button', { name: 'Remplacer mes données' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remplacer', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Données importées' })).toBeVisible();
});

test('réglages : « Tout effacer » attend le mot « effacer »', async ({ page }) => {
  await profilPret(page);
  await ouvrir(page, '/reglages#donnees');
  const bouton = page.getByRole('button', { name: 'Tout effacer' });
  await expect(bouton).toBeDisabled();
  await page.getByLabel(/Pour confirmer, tapez/).fill('effacer');
  await expect(bouton).toBeEnabled();
});

test('réglages : test de latence avec des taps simulés 40 ms après chaque clic', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-05T10:00:00') });
  await profilPret(page);
  await ouvrir(page, '/reglages#latence');
  await expect(page.getByRole('button', { name: 'Commencer le test' })).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-05T10:10:00'));
  await page.getByRole('button', { name: 'Commencer le test' }).click();
  // Premier clic 600 ms après le départ, puis un toutes les 500 ms : chaque tap tombe 40 ms après.
  await page.clock.runFor(640);
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Space');
    if (i < 15) await page.clock.runFor(500);
  }
  await expect(page.getByRole('status').filter({ hasText: /\+40\sms/ })).toBeVisible();
  await page.clock.resume();
  await page.getByRole('button', { name: 'Enregistrer cette latence' }).click();
  await expect(page.getByText(/Valeur actuelle\s:\s\+40\sms/)).toBeVisible();
});
