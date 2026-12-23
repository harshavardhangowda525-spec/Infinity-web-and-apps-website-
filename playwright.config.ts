import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Cloud sessions ship a browser at this path; elsewhere Playwright uses its own.
const installed = "/opt/pw-browsers/chromium";
const port = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: existsSync(installed) ? { executablePath: installed } : {},
  },
  // Tests the production build: run `npm run build` first.
  webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: true },
});
