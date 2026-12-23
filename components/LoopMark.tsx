import { lemniscate, sampleEvenly } from "@/lib/ribbon/curves";

/** Never “-0”: the server and the browser can land on either side of zero, and the markup must match. */
const tenth = (v: number) => Math.round(v * 10) / 10 + 0;

/** The ribbon's own curve, flattened: the logo and the 3D loop share one source. */
export const loopPath =
  "M" +
  sampleEvenly(lemniscate, 160)
    .map(([x, y]) => `${tenth(x * 50)} ${tenth(-y * 50)}`)
    .join("L") +
  "Z";

export function LoopMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-56 -25 112 50" aria-hidden="true" className={className} fill="none">
      <path d={loopPath} stroke="var(--color-marigold)" strokeWidth="9" strokeLinejoin="round" />
    </svg>
  );
}
