import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 120_000,
  workers: 1,
  // The app follows the browser's language; the tests assert English text, so
  // every browser they open is pinned to English (also the ones a test starts
  // itself — see `locale` at each `newContext` in `e2e/`).
  use: { baseURL: "http://localhost:4173/", locale: "en-US" },
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    port: 4173,
    reuseExistingServer: !process.env.CI,
  },
});
