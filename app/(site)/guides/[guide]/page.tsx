import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing, Daylight, Lines, Opening, Row } from "@/components/InnerPage";
import { ArticleData, Trail } from "@/components/StructuredData";
import { facts } from "@/content/facts";
import { guideBySlug, guides } from "@/content/guides";
import { madeOnce } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { publicContent } from "@/lib/server/content";

type Props = { params: Promise<{ guide: string }> };

// Its presence alone makes these pages fixed, so it is there only when they are made once.
export const generateStaticParams = madeOnce ? () => guides.map(({ slug }) => ({ guide: slug })) : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = guideBySlug((await params).guide);
  if (!guide) return {};
  const { websitePrice } = await publicContent();
  return pageMetadata({ path: `/guides/${guide.slug}`, title: guide.searchTitle, description: guide.description.replaceAll("{price}", websitePrice), picture: "guides" });
}

/** One template. Everything it says comes from content/guides.ts. */
export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).guide);
  if (!guide) notFound();
  const { websitePrice } = await publicContent();
  const say = (text: string) => text.replaceAll("{price}", websitePrice);
  const { slug, title, lead, sections, next, updated } = guide;
  return (
    <>
      <Trail to={[["Guides", "/guides"], [title, `/guides/${slug}`]]} />
      <ArticleData title={title} path={`/guides/${slug}`} updated={updated} />
      <Opening title={title} lead={say(lead)} />
      <Daylight>
        {sections.map(({ title: heading, text, list }) => (
          <Row key={heading} title={heading}>
            {text.map((paragraph) => (
              <p key={paragraph}>{say(paragraph)}</p>
            ))}
            {list && <Lines items={list.map(say)} />}
          </Row>
        ))}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t-2 border-ink pt-8">
          {next.map(([label, href]) => (
            <Link key={href} href={href} className="link">
              {label}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-ink-soft">
          Written by {facts.founder.value}. Last changed on <time dateTime={updated}>{new Date(updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>.
        </p>
      </Daylight>
      <Closing title="Want an answer for your business?" />
      <nav aria-label="Other guides" data-ground-section="ink" className="ground-ink">
        <ul className="shell flex flex-wrap gap-x-8 border-t-2 border-graphite pt-6">
          {guides
            .filter((other) => other.slug !== slug)
            .map((other) => (
              <li key={other.slug}>
                <Link href={`/guides/${other.slug}`} className="link">
                  {other.title}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
