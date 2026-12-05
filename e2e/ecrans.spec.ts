// Écrans du parcours, des outils, du journal et des réglages (specs 001, 005 à 009) : sur la construction publiée.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** Bonnes réponses du quiz d’une leçon, relues dans son fichier de contenu (dans l’ordre des questions). */
function bonnesReponses(fichier: string): number[][] {
  const texte = readFileSync(new URL(`../src/contenu/lecons/${fichier}.ts`, import.meta.url), 'utf-8');
  const quiz = texte.slice(texte.indexOf('quiz:'), texte.indexOf('erreurs:'));
  return [...quiz.matchAll(/bonnes: \[([\d, ]*)\]/g)].map((m) => m[1].split(',').map((n) => Number(n.trim())));
}

/**
 * Premier lancement déjà fait : attend que l’appli ait créé sa base (écran « Votre logiciel »), y pose les réglages,
 * puis recharge pour que l’appli les lise.
 */
async function profilPret(page: Page, logiciel = 'rekordbox') {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Votre logiciel' })).toBeVisible();
  await page.evaluate(
    (logiciel) =>
      new Promise<void>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const t = db.transaction('reglages', 'readwrite');
          t.objectStore('reglages').put({ id: 'reglages', premierLancementFait: true, logiciel, materiel: 'sans', depart: 'jamais' });
          t.oncomplete = () => {
            db.close();
            ok();
          };
          t.onerror = () => ko(t.error);
        };
      }),
    logiciel,
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Parcours' })).toBeVisible();
}

async function sansDefilementHorizontal(page: Page) {
  const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(large, 'défilement horizontal').toBeLessThanOrEqual(0);
}

test.describe('leçons', () => {
  test('fiche leçon : onglet du logiciel, étape cochée, exercice lié', async ({ page }) => {
    await profilPret(page, 'rekordbox');
    await page.goto('./#/lecons/2.3');
    await expect(page.getByRole('heading', { level: 1, name: /2\.3 Caler à l’oreille/ })).toBeVisible();
    // Profil rekordbox : son onglet s’ouvre d’abord, et il vient en premier.
    const onglets = page.getByRole('tablist', { name: 'Logiciel' }).getByRole('tab');
    await expect(onglets.first()).toHaveText('Dans rekordbox');
    await expect(onglets.first()).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: 'Dans Serato DJ' }).click();
    await expect(page.getByRole('tab', { name: 'Dans Serato DJ' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText(/Serato DJ Pro 5\.2\.0 · vérifié le/)).toBeVisible();

    const etape = page.getByRole('tabpanel').getByRole('checkbox').first();
    await etape.click();
    await expect(etape).toBeChecked();
    // L’étape cochée est gardée : elle l’est encore après un rechargement.
    await page.reload();
    await page.getByRole('tab', { name: 'Dans Serato DJ' }).click();
    await expect(page.getByRole('tabpanel').getByRole('checkbox').first()).toBeChecked();

    const lien = page.getByRole('link', { name: /S’entraîner : Caler le tempo/ });
    await expect(lien).toHaveAttribute('href', '#/exercice/caler?niveau=moyen');
    await expect(page.getByRole('link', { name: /S’entraîner : Qui va plus vite/ })).toHaveAttribute('href', '#/exercice/plus-vite?niveau=facile');
    await sansDefilementHorizontal(page);
  });

  test('fiche leçon : quiz réussi, la leçon passe « Faite »', async ({ page }) => {
    await profilPret(page);
    await page.goto('./#/lecons/2.4');
    await expect(page.getByRole('heading', { level: 1, name: /2\.4/ })).toBeVisible();
    const avancement = page.getByRole('region', { name: 'Votre avancement' });
    await expect(avancement.getByText('Commencée', { exact: true })).toBeVisible();

    const quiz = bonnesReponses('2-4');
    const questions = page.getByRole('region', { name: 'Quiz' }).locator('fieldset');
    await expect(questions).toHaveCount(quiz.length);
    for (const [i, bonnes] of quiz.entries()) {
      const fieldset = questions.nth(i);
      // Une mauvaise réponse d’abord à la première question : correction, puis « Réessayer ».
      if (i === 0) {
        const fausse = [0, 1, 2].find((j) => !bonnes.includes(j)) ?? 0;
        await fieldset.locator('input').nth(fausse).check();
        await fieldset.getByRole('button', { name: 'Vérifier' }).click();
        await expect(fieldset.getByText('Pas tout à fait.')).toBeVisible();
        await fieldset.getByRole('button', { name: 'Réessayer' }).click();
      }
      for (const j of bonnes) await fieldset.locator('input').nth(j).check();
      await fieldset.getByRole('button', { name: 'Vérifier' }).click();
      await expect(fieldset.getByText('Juste.', { exact: true })).toBeVisible();
    }
    await expect(page.getByText('Quiz réussi : toutes les réponses sont justes.').first()).toBeVisible();
    await expect(avancement.getByText('Faite', { exact: true })).toBeVisible();

    // L’état se lit aussi dans la liste des leçons.
    await page.goto('./#/lecons');
    await expect(page.getByRole('link', { name: /Faite.*2\.4 Vérifier/ })).toBeVisible();
    await page.goto('./#/lecons/2.4');
    await page.getByRole('button', { name: 'Remettre à faire' }).click();
    await expect(avancement.getByText('Commencée', { exact: true })).toBeVisible();
  });

  test('parcours : reprendre et séance du jour suivie pas à pas', async ({ page }) => {
    await profilPret(page);
    await page.goto('./#/');
    await expect(page.getByRole('heading', { level: 1, name: 'Parcours' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Commencer la leçon' })).toHaveAttribute('href', '#/lecons/1.1');
    await page.getByRole('radio', { name: /15/ }).click();
    const seance = page.getByRole('region', { name: 'Séance du jour' });
    await expect(seance.locator('ol > li')).toHaveCount(3);
    await seance.getByRole('button', { name: 'Démarrer la séance' }).click();
    await expect(seance.getByText(/Étape 1\ssur 3/)).toBeVisible();
    await seance.getByRole('button', { name: 'Étape faite' }).click();
    await expect(seance.getByText(/Étape 2\ssur 3/)).toBeVisible();
    await expect(seance.getByRole('link', { name: 'Ouvrir l’étape 2' })).toHaveAttribute('href', '#/lecons/1.1');
    await seance.getByRole('button', { name: 'Terminer la séance' }).click();
    await expect(seance.getByRole('button', { name: 'Démarrer la séance' })).toBeVisible();
    // Interrompue ou finie, la séance est enregistrée dans le journal.
    await page.goto('./#/journal');
    await expect(page.getByText(/Séance du jour/).first()).toBeVisible();
    await sansDefilementHorizontal(page);
  });
});
