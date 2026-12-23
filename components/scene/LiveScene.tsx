"use client";

import { useFrame } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { createFrameWatch, type Tier } from "@/lib/tier";
import { dropTier, giveUpOnWebGL } from "@/lib/tierStore";
import { JourneyScene } from "./JourneyScene";
import StageCanvas from "./StageCanvas";

const HighEffects = lazy(() => import("./HighEffects").then((module) => ({ default: module.HighEffects })));

const INTRO_KEY = "loop-drawn";

function introPending() {
  try {
    return sessionStorage.getItem(INTRO_KEY) === null;
  } catch {
    return true;
  }
}

function rememberIntro() {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage blocked: the drawing-in simply plays again next time.
  }
}

/** Steps the quality down when the device cannot hold 45 fps. */
function FrameWatch() {
  const watch = useMemo(() => createFrameWatch(), []);
  const [started] = useState(() => performance.now());
  useFrame((_, delta) => {
    // The first second is shader compilation, which says nothing about the frame rate.
    if (performance.now() - started > 1000 && watch(delta)) dropTier();
  });
  return null;
}

export default function LiveScene({ tier, forced }: { tier: Extract<Tier, "high" | "medium">; forced: boolean }) {
  const [active, setActive] = useState(true);
  const [intro] = useState(introPending);

  useEffect(() => {
    const live = [...document.querySelectorAll("[data-live]")];
    const onScreen = new Set<Element>();
    const update = () => setActive(onScreen.size > 0 && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) onScreen.add(target);
        else onScreen.delete(target);
      }
      update();
    });
    live.forEach((section) => observer.observe(section));
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const scene = useMemo(
    () => (
      <>
        <JourneyScene intro={intro} liveMake={tier === "high"} onIntroEnd={rememberIntro} />
        {tier === "high" && (
          <Suspense fallback={null}>
            <HighEffects />
          </Suspense>
        )}
        {!forced && <FrameWatch key={tier} />}
      </>
    ),
    [intro, tier, forced],
  );

  return (
    <StageCanvas maxDpr={tier === "high" ? 2 : 1.5} active={active} onFail={giveUpOnWebGL}>
      {scene}
    </StageCanvas>
  );
}
