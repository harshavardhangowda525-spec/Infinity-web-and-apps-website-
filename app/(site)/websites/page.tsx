import type { Metadata } from "next";
import Link from "next/link";
import { Offer } from "@/components/home/Offer";
import { Closing, Daylight, Opening, Row } from "@/components/InnerPage";
import { Restyle } from "@/components/inner/Restyle";
import { Still } from "@/components/Still";
import { industries } from "@/content/industries";
import { kinds, type Kind } from "@/lib/designKinds";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export async function generateMetadata(): Promise<Metadata> {
  const { websitePrice } = await publicContent();
  return pageMetadata({
    path: "/websites",
    title: "Business websites",
    description: `A complete business website for ${websitePrice}: fast, made for phones, and easy to call you from. Try a sample homepage with your own name on it.`,
  });
}

export default async function Websites({ searchParams }: { searchParams: Promise<{ type?: string | string[] }> }) {
  const { type } = await searchParams;
  return (
    <>
      <Trail to={[["Business websites", "/websites"]]} />
      <Opening
        title="Websites that bring people to your door"
        lead="A fast, good-looking site that shows up on Google, explains what you do and makes it easy to call you."
        picture={<Still name="browser" width={1200} height={900} priority className="mx-auto w-full max-w-[36rem]" />}
        note="Sample design"
      />
      <Daylight>
        <Row title="Made for the phone first">
          <p>That is where most of your customers will see it. The call button is always within reach of a thumb, and nobody has to pinch to read your prices.</p>
        </Row>
        <Row title="Ready for Google">
          <p>We set the site up properly so Google can read it: what you do, where you are and when you are open. Nobody can honestly promise you the first position.</p>
        </Row>
        <Row title="Your words, sorted out">
          <p>You don&apos;t need to have text or photos ready. Tell us about the business on the call and we&apos;ll help you put the words together. Good phone photos are enough to begin.</p>
        </Row>
        <Row title="Yours to change">
          <p>We&apos;ll agree on the call whether you want to edit it yourself or send changes to us.</p>
        </Row>
      </Daylight>
      <Offer />
      <Restyle first={typeof type === "string" && Object.hasOwn(kinds, type) ? (type as Kind) : "clinic"} />
      <Daylight>
        <h2 className="display mb-10 max-w-[16ch] text-[clamp(1.875rem,4.2vw,3.5rem)] md:mb-16">Is it one of these?</h2>
        <ul className="border-b-2 border-ink">
          {industries.map(({ slug, plural, problem }) => (
            <li key={slug} className="border-t-2 border-ink">
              <Link href={`/for/${slug}`} className="group grid gap-x-10 gap-y-1 py-6 md:grid-cols-12 md:items-baseline md:py-8">
                <span className="text-2xl font-bold leading-tight decoration-2 underline-offset-8 group-hover:underline md:col-span-5">{plural}</span>
                <span className="text-lg text-ink-soft md:col-span-7">{problem}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Daylight>
      <Closing title="Tell us what people should do on your site" />
    </>
  );
}
