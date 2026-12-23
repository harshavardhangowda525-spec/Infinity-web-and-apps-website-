import { Euler, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { cameraAt, compose, PASSAGE } from "@/lib/ribbon/compose";
import { buildShape, loop, SAMPLES } from "@/lib/ribbon/curves";

const shape = buildShape(loop);
const at = (array: Float32Array, i: number) => new Vector3().fromArray(array, (i % SAMPLES) * 3);

describe("the loop", () => {
  it("is evenly sampled and closes without a gap", () => {
    const steps = Array.from({ length: SAMPLES }, (_, i) => at(shape.points, i).distanceTo(at(shape.points, i + 1)));
    expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.02);
  });

  it("never flips: the broad face turns gradually everywhere, including across the join", () => {
    for (let i = 0; i < SAMPLES; i++) {
      expect(at(shape.across, i).angleTo(at(shape.across, i + 1))).toBeLessThan(0.06);
    }
  });

  it("passes over itself instead of through itself", () => {
    const front = at(shape.points, SAMPLES / 2);
    const rear = at(shape.points, 0);
    expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeLessThan(0.01);
    expect(Math.abs(front.z - rear.z)).toBeCloseTo(0.7, 2);
  });
});

describe("the flight through it", () => {
  it.each([["phone", 390 / 844], ["tablet", 820 / 1180], ["laptop", 1440 / 900], ["wide", 21 / 9]])(
    "never touches the metal on a %s",
    (_, aspect) => {
      const { scale, position, rotation } = compose(aspect);
      const place = (v: Vector3) => {
        v.multiplyScalar(scale).applyEuler(new Euler(...rotation));
        return v.add(new Vector3(position[0], position[1], 0));
      };
      const metal: Vector3[] = [];
      for (let i = 0; i < SAMPLES; i += 2) {
        for (const side of [-0.5, 0, 0.5]) {
          metal.push(place(at(shape.points, i).addScaledVector(at(shape.across, i), side * shape.width[i]!)));
        }
      }
      const passage = place(new Vector3(...PASSAGE));
      let nearest = Infinity;
      for (let p = 0; p <= 1; p += 0.005) {
        const { x, y, z } = cameraAt(p, scale, passage);
        const eye = new Vector3(x, y, z);
        for (const point of metal) nearest = Math.min(nearest, point.distanceTo(eye));
      }
      expect(nearest).toBeGreaterThan(0.12 * scale);
      // And it really does end up on the other side.
      expect(cameraAt(1, scale, passage).z).toBeLessThan(Math.min(...metal.map((m) => m.z)));
    },
  );
});
