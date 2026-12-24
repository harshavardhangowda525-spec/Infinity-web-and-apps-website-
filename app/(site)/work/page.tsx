import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing, Daylight, Opening } from "@/components/InnerPage";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/work",
  title: "Work",
  description: "Real projects by Infinity Web and Apps, shown with each client's permission.",
});

/** Real projects only. There is no such page until one is published. */
export default async function Work() {
  const { projects } = await publicContent();
  if (projects.length === 0) notFound();
  return (
    <>
      <Trail to={[["Work", "/work"]]} />
      <Opening title="Work" lead="Real projects, shown with each client's permission." />
      <Daylight>
        <ul className="space-y-20 md:space-y-32">
          {projects.map(({ slug, client, built, film }) => (
            <li key={slug}>
              <Link href={`/work/${slug}`} className="group block">
                {film && (
                  // eslint-disable-next-line @next/next/no-img-element -- supplied at its final size
                  <img src={film} alt="" width={1600} height={1000} loading="lazy" className="mb-8 w-full border-[6px] border-graphite" />
                )}
                <h2 className="display text-[clamp(1.875rem,5vw,4rem)] decoration-marigold decoration-[0.08em] underline-offset-[0.2em] group-hover:underline">{client}</h2>
                <p className="mt-4 max-w-[36rem] text-xl leading-normal">{built}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Daylight>
      <Closing title="Yours could be next" />
    </>
  );
}
