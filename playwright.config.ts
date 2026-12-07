import { defineConfig, devices } from "@playwright/test";

// Prueba de recorrido de NEXO. Guía: /guias/nexo-prueba-recorrido.md
// NEXO_URL apunta a tu app: http://localhost:3000 en desarrollo o la URL de Vercel.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.NEXO_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
