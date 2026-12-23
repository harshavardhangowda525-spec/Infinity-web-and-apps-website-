"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { detectTier, forcedTier, useTier } from "@/lib/tierStore";

const LiveScene = dynamic(() => import("./scene/LiveScene"), { ssr: false });
const HomeScroll = dynamic(() => import("./home/HomeScroll"), { ssr: false });

/**
 * The page's one canvas, laid over every section's ground and under its words.
 * Waits for the headline to be on screen, then picks a tier and brings in only
 * what that tier needs.
 */
export function PageScene() {
  const tier = useTier();
  const [painted, setPainted] = useState(false);
  const [forced, setForced] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      setForced(forcedTier() !== null);
      detectTier();
      if (document.documentElement.dataset.tier === "low") {
        try {
          if (!sessionStorage.getItem("loop-drawn")) document.documentElement.dataset.drawn = "now";
          sessionStorage.setItem("loop-drawn", "1");
        } catch {
          // Storage blocked: skip the drawing-in.
        }
      }
      setPainted(true);
    };
    void document.fonts.ready.then(() => requestAnimationFrame(() => setTimeout(start, 0)));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!painted || tier === "pending" || tier === "still") return null;
  return (
    <>
      {(tier === "high" || tier === "medium") && (
        <div className="page-canvas" aria-hidden="true">
          <LiveScene tier={tier} forced={forced} />
        </div>
      )}
      <HomeScroll key={tier === "low" ? "picture" : "live"} />
    </>
  );
}
