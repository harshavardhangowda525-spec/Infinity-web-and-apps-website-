"use client";

import { useSyncExternalStore } from "react";
import { kinds, type Design } from "./designKinds";

/** The homepage a visitor put together on /websites, on its way to the enquiry form. Kept in this tab only. */

export const NAME_LIMIT = 40;
const KEY = "design";
const listeners = new Set<() => void>();
/** undefined until this tab's storage has been read. */
let current: Design | null | undefined;

const isDesign = (value: unknown): value is Design =>
  typeof value === "object" && value !== null && typeof (value as Design).business === "string" && Object.hasOwn(kinds, String((value as Design).kind));

function read(): Design | null {
  if (current !== undefined) return current;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    current = isDesign(saved) ? { business: saved.business.slice(0, NAME_LIMIT), kind: saved.kind } : null;
  } catch {
    current = null;
  }
  return current;
}

export function keepDesign(design: Design | null) {
  current = design && { business: design.business.trim().slice(0, NAME_LIMIT), kind: design.kind };
  try {
    if (current) sessionStorage.setItem(KEY, JSON.stringify(current));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage switched off: it still reaches the form while the page stays open.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useDesign = () => useSyncExternalStore(subscribe, read, () => null);
