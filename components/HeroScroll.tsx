"use client";

import { useEffect } from "react";
import outlines from "@/content/loop-outline.json";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { heroState } from "@/lib/heroState";

/** The fly-through point within the picture, allowing for its object-fit: cover. */
function passageInPicture() {
  const scene = document.querySelector<HTMLElement>(".scene");
  const w = scene?.offsetWidth ?? window.innerWidth;
  const h = scene?.offsetHeight ?? window.innerHeight;
  const ratio = w / h;
  const o = ratio < 3 / 5 ? outlines.phone : ratio < 1 ? outlines.tablet : outlines.desktop;
  const scale = Math.max(w / o.width, h / o.height);
  const [x = 0, y = 0] = o.passage;
  return { x: w - (o.width - x) * scale, y: y * scale, w, h };
}

/** The one scroll timeline of Scene 1: words leave, the camera goes through the loop, night becomes day. */
export default function HeroScroll() {
  useGSAP(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const root = document.documentElement;
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true,
        onToggle: ({ isActive }) => void (root.dataset.flying = String(isActive)),
      },
      onUpdate: () => {
        hero.dataset.groundSection = heroState.progress > 0.7 ? "bone" : "ink";
        heroState.wake();
      },
    });
    timeline
      .fromTo(heroState, { progress: 0 }, { progress: 1, duration: 1 }, 0)
      .to(".hero-words", { y: () => window.innerHeight * -0.18, duration: 0.3, ease: "power1.in" }, 0)
      .to(".hero-words", { autoAlpha: 0, duration: 0.2 }, 0.06)
      .to(".hero-shade", { autoAlpha: 0, duration: 0.25 }, 0.06)
      .fromTo(".daybreak", { scale: 0 }, { scale: 5.6, duration: 0.56, ease: "power2.in" }, 0.24)
      .set(".daybreak", { visibility: "visible" }, 0.24)
      // Low tier: the picture drifts until the eye is centred, then opens around the viewer.
      .set(".loop-picture", { transformOrigin: () => `${passageInPicture().x}px ${passageInPicture().y}px` }, 0)
      .to(
        ".loop-picture",
        {
          x: () => passageInPicture().w / 2 - passageInPicture().x,
          y: () => passageInPicture().h / 2 - passageInPicture().y,
          duration: 0.5,
          ease: "sine.inOut",
        },
        0,
      )
      .to(".loop-picture", { scale: 9, duration: 0.8, ease: "power2.in" }, 0)
      .to(".loop-picture", { opacity: 0, duration: 0.12 }, 0.66);

    return () => {
      delete root.dataset.flying;
      hero.dataset.groundSection = "ink";
      heroState.progress = 0;
    };
  }, []);

  useEffect(() => {
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return null;
}
