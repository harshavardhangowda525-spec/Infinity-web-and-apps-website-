import type { Metadata } from "next";
import { ContactAction } from "@/components/ContactAction";
import { InnerPage, Row } from "@/components/InnerPage";
import { confirmed, facts } from "@/content/facts";
import { mailto, whatsappLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Book a call",
  description: "Tell us a day and time that suits you. We reply within one working day.",
};

const request = mailto(
  "Please call me",
  "Name:\nPhone or WhatsApp number:\nBusiness:\nGood days and times to call:\n",
);

export default function Book() {
  return (
    <InnerPage
      title="Book a call"
      lead="Send us a day and time that suits you, and the number to call. We reply within one working day."
      actions={
        <>
          <a href={request} className="button">
            Ask for a call by email
          </a>
          {whatsappLink() && <ContactAction className="button button-quiet" />}
        </>
      }
    >
      <Row title="What we'll talk about">
        <p>Your business, who your customers are and what you want the site to do. You don&apos;t need to prepare anything.</p>
      </Row>
      <Row title="If the button does nothing">
        <p>
          Write to <strong className="break-words">{confirmed(facts.email)}</strong> from any email app, with your phone
          number and a good time to call.
        </p>
      </Row>
    </InnerPage>
  );
}
