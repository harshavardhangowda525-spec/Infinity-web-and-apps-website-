"use client";

import { useEffect, useState } from "react";
import { stepsLayout } from "@/lib/stepsLayout";
import { useTier } from "@/lib/tierStore";

/** The light's tail: strokes of falling length, laid over each other. */
const TAIL = Array.from({ length: 14 }, (_, i) => 0.1 * (1 - i / 14) ** 1.6 + 0.004);

type Drawing = { d: string; width: number; height: number; broad: number };

/** The path as a flat drawing, for the Low and Still tiers. The live ribbon follows the same points. */
export function StepsRibbon() {
  const tier = useTier();
  const flat = tier === "low" || tier === "still";
  const [drawing, setDrawing] = useState<Drawing | null>(null);

  useEffect(() => {
    if (!flat) return;
    const section = document.getElementById("steps");
    if (!section) return;
    let live = true;
    const measure = async () => {
      const { smoothPath } = await import("@/lib/ribbon/flatPath");
      const { boxes, width, height } = stepsLayout();
      if (live && boxes.length > 0) setDrawing({ d: smoothPath(boxes, width, height), width, height, broad: width < 768 ? 30 : 56 });
    };
    const observer = new ResizeObserver(() => void measure());
    observer.observe(section);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [flat]);

  if (!flat || !drawing) return null;
  const { d, width, height, broad } = drawing;
  return (
    <svg aria-hidden="true" className="steps-flat" width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <defs>
        <linearGradient id="steps-metal" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="190" y2="330" spreadMethod="reflect">
          <stop offset="0" stopColor="#20232f" />
          <stop offset="0.45" stopColor="#3d4254" />
          <stop offset="0.7" stopColor="#83889b" />
          <stop offset="1" stopColor="#34384a" />
        </linearGradient>
      </defs>
      {[1.5, 1.25, 1].map((spread) => (
        <path key={spread} d={d} transform="translate(12 18)" stroke="#2a1d0a" strokeOpacity="0.07" strokeWidth={broad * spread} />
      ))}
      <path d={d} stroke="var(--color-marigold)" strokeWidth={broad} />
      <path d={d} stroke="url(#steps-metal)" strokeWidth={broad - 5} />
      {TAIL.map((tail) => (
        <path
          key={tail}
          d={d}
          className="steps-light"
          pathLength={1}
          stroke="var(--color-marigold)"
          strokeOpacity={0.17}
          strokeWidth={broad - 3}
          strokeDasharray={`${tail} 2`}
          style={{ "--tail": tail } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}
