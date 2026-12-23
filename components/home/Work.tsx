import Link from "next/link";
import { publicContent } from "@/lib/server/content";

/**
 * Scene 7. Nothing is shown until a real project is confirmed with the
 * client's permission; the page is complete without it.
 */
export async function Work() {
  const { projects } = await publicContent();
  if (!projects.length) return null;
  return (
    <section data-ground-section="ink" className="ground-ink">
      <div className="shell space-y-24 py-24 md:space-y-40 md:py-40">
        {projects.map(({ slug, client, built, url, film }) => (
          <article key={slug}>
            {film && (
              <div className="border-[6px] border-graphite outline outline-2 outline-marigold">
                {/* eslint-disable-next-line @next/next/no-img-element -- supplied at its final size */}
                <img src={film} alt={`The ${client} website`} width={1600} height={1000} loading="lazy" className="w-full" />
              </div>
            )}
            <h2 className="display mt-10 text-[clamp(2rem,6vw,5rem)]">{client}</h2>
            <p className="mt-4 max-w-[36rem] text-xl leading-normal">{built}</p>
            <div className="mt-3 flex flex-wrap gap-x-8">
              <Link href={`/work/${slug}`} className="link">
                See the project
              </Link>
              {url && (
                <a href={url} className="link">
                  Visit the site
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
