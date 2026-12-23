import { publicContent } from "@/lib/server/content";

/** What clients say, in their own words and with their permission. Nothing is shown until there is some. */
export async function Voices() {
  const { testimonials } = await publicContent();
  if (testimonials.length === 0) return null;
  return (
    <section data-ground-section="ink" aria-label="What clients say" className="ground-ink">
      <div className="shell space-y-16 py-24 md:py-36">
        {testimonials.map(({ quote, person, business }) => (
          <figure key={`${person} ${quote}`} className="border-t-2 border-graphite pt-10">
            <blockquote className="max-w-[24ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-semibold leading-tight">
              <p>“{quote}”</p>
            </blockquote>
            <figcaption className="mt-6">
              {person}, {business}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
