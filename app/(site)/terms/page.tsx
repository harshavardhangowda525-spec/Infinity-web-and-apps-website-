import type { Metadata } from "next";
import Link from "next/link";
import { Daylight, Opening, Row } from "@/components/InnerPage";
import { LegalIdentity } from "@/components/LegalIdentity";
import { Trail } from "@/components/StructuredData";
import { confirmed, facts } from "@/content/facts";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { publicContent } from "@/lib/server/content";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms",
  description: "The terms of using this website, in plain words: prices and quotes, booking a call, concept designs and what you send us.",
});

export default async function Terms() {
  const { websitePrice } = await publicContent();
  const payment = confirmed(facts.paymentTerms);
  return (
    <>
      <Trail to={[["Terms", "/terms"]]} />
      <Opening
        title="The terms, in plain words"
        lead="These cover this website. If we build something for you, the quote you accept covers that work."
        actions={
          <Link href="/contact" className="button">
            Ask us a question
          </Link>
        }
      />
      <Daylight>
        <Row title="Who we are">
          <LegalIdentity />
          <p>
            Email:{" "}
            <a href={mailto("A question about your terms")} className="inline-link">
              {facts.email.value}
            </a>
          </p>
        </Row>
        <Row title="Prices and quotes">
          <p>A standard business website is {websitePrice}. Everything else gets a fixed quote after one call.</p>
          <p>Sending an enquiry or booking a call costs nothing and binds nobody. Work begins only after you have seen the full amount and agreed to it. Nothing is added to it until you have said yes.</p>
          {payment && <p className="whitespace-pre-line">{payment}</p>}
          <p>Prices on this website can change. A quote you have accepted does not.</p>
        </Row>
        <Row title="Booking a call">
          <p>A call takes about 20 minutes. If the time no longer suits you, please move or cancel it. If something stops us from calling, we will tell you and find another time.</p>
        </Row>
        <Row title="Concept designs">
          <p>The businesses in our concept designs, such as Little Fern Dental and Ironleaf Gym, are our own creations, and so are their prices and numbers. They show how a site or an app could look. Our clients are on the Work page.</p>
        </Row>
        <Row title="What you send us">
          <p>Please send only words, pictures and logos that you may use. They remain yours. We use them to answer you and to do the work you ask for.</p>
        </Row>
        <Row title="What is on this website">
          <p>The design, the text and the pictures belong to {facts.companyName.value}. You are welcome to share links to it. Please ask before you copy more than a short passage.</p>
          <p>We take care that everything here is right and that the site is available, but we cannot promise that it never has a mistake or a bad day. Nobody can honestly promise you a place on Google either.</p>
          <p>Some links lead to sites we do not run, such as Instagram. Their own terms apply there.</p>
        </Row>
        <Row title="Your details">
          <p>
            What we do with them is on the{" "}
            <Link href="/privacy" className="inline-link">
              privacy page
            </Link>
            .
          </p>
        </Row>
        <Row title="If we disagree">
          <p>Please write to us first; most things are settled with one message. Otherwise Indian law applies, and the courts in {facts.city.value} decide. Nothing here takes away a right that the law gives you as a customer.</p>
        </Row>
        <Row title="Changes">
          <p>This version is from 24 December 2026.</p>
        </Row>
      </Daylight>
    </>
  );
}
