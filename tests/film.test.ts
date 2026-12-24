import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { coverRect, nearestFrame, nextToLoad } from "@/lib/filmFrames";
import { appsPace, appsPose, FILM_FRAMES, scrollAt } from "@/lib/films";

const loadAll = (count: number, at: number) => {
  const order: number[] = [];
  for (let i = nextToLoad(count, at, (n) => order.includes(n)); i !== undefined; i = nextToLoad(count, at, (n) => order.includes(n))) order.push(i);
  return order;
};

describe("loading order", () => {
  it("loads every 8th frame, then outwards from where the visitor is", () => {
    expect(loadAll(20, 10)).toEqual([0, 8, 16, 10, 9, 11, 12, 7, 13, 6, 14, 5, 15, 4, 3, 17, 2, 18, 1, 19]);
  });
  it("asks for every frame exactly once", () => {
    for (const count of [1, 72, 144]) expect([...loadAll(count, 40)].sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i));
  });
  it("can stop early, with the key frames and the first few", () => {
    expect(nextToLoad(20, 0, (i) => i % 8 === 0, 4)).toBe(1);
    expect(nextToLoad(20, 0, (i) => i % 8 === 0 || i < 4, 4)).toBeUndefined();
  });
});

describe("the pace of the /apps film", () => {
  it("runs from start to end, never backwards, and the render script can invert it", () => {
    expect(appsPace(0)).toBe(0);
    expect(appsPace(1)).toBe(1);
    for (let i = 1; i <= 200; i++) expect(appsPace(i / 200)).toBeGreaterThan(appsPace((i - 1) / 200));
    for (const at of [0.1, 0.445, 0.6, 0.9]) expect(scrollAt(appsPace, appsPace(at))).toBeCloseTo(at, 5);
  });
  it("never turns the phone more than 6 degrees from one picture to the next", () => {
    const angles = Array.from({ length: 144 }, (_, i) => appsPose(scrollAt(appsPace, i / 143)).angle);
    angles.slice(1).forEach((angle, i) => expect(((angle - angles[i]!) * 180) / Math.PI).toBeLessThan(6));
  });
});

describe("nearest frame", () => {
  const ready = new Set([0, 8, 16]);
  it("draws the exact frame when it has arrived and its neighbour when it has not", () => {
    expect(nearestFrame(8, 20, (i) => ready.has(i))).toBe(8);
    expect(nearestFrame(10, 20, (i) => ready.has(i))).toBe(8);
    expect(nearestFrame(13, 20, (i) => ready.has(i))).toBe(16);
    expect(nearestFrame(19, 20, (i) => ready.has(i))).toBe(16);
  });
  it("says so when nothing is ready", () => expect(nearestFrame(5, 20, () => false)).toBe(-1));
});

describe("cover", () => {
  it("fills the box and keeps the focal point in view", () => {
    for (const [w, h] of [[390, 844], [820, 1180], [1440, 900], [2560, 1080]] as const) {
      for (const focal of [[0.7, 0.5], [0.5, 0.3], [0, 1]] as const) {
        const r = coverRect(w, h, 1600, 900, focal);
        expect(r.x).toBeLessThanOrEqual(0);
        expect(r.y).toBeLessThanOrEqual(0);
        expect(r.x + r.w).toBeGreaterThanOrEqual(w - 1e-6);
        expect(r.y + r.h).toBeGreaterThanOrEqual(h - 1e-6);
        const x = r.x + r.w * focal[0];
        const y = r.y + r.h * focal[1];
        expect(x).toBeGreaterThanOrEqual(-1e-6);
        expect(x).toBeLessThanOrEqual(w + 1e-6);
        expect(y).toBeGreaterThanOrEqual(-1e-6);
        expect(y).toBeLessThanOrEqual(h + 1e-6);
      }
    }
  });
});

describe.each(["make", "apps", "web-apps"] as const)("the rendered film %s", (film) => {
  const variants = [["desktop", FILM_FRAMES[film].desktop, 5], ["phone", FILM_FRAMES[film].phone, 1.8]] as const;
  it.each(variants)("%s has all %i frames in both formats, within %f MB", (name, frames, limit) => {
    const folder = `public/films/${film}/${name}`;
    for (const type of ["avif", "webp"]) {
      let weight = 0;
      for (let i = 0; i < frames; i++) {
        const file = `${folder}/${String(i).padStart(3, "0")}.${type}`;
        expect(existsSync(file), file).toBe(true);
        weight += statSync(file).size;
      }
      expect(weight / 1e6).toBeLessThan(limit);
    }
    expect(readdirSync(folder)).toHaveLength(frames * 2);
  });
});
