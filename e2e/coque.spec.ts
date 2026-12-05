// Coque, premier lancement, affichage et hors ligne (spec 009, AGENTS.md) : sur la construction publiée.
import { expect, test } from '@playwright/test';
import { profilPret, sansDefilementHorizontal, sansViolation } from './commun';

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
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await sansDefilementHorizontal(page, route);
      await sansViolation(page, route);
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

test('en-tête : le logo « gh. » ramène à la page des projets perso', async ({ page }) => {
  await profilPret(page);
  const lien = page.getByRole('banner').getByRole('link', { name: 'Projets perso de Guillaume Harel' });
  await expect(lien).toBeVisible();
  await expect(lien).toHaveAttribute('href', 'https://gharel.github.io/perso/');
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
