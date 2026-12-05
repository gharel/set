// Coque, premier lancement, affichage et hors ligne (spec 009, AGENTS.md) : sur la construction publiée.
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  '/',
  '/lecons',
  '/lecons/1.1',
  '/lecons/3.2',
  '/platines',
  '/outils',
  '/outils/roue',
  '/outils/tempo',
  '/outils/compteur',
  '/outils/set',
  '/outils/correspondances',
  '/outils/raccourcis',
  '/outils/lexique',
  '/journal',
  '/journal/seance',
  '/journal/mix',
  '/journal/progres',
  '/reglages',
  '/a-propos',
  '/piste/7',
];

/** Premier lancement déjà fait : pose les réglages dans la base avant d’ouvrir l’appli. */
async function profilPret(page: Page) {
  await page.goto('./');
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

async function sansDefilementHorizontal(page: Page) {
  const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(large, 'défilement horizontal').toBeLessThanOrEqual(0);
}

test('premier lancement : « Passer » partout mène à la leçon 1.1', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Votre logiciel' })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Passer' }).click();
  await expect(page.getByText('Leçon 1.1', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer la leçon 1.1' }).click();
  await expect(page).toHaveURL(/#\/lecons\/1\.1$/);
});

test('premier lancement : « je cale avec Sync » conseille la leçon 2.3', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /rekordbox/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Passer' }).click();
  await page.getByRole('button', { name: /Je cale avec Sync/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('button', { name: 'Commencer la leçon 2.3' })).toBeVisible();
});

for (const mode of ['light', 'dark'] as const) {
  test(`chaque écran, thème ${mode} : pas de défilement horizontal, aucune violation axe-core`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode });
    await profilPret(page);
    for (const route of ROUTES) {
      await page.goto('./#' + route);
      await expect(page.locator('main h1, [role="main"] h1, h1').first()).toBeVisible();
      await sansDefilementHorizontal(page);
      const axe = await new AxeBuilder({ page }).exclude('[data-sonner-toaster]').analyze();
      expect(axe.violations.map((v) => `${route} : ${v.id} (${v.nodes.length})`)).toEqual([]);
    }
  });
}

test('bouton de thème : trois états gardés sous skazy-outils:theme', async ({ page }) => {
  await profilPret(page);
  await page.goto('./#/outils');
  const bouton = page.locator('#bouton-theme');
  await bouton.click();
  expect(await page.evaluate(() => localStorage.getItem('skazy-outils:theme'))).toBe('"light"');
  await bouton.click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await bouton.click();
  expect(await page.evaluate(() => localStorage.getItem('skazy-outils:theme'))).toBeNull();
});

test.describe('hors ligne', () => {
  test.use({ serviceWorkers: 'allow' });
  test('après la première visite, l’appli s’ouvre réseau coupé', async ({ page, context }) => {
    await page.goto('./');
    await page.evaluate(async () => {
      const r = await navigator.serviceWorker.ready;
      return r.active?.state;
    });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 }).catch(() => page.reload());
    await context.setOffline(true);
    // Rechargement complet réseau coupé : seul le service worker peut servir la page.
    await page.reload();
    await page.goto('./#/outils');
    await expect(page.getByRole('heading', { name: 'Outils' })).toBeVisible();
    await context.setOffline(false);
  });
});
