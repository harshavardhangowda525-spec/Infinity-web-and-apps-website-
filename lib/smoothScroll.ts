import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";

/** Lenis is driven by the GSAP ticker, so scroll and animation share one clock. */
export function startSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.12, anchors: true });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}
