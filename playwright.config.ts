import { defineConfig, devices } from "@playwright/test";

const PUERTO = 3100;
const baseURL = `http://localhost:${PUERTO}`;

// Se prueba el build de producción, como recomienda Next.js: es lo que verá la gente.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
    { name: "movil", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PUERTO}`,
    url: baseURL,
    // Con Supabase local (scripts/e2e-local.sh) siempre se compila de nuevo: un servidor que
    // ya estuviera abierto apuntaría a otra base de datos.
    reuseExistingServer: !process.env.CI && !process.env.E2E_LOCAL,
    timeout: 180_000,
  },
});
