/**
 * Renders the scroll films from the project's own 3D scenes, frame by frame, with motion blur. Frames keep their transparency, so the page's paper
 * shows through and there is never a colour seam at the edge.
 *
 * Needs `npm run dev` running in another terminal, then:
 *   npm run render:film                       every film, both variants
 *   npm run render:film -- apps phone         one film, one variant
 * /apps and /web-apps also need `npm run render:screens` first.
 */
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { BEATS } from "../lib/journey";
import { appsPace, filmIsChanging, FILM_FRAMES, scrollAt, type FilmName } from "../lib/films";
import { launch, openScene } from "./browser";
import { BUDGET, folderSize, saveFrame } from "./frames";

const FILMS: FilmName[] = ["make", "apps", "web-apps"];
const makeIsChanging = (at: number) => BEATS.some(([from, to]) => at > from - 0.02 && at < to + 0.02);
/** Moments averaged into one frame: many while the ribbon changes shape, few while it holds. */
const MOMENTS = { changing: 16, holding: 3 };
/** The frames of /apps lie much closer together, so fewer moments make the same blur. */
const CLOSE = { changing: 7, holding: 3 };
/** How long the shutter stays open, as a share of one frame. */
const SHUTTER = 0.6;
const PAGES = Number(process.env.RENDER_PAGES ?? 3);
const VARIANTS = {
  desktop: { width: 1200, height: 675, scale: 1600 / 1200, avif: 46, webp: 66 },
  phone: { width: 405, height: 720, scale: 720 / 405, avif: 46, webp: 66 },
} as const;
/** The phone of /apps is cut out closely: a quarter of the memory, and the page can always show all of it. */
const WHOLE = { width: 480, height: 720, scale: 1.5, avif: 48, webp: 66 };

const chosen = process.argv.slice(2);
const wanted = <T extends string>(all: T[]) => (all.some((name) => chosen.includes(name)) ? all.filter((name) => chosen.includes(name)) : all);
const browser = await launch();
for (const film of wanted(FILMS)) {
  for (const name of wanted(Object.keys(VARIANTS) as (keyof typeof VARIANTS)[])) {
    // Both variants of /apps show the same picture, so the small one is made from the large one.
    if (film === "apps" && name === "phone") continue;
    const v = { ...(film === "apps" ? WHOLE : VARIANTS[name]), frames: FILM_FRAMES[film][name] };
    const place = (i: number) => {
      const at = Math.min(1, Math.max(0, i / (v.frames - 1)));
      return film === "apps" ? scrollAt(appsPace, at) : at;
    };
    const folder = join("public/films", film, name);
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    const smaller = join("public/films", film, "phone");
    if (film === "apps") {
      await rm(smaller, { recursive: true, force: true });
      await mkdir(smaller, { recursive: true });
    }
    const started = Date.now();
    let next = 0;
    const work = async () => {
      const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.scale });
      await openScene(page, film);
      for (let i = next++; i < v.frames; i = next++) {
        const at = place(i);
        const changing = film === "make" ? makeIsChanging(at) : filmIsChanging(film, at);
        const png = await page.evaluate(
          ([from, to, moments]) => window.__frame!(from, to, moments),
          [place(i - SHUTTER / 2), place(i + SHUTTER / 2), (film === "apps" ? CLOSE : MOMENTS)[changing ? "changing" : "holding"]] as const,
        );
        const picture = Buffer.from(png, "base64");
        await saveFrame(picture, folder, i, v);
        if (film === "apps") await saveFrame(await sharp(picture).resize(480).png().toBuffer(), smaller, i, { avif: v.avif, webp: 48 });
      }
      await page.close();
    };
    await Promise.all(Array.from({ length: PAGES }, work));
    const { avif, webp } = await folderSize(folder);
    const limit = BUDGET[name];
    console.log(`${film}, ${name}: ${v.frames} frames in ${((Date.now() - started) / 1000) | 0} s, AVIF ${avif.toFixed(2)} MB, WebP ${webp.toFixed(2)} MB (limit ${limit} MB)`);
    if (Math.max(avif, webp) > limit) process.exitCode = 1;
  }
}
await browser.close();
