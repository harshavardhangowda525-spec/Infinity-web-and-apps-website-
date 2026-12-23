"use client";

import { useEffect, useRef } from "react";
import { loopPath } from "./LoopMark";

/** The name, very large, with the ribbon's edge light passing once behind it. */
export function BigLogo() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        el.querySelector("svg")!.dataset.seen = "true";
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="relative my-10 select-none md:my-16">
      <svg
        viewBox="-56 -22 112 44"
        fill="none"
        className="big-loop absolute left-1/2 top-1/2 w-[92%] -translate-x-1/2 -translate-y-1/2"
      >
        <path d={loopPath} stroke="var(--color-graphite)" strokeWidth="0.9" />
        <path d={loopPath} className="edge-light" pathLength={1} stroke="var(--color-marigold)" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
      <p className="display relative whitespace-nowrap py-[5vw] text-center text-[19.5vw] font-bold leading-none">infinity</p>
    </div>
  );
}
