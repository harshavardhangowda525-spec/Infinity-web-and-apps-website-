"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type FilmVariant = "desktop" | "phone";

export type ScrollFilmProps = {
  /** Address of one frame, without its extension. Both .avif and .webp must exist. */
  src: (frame: number, variant: FilmVariant) => string;
  frameCount: Record<FilmVariant, number>;
  /** The point that must stay in view when the frame is cropped, 0..1 from the top left. */
  focal?: Record<FilmVariant, [number, number]>;
  /**
   * cover: the picture fills the window behind the captions. contain: all of it
   * is always visible, in the room that the header and the captions leave.
   */
  fit?: "cover" | "contain";
  /** Turns scroll, 0..1, into the place in the film, 0..1. Even by default. */
  pace?: (progress: number) => number;
  /** Scrub length, in viewport heights. */
  length: number;
  /** The page begins with this film: its first frame is fetched at once and it starts with the first scroll. */
  opening?: boolean;
  /** Shown until the first frame is ready. */
  poster?: string;
  /** What the film shows, for people who cannot see it. Leave out when the captions already say it. */
  alt?: string;
  /**
   * film: frames are fetched and drawn. live: a 3D scene plays in their place, with the same captions and timing.
   * still: nothing moves and nothing is fetched; the captions stand as ordinary content.
   */
  mode?: "film" | "live" | "still";
  id: string;
  /** Called with the smoothed progress, 0..1. */
  onProgress?: (progress: number) => void;
  /**
   * Captions pinned over the film. An element with data-from and data-to is
   * shown between those points of the scroll.
   */
  children?: ReactNode;
};

/** A film the visitor plays by scrolling. Frames are drawn to a canvas; no video is ever seeked. */
export function ScrollFilm({ src, frameCount, focal, fit = "cover", pace, length, poster, alt, mode = "film", id, opening = false, onProgress, children }: ScrollFilmProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ src, frameCount, focal, fit, pace, onProgress, opening });
  useEffect(() => {
    latest.current = { src, frameCount, focal, fit, pace, onProgress, opening };
  });

  useEffect(() => {
    if (!wrapper.current || mode === "still") return;
    const el = wrapper.current;
    let cancelled = false;
    let stop = () => {};
    // The engine brings GSAP with it, so it arrives after the page is readable.
    void import("./filmEngine").then(({ startFilm }) => {
      if (!cancelled) stop = startFilm(el, canvas.current, latest);
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [mode]);

  return (
    <div ref={wrapper} className={fit === "contain" ? "film film-whole" : "film"} style={{ "--film-length": length } as React.CSSProperties}>
      <div id={id} className="film-stage">
        {mode === "film" && (
          <canvas
            ref={canvas}
            className="film-canvas"
            {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
            style={poster ? { backgroundImage: `url(${poster})` } : undefined}
          />
        )}
        {children}
      </div>
    </div>
  );
}
