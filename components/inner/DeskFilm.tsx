"use client";

import { ScrollFilm } from "@/components/film/ScrollFilm";
import { Still } from "@/components/Still";
import { DESK, FILM_FRAMES, filmFrame } from "@/lib/films";
import { useFilmMode } from "@/lib/tierStore";

const frame = filmFrame("web-apps");
const focal = { desktop: [0.68, 0.5], phone: [0.5, 0.3] } as { desktop: [number, number]; phone: [number, number] };

const beats = [
  {
    title: "Web apps and dashboards",
    text: "Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing.",
  },
  {
    title: "Three places to look",
    text: "The names are in the book, the money is in the sheet and the questions are in the chat. Each knows a third of the day.",
  },
  {
    title: "Now one",
    text: "Who comes today, how busy it gets and who still waits for an answer. Write it down once and everyone sees it.",
  },
] as const;

/** The opening of /web-apps: a register, a spreadsheet and a chat fold into one dashboard. */
export function DeskFilm() {
  const mode = useFilmMode();
  return (
    <section data-ground-section="ink" className="ground-ink">
      <ScrollFilm id="desk-stage" opening src={frame} frameCount={FILM_FRAMES["web-apps"]} focal={focal} length={3} mode={mode}>
        <div className="film-captions shell">
          {beats.map(({ title, text }, i) => {
            const Title = i === 0 ? "h1" : "h2";
            return (
              <article key={title} data-from={DESK.captions[i]![0]} data-to={DESK.captions[i]![1]} className="film-caption">
                <div className="still-only">
                  <Still name={`web-apps-${i}`} width={1200} height={900} />
                </div>
                <div>
                  <Title className="display text-[clamp(1.875rem,3.8vw,4rem)]">{title}</Title>
                  <p className="mt-4 max-w-[27rem] text-lg md:mt-6 md:text-xl md:leading-normal">{text}</p>
                  {i === 2 && (
                    <a href="#try" className="link mt-2 md:mt-4">
                      Try it yourself
                    </a>
                  )}
                  <p className="mt-1 text-sm text-mist md:mt-6">Concept dashboard</p>
                </div>
              </article>
            );
          })}
        </div>
      </ScrollFilm>
    </section>
  );
}
