import { existsSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";

const installed = "/opt/pw-browsers/chromium";
export const base = process.env.RENDER_URL ?? "http://localhost:3000";
export const launch = () => chromium.launch(existsSync(installed) ? { executablePath: installed } : {});

/** Opens one of the project's own 3D scenes and waits until it can be posed. */
export async function openScene(page: Page, scene: string) {
  await page.goto(`${base}/render/${scene}`);
  await page.waitForFunction(() => document.querySelector("canvas") && window.__setProgress);
  // Shaders, reflections and the sample screens.
  await page.waitForTimeout(3000);
}
