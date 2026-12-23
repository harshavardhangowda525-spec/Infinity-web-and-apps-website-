"use client";

import { useEffect } from "react";
import outlines from "@/content/loop-outline.json";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { journey } from "@/lib/journey";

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

/** Scroll-linked motion for the home page. Scene 2 keeps its own time inside <ScrollFilm>. */
export default function HomeScroll() {
  useGSAP(() => {
    heroScene();
    stepsScene();
    founderScene();
    contactScene();
    const hero = document.getElementById("hero")!;
    return () => {
      delete document.documentElement.dataset.flying;
      hero.dataset.groundSection = "ink";
      journey.hero = journey.open = 0;
      document.querySelectorAll("[data-reached]").forEach((el) => el.removeAttribute("data-reached"));
    };
  }, []);

  useEffect(() => {
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return null;
}

/** Words leave, the camera goes through the loop, night becomes day. */
function heroScene() {
  const hero = document.getElementById("hero")!;
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true,
        onToggle: ({ isActive }) => void (document.documentElement.dataset.flying = String(isActive)),
      },
      onUpdate: () => {
        hero.dataset.groundSection = journey.hero > 0.7 ? "bone" : "ink";
        journey.wake();
      },
    })
    .fromTo(journey, { hero: 0 }, { hero: 1, duration: 1 }, 0)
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
}

/** Each step settles as the light reaches it. The light itself belongs to the ribbon. */
function stepsScene() {
  for (const step of document.querySelectorAll<HTMLElement>("[data-step]")) {
    step.dataset.reached = "false";
    ScrollTrigger.create({
      trigger: step,
      start: "center 62%",
      onEnter: () => void (step.dataset.reached = "true"),
      onLeaveBack: () => void (step.dataset.reached = "false"),
    });
  }
  // Low tier: the drawing is added after it has been measured, so it is found as the page scrolls.
  const steps = document.getElementById("steps")!;
  ScrollTrigger.create({
    trigger: steps,
    start: "top 56%",
    end: "bottom 56%",
    scrub: true,
    onUpdate: ({ progress }) => steps.style.setProperty("--light", progress.toFixed(4)),
  });
}

function founderScene() {
  gsap.fromTo(
    ".founder-night",
    { clipPath: "inset(100% 0 0 0)" },
    {
      clipPath: "inset(0% 0 0 0)",
      ease: "none",
      scrollTrigger: {
        trigger: "#founder",
        start: "top 30%",
        end: "bottom 78%",
        scrub: 0.4,
        onUpdate: ({ progress }) => {
          document.getElementById("founder")!.dataset.groundSection = progress > 0.93 ? "ink" : "bone";
        },
      },
    },
  );
}

function contactScene() {
  gsap.fromTo(
    journey,
    { open: 0 },
    {
      open: 1,
      ease: "none",
      onUpdate: () => journey.wake(),
      scrollTrigger: { trigger: "#contact-card", start: "top 95%", end: "top 45%", scrub: 0.6 },
    },
  );
}
