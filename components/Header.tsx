"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LoopMark } from "./LoopMark";

/** Colours itself to the section beneath it, and steps aside while reading downwards. */
export function Header({ navigation }: { navigation: readonly { href: string; label: string }[] }) {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    menu.current?.close();
    let last = window.scrollY;
    let queued = 0;
    const update = () => {
      queued = 0;
      const el = header.current;
      if (!el) return;
      const y = window.scrollY;
      let ground = "ink";
      for (const section of document.querySelectorAll<HTMLElement>("[data-ground-section]")) {
        const box = section.getBoundingClientRect();
        if (box.top <= 40 && box.bottom > 40) ground = section.dataset.groundSection!;
      }
      el.dataset.ground = ground;
      el.dataset.solid = String(y > 24 && document.documentElement.dataset.flying !== "true");
      if (Math.abs(y - last) > 6) {
        el.dataset.hidden = String(y > last && y > 200);
        last = y;
      }
    };
    const queue = () => {
      queued ||= requestAnimationFrame(update);
    };
    update();
    // The hero turns from night to day by itself, sometimes just after the last scroll event.
    const turned = new MutationObserver(queue);
    turned.observe(document.body, { subtree: true, attributeFilter: ["data-ground-section"] });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      turned.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  const current = (href: string) => (pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined);

  return (
    <header ref={header} className="site-header" data-ground="ink" data-solid="false" data-hidden="false">
      <div className="shell flex h-18 items-center justify-between gap-6 md:h-22">
        <Link href="/" className="flex min-h-11 items-center gap-3" aria-label="Infinity Web and Apps, home">
          <LoopMark className="w-11" />
          <span className="font-display text-sm font-medium leading-tight tracking-tight">
            Infinity
            <span className="block md:inline"> Web and Apps</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 md:flex lg:gap-8">
          {navigation.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              className="flex min-h-11 items-center text-base font-medium decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {label}
            </Link>
          ))}
          <Link href="/book" className="button min-h-11 whitespace-nowrap px-4 py-2 text-base lg:px-5">
            Book a call
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-3 min-h-11 px-3 font-semibold md:hidden"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu
        </button>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="shell flex h-full flex-col pb-10">
          <div className="flex h-18 shrink-0 items-center justify-between">
            <LoopMark className="w-11" />
            <button type="button" className="-mr-3 min-h-11 px-3 font-semibold" onClick={() => menu.current?.close()}>
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="mt-auto flex flex-col">
            {navigation.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={current(href)}
                onClick={() => menu.current?.close()}
                className="display border-t border-graphite py-5 text-2xl aria-[current=page]:text-marigold"
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link href="/book" className="button mt-6" onClick={() => menu.current?.close()}>
            Book a call
          </Link>
        </div>
      </dialog>
    </header>
  );
}
