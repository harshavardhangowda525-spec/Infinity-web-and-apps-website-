/**
 * Renders the composed still of the loop from the project's own 3D scene.
 * Needs `npm run dev` running in another terminal, then: npm run render:stills
 */
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.RENDER_URL ?? "http://localhost:3000";
const VARIANTS = {
  desktop: { width: 1440, height: 810, scale: 1.334 },
  tablet: { width: 820, height: 1100, scale: 1.5 },
  phone: { width: 390, height: 780, scale: 2 },
};

const installed = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
await mkdir("public/stills", { recursive: true });

const outlines = Object.fromEntries(
  await Promise.all(
    Object.entries(VARIANTS).map(async ([name, { width, height, scale }]) => {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
      await page.goto(`${base}/render/loop`);
      await page.waitForFunction(() => document.querySelector("canvas") && window.__setProgress);
      await page.addStyleTag({ content: "nextjs-portal{display:none}" });
      await page.evaluate(() => window.__setProgress!(0));
      await page.waitForTimeout(2500);
      const png = await page.screenshot({ omitBackground: true });
      const outline = await page.evaluate(() => window.__outline!());
      const [avif, webp] = await Promise.all([
        sharp(png).avif({ quality: 58, effort: 6 }).toFile(`public/stills/loop-${name}.avif`),
        sharp(png).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/stills/loop-${name}.webp`),
      ]);
      console.log(`${name}: ${avif.width}×${avif.height}, AVIF ${(avif.size / 1024) | 0} KB, WebP ${(webp.size / 1024) | 0} KB`);
      return [name, { width, height, ...outline }] as const;
    }),
  ),
);
await writeFile("content/loop-outline.json", JSON.stringify(outlines, null, 1) + "\n");
await browser.close();
