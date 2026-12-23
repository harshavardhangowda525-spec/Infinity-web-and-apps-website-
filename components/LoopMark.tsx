import { lemniscate, sampleEvenly } from "@/lib/ribbon/curves";

/** The ribbon's own curve, flattened: the logo and the 3D loop share one source. */
export const loopPath =
  "M" +
  sampleEvenly(lemniscate, 160)
    .map(([x, y]) => `${(x * 50).toFixed(1)} ${(-y * 50).toFixed(1)}`)
    .join("L") +
  "Z";

export function LoopMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-56 -25 112 50" aria-hidden="true" className={className} fill="none">
      <path d={loopPath} stroke="var(--color-marigold)" strokeWidth="9" strokeLinejoin="round" />
    </svg>
  );
}
