"use client";

import Link from "next/link";
import { ScrollFilm } from "@/components/film/ScrollFilm";
import { BEATS, journey } from "@/lib/journey";
import { useTier } from "@/lib/tierStore";

const beats = [
  {
    shape: "browser",
    title: "Websites",
    text: "A fast, good-looking site that shows up on Google, explains what you do and makes it easy to call you.",
    href: "/websites",
    link: "See websites",
  },
  {
    shape: "phone",
    title: "Mobile apps",
    text: "One app for iPhone and Android: bookings, orders, memberships, whatever your customers keep asking for.",
    href: "/apps",
    link: "See apps",
  },
  {
    shape: "chart",
    title: "Web apps and dashboards",
    text: "Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing.",
    href: "/web-apps",
    link: "See web apps",
  },
] as const;

const frame = (i: number, variant: string) => `/films/make/${variant}/${String(i).padStart(3, "0")}`;
const frameCount = { desktop: 120, phone: 72 };
const focal = { desktop: [0.7, 0.5], phone: [0.5, 0.3] } as { desktop: [number, number]; phone: [number, number] };

/** Scene 2. Live on the High tier, a film on Medium and Low, three composed stills on Still. */
export function Make() {
  const tier = useTier();
  return (
    <section data-live data-ground-section="bone" aria-labelledby="make-title" className="after-hero ground-bone">
      <div className="paper">
        <div className="make-title shell">
          <h2 id="make-title" className="display">
            What we make
          </h2>
        </div>
        <ScrollFilm
          id="make-stage"
          src={frame}
          frameCount={frameCount}
          focal={focal}
          length={3}
          mode={tier === "high" ? "live" : tier === "medium" || tier === "low" ? "film" : "still"}
          onProgress={(progress) => {
            journey.make = progress;
            journey.wake();
          }}
        >
          <div className="film-captions shell">
            {beats.map(({ shape, title, text, href, link }, i) => (
              <article key={shape} data-from={BEATS[i]![0]} data-to={BEATS[i]![2]} className="film-caption">
                <picture className="still-only">
                  <source type="image/avif" srcSet={`/stills/${shape}.avif`} />
                  <img src={`/stills/${shape}.webp`} alt="" width={1200} height={900} loading="lazy" decoding="async" />
                </picture>
                <div>
                  <h3 className="display text-[clamp(1.875rem,3.8vw,4rem)]">{title}</h3>
                  <p className="mt-4 max-w-[27rem] text-lg md:mt-6 md:text-xl md:leading-normal">{text}</p>
                  <Link href={href} className="link mt-2 md:mt-4">
                    {link}
                  </Link>
                  <p className="mt-1 text-sm text-ink-soft md:mt-6">Sample design</p>
                </div>
              </article>
            ))}
          </div>
        </ScrollFilm>
      </div>
    </section>
  );
}
