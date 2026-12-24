import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/BookingForm";
import { InnerPage, Row } from "@/components/InnerPage";
import { confirmed, facts } from "@/content/facts";
import { mailto } from "@/content/site";
import { waLink } from "@/lib/phone";
import { freeSlots, weeklyHours } from "@/lib/server/bookings";
import { publicContent } from "@/lib/server/content";
import { backendOn } from "@/lib/server/env";
import { describeHours } from "@/lib/slots";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/book",
  title: "Book a call",
  description: "Pick a day and time that suits you, and we will call you. It takes about 20 minutes.",
});

const details = "Name:\nPhone or WhatsApp number:\nBusiness:\nGood days and times to call:\n";
const byEmail = mailto("Please call me", details);

/** Free times, or null while there is no calendar to offer: no database, no hours saved yet, or no answer. */
async function calendar() {
  if (!backendOn()) return null;
  try {
    const hours = await weeklyHours();
    if (hours.length === 0) return null;
    return { hours: describeHours(hours), slots: (await freeSlots()).map((slot) => slot.toISOString()) };
  } catch (error) {
    console.error("The calendar could not be read:", error instanceof Error ? error.name : error);
    return null;
  }
}

export default async function Book() {
  const open = await calendar();
  const talk = (
    <Row title="What we'll talk about">
      <Trail to={[["Book a call", "/book"]]} />
      <p>Your business, who your customers are and what you want the site to do. You don&apos;t need to prepare anything.</p>
    </Row>
  );

  if (open?.slots.length) {
    return (
      <InnerPage title="Book a call" lead="Pick a time that suits you and we will call you. It takes about 20 minutes." actions={<a href="#times" className="button">Choose a time</a>}>
        <div id="times" className="pb-16 md:pb-24">
          <BookingForm slots={open.slots} />
        </div>
        {talk}
        <Row title="When we call">
          {open.hours.map((line) => (
            <p key={line}>{line}, Indian time</p>
          ))}
        </Row>
      </InnerPage>
    );
  }

  const { whatsapp } = await publicContent();
  return (
    <InnerPage
      title="Book a call"
      lead={
        open
          ? "Every time in the next three weeks is taken. Send us a day and time that suits you, and we will find one. We reply within one working day."
          : "Send us a day and time that suits you, and the number to call. We reply within one working day."
      }
      actions={
        <>
          {whatsapp && (
            <a href={waLink(whatsapp, `Please call me.\n\n${details}`)} className="button">
              Ask for a call on WhatsApp
            </a>
          )}
          <a href={byEmail} className={whatsapp ? "button button-quiet" : "button"}>
            Ask for a call by email
          </a>
        </>
      }
    >
      {talk}
      <Row title="If the button does nothing">
        <p>
          Write to <strong className="break-words">{confirmed(facts.email)}</strong> from any email app, with your phone number and a good
          time to call.
        </p>
      </Row>
    </InnerPage>
  );
}
