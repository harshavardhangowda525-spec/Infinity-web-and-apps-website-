"use client";

import { setMotion, useMotion } from "@/lib/tierStore";

export function MotionSwitch() {
  const reduced = useMotion() === "reduced";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      onClick={() => setMotion(reduced ? "full" : "reduced")}
      className="flex min-h-11 items-center gap-3 text-bone"
    >
      Reduce motion
      <span className="switch" />
    </button>
  );
}
