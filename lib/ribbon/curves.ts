/**
 * The ribbon's shapes, as data. Every shape is the same number of samples
 * around a closed curve, so any shape can blend into any other by
 * interpolating matching samples in the vertex shader.
 */
export const SAMPLES = 400;

/** Rows of the shape texture. Path, cup and close are measured from the page while it runs. */
export const ROW = { loop: 0, browser: 1, phone: 2, chart: 3, path: 4, cup: 5, close: 6, soft: 7 } as const;

export type Vec3 = [number, number, number];

export type RibbonShape = {
  /** Centre line, SAMPLES × 3. */
  points: Float32Array;
  /** Unit vector across the ribbon's broad face, SAMPLES × 3. Carries the twist. */
  across: Float32Array;
  width: Float32Array;
  thickness: Float32Array;
};

export type ShapeSpec = {
  curve: (t: number) => Vec3;
  /** Angle of the broad face away from the transported frame, over s in 0..1. Must be periodic. */
  twist: (s: number) => number;
  width: (s: number) => number;
  thickness: (s: number) => number;
};

const TAU = Math.PI * 2;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalise = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

/** Rodrigues rotation of v around the unit axis k. */
function rotate(v: Vec3, k: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const kv = cross(k, v);
  const kd = dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * kd, v[1] * c + kv[1] * s + k[1] * kd, v[2] * c + kv[2] * s + k[2] * kd];
}

/** Samples a closed curve at equal distances along its length. */
export function sampleEvenly(curve: (t: number) => Vec3, count = SAMPLES): Vec3[] {
  const fine = count * 16;
  const raw: Vec3[] = [];
  const lengths = [0];
  for (let i = 0; i <= fine; i++) {
    raw.push(curve(i / fine));
    if (i > 0) {
      const d = sub(raw[i]!, raw[i - 1]!);
      lengths.push(lengths[i - 1]! + Math.hypot(...d));
    }
  }
  const total = lengths[fine]!;
  const out: Vec3[] = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const target = (i / count) * total;
    while (lengths[j + 1]! < target) j++;
    const f = (target - lengths[j]!) / (lengths[j + 1]! - lengths[j]!);
    const a = raw[j]!;
    const b = raw[j + 1]!;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
  }
  return out;
}

export function buildShape(spec: ShapeSpec): RibbonShape {
  return shapeFromPoints(sampleEvenly(spec.curve), spec);
}

/** Frames, twist and section for a closed line that has already been sampled. */
export function shapeFromPoints(p: Vec3[], spec: Omit<ShapeSpec, "curve">): RibbonShape {
  const n = p.length;
  const tangent = p.map((_, i) => normalise(sub(p[(i + 1) % n]!, p[(i - 1 + n) % n]!)));

  // Parallel transport: carry one frame along the curve by the smallest
  // rotation at each step. Frenet frames would flip at the inflection.
  const start: Vec3 = [0, 0, 1];
  const t0 = tangent[0]!;
  const k = dot(start, t0);
  const frame: Vec3[] = [normalise([start[0] - t0[0] * k, start[1] - t0[1] * k, start[2] - t0[2] * k])];
  const carry = (v: Vec3, from: Vec3, to: Vec3): Vec3 => {
    const axis = cross(from, to);
    const sin = Math.hypot(...axis);
    return sin < 1e-9 ? v : rotate(v, normalise(axis), Math.atan2(sin, dot(from, to)));
  };
  for (let i = 1; i < n; i++) frame.push(carry(frame[i - 1]!, tangent[i - 1]!, tangent[i]!));

  // A closed curve does not bring the frame back to where it began. Spread
  // that leftover angle over the whole length so the ends meet exactly.
  const back = carry(frame[n - 1]!, tangent[n - 1]!, t0);
  const leftover = Math.atan2(dot(cross(back, frame[0]!), t0), dot(back, frame[0]!));

  const shape: RibbonShape = {
    points: new Float32Array(n * 3),
    across: new Float32Array(n * 3),
    width: new Float32Array(n),
    thickness: new Float32Array(n),
  };
  for (let i = 0; i < n; i++) {
    const s = i / n;
    shape.points.set(p[i]!, i * 3);
    shape.across.set(rotate(frame[i]!, tangent[i]!, leftover * s + spec.twist(s)), i * 3);
    shape.width[i] = spec.width(s);
    shape.thickness[i] = spec.thickness(s);
  }
  return shape;
}

/**
 * The infinity loop. It starts on the rear strand at the crossing, so the
 * place where the line meets itself is hidden behind the front strand.
 */
export function lemniscate(s: number): Vec3 {
  const t = s * TAU - Math.PI / 2;
  const d = 1 + Math.sin(t) ** 2;
  return [Math.cos(t) / d, (Math.sin(t) * Math.cos(t)) / d, 0.35 * Math.sin(t)];
}

export const loop: ShapeSpec = {
  curve: lemniscate,
  // Stands on edge around the bends, the way a real strip has to, and turns
  // its broad face towards the viewer where the strands cross.
  twist: (s) => 0.35 + 0.75 * Math.cos(s * TAU * 2),
  width: (s) => 0.25 + 0.04 * Math.cos(s * TAU * 2),
  thickness: () => 0.022,
};
