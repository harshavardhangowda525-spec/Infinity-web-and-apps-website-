"use client";

import { useEffect } from "react";
import { useMotion } from "@/lib/tierStore";

/** Smooth wheel scrolling with a mouse. Touch scrolling and reduced motion stay native. */
export function SmoothScroll() {
  const motion = useMotion();

  useEffect(() => {
    if (motion === "reduced" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let cancelled = false;
    let stop = () => {};
    void import("@/lib/smoothScroll").then(({ startSmoothScroll }) => {
      if (!cancelled) stop = startSmoothScroll();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [motion]);

  return null;
}
