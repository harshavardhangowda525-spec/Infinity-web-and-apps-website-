import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/** Most a visitor may download for one film, in MB. */
export const BUDGET = { desktop: 5, phone: 1.8 } as const;

export const frameName = (i: number) => String(i).padStart(3, "0");

export async function saveFrame(image: Buffer | string, folder: string, i: number, quality: { avif: number; webp: number }) {
  const name = join(folder, frameName(i));
  await Promise.all([
    sharp(image).avif({ quality: quality.avif, effort: 4 }).toFile(`${name}.avif`),
    sharp(image).webp({ quality: quality.webp, alphaQuality: 80 }).toFile(`${name}.webp`),
  ]);
}

/** Size of each format's full set of frames, in MB. */
export async function folderSize(folder: string) {
  const total = { avif: 0, webp: 0 };
  for (const file of await readdir(folder)) {
    const type = file.split(".").pop() as keyof typeof total;
    if (type in total) total[type] += (await stat(join(folder, file))).size / 1e6;
  }
  return total;
}
