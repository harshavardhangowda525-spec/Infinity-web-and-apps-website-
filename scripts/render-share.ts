/**
 * Cuts the stills into the pictures used by the share images (app/og), and the
 * icons that cannot be SVG. Run after `npm run render:stills`:
 *   npm run render:share
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const INK = "#06070f";
const pictures = {
  loop: ["contact-closed", 640, 500],
  knot: ["knot", 480, 480],
  browser: ["browser", 600, 460],
  phone: ["phone", 420, 560],
  desk: ["web-apps-2", 600, 460],
  "trade-dental": ["trade-dental", 420, 560],
  "trade-physio": ["trade-physio", 420, 560],
  "trade-gym-floor": ["trade-gym-floor", 420, 560],
  "trade-salon": ["trade-salon", 420, 560],
} as const;

await mkdir("assets/share", { recursive: true });
for (const [name, [still, width, height]] of Object.entries(pictures)) {
  const trimmed = await sharp(`public/stills/${still}.webp`).trim({ threshold: 40 }).toBuffer();
  const { width: w, height: h, size } = await sharp(trimmed)
    .resize(width, height, { fit: "inside" })
    .flatten({ background: INK })
    .jpeg({ quality: 88 })
    .toFile(`assets/share/${name}.jpg`);
  console.log(`${name}: ${w}×${h}, ${(size / 1024) | 0} KB`);
}

const icon = await readFile("app/icon.svg");
const square = Buffer.from(icon.toString().replace(' rx="8"', ""));
await sharp(square, { density: 400 }).resize(180, 180).png().toFile("app/apple-icon.png");

// An .ico file is a small header in front of a PNG.
const png = await sharp(icon, { density: 300 }).resize(48, 48).png().toBuffer();
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.set([48, 48], 6);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(png.length, 14);
head.writeUInt32LE(22, 18);
await writeFile("app/favicon.ico", Buffer.concat([head, png]));
