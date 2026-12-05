// Platines, exercices notés et bilan (specs 003 et 004) : sur la construction publiée.
// Les essais sont menés jusqu’au bilan par le crochet de test `?e2e=1` (window.__setExercice.terminer), absent de
// l’interface ; « Compatible ou pas ? » et « Qui va plus vite ? » sont aussi joués entièrement au clavier.
import { expect, test, type Page } from '@playwright/test';
import { profilPret, sansDefilementHorizontal, sansViolation } from './commun';

test.use({
  launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
});

const EXERCICES: { id: string; titre: RegExp; variante?: string }[] = [
  { id: 'taper', titre: /Taper les temps/ },
  { id: 'phrases', titre: /Repérer les phrases/ },
  { id: 'plus-vite', titre: /Qui va plus vite/ },
  { id: 'caler', titre: /Caler le tempo/ },
  { id: 'lancer', titre: /Lancer au bon moment/ },
  { id: 'niveaux', titre: /Régler les niveaux/ },
  { id: 'basses', titre: /Bascule des basses/ },
  { id: 'garder', titre: /Garder le calage/ },
  { id: 'compatible', titre: /Compatible ou pas/ },
  { id: 'transition', titre: /Transition complète/, variante: 'longue' },
];

async function nombreEssais(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const c = db.transaction('essais').objectStore('essais').count();
          c.onsuccess = () => {
            db.close();
            ok(c.result);
          };
          c.onerror = () => ko(c.error);
        };
      }),
  );
}

/** Platines ouvertes, son activé, deux pistes chargées. */
async function platinesPretes(page: Page) {
  await page.goto('./#/platines');
  await expect(page.getByRole('heading', { level: 1, name: 'Platines' })).toBeVisible();
  const activer = page.getByRole('button', { name: /Activer le son|Réactiver le son/ });
  if (await activer.isVisible()) await activer.click();
  await expect(page.getByTestId('lecture-A')).toBeEnabled({ timeout: 90_000 });
  // Sur téléphone, la platine B est dans son onglet : on y attend la fin de son chargement, puis on revient à A.
  const ongletB = page.getByRole('tab', { name: 'Platine B', exact: true });
  const telephone = await ongletB.isVisible();
  if (telephone) await ongletB.click();
  await expect(page.getByTestId('lecture-B')).toBeEnabled({ timeout: 90_000 });
  if (telephone) await page.getByRole('tab', { name: 'Platine A', exact: true }).click();
}

/** Sur téléphone, la platine B et la mixette sont dans des onglets. */
async function onglet(page: Page, nom: 'Platine A' | 'Platine B' | 'Mixette') {
  const tab = page.getByRole('tab', { name: nom, exact: true });
  if (await tab.isVisible()) await tab.click();
}

async function ouvrirExercice(page: Page, id: string, variante?: string, graine = 4242) {
  await page.goto(`./#/exercice/${id}?niveau=facile&graine=${graine}${variante ? `&variante=${variante}` : ''}&direct=1&e2e=1`);
  await expect(page.getByTestId('commencer')).toBeEnabled({ timeout: 90_000 });
  // Laisse finir la transition du bouton (opacité de l’état désactivé) avant de mesurer les contrastes.
  await page.waitForTimeout(300);
}

async function terminerEtVoirBilan(page: Page, titre: RegExp) {
  const fait = await page.evaluate(() => (window as unknown as { __setExercice?: { terminer: () => boolean } }).__setExercice?.terminer() ?? false);
  expect(fait, 'crochet de fin').toBe(true);
  await expect(page).toHaveURL(/#\/bilan\/\d+$/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Verdict' })).toBeVisible();
}

test.describe('mix libre', () => {
  test('deux pistes chargées, lecture, pitch, compteur, split cue', async ({ page }) => {
    await profilPret(page);
    await platinesPretes(page);

    await page.getByTestId('lecture-A').click();
    await expect(page.getByTestId('lecture-A')).toHaveAttribute('data-etat', 'lecture');
    const position = page.getByTestId('position-A');
    await expect(position).toContainText(/Phrase \d+ · mesure \d · temps \d/);
    const avant = await position.textContent();
    await expect(position).not.toHaveText(avant ?? '', { timeout: 5_000 });

    const bpm = page.getByTestId('bpm-A');
    const bpmAvant = (await bpm.textContent()) ?? '';
    const pitch = page.getByTestId('curseur-pitch-A');
    await pitch.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(bpm).not.toHaveText(bpmAvant);
    await expect(page.getByTestId('pitch-A')).not.toHaveText(/0,00/);

    await onglet(page, 'Platine B');
    await page.getByTestId('lecture-B').click();
    await expect(page.getByTestId('lecture-B')).toHaveAttribute('data-etat', 'lecture');
    await expect(page.getByTestId('info-calage')).toContainText(/Tempo|Calé/);

    await onglet(page, 'Mixette');
    const casque = page.getByRole('button', { name: 'Casque et courbes' });
    await expect(casque).toHaveAttribute('aria-expanded', 'false');
    await casque.click();
    const split = page.locator('#split-cue');
    await split.click();
    await expect(split).toHaveAttribute('aria-checked', 'true');
    await split.click();
    await expect(split).toHaveAttribute('aria-checked', 'false');
  });

  test('clavier : W, S, I, K et flèches', async ({ page }) => {
    await profilPret(page);
    await platinesPretes(page);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    await page.keyboard.press('w');
    await expect(page.getByTestId('lecture-A')).toHaveAttribute('data-etat', 'lecture');
    await page.keyboard.press('s');
    await expect(page.getByTestId('info-calage')).toContainText(/Tempo|Calé/);

    // Cue en lecture : retour au point de cue et arrêt.
    await page.keyboard.down('i');
    await page.keyboard.up('i');
    await expect(page.getByTestId('lecture-A')).toHaveAttribute('data-etat', 'arret');
    await page.keyboard.down('k');
    await page.keyboard.up('k');
    await expect(page.getByTestId('info-calage')).toContainText('Lancez les deux platines');

    const crossfader = page.getByTestId('crossfader');
    if (!(await crossfader.isVisible())) await onglet(page, 'Mixette');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(crossfader).toHaveAttribute('aria-valuetext', /vers B, 30/);
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft');
    await expect(crossfader).toHaveAttribute('aria-valuetext', /vers A, 30/);

    await page.keyboard.press('?');
    await expect(page.getByRole('dialog', { name: /Raccourcis/ })).toBeVisible();
    await page.getByRole('button', { name: 'Fermer' }).click();
  });
});

test.describe('exercices jusqu’au bilan', () => {
  for (const ex of EXERCICES) {
    test(`${ex.id} : commencer, terminer, bilan enregistré`, async ({ page }) => {
      await profilPret(page);
      const avant = await nombreEssais(page);
      await ouvrirExercice(page, ex.id, ex.variante);
      await expect(page.getByRole('heading', { level: 1, name: ex.titre })).toBeVisible();
      await expect(page.getByTestId('consigne')).not.toBeEmpty();
      await page.getByTestId('commencer').click();
      await expect(page.getByRole('status').first()).toBeVisible();
      await page.waitForTimeout(800);
      await terminerEtVoirBilan(page, ex.titre);
      expect(await nombreEssais(page)).toBe(avant + 1);
    });
  }

  test('même graine, même essai ; essai visible dans la liste des exercices', async ({ page }) => {
    await profilPret(page);
    await ouvrirExercice(page, 'caler', undefined, 777);
    const consigne1 = await page.getByTestId('consigne').textContent();
    const pistes1 = await page.getByRole('region', { name: 'Platine B' }).first().textContent();
    await page.getByTestId('commencer').click();
    await page.waitForTimeout(500);
    await terminerEtVoirBilan(page, /Caler le tempo/);
    await page.getByRole('link', { name: /Rejouer cet essai/ }).click();
    await expect(page).toHaveURL(/graine=777/);
    await expect(page.getByTestId('commencer')).toBeEnabled({
      timeout: 90_000,
    });
    expect(await page.getByTestId('consigne').textContent()).toBe(consigne1);
    expect(await page.getByRole('region', { name: 'Platine B' }).first().textContent()).toBe(pistes1);
    await page.goto('./#/platines');
    await expect(page.getByRole('heading', { level: 3, name: 'Caler le tempo' }).locator('..')).toContainText('Dernier essai');
  });

  test('« Compatible ou pas ? » joué au clavier jusqu’au bilan', async ({ page }) => {
    await profilPret(page);
    await ouvrirExercice(page, 'compatible');
    await page.getByTestId('commencer').press('Enter');
    for (let i = 0; i < 10; i++) {
      await page.getByRole('button', { name: i % 2 ? 'Ça frotte' : 'Ça s’accorde' }).press('Enter');
      await page.getByTestId('essai-suivant').press('Enter');
    }
    await expect(page).toHaveURL(/#\/bilan\/\d+$/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 1, name: /Compatible ou pas/ })).toBeVisible();
  });

  test('« Qui va plus vite ? » joué au clavier jusqu’au bilan', async ({ page }, info) => {
    test.skip(info.project.name !== '1440', 'un seul passage suffit');
    await profilPret(page);
    await ouvrirExercice(page, 'plus-vite');
    await page.getByTestId('commencer').press('Enter');
    for (let i = 1; i <= 14; i++) {
      await expect(page.getByRole('status').first()).toContainText(`Essai ${i} sur 14`, { timeout: 10_000 });
      await page.keyboard.press(i % 3 ? 'a' : 'b');
    }
    await expect(page).toHaveURL(/#\/bilan\/\d+$/, { timeout: 15_000 });
    await expect(page.getByText('Seuil estimé', { exact: true })).toBeVisible();
  });
});

test.describe('largeur et accessibilité', () => {
  test('pas de défilement horizontal à 320 et 1440 px ; aucune violation axe-core', async ({ page }, info) => {
    test.skip(info.project.name !== '1440', 'les largeurs sont posées dans le test');
    await profilPret(page);
    for (const largeur of [320, 1440]) {
      await page.setViewportSize({
        width: largeur,
        height: largeur === 320 ? 640 : 900,
      });
      await platinesPretes(page);
      await sansDefilementHorizontal(page, `${largeur} px, platines`);
      await sansViolation(page, `${largeur} px, platines`);
      await page.goto('./#/piste/7');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await sansDefilementHorizontal(page, `${largeur} px, fiche piste`);
      await sansViolation(page, `${largeur} px, fiche piste`);
      for (const ex of [EXERCICES[9], EXERCICES[3], EXERCICES[8]]) {
        await ouvrirExercice(page, ex.id, ex.variante);
        await sansDefilementHorizontal(page, `${largeur} px, ${ex.id}`);
        await sansViolation(page, `${largeur} px, ${ex.id}`);
        await page.getByTestId('commencer').click();
        await page.waitForTimeout(400);
        await sansDefilementHorizontal(page, `${largeur} px, ${ex.id} en cours`);
        await sansViolation(page, `${largeur} px, ${ex.id} en cours`);
        await terminerEtVoirBilan(page, ex.titre);
        await sansDefilementHorizontal(page, `${largeur} px, bilan ${ex.id}`);
        await sansViolation(page, `${largeur} px, bilan ${ex.id}`);
      }
    }
  });
});

// Captures de contrôle (320 px sombre, 390 px clair, 1440 px sombre) : seulement avec PW_CAPTURES=<dossier>.
test('captures des platines, d’un exercice et d’un bilan', async ({ page }, info) => {
  const dossier = process.env.PW_CAPTURES;
  test.skip(!dossier || info.project.name !== '1440', 'captures à la demande');
  await profilPret(page);
  for (const [largeur, hauteur, mode] of [
    [320, 640, 'dark'],
    [390, 844, 'light'],
    [1440, 900, 'dark'],
  ] as const) {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.emulateMedia({ colorScheme: mode });
    await platinesPretes(page);
    await page.getByTestId('lecture-A').click();
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: `${dossier}/platines-${largeur}-${mode}.png`,
      fullPage: true,
    });
    await page.getByTestId('lecture-A').click();
    await ouvrirExercice(page, 'caler');
    await page.getByTestId('commencer').click();
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: `${dossier}/exercice-${largeur}-${mode}.png`,
      fullPage: true,
    });
    await terminerEtVoirBilan(page, /Caler le tempo/);
    await page.screenshot({
      path: `${dossier}/bilan-${largeur}-${mode}.png`,
      fullPage: true,
    });
    await ouvrirExercice(page, 'transition', 'longue');
    await page.getByTestId('commencer').click();
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: `${dossier}/transition-${largeur}-${mode}.png`,
      fullPage: true,
    });
    await terminerEtVoirBilan(page, /Transition complète/);
    await page.screenshot({
      path: `${dossier}/bilan-transition-${largeur}-${mode}.png`,
      fullPage: true,
    });
  }
});

test.describe('avant l’essai et pendant', () => {
  test('introduction : étapes, exemple, puis « Taper les temps » avec échauffement, décompte et taps notés', async ({ page }) => {
    await profilPret(page);
    await page.goto('./#/exercice/taper?niveau=facile&graine=4242&e2e=1');
    await expect(page.getByRole('heading', { level: 2, name: 'Comment ça se passe' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Comment ça se passe' }).getByRole('listitem')).toHaveCount(3);
    await expect(page.getByRole('heading', { level: 3, name: 'Exemple à écouter' })).toBeVisible();
    await sansDefilementHorizontal(page, 'introduction');
    await sansViolation(page, 'introduction');

    // « Commencer l’essai » : l’essai part tout seul dès que la piste est prête, par l’échauffement.
    await page.getByTestId('commencer-essai').click();
    const statut = page.getByRole('region', { name: 'Déroulé de l’essai' }).getByRole('status');
    await expect(statut.first()).toContainText('Échauffement', { timeout: 90_000 });
    await page.getByTestId('taper').click();
    await expect(page.getByText(/Pile|En avance de|En retard de/)).toBeVisible();
    await expect(statut.first()).toContainText('Ça commence dans', { timeout: 20_000 });
    await expect(statut.first()).toContainText('À vous', { timeout: 10_000 });
    await sansDefilementHorizontal(page, 'taps notés');

    // Recommencer pendant l’essai : rien n’est noté, l’essai repart de l’échauffement.
    await page.getByRole('button', { name: 'Recommencer' }).click();
    await expect(statut.first()).toContainText('Échauffement', { timeout: 90_000 });
    await page.evaluate(() => (window as unknown as { __setExercice?: { terminer: () => boolean } }).__setExercice?.terminer());
    await expect(page).toHaveURL(/#\/bilan\/\d+$/, { timeout: 15_000 });
    await expect(page.getByRole('link', { name: 'Recommencer' })).toHaveAttribute('href', /direct=1/);
  });

  test('lancé depuis la fiche 1.1 : Quitter et le bilan ramènent à la leçon', async ({ page }) => {
    await profilPret(page);
    await page.goto('./#/lecons/1.1');
    const lien = page.getByRole('link', { name: /S’entraîner : Taper les temps/ });
    await expect(lien).toHaveAttribute('href', /depuis=%2Flecons%2F1\.1/);

    await page.goto('./#/exercice/taper?niveau=facile&graine=4242&depuis=%2Flecons%2F1.1&direct=1&e2e=1');
    await expect(page.getByRole('link', { name: /Quitter l’exercice, retour : Leçon 1\.1/ })).toHaveAttribute('href', '#/lecons/1.1');
    await expect(page.getByTestId('commencer')).toBeEnabled({ timeout: 90_000 });
    await page.getByTestId('commencer').click();
    await page.waitForTimeout(800);
    await page.evaluate(() => (window as unknown as { __setExercice?: { terminer: () => boolean } }).__setExercice?.terminer());
    await expect(page).toHaveURL(/#\/bilan\/\d+\?depuis=%2Flecons%2F1\.1$/, { timeout: 15_000 });

    // Le bilan dit ce qu’il manque pour la leçon et y ramène ; « Recommencer » garde l’origine.
    await expect(page.getByTestId('pour-la-lecon')).toContainText('leçon 1.1');
    await expect(page.getByTestId('raison')).toContainText('Pas encore réussi');
    await expect(page.getByRole('link', { name: 'Recommencer' })).toHaveAttribute('href', /depuis=%2Flecons%2F1\.1/);
    await expect(page.getByRole('link', { name: 'Leçon 1.1', exact: true })).toHaveAttribute('href', '#/lecons/1.1');
    await sansDefilementHorizontal(page, 'bilan depuis la leçon');
    await sansViolation(page, 'bilan depuis la leçon');
    await page.getByRole('link', { name: 'Revenir à la leçon 1.1' }).click();
    await expect(page).toHaveURL(/#\/lecons\/1\.1$/);
  });
});
