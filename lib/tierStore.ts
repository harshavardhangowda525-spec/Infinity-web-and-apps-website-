"use client";

import { useEffect, useSyncExternalStore } from "react";
import { chooseTier, isTier, MOTION_KEY, stepDown, type MotionPreference, type Tier } from "./tier";

type Current = Tier | "pending";
const listeners = new Set<() => void>();
const root = () => document.documentElement;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function setTier(tier: Tier) {
  root().dataset.tier = tier;
  listeners.forEach((listener) => listener());
}

function readGpu(): string | null {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch {
    return null;
  }
}

/**
 * For reviewing: `?tier=high|medium|low|still` holds one tier until the tab is
 * closed, and `?tier=auto` lets go of it.
 */
export function forcedTier(): Tier | null {
  let asked = new URLSearchParams(location.search).get("tier");
  try {
    if (asked) sessionStorage.setItem("tier", asked);
    else asked = sessionStorage.getItem("tier");
  } catch {
    // Storage blocked: the address alone decides.
  }
  return isTier(asked) ? asked : null;
}

/** Chooses a tier for this device. */
export function detectTier() {
  const forced = forcedTier();
  const motion = root().dataset.motion as MotionPreference;
  if (motion !== "reduced" && forced) return setTier(forced);
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const saveData = nav.connection?.saveData ?? false;
  const skipGpu = motion === "reduced" || saveData;
  setTier(
    chooseTier({
      motion,
      saveData,
      gpu: skipGpu ? null : readGpu(),
      memory: nav.deviceMemory,
      cores: nav.hardwareConcurrency || 4,
      touch: matchMedia("(pointer: coarse)").matches,
      viewportWidth: window.innerWidth,
    }),
  );
}

export function dropTier() {
  const current = root().dataset.tier;
  if (isTier(current)) setTier(stepDown(current));
}

/** The live scene could not start or lost its context: show the picture instead. */
export function giveUpOnWebGL() {
  setTier("low");
}

export function setMotion(motion: MotionPreference) {
  root().dataset.motion = motion;
  try {
    localStorage.setItem(MOTION_KEY, motion);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  detectTier();
}

const readTier = (): Current => (isTier(root().dataset.tier) ? (root().dataset.tier as Tier) : "pending");
const readMotion = () => root().dataset.motion as MotionPreference;

export const useTier = () => useSyncExternalStore<Current>(subscribe, readTier, () => "pending");
export const useMotion = () => useSyncExternalStore<MotionPreference>(subscribe, readMotion, () => "full");

/** For pages without the 3D scene, which otherwise makes the choice. */
export function useFilmMode(): "film" | "still" {
  const tier = useTier();
  useEffect(() => {
    if (readTier() === "pending") detectTier();
  }, []);
  return tier === "still" || tier === "pending" ? "still" : "film";
}
