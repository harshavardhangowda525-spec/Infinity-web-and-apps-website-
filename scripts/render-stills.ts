/**
 * Renders the composed stills from the project's own 3D scenes.
 * Needs `npm run dev` running in another terminal, then: npm run render:stills
 */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { launch, openScene } from "./browser";

const LOOP = {
  desktop: { width: 1440, height: 810, scale: 1.334 },
  tablet: { width: 820, height: 1100, scale: 1.5 },
  phone: { width: 390, height: 780, scale: 2 },
};
const SHAPES = { browser: 0.2, phone: 0.5, chart: 0.85 };
/** The form's size, and the room around it: see .contact-picture in globals.css. */
const CONTACT = {
  "": { card: [544, 590], room: [200, 150] },
  "-phone": { card: [350, 720], room: [20, 150] },
} as const;

const browser = await launch();
await mkdir("public/stills", { recursive: true });

async function save(png: Buffer, name: string) {
  const [avif, webp] = await Promise.all([
    sharp(png).avif({ quality: 58, effort: 6 }).toFile(`public/stills/${name}.avif`),
    sharp(png).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/stills/${name}.webp`),
  ]);
  console.log(`${name}: ${avif.width}×${avif.height}, AVIF ${(avif.size / 1024) | 0} KB, WebP ${(webp.size / 1024) | 0} KB`);
}

async function loops() {
  const outlines: Record<string, unknown> = {};
  for (const [name, { width, height, scale }] of Object.entries(LOOP)) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await openScene(page, "hero");
    await save(await page.screenshot({ omitBackground: true }), `loop-${name}`);
    outlines[name] = { width, height, ...(await page.evaluate(() => window.__outline!())) };
    await page.close();
  }
  await writeFile("content/loop-outline.json", JSON.stringify(outlines, null, 1) + "\n");
}

async function shapes() {
  const page = await browser.newPage({ viewport: { width: 600, height: 450 }, deviceScaleFactor: 2 });
  await openScene(page, "shape");
  for (const [name, progress] of Object.entries(SHAPES)) {
    await page.evaluate((p) => window.__setProgress!(p), progress);
    await page.waitForTimeout(800);
    await save(await page.screenshot({ omitBackground: true }), name);
  }
  await page.close();
}

async function contact() {
  for (const [suffix, { card, room }] of Object.entries(CONTACT)) {
    const page = await browser.newPage({
      viewport: { width: card[0] + room[0] * 2, height: card[1] + room[1] * 2 },
      deviceScaleFactor: 2,
    });
    await openScene(page, "contact");
    await page.addStyleTag({ content: `#contact-card { inset: ${room[1]}px ${room[0]}px !important }` });
    for (const [state, open] of [["open", 1], ["closed", 0]] as const) {
      await page.evaluate((p) => window.__setProgress!(p), open);
      await page.waitForTimeout(1200);
      await save(await page.screenshot({ omitBackground: true }), `contact-${state}${suffix}`);
    }
    await page.close();
  }
}

await Promise.all([loops(), shapes(), contact()]);
await browser.close();
