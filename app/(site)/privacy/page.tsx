import type { Metadata } from "next";
import { Daylight, Lines, Opening, Row } from "@/components/InnerPage";
import { LegalIdentity } from "@/components/LegalIdentity";
import { Trail } from "@/components/StructuredData";
import { facts } from "@/content/facts";
import { hostName, mailto } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { backendOn, env } from "@/lib/server/env";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy",
  description: "What Infinity Web and Apps keeps when you write to us, what it is used for, who handles it and how to have it deleted.",
});

const mail = (
  <a href={mailto("My details")} className="inline-link">
    {facts.email.value}
  </a>
);

/**
 * Says what this website does as it is running now: with a database connected
 * enquiries are stored, without one they are not. Whoever changes what is
 * stored, or who stores it, changes this page and its date.
 */
export default function Privacy() {
  const stored = backendOn();
  const crm = stored && env().crm !== null;
  const counted = process.env.NEXT_PUBLIC_ANALYTICS === "vercel";
  return (
    <>
      <Trail to={[["Privacy", "/privacy"]]} />
      <Opening
        title="Your details, and what we do with them"
        lead="We use what you send us to answer you. We do not sell it, we do not send advertising, and we delete it when you ask."
        actions={
          <a href={mailto("Please delete my details", "Please delete the details you keep about me.\n\nName:\nPhone number I used:\n")} className="button">
            Ask us to delete my details
          </a>
        }
      />
      <Daylight>
        <Row title="Who is responsible">
          <LegalIdentity />
          <p>Write to {mail} about anything on this page.</p>
        </Row>
        <Row title="What you send us">
          {stored ? (
            <>
              <p>When you send an enquiry or book a call, we store:</p>
              <Lines
                items={[
                  "Your name, phone number and business name",
                  "What you need, and anything you write in the message",
                  "Your email address, if you give one",
                  "The time of your call, if you book one",
                  "The homepage design you chose, if you send it along",
                  "How you found us: the first page you opened, the name of the site you came from, and any label on the link",
                  "The words you agreed to, and when",
                ]}
              />
              <p>Nothing is stored until you tick the box and press the button.</p>
            </>
          ) : (
            <>
              <p>Our form writes a message for you and opens it in WhatsApp, or in your email app if you choose that. This website keeps no copy. We receive only what you then send, and it stays in our chat or mailbox.</p>
              <p>It usually holds your name, phone number, business name, what you need and your message.</p>
            </>
          )}
          <p>We do not need health records, identity numbers or bank details. Please leave them out.</p>
        </Row>
        <Row title="What we use it for">
          <p>To reply, to call you, to work out a quote, and to do the work if you go ahead. For nothing else.</p>
        </Row>
        <Row title="Who else handles it">
          <Lines
            items={[
              `${hostName} runs this website and briefly logs visits, including network addresses, to keep it working and safe`,
              ...(stored ? ["Neon holds the database with enquiries and calls", "Resend delivers our emails"] : []),
              ...(crm ? ["Our own customer system, where we follow up enquiries"] : []),
              "Google holds our mailbox",
              "WhatsApp or Instagram, when you write to us there",
            ]}
          />
          <p>They handle it so that we can run this site and answer you. Some of them do so on computers outside India.</p>
        </Row>
        <Row title="What stays in your browser">
          <p>We set no cookies for visitors. Your browser itself remembers a few things, such as whether you switched motion off, how your visit began, and the homepage design you chose. Apart from the motion setting, they are gone when you close the tab.</p>
          {counted && <p>We count visits to our pages with Vercel Web Analytics. It uses no cookies and does not follow you to other sites.</p>}
          {stored && <p>To stop spam, we count how often a form is sent from one address or number. Both are scrambled first, and the count is cleared after about a day.</p>}
        </Row>
        <Row title="How long we keep it">
          <p>For as long as we are talking or working together, and until you ask us to delete it. Bills and payments are the exception: tax law says how long those must be kept.</p>
        </Row>
        <Row title="What you can ask for">
          <Lines
            items={[
              "To see what we hold about you",
              "To have a mistake corrected",
              "To have your details deleted",
              "To take back your consent. We then stop using your details",
              "To name someone who can ask for you if you no longer can",
            ]}
          />
          <p>Write to {mail} from the address you used, or mention the phone number you gave us, so that we know it is you. We reply within one working day.</p>
          <p>These rights come from India&apos;s Digital Personal Data Protection Act, 2023. If our answer does not settle it, you can complain to the Data Protection Board of India.</p>
        </Row>
        <Row title="Children">
          <p>This site is for people who run a business. If you are under 18, please ask a parent to write to us.</p>
        </Row>
        <Row title="Changes">
          <p>If what we do changes, this page changes first. This version is from 24 December 2026.</p>
        </Row>
      </Daylight>
    </>
  );
}
