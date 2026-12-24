"use client";

import Link from "next/link";
import { ScrollFilm } from "@/components/film/ScrollFilm";
import { Still } from "@/components/Still";
import { APPS, appsPace, FILM_FRAMES, filmFrame } from "@/lib/films";
import { useFilmMode } from "@/lib/tierStore";

const flows = [
  ["Booking", "Choose the service, tap a time, done. The salon's book fills itself."],
  ["Membership", "Days left, the next class, a code for the door. Nobody has to ask the front desk."],
  ["Ordering", "Last week's basket in one tap, and a map in place of a call to ask where it is."],
] as const;

const frame = filmFrame("apps");

/** The opening of /apps: the whole phone, always in view, turns with the scroll through three small flows. */
export function AppsFilm() {
  const mode = useFilmMode();
  return (
    <section data-ground-section="ink" className="ground-ink">
      <ScrollFilm id="apps-stage" opening src={frame} frameCount={FILM_FRAMES.apps} fit="contain" pace={appsPace} length={2.6} mode={mode}>
        <div className="film-captions shell">
          <article data-from={APPS.captions[0][0]} data-to={APPS.captions[0][1]} className="film-caption">
            <div className="still-only">
              <Still name="apps-0" width={1200} height={900} />
            </div>
            <div>
              <h1 className="display text-[clamp(2.25rem,5.2vw,4.25rem)]">Mobile apps</h1>
              <p className="mt-4 max-w-[28rem] text-lg md:mt-6 md:text-xl md:leading-normal">
                One app for iPhone and Android: bookings, orders, memberships, whatever your customers keep asking for.
              </p>
              <div className="mt-6 hidden flex-wrap gap-3 [@media(min-aspect-ratio:1/1)]:flex">
                <Link href="/book" className="button">
                  Book a call
                </Link>
              </div>
              <p className="mt-2 text-sm text-mist md:mt-6">Sample designs. These businesses are invented.</p>
            </div>
          </article>
          {flows.map(([title, text], i) => (
            <article key={title} data-from={APPS.captions[i + 1]![0]} data-to={APPS.captions[i + 1]![1]} className="film-caption">
              <div className="still-only">
                <Still name={`apps-${i + 1}`} width={1200} height={900} />
              </div>
              <div>
                <h2 className="display text-[clamp(1.875rem,3.8vw,4rem)]">{title}</h2>
                <p className="mt-4 max-w-[27rem] text-lg md:mt-6 md:text-xl md:leading-normal">{text}</p>
                <p className="mt-2 text-sm text-mist md:mt-6">Sample design</p>
              </div>
            </article>
          ))}
        </div>
      </ScrollFilm>
    </section>
  );
}
