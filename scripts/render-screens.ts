/** Photographs the sample screens that sit inside the ribbon. Needs `npm run dev`. */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { base, launch } from "./browser";

const browser = await launch();
await mkdir("public/screens", { recursive: true });
await Promise.all(
  ["browser", "phone", "chart"].map(async (name) => {
    const page = await browser.newPage({ viewport: { width: 1300, height: 1300 } });
    await page.goto(`${base}/render/screen/${name}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.locator("#screen").screenshot({ omitBackground: true });
    const { size } = await sharp(png).webp({ quality: 86 }).toFile(`public/screens/${name}.webp`);
    console.log(`${name}: ${(size / 1024) | 0} KB`);
  }),
);
await browser.close();
