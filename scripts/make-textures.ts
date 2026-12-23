/** Generates the two backdrop tiles: film grain for night, paper fibre for day. */
import sharp from "sharp";

let seed = 7;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const G = 160;
const grain = Buffer.alloc(G * G * 2);
for (let i = 0; i < G * G; i++) {
  const n = random() + random() - 1;
  grain[i * 2] = n > 0 ? 255 : 0;
  grain[i * 2 + 1] = Math.abs(n) * 255 * 0.035;
}
await sharp(grain, { raw: { width: G, height: G, channels: 2 } }).png({ palette: false }).toFile("public/textures/grain.png");

// A height map of short overlapping fibres, wrapped at the edges, then lit from the upper left.
const P = 320;
const height = new Float32Array(P * P);
for (let f = 0; f < 2600; f++) {
  let x = random() * P;
  let y = random() * P;
  let angle = random() * Math.PI * 2;
  const bend = (random() - 0.5) * 0.12;
  const lift = 0.3 + random() * 0.7;
  const length = 14 + random() * 40;
  for (let s = 0; s < length; s++) {
    const at = (Math.floor(y + P) % P) * P + (Math.floor(x + P) % P);
    height[at] = Math.max(height[at]!, lift * Math.sin((Math.PI * s) / length));
    x = (x + Math.cos(angle) + P) % P;
    y = (y + Math.sin(angle) + P) % P;
    angle += bend;
  }
}
const at = (x: number, y: number) => height[((y + P) % P) * P + ((x + P) % P)]!;
const paper = Buffer.alloc(P * P * 2);
for (let y = 0; y < P; y++) {
  for (let x = 0; x < P; x++) {
    const slope = at(x, y) - at(x - 1, y - 1) + (random() - 0.5) * 0.25;
    paper[(y * P + x) * 2] = slope > 0 ? 255 : 60;
    paper[(y * P + x) * 2 + 1] = Math.min(255, Math.abs(slope) * 255 * (slope > 0 ? 0.2 : 0.035));
  }
}
await sharp(paper, { raw: { width: P, height: P, channels: 2 } }).webp({ quality: 40, alphaQuality: 25 }).toFile("public/textures/paper.webp");
