/**
 * Renders a scroll film from one of the project's own 3D scenes, frame by
 * frame, with motion blur. Frames keep their transparency, so the page's paper
 * shows through and there is never a colour seam at the edge.
 *
 * Needs `npm run dev` running in another terminal, then:
 *   npm run render:film                 every variant
 *   npm run render:film -- phone        one variant
 */
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { BEATS } from "../lib/journey";
import { launch, openScene } from "./browser";
import { BUDGET, folderSize, saveFrame } from "./frames";

const SCENE = "make";
/** Moments averaged into one frame: many while the ribbon changes shape, few while it holds. */
const MOMENTS = { changing: 16, holding: 3 };
/** How long the shutter stays open, as a share of one frame. */
const SHUTTER = 0.6;
const PAGES = Number(process.env.RENDER_PAGES ?? 3);
const VARIANTS = {
  desktop: { width: 1200, height: 675, scale: 1600 / 1200, frames: 120, avif: 46, webp: 66 },
  phone: { width: 405, height: 720, scale: 720 / 405, frames: 72, avif: 46, webp: 66 },
} as const;

const chosen = process.argv.slice(2);
const browser = await launch();
for (const [name, v] of Object.entries(VARIANTS)) {
  if (chosen.length > 0 && !chosen.includes(name)) continue;
  const folder = join("public/films", SCENE, name);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const started = Date.now();
  let next = 0;
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.scale });
    await openScene(page, SCENE);
    for (let i = next++; i < v.frames; i = next++) {
      const at = i / (v.frames - 1);
      const open = (SHUTTER / (v.frames - 1)) / 2;
      const changing = BEATS.some(([from, to]) => at > from - 0.02 && at < to + 0.02);
      const png = await page.evaluate(
        ([from, to, moments]) => window.__frame!(from, to, moments),
        [Math.max(0, at - open), Math.min(1, at + open), changing ? MOMENTS.changing : MOMENTS.holding] as const,
      );
      await saveFrame(Buffer.from(png, "base64"), folder, i, v);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: PAGES }, work));
  const { avif, webp } = await folderSize(folder);
  const limit = BUDGET[name as keyof typeof BUDGET];
  console.log(`${name}: ${v.frames} frames in ${((Date.now() - started) / 1000) | 0} s, AVIF ${avif.toFixed(2)} MB, WebP ${webp.toFixed(2)} MB (limit ${limit} MB)`);
  if (Math.max(avif, webp) > limit) process.exitCode = 1;
}
await browser.close();
