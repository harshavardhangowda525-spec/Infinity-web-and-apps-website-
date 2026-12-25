import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Daylight, Opening } from "@/components/InnerPage";
import { Trail } from "@/components/StructuredData";
import { guides } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";
import { publicContent } from "@/lib/server/content";

export const metadata: Metadata = pageMetadata({
  path: "/guides",
  title: "Website guides for small businesses",
  description: "Plain answers before you spend money: what a website costs in Bangalore, how to get on Google, and how to choose a developer.",
});

export default async function Guides() {
  const { websitePrice } = await publicContent();
  return (
    <>
      <Trail to={[["Guides", "/guides"]]} />
      <Opening title="Before you spend money" lead="Plain answers to what business owners want to know first, whether you hire us or not." />
      <Daylight>
        <ul className="border-b-2 border-ink">
          {guides.map(({ slug, title, description }) => (
            <li key={slug} className="border-t-2 border-ink">
              <Link href={`/guides/${slug}`} className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-12 md:items-baseline md:py-8">
                <span className="text-2xl font-bold leading-tight decoration-2 underline-offset-8 group-hover:underline md:col-span-6">{title}</span>
                <span className="text-lg text-ink-soft md:col-span-6">{description.replaceAll("{price}", websitePrice)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Daylight>
      <Closing title="Ask us something we have not answered" />
    </>
  );
}
