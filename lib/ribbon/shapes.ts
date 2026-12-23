import { CatmullRomCurve3, Vector3 } from "three";
import { buildShape, lemniscate, loop, SAMPLES, sampleEvenly, shapeFromPoints, type RibbonShape, type Vec3 } from "./curves";

const TAU = Math.PI * 2;
type Corner = { x: number; y: number; r: number };

/** A closed outline of straight runs and rounded corners, as a curve over 0..1. */
function outline(corners: Corner[]): (t: number) => Vec3 {
  const line: Vec3[] = [];
  const n = corners.length;
  corners.forEach((corner, i) => {
    const before = corners[(i - 1 + n) % n]!;
    const after = corners[(i + 1) % n]!;
    const towards = (to: Corner) => {
      const length = Math.hypot(to.x - corner.x, to.y - corner.y);
      const f = Math.min(corner.r / length, 0.5);
      return [corner.x + (to.x - corner.x) * f, corner.y + (to.y - corner.y) * f] as const;
    };
    const [ax, ay] = towards(before);
    const [bx, by] = towards(after);
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const u = 1 - t;
      line.push([u * u * ax + 2 * u * t * corner.x + t * t * bx, u * u * ay + 2 * u * t * corner.y + t * t * by, 0]);
    }
  });
  const lengths = [0];
  line.forEach((p, i) => {
    const q = line[(i + 1) % line.length]!;
    lengths.push(lengths[i]! + Math.hypot(q[0] - p[0], q[1] - p[1]));
  });
  const total = lengths.at(-1)!;
  return (t) => {
    const target = Math.min(Math.max(t, 0), 1) * total;
    let i = 0;
    while (i < line.length - 1 && lengths[i + 1]! < target) i++;
    const f = (target - lengths[i]!) / (lengths[i + 1]! - lengths[i]! || 1);
    const p = line[i]!;
    const q = line[(i + 1) % line.length]!;
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0];
  };
}

/** A frame stands on its edge, so from the front it is thin and crisp and from the side it has depth. */
const frame = (depth: number, thickness = 0.022) => ({
  twist: () => 0,
  width: () => depth,
  thickness: () => thickness,
});

export const BROWSER = { w: 1, h: 0.62 };
export const PHONE = { w: 0.38, h: 0.8 };
export const CHART = { w: 1, floor: -0.52 };

const browser = buildShape({
  curve: outline([
    { x: -BROWSER.w, y: -BROWSER.h, r: 0.07 },
    { x: BROWSER.w, y: -BROWSER.h, r: 0.07 },
    { x: BROWSER.w, y: BROWSER.h, r: 0.07 },
    { x: -0.42, y: BROWSER.h, r: 0.05 },
    { x: -0.47, y: BROWSER.h + 0.09, r: 0.05 },
    { x: -BROWSER.w, y: BROWSER.h + 0.09, r: 0.06 },
  ]),
  ...frame(0.26),
});

const phone = buildShape({
  curve: outline([
    { x: -PHONE.w, y: -PHONE.h, r: 0.13 },
    { x: PHONE.w, y: -PHONE.h, r: 0.13 },
    { x: PHONE.w, y: PHONE.h, r: 0.13 },
    { x: -PHONE.w, y: PHONE.h, r: 0.13 },
  ]),
  ...frame(0.3),
});

const chart = buildShape({
  curve: outline([
    { x: -CHART.w, y: CHART.floor, r: 0.04 },
    { x: CHART.w, y: CHART.floor, r: 0.04 },
    { x: CHART.w, y: 0.56, r: 0.05 },
    { x: 0.62, y: 0.2, r: 0.14 },
    { x: 0.3, y: 0.27, r: 0.14 },
    { x: -0.06, y: -0.1, r: 0.14 },
    { x: -0.4, y: 0.02, r: 0.14 },
    { x: -CHART.w, y: -0.3, r: 0.05 },
  ]),
  ...frame(0.3),
});

/**
 * Chooses the starting sample and direction that keep every part of `shape`
 * closest to the matching part of `reference`, so a morph takes the short way
 * and never turns the ribbon inside out.
 */
export function align(shape: RibbonShape, reference: RibbonShape): RibbonShape {
  const n = SAMPLES;
  let best = { cost: Infinity, shift: 0, step: 1 };
  for (const step of [1, -1]) {
    for (let shift = 0; shift < n; shift += 2) {
      let cost = 0;
      for (let i = 0; i < n; i += 5) {
        const j = (((shift + step * i) % n) + n) % n;
        for (let c = 0; c < 3; c++) cost += (shape.points[j * 3 + c]! - reference.points[i * 3 + c]!) ** 2;
      }
      if (cost < best.cost) best = { cost, shift, step };
    }
  }
  const out: RibbonShape = {
    points: new Float32Array(n * 3),
    across: new Float32Array(n * 3),
    width: new Float32Array(n),
    thickness: new Float32Array(n),
  };
  let agree = 0;
  for (let i = 0; i < n; i++) {
    const j = (((best.shift + best.step * i) % n) + n) % n;
    out.points.set(shape.points.subarray(j * 3, j * 3 + 3), i * 3);
    out.across.set(shape.across.subarray(j * 3, j * 3 + 3), i * 3);
    out.width[i] = shape.width[j]!;
    out.thickness[i] = shape.thickness[j]!;
    for (let c = 0; c < 3; c++) agree += out.across[i * 3 + c]! * reference.across[i * 3 + c]!;
  }
  // The cross-section is symmetrical, so facing the other way is the same ribbon.
  if (agree < 0) out.across.forEach((v, i) => (out.across[i] = -v));
  return out;
}

/** A loose, twisting band. The ribbon relaxes through it, so corners melt and re-form instead of being cut off. */
const soft = buildShape({
  curve: (t) => {
    const a = t * TAU;
    return [0.72 * Math.cos(a), 0.66 * Math.sin(a), 0.16 * Math.sin(2 * a + 0.6)];
  },
  twist: (s) => 0.6 * Math.sin(s * TAU),
  width: () => 0.3,
  thickness: () => 0.022,
});

export function authoredShapes(): RibbonShape[] {
  const first = buildShape(loop);
  const second = align(browser, first);
  const third = align(phone, second);
  const fourth = align(chart, third);
  return [first, second, third, fourth, first, first, first, align(soft, third)];
}

/** The S as a ribbon. The first PATH_VISIBLE samples are on the page; the rest pass behind the camera. */
export const PATH_VISIBLE = 370;

export function pathShape(points: [number, number][], unit: number, breadth: number): RibbonShape {
  const curve = new CatmullRomCurve3(
    points.map(([x, y], i) => new Vector3(x * unit, -y * unit, 0.12 * Math.cos(i * Math.PI))),
    false,
    "centripetal",
  );
  curve.arcLengthDivisions = 800;
  const line = curve.getSpacedPoints(PATH_VISIBLE - 1).map((p) => p.toArray() as Vec3);
  const [a, b] = [line.at(-1)!, line[0]!];
  const rest = SAMPLES - PATH_VISIBLE;
  for (let i = 1; i <= rest; i++) {
    const t = i / (rest + 1);
    line.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 14 * Math.sin(Math.PI * t)]);
  }
  const turns = points.length;
  return shapeFromPoints(line, {
    twist: (s) => 1.15 + 0.5 * Math.sin((s / (PATH_VISIBLE / SAMPLES)) * Math.PI * turns * 0.5),
    // Nothing to see on the way back behind the camera, and no shadow from it either.
    width: (s) => (s * SAMPLES < PATH_VISIBLE ? breadth * unit : 0),
    thickness: (s) => (s * SAMPLES < PATH_VISIBLE ? 0.02 : 0),
  });
}

/** The ribbon opened around the form: a broad band that leans in and out as it goes round. Squarer on a phone, to clear the words. */
export function cupShape(w: number, h: number, breadth: number, squareness = 4): RibbonShape {
  const point = (s: number): Vec3 => {
    const t = s * TAU - Math.PI / 2;
    const c = Math.cos(t);
    const d = Math.sin(t);
    const r = (Math.abs(c) ** squareness + Math.abs(d) ** squareness) ** (-1 / squareness);
    return [c * r * w, d * r * h, 0.22 * Math.sin(2 * t)];
  };
  return shapeFromPoints(sampleEvenly(point), {
    twist: (s) => 0.65 + 0.4 * Math.cos(s * TAU * 2),
    width: () => breadth,
    thickness: () => 0.022,
  });
}

/** The infinity loop at a given size and height above the centre, for the moment the enquiry is sent. */
export function closedLoop(size: number, lift: number): RibbonShape {
  const tilt = (s: number): Vec3 => {
    const [x, y, z] = lemniscate(s);
    return [x * size, y * size * 0.95 + z * size * 0.35 + lift, z * size * 0.9];
  };
  return shapeFromPoints(sampleEvenly(tilt), {
    twist: loop.twist,
    width: (s) => loop.width(s) * size,
    thickness: () => 0.022,
  });
}

/** The loop pulled into a knot, for the page that is not there. */
export function knotShape(): RibbonShape {
  const point = (s: number): Vec3 => {
    const t = s * TAU;
    return [(Math.sin(t) + 2 * Math.sin(2 * t)) / 3, (Math.cos(t) - 2 * Math.cos(2 * t)) / 3, -0.34 * Math.sin(3 * t)];
  };
  return shapeFromPoints(sampleEvenly(point), { twist: (s) => 0.5 + 0.35 * Math.sin(s * TAU * 3), width: () => 0.3, thickness: () => 0.024 });
}
