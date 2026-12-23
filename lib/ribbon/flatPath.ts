import { pathThrough, type Box } from "./pathPoints";

/** The same S as an SVG path (Catmull-Rom written as Béziers). */
export function smoothPath(steps: Box[], width: number, height: number): string {
  const p = pathThrough(steps, width, height);
  let d = `M${p[0]!.join(" ")}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!;
    const b = p[i]!;
    const c = p[i + 1]!;
    const e = p[Math.min(p.length - 1, i + 2)]!;
    const span = Math.hypot(c[0] - b[0], c[1] - b[1]);
    // Handles as long as a third of their own stretch, so a short bend between two long runs stays round.
    const handle = (from: [number, number], to: [number, number], around: [number, number], sign: number) => {
      const reach = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
      const length = (sign * Math.min(span * 0.42, 260)) / reach;
      return `${(around[0] + (to[0] - from[0]) * length).toFixed(1)} ${(around[1] + (to[1] - from[1]) * length).toFixed(1)}`;
    };
    d += `C${handle(a, c, b, 1)} ${handle(b, e, c, -1)} ${c.map((n) => n.toFixed(1)).join(" ")}`;
  }
  return d;
}
