import type { RefObject } from "react";
import { coverRect, loadOrder, nearestFrame } from "@/lib/filmFrames";
import { gsap } from "@/lib/gsap";
import type { FilmVariant, ScrollFilmProps } from "./ScrollFilm";

const PARALLEL = 6;
/** One transparent pixel. Asking the browser to decode it is the only sure test for AVIF. */
const AVIF_PIXEL =
  "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";

let extension: Promise<"avif" | "webp"> | null = null;
function frameExtension() {
  extension ??= new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.width > 0 ? "avif" : "webp");
    image.onerror = () => resolve("webp");
    image.src = AVIF_PIXEL;
  });
  return extension;
}

type Options = Pick<ScrollFilmProps, "src" | "frameCount" | "focal" | "onProgress" | "opening">;

export function startFilm(wrapper: HTMLElement, canvas: HTMLCanvasElement | null, options: RefObject<Options>): () => void {
  const captions = [...wrapper.querySelectorAll<HTMLElement>("[data-from]")].map((el) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
  }));
  const state = { progress: 0 };
  const cleanup: (() => void)[] = [];
  let draw = () => {};

  const caption = () => {
    for (const { el, from, to } of captions) {
      const fade = 0.035;
      const up = from <= 0 ? 1 : Math.min(1, Math.max(0, (state.progress - from) / fade));
      const down = to >= 1 ? 1 : Math.min(1, Math.max(0, (to - state.progress) / fade));
      const shown = Math.min(up, down);
      el.style.opacity = String(shown);
      el.style.transform = `translate3d(0, ${(1 - up) * 28 - (1 - down) * 28}px, 0)`;
      el.style.pointerEvents = shown > 0.5 ? "auto" : "none";
    }
  };

  const tween = gsap.fromTo(
    state,
    { progress: 0 },
    {
      progress: 1,
      ease: "none",
      scrollTrigger: { trigger: wrapper, start: options.current?.opening ? "top top" : "top 35%", end: "bottom bottom", scrub: 0.6 },
      onUpdate: () => {
        caption();
        draw();
        options.current?.onProgress?.(state.progress);
      },
    },
  );
  caption();
  options.current?.onProgress?.(state.progress);
  cleanup.push(() => {
    tween.scrollTrigger?.kill();
    tween.kill();
    for (const { el } of captions) el.removeAttribute("style");
  });

  // Tabbing to a link in a caption that is not showing scrolls to where it is.
  const onFocus = (event: FocusEvent) => {
    const hit = captions.find(({ el }) => el.contains(event.target as Node));
    const trigger = tween.scrollTrigger;
    if (!hit || !trigger || (state.progress >= hit.from && state.progress <= hit.to)) return;
    const middle = Math.min(1, (hit.from + Math.min(hit.to, 1)) / 2);
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * middle, behavior: "instant" });
  };
  wrapper.addEventListener("focusin", onFocus);
  cleanup.push(() => wrapper.removeEventListener("focusin", onFocus));

  if (canvas) cleanup.push(play(wrapper, canvas, options, state, (fn) => (draw = fn)));
  return () => cleanup.forEach((fn) => fn());
}

function play(
  wrapper: HTMLElement,
  canvas: HTMLCanvasElement,
  options: RefObject<Options>,
  state: { progress: number },
  onDraw: (draw: () => void) => void,
) {
  const pen = canvas.getContext("2d")!;
  let variant: FilmVariant = "desktop";
  let frames: (ImageBitmap | undefined)[] = [];
  let drawn = -1;
  let loading: AbortController | null = null;
  let near = false;

  const count = () => options.current!.frameCount[variant];
  const draw = (force = false) => {
    const wanted = Math.round(state.progress * (count() - 1));
    const at = nearestFrame(wanted, count(), (i) => frames[i] !== undefined);
    if (at < 0 || (at === drawn && !force)) return;
    const frame = frames[at]!;
    const { width: w, height: h } = canvas;
    const r = coverRect(w, h, frame.width, frame.height, options.current!.focal?.[variant] ?? [0.5, 0.5]);
    pen.clearRect(0, 0, w, h);
    pen.drawImage(frame, r.x, r.y, r.w, r.h);
    drawn = at;
    canvas.dataset.frame = String(at);
  };
  onDraw(() => draw());

  const load = async (only?: number) => {
    if (loading) return;
    const run = (loading = new AbortController());
    const type = await frameExtension();
    const queue = only === undefined ? loadOrder(count()).filter((i) => !frames[i]) : [only];
    const which = variant;
    const worker = async () => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
        try {
          const response = await fetch(`${options.current!.src(i, which)}.${type}`, { signal: run.signal });
          if (!response.ok) continue;
          const bitmap = await createImageBitmap(await response.blob());
          if (run.signal.aborted) return bitmap.close();
          frames[i] = bitmap;
          draw();
        } catch {
          // Aborted, or one frame lost on a poor connection: its neighbour is drawn instead.
          if (run.signal.aborted) return;
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    if (only !== undefined && loading === run) {
      loading = null;
      if (near) void load();
    }
  };
  const release = () => {
    loading?.abort();
    loading = null;
    frames.forEach((frame) => frame?.close());
    frames = [];
    drawn = -1;
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const touch = matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio, touch ? 1.5 : 2);
    const next: FilmVariant = box.width < box.height ? "phone" : "desktop";
    if (next !== variant) {
      release();
      variant = next;
      if (near) void load();
      else if (options.current!.opening) void load(0);
    }
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    draw(true);
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);

  // Fetch from 1.5 viewports away; let the memory go past 3.
  const approach = new IntersectionObserver(
    ([entry]) => {
      near = entry!.isIntersecting;
      if (near) void load();
    },
    { rootMargin: "150% 0px" },
  );
  const depart = new IntersectionObserver(([entry]) => !entry!.isIntersecting && release(), { rootMargin: "300% 0px" });
  // Someone who reads the first screen and leaves should not pay for the film.
  const watch = () => {
    approach.observe(wrapper);
    depart.observe(wrapper);
  };
  if (window.scrollY === 0 && options.current!.opening) void load(0);
  if (window.scrollY > 0) watch();
  else window.addEventListener("scroll", watch, { once: true, passive: true });

  return () => {
    window.removeEventListener("scroll", watch);
    approach.disconnect();
    depart.disconnect();
    sizes.disconnect();
    release();
  };
}

