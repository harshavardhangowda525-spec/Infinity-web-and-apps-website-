import type { Metadata } from "next";
import Link from "next/link";
import { InnerPage, Row } from "@/components/InnerPage";
import { publicContent } from "@/lib/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const { websitePrice } = await publicContent();
  return {
    title: `Business websites for ${websitePrice}`,
    description: `A complete business website for ${websitePrice}, designed for phones first. One price, agreed before we start.`,
  };
}

export default async function Websites() {
  const { websitePrice, websiteIncludes: includes } = await publicContent();
  return (
    <InnerPage
      title={`A complete business website for ${websitePrice}`}
      lead="A fast, good-looking site that shows up on Google, explains what you do and makes it easy to call you. One price, agreed before we start."
    >
      {includes && (
        <Row title="What you get">
          <ul className="list-disc space-y-2 pl-5">
            {includes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Row>
      )}
      <Row title="Will it work on phones?">
        <p>Yes. We design for the phone first, because that is where most of your customers will see it.</p>
      </Row>
      <Row title="Will I come up on Google?">
        <p>We set the site up properly so Google can read it. Nobody can honestly promise you the first position.</p>
      </Row>
      <Row title="I don't have photos or text ready">
        <p>
          That is not a problem. Tell us about the business on the call and we&apos;ll help you put the words together.
          Good phone photos are enough to begin.
        </p>
      </Row>
      <Row title="What costs extra">
        <p>Online payments, large product catalogues and custom features. You get a fixed quote before we start.</p>
        <Link href="/pricing" className="link mt-2">
          See pricing
        </Link>
      </Row>
    </InnerPage>
  );
}
