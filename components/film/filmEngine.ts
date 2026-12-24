import type { RefObject } from "react";
import { coverRect, isKey, nearestFrame, nextToLoad } from "@/lib/filmFrames";
import { gsap } from "@/lib/gsap";
import type { FilmVariant, ScrollFilmProps } from "./ScrollFilm";

const PARALLEL = 6;
/** Unpacking happens off the main thread; more at once would only make the nearest one wait. */
const DECODERS = 3;
/** Memory for unpacked pictures, in bytes. All of a film at once can be over 600 MB, which makes a phone stutter. */
const ROOM = { touch: 110e6, mouse: 240e6 };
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

type Options = Pick<ScrollFilmProps, "src" | "frameCount" | "focal" | "fit" | "pace" | "onProgress" | "opening">;

export function startFilm(wrapper: HTMLElement, canvas: HTMLCanvasElement | null, options: RefObject<Options>): () => void {
  const captions = [...wrapper.querySelectorAll<HTMLElement>("[data-from]")].map((el) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
  }));
  const state = { progress: 0 };
  const cleanup: (() => void)[] = [];
  let draw = () => {};

  const shownNow = new Map<HTMLElement, string>();
  const caption = () => {
    for (const { el, from, to } of captions) {
      const fade = 0.035;
      const up = from <= 0 ? 1 : Math.min(1, Math.max(0, (state.progress - from) / fade));
      const down = to >= 1 ? 1 : Math.min(1, Math.max(0, (to - state.progress) / fade));
      const shown = Math.min(up, down);
      const key = `${up} ${down}`;
      if (shownNow.get(el) === key) continue;
      shownNow.set(el, key);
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
      scrollTrigger: { trigger: wrapper, start: options.current?.opening ? "top top" : "top 35%", end: "bottom bottom", scrub: 0.25 },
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
  const touch = matchMedia("(pointer: coarse)").matches;
  let variant: FilmVariant = "desktop";
  /** The files as they came, a megabyte or so for a whole film. */
  let files = new Map<number, Blob>();
  /** The unpacked pictures: the key frames, and those around the visitor. */
  let pictures = new Map<number, ImageBitmap>();
  let unpacking = new Set<number>();
  let drawn = "";
  let session = { asked: new Set<number>(), running: 0, abort: new AbortController() };
  /** How much may be fetched: nothing, the first frame, enough for the first movement, or all. */
  let wants: 0 | 1 | 2 | 3 = 0;
  let near = false;
  let settling: ReturnType<typeof setTimeout> | undefined;

  const count = () => options.current!.frameCount[variant];
  /** The place in the film, in frames. It may lie between two. */
  const view = { at: 0 };

  let box = canvas.getBoundingClientRect();

  const paint = (force = false) => {
    let low = Math.floor(view.at);
    let high = Math.min(count() - 1, low + 1);
    let mix = view.at - low;
    if (mix < 0.02 || mix > 0.98 || !pictures.has(low) || !pictures.has(high)) {
      low = high = nearestFrame(Math.round(view.at), count(), (i) => pictures.has(i));
      mix = 0;
    }
    if (low < 0) return;
    const now = `${low} ${mix.toFixed(2)}`;
    if (now === drawn && !force) return;
    drawn = now;
    const { focal, fit } = options.current!;
    const { width: pw, height: ph } = pictures.get(low)!;
    // The canvas has one pixel for each visible pixel of the picture, so drawing is a plain copy.
    // Making it fit the screen is left to the browser's compositor, which does it for nothing.
    const scale = fit === "contain" ? 0 : Math.max(box.width / pw, box.height / ph);
    const w = scale ? Math.min(pw, Math.round(box.width / scale)) : pw;
    const h = scale ? Math.min(ph, Math.round(box.height / scale)) : ph;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const crop = coverRect(w, h, pw, ph, focal?.[variant] ?? [0.5, 0.5]);
    const x = Math.round(crop.x);
    const y = Math.round(crop.y);
    const lay = (i: number, share: number) => {
      pen.globalAlpha = share;
      pen.drawImage(pictures.get(i)!, x, y);
    };
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, w, h);
    lay(low, 1 - mix);
    if (mix > 0) {
      // Added, not laid over: the two shares make exactly one whole picture.
      pen.globalCompositeOperation = "lighter";
      lay(high, mix);
    }
    canvas.dataset.frame = String(mix > 0.5 ? high : low);
  };

  /** Unpacks what is close to the visitor and lets go of what is not. */
  const tend = () => {
    if (!near && !options.current!.opening) return;
    const at = Math.round(view.at);
    const sample = pictures.values().next().value;
    const room = sample ? (touch ? ROOM.touch : ROOM.mouse) / (sample.width * sample.height * 4) : 0;
    const reach = Math.max(4, Math.floor((room - count() / 8) / 2));
    for (const [i, picture] of pictures) {
      if (isKey(i) || Math.abs(i - at) <= reach + 3) continue;
      picture.close();
      pictures.delete(i);
    }
    while (unpacking.size < DECODERS) {
      const i = nearestFrame(at, count(), (n) => files.has(n) && !pictures.has(n) && !unpacking.has(n) && (isKey(n) || Math.abs(n - at) <= reach));
      if (i < 0) return;
      const mine = pictures;
      const busy = unpacking;
      busy.add(i);
      createImageBitmap(files.get(i)!)
        .then((picture) => {
          if (mine !== pictures) return picture.close();
          pictures.set(i, picture);
          paint();
        })
        // A damaged file: its neighbour is drawn instead.
        .catch(() => void (mine === pictures && files.delete(i)))
        .finally(() => {
          busy.delete(i);
          if (mine === pictures) tend();
        });
    }
  };

  const follow = () => {
    const { pace } = options.current!;
    gsap.killTweensOf(view);
    view.at = (pace ? pace(state.progress) : state.progress) * (count() - 1);
    paint();
    tend();
    // At rest one whole picture is sharper than a mix of two.
    clearTimeout(settling);
    settling = setTimeout(() => gsap.to(view, { at: Math.round(view.at), duration: 0.2, ease: "sine.out", onUpdate: paint }), 120);
  };
  onDraw(follow);

  const load = async (level: 1 | 2 | 3) => {
    wants = Math.max(wants, level) as typeof wants;
    const mine = session;
    const type = await frameExtension();
    const more = () => {
      while (mine === session && mine.running < PARALLEL) {
        const i = wants === 1 ? (mine.asked.has(0) ? undefined : 0) : nextToLoad(count(), Math.round(view.at), (n) => mine.asked.has(n), wants === 2 ? 16 : count());
        if (i === undefined) return;
        mine.asked.add(i);
        mine.running++;
        fetch(`${options.current!.src(i, variant)}.${type}`, { signal: mine.abort.signal })
          .then((response) => (response.ok ? response.blob() : undefined))
          .then((file) => {
            if (!file || mine !== session) return;
            files.set(i, file);
            tend();
          })
          // Aborted, or one frame lost on a poor connection: its neighbour is drawn instead.
          .catch(() => {})
          .finally(() => {
            mine.running--;
            more();
          });
      }
    };
    more();
  };
  /** Gives back the memory. The files stay, so coming back costs no download. */
  const rest = () => {
    pictures.forEach((picture) => picture.close());
    pictures = new Map();
    unpacking = new Set();
    drawn = "";
  };
  const release = () => {
    session.abort.abort();
    session = { asked: new Set(), running: 0, abort: new AbortController() };
    rest();
    files = new Map();
  };

  const resize = () => {
    box = canvas.getBoundingClientRect();
    const next: FilmVariant = window.innerWidth < window.innerHeight ? "phone" : "desktop";
    if (next !== variant) {
      release();
      variant = next;
      if (wants) void load(wants);
    }
    const { pace } = options.current!;
    view.at = Math.round((pace ? pace(state.progress) : state.progress) * (count() - 1));
    paint(true);
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);

  // Fetch from 1.5 viewports away; let the memory go past 3.
  const approach = new IntersectionObserver(
    ([entry]) => {
      near = entry!.isIntersecting;
      if (!near) return;
      void load(3);
      tend();
    },
    { rootMargin: "150% 0px" },
  );
  const depart = new IntersectionObserver(([entry]) => !entry!.isIntersecting && rest(), { rootMargin: "300% 0px" });
  // Someone who reads the first screen and leaves should not pay for the film.
  const watch = () => {
    approach.observe(wrapper);
    depart.observe(wrapper);
  };
  let early: ReturnType<typeof setTimeout> | undefined;
  if (window.scrollY > 0) watch();
  else {
    window.addEventListener("scroll", watch, { once: true, passive: true });
    if (options.current!.opening) {
      void load(1);
      // A few pictures wait ready, so the very first movement is already smooth.
      early = setTimeout(() => void load(2), 1200);
    }
  }

  return () => {
    clearTimeout(early);
    clearTimeout(settling);
    gsap.killTweensOf(view);
    window.removeEventListener("scroll", watch);
    approach.disconnect();
    depart.disconnect();
    sizes.disconnect();
    release();
  };
}
