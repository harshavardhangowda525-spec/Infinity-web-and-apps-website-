import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { coverRect, loadOrder, nearestFrame } from "@/lib/filmFrames";

describe("loading order", () => {
  it("loads the first frame, then every 8th, then every 4th, then the rest", () => {
    expect(loadOrder(20)).toEqual([0, 8, 16, 4, 12, 1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19]);
  });
  it("asks for every frame exactly once", () => {
    for (const count of [1, 72, 120]) expect(new Set(loadOrder(count)).size).toBe(count);
    for (const count of [1, 72, 120]) expect(loadOrder(count)).toHaveLength(count);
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

describe.each(["make", "apps", "web-apps"])("the rendered film %s", (film) => {
  const variants = [["desktop", 120, 5], ["phone", 72, 1.8]] as const;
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
