/**
 * Draws the picture shown when a link is sent: public/og/<page>.jpg, from the
 * words in content/share.ts. Run after changing those words or the price:
 *   npm run render:og
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { loopPath } from "@/components/LoopMark";
import { facts } from "@/content/facts";
import { shareCards, type ShareCard } from "@/content/share";

const size = { width: 1200, height: 630 };
const websitePrice = facts.websitePrice.value;
const asset = (name: string) => readFile(`assets/share/${name}`);
const [display, text] = await Promise.all([asset("unbounded-600.ttf"), asset("hanken-500.ttf")]);

/** Long titles get smaller type, so that every card has two to four lines. */
const typeSize = (title: string) => (title.length <= 16 ? 78 : title.length <= 30 ? 64 : title.length <= 42 ? 60 : 50);

async function draw(card: ShareCard) {
  const photo = await asset(`${card.picture}.jpg`);
  const { width = 0, height = 0 } = await sharp(photo).metadata();
  const tall = height > width;
  const scale = tall ? 1 : Math.min(1, 460 / width);
  const [before, after] = card.line.split("{price}");
  const image = new ImageResponse(
    (
      <div style={{ ...size, display: "flex", background: "#06070f", color: "#f2eee5", fontFamily: "Hanken", padding: "56px 60px" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: tall ? 700 : 580 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>
            <svg width="66" height="30" viewBox="-56 -25 112 50" fill="none" style={{ marginRight: 16 }}>
              <path d={loopPath} stroke="#ffb100" strokeWidth="9" />
            </svg>
            Infinity Web and Apps
          </div>
          <div style={{ display: "flex", fontFamily: "Unbounded", fontSize: typeSize(card.title), lineHeight: 1.04, letterSpacing: "-0.035em" }}>{card.title}</div>
          <div style={{ display: "flex", fontSize: 32, borderTop: "4px solid #ffb100", paddingTop: 16, alignSelf: "flex-start", alignItems: "baseline" }}>
            <span style={{ whiteSpace: "pre" }}>{before}</span>
            {after !== undefined && <span style={{ fontFamily: "Unbounded" }}>{websitePrice}</span>}
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into the picture, not shown on a page */}
          <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} width={(tall ? 0.86 : scale) * width} height={(tall ? 0.86 : scale) * height} />
          {card.sample && <div style={{ display: "flex", fontSize: 22, color: "#8d92a6", marginTop: 10 }}>Concept design</div>}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Hanken", data: text, weight: 500 },
        { name: "Unbounded", data: display, weight: 600 },
      ],
    },
  );
  // A JPEG is a fraction of the PNG. WhatsApp leaves out pictures that are too heavy.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return jpeg;
}

await mkdir("public/og", { recursive: true });
for (const [page, card] of Object.entries(shareCards)) {
  const jpeg = await draw(card);
  await writeFile(`public/og/${page}.jpg`, jpeg);
  console.log(`${page}: ${(jpeg.length / 1024) | 0} KB`);
}
