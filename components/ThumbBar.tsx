"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/** Two actions within reach of the thumb. Phones only, after the hero, never over a form being filled in. */
export function ThumbBar({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    // The booking page is where this bar would lead, and the contact page is a form already.
    if (pathname.startsWith("/book") || pathname === "/contact") {
      el.dataset.shown = "false";
      return;
    }
    // The hero runs on beneath the section that follows it, so watch that section instead.
    const reading = document.getElementById("hero")?.nextElementSibling;
    const footer = document.querySelector("footer");
    // An inner page opens with the same two buttons; the bar takes over once they have scrolled away.
    const actions = reading ? null : document.querySelector("[data-actions]");
    let pastHero = !reading && !actions;
    let atFooter = false;
    let typing = false;
    const update = () => {
      el.dataset.shown = String(pastHero && !typing && !atFooter);
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === reading) pastHero = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (entry.target === actions) pastHero = !entry.isIntersecting;
        if (entry.target === footer) atFooter = entry.isIntersecting;
      }
      update();
      // A section that only touches the bottom edge of the screen has not been reached yet.
    }, { rootMargin: "0px 0px -8px" });
    if (reading) observer.observe(reading);
    if (actions) observer.observe(actions);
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
    <nav ref={bar} aria-label="Get in touch" data-shown="false" className="thumb-bar ground-ink md:hidden">
      <div className="grid grid-cols-2 gap-3 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {children}
        <Link href="/book" className="button px-3">
          Book a call
        </Link>
      </div>
    </nav>
  );
}
