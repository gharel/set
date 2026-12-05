import { defineConfig } from '@playwright/test';

// Parcours et accessibilité (AGENTS.md) : 320, 390, 820 et 1440 px, sur la construction publiée.
export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4176/set/', serviceWorkers: 'block', locale: 'fr-FR' },
  projects: [
    { name: '320', use: { viewport: { width: 320, height: 640 }, hasTouch: true } },
    { name: '390', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: '820', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: '1440', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: 'npx vite preview --host 127.0.0.1 --port 4176 --strictPort', url: 'http://127.0.0.1:4176/set/', reuseExistingServer: !process.env.CI },
});
