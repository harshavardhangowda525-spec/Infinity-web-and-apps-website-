import { describe, expect, it } from "vitest";
import { ROW, SAMPLES, type RibbonShape } from "@/lib/ribbon/curves";
import { smoothPath } from "@/lib/ribbon/flatPath";
import { pathThrough, type Box } from "@/lib/ribbon/pathPoints";
import { authoredShapes, closedLoop, cupShape, PATH_VISIBLE, pathShape } from "@/lib/ribbon/shapes";

const steps = (narrow: boolean): Box[] =>
  [0, 1, 2, 3].map((i) =>
    narrow
      ? { left: 20, right: 370, top: 220 + i * 320, bottom: 340 + i * 320 }
      : { left: i % 2 ? 760 : 60, right: i % 2 ? 1340 : 640, top: 340 + i * 350, bottom: 470 + i * 350 },
  );

function sound(shape: RibbonShape) {
  expect(shape.points).toHaveLength(SAMPLES * 3);
  expect([...shape.points, ...shape.across, ...shape.width, ...shape.thickness].every(Number.isFinite)).toBe(true);
  for (let i = 0; i < SAMPLES; i++) {
    expect(Math.hypot(...shape.across.subarray(i * 3, i * 3 + 3))).toBeCloseTo(1, 3);
  }
}

describe("every shape the ribbon takes", () => {
  const shapes = authoredShapes();
  it("has a row each, in the order the shader expects", () => expect(shapes).toHaveLength(Object.keys(ROW).length));
  it("is complete and finite", () => {
    shapes.forEach(sound);
    sound(closedLoop(1.2, 0.4));
    sound(cupShape(1.4, 1.5, 0.26));
    sound(pathShape(pathThrough(steps(false), 1440, 2000), 0.0036, 118));
    sound(pathShape(pathThrough(steps(true), 390, 1700), 0.0038, 62));
  });

  it("morphs without turning the ribbon inside out", () => {
    for (const [a, b] of [["loop", "browser"], ["browser", "phone"], ["phone", "chart"], ["phone", "soft"]] as const) {
      const from = shapes[ROW[a]]!;
      const to = shapes[ROW[b]]!;
      let agree = 0;
      for (let k = 0; k < SAMPLES * 3; k++) agree += from.across[k]! * to.across[k]!;
      expect(agree / SAMPLES, `${a} to ${b}`).toBeGreaterThan(a === "loop" ? 0 : 0.5);
    }
  });
});

describe("the path through the steps", () => {
  it("never runs under the words", () => {
    for (const [width, height, narrow] of [[1440, 2000, false], [1024, 2000, false], [390, 1700, true]] as const) {
      const boxes = steps(narrow).map((b) => ({ ...b, left: (b.left * width) / (narrow ? 390 : 1440), right: (b.right * width) / (narrow ? 390 : 1440) }));
      const breadth = narrow ? 62 : 118;
      const shape = pathShape(pathThrough(boxes, width, height), 1, breadth);
      for (let i = 0; i < PATH_VISIBLE; i++) {
        const x = shape.points[i * 3]!;
        const y = -shape.points[i * 3 + 1]!;
        for (const b of boxes) {
          // The words fill the first two thirds of their column.
          const words = { ...b, right: b.left + (b.right - b.left) * (narrow ? 1 : 0.66) };
          const inside = x > words.left && x < words.right && y > words.top && y < words.bottom;
          expect(inside, `${width}px wide, at ${x | 0}, ${y | 0}`).toBe(false);
        }
      }
    }
  });
  it("draws the same line flat, for devices without the live ribbon", () => {
    const d = smoothPath(steps(false), 1440, 2000);
    expect(d).toMatch(/^M[\d.-]+ [\d.-]+C/);
    expect(d).not.toContain("NaN");
  });
});
