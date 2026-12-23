/**
 * Cuts an ordinary video into the same frame folders <ScrollFilm> plays, for
 * footage that does not come from the project's own 3D. Needs ffmpeg.
 *
 *   npm run video:film -- footage.mp4 film-name
 *
 * The phone crop is taken from the middle; pass a third argument between 0
 * and 1 to move it, for example 0.7 for the right-hand side.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BUDGET, folderSize, saveFrame } from "./frames";

const [video, name, focus = "0.5"] = process.argv.slice(2);
if (!video || !name || !/^[a-z0-9-]+$/.test(name) || !existsSync(video) || !(Number(focus) >= 0 && Number(focus) <= 1)) {
  console.error("Usage: npm run video:film -- <video file> <film-name in lower case> [phone crop, 0 to 1]");
  process.exit(1);
}

const VARIANTS = {
  desktop: { width: 1600, height: 900, frames: 120, avif: 46, webp: 66 },
  phone: { width: 720, height: 1280, frames: 72, avif: 46, webp: 66 },
} as const;
const seconds = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], { encoding: "utf8" }),
);

for (const [variant, v] of Object.entries(VARIANTS)) {
  const work = await mkdtemp(join(tmpdir(), "film-"));
  const fill = `scale=${v.width}:${v.height}:force_original_aspect_ratio=increase`;
  const crop = `crop=${v.width}:${v.height}:(iw-ow)*${focus}:(ih-oh)/2`;
  execFileSync("ffmpeg", [
    "-v", "error", "-i", video, "-vf", `fps=${v.frames / seconds},${fill},${crop}`, "-frames:v", String(v.frames), join(work, "%03d.png"),
  ]);
  const folder = join("public/films", name, variant);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const stills = (await readdir(work)).sort();
  let next = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let i = next++; i < stills.length; i = next++) await saveFrame(join(work, stills[i]!), folder, i, v);
    }),
  );
  await rm(work, { recursive: true });
  const { avif, webp } = await folderSize(folder);
  console.log(`${variant}: ${stills.length} frames, AVIF ${avif.toFixed(2)} MB, WebP ${webp.toFixed(2)} MB (limit ${BUDGET[variant as keyof typeof BUDGET]} MB)`);
}
