/**
 * Photographs the sample screens that sit inside the ribbon. Needs `npm run dev`.
 *   npm run render:screens              every screen
 *   npm run render:screens -- physio    only those named
 */
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { base, launch } from "./browser";

const SHOWN = ["browser", "phone", "chart"];
/** Seen only inside a finished picture or film, so visitors never download these and git never keeps them. */
const SOURCES = [
  ...["booking-1", "booking-2", "member-1", "member-2", "order-1", "order-2"],
  ...["dental", "physio", "gym-floor", "salon"],
  ...["register", "spreadsheet", "chat", "tile-list", "tile-chart", "tile-chat", "dashboard"],
];

const asked = process.argv.slice(2);
const queue = [...SHOWN, ...SOURCES].filter((name) => asked.length === 0 || asked.includes(name));
const handwriting = await Promise.all(
  [500, 600].map(async (weight) => {
    const file = await readFile(`node_modules/@fontsource/caveat/files/caveat-latin-${weight}-normal.woff2`);
    return `@font-face { font-family: Caveat; font-weight: ${weight}; src: url(data:font/woff2;base64,${file.toString("base64")}) }`;
  }),
);
const browser = await launch();
await mkdir("public/screens/source", { recursive: true });
await Promise.all(
  Array.from({ length: 4 }, async () => {
    const page = await browser.newPage({ viewport: { width: 2000, height: 1300 }, bypassCSP: true });
    for (let name = queue.shift(); name; name = queue.shift()) {
      await page.goto(`${base}/render/screen/${name}`);
      await page.addStyleTag({ content: handwriting.join("\n") });
      await page.evaluate(() => Promise.all([document.fonts.load("500 20px Caveat"), document.fonts.load("600 20px Caveat"), document.fonts.ready]));
      const png = await page.locator("#screen").screenshot({ omitBackground: true });
      const file = SHOWN.includes(name) ? `public/screens/${name}.webp` : `public/screens/source/${name}.webp`;
      const { size } = await sharp(png).webp({ quality: SHOWN.includes(name) ? 86 : 95 }).toFile(file);
      console.log(`${name}: ${(size / 1024) | 0} KB`);
    }
  }),
);
await browser.close();
