"use client";

import { useRef, type ReactNode } from "react";

/** The frame a client's website scrolls in. The rest of it is fetched as soon as someone reaches for it. */
export function SiteScroller({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const fetchAll = () => frame.current?.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
  return (
    // Lenis leaves the wheel alone here; the keyboard scrolls it too once it has focus.
    <div
      ref={frame}
      className={`site-scroll ${className}`}
      tabIndex={0}
      role="region"
      aria-label={label}
      data-lenis-prevent
      onPointerEnter={fetchAll}
      onFocus={fetchAll}
      onScroll={fetchAll}
    >
      {children}
    </div>
  );
}
