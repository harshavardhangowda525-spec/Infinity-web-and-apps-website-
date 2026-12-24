import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";
import { full, plain, preview } from "./e2e/addresses";

// Cloud sessions ship a browser at this path; elsewhere Playwright uses its own.
const installed = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  use: { launchOptions: existsSync(installed) ? { executablePath: installed } : {} },
  projects: [
    { name: "site", testMatch: "site.spec.ts", use: { baseURL: plain } },
    { name: "backend", testMatch: "backend.spec.ts", use: { baseURL: full } },
  ],
  // Tests the production build: run `npm run build` first, and `npm run db:local` for the second server.
  webServer: [
    { command: "node node_modules/next/dist/bin/next start -p 3100", url: plain, env: { DATABASE_URL: "" }, reuseExistingServer: true },
    { command: "node node_modules/next/dist/bin/next start -p 3101", url: preview, env: { DATABASE_URL: "", VERCEL_ENV: "preview" }, reuseExistingServer: false },
    { command: "node --import tsx --conditions=react-server e2e/server.ts", url: full, reuseExistingServer: false },
  ],
});
