import { defineConfig } from "@playwright/test";

/**
 * Pruebas en navegador (`npm run test:navegador`): recorren la versión compilada (`dist-pages`, hay que ejecutar antes
 * `npm run build:pages`) con un progreso de prueba y comprueban que no hay errores ni peticiones fallidas.
 * Decidido en https://github.com/Mocheto/super-noa/issues/565.
 */
const PUERTO = 4173;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  outputDir: "test-results",
  use: {
    baseURL: `http://localhost:${PUERTO}/`,
    browserName: "chromium",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "tableta", use: { viewport: { width: 800, height: 1280 } } },
    // Abrir las 52 pantallas basta en un tamaño.
    { name: "movil-apaisado", testIgnore: /pantallas\.spec/, use: { viewport: { width: 740, height: 340 } } },
  ],
  webServer: {
    command: `npx vite preview --config vite.github.config.ts --outDir dist-pages --port ${PUERTO} --strictPort`,
    url: `http://localhost:${PUERTO}/`,
    reuseExistingServer: !process.env.CI,
  },
});
