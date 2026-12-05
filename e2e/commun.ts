// Aides partagées par les tests de bout en bout : profil prêt, ouverture d’une route, choix d’une option,
// contrôles d’affichage (pas de défilement horizontal) et d’accessibilité (axe-core).
import { expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Premier lancement déjà fait : attend que l’appli ait créé sa base, y pose les réglages, puis recharge pour que
 * l’appli les lise. Sans effet visible si le profil est déjà prêt.
 */
export async function profilPret(page: Page, logiciel = 'rekordbox') {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Votre logiciel' }).or(page.getByRole('heading', { level: 1, name: 'Parcours' })).first()).toBeVisible();
  await page.evaluate(
    (logiciel) =>
      new Promise<void>((ok, ko) => {
        const r = indexedDB.open('set');
        r.onerror = () => ko(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const t = db.transaction('reglages', 'readwrite');
          const store = t.objectStore('reglages');
          const lu = store.get('reglages');
          lu.onsuccess = () => store.put({ ...(lu.result ?? {}), id: 'reglages', premierLancementFait: true, logiciel, materiel: 'sans', depart: 'jamais' });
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

/** Ouvre une route par un vrai chargement (et non un simple changement d’ancre), puis attend son titre. */
export async function ouvrir(page: Page, route: string) {
  await page.goto('about:blank');
  await page.goto('./#' + route);
  await expect(page.locator('h1').first()).toBeVisible();
}

/** Coche une option d’un choix segmenté : le bouton radio est masqué derrière sa pastille, on clique la pastille. */
export async function choisir(dans: Page | Locator, nom: string | RegExp) {
  const options = { name: nom, exact: typeof nom === 'string' };
  const radio = dans.getByRole('radio', options);
  // Le filtre « has » se cherche depuis la page : un localisateur tiré de « dans » ne s’y applique pas.
  const page = 'page' in dans ? dans.page() : dans;
  await dans.locator('label', { has: page.getByRole('radio', options) }).click();
  await expect(radio).toBeChecked();
}

export async function sansDefilementHorizontal(page: Page, ou = '') {
  const large = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(large, `défilement horizontal${ou ? ` : ${ou}` : ''}`).toBeLessThanOrEqual(0);
}

export async function sansViolation(page: Page, ou = '') {
  // Pointeur hors de tout bouton : l’état de survol (fond plus clair) n’est pas celui que l’on mesure.
  await page.mouse.move(0, 0);
  // Pistes en préparation : les boutons des platines passent de désactivés à actifs, on attend la fin.
  await expect(page.getByText('(chargement…)')).toHaveCount(0, { timeout: 30_000 });
  // Transitions de couleur (activation, survol, thème) : on mesure les couleurs finales.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const axe = await new AxeBuilder({ page }).exclude('[data-sonner-toaster]').analyze();
  expect(
    axe.violations.map(
      (v) => `${ou ? `${ou} : ` : ''}${v.id} : ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' | ')}`,
    ),
  ).toEqual([]);
}
