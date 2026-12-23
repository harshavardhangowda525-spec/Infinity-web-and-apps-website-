"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ContactAction } from "./ContactAction";

/** Two actions within reach of the thumb. Phones only, after the hero, never over a form being filled in. */
export function ThumbBar() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    // The hero runs on beneath the section that follows it, so watch that section instead.
    const reading = document.getElementById("hero")?.nextElementSibling;
    const footer = document.querySelector("footer");
    let pastHero = !reading;
    let atFooter = false;
    let typing = false;
    const update = () => {
      el.dataset.shown = String(pastHero && !typing && !atFooter);
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === reading) pastHero = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (entry.target === footer) atFooter = entry.isIntersecting;
      }
      update();
      // A section that only touches the bottom edge of the screen has not been reached yet.
    }, { rootMargin: "0px 0px -8px" });
    if (reading) observer.observe(reading);
    if (footer) observer.observe(footer);
    const onFocus = (event: FocusEvent) => {
      typing = event.type === "focusin" && (event.target as Element).matches("input, textarea, select");
      update();
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
    };
  }, [pathname]);

  return (
    <div ref={bar} data-shown="false" className="thumb-bar ground-ink md:hidden">
      <div className="grid grid-cols-2 gap-3 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <ContactAction className="button button-quiet px-3" />
        <Link href="/book" className="button px-3">
          Book a call
        </Link>
      </div>
    </div>
  );
}
