import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/home/EnquiryForm";
import { confirmed, facts } from "@/content/facts";
import { mailto } from "@/content/site";
import { hello, readable, telLink, waLink } from "@/lib/phone";
import { weeklyHours } from "@/lib/server/bookings";
import { publicContent } from "@/lib/server/content";
import { backendOn } from "@/lib/server/env";
import { describeHours } from "@/lib/slots";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  title: "Contact a website developer in Bangalore",
  description: "Tell us about your business by form, WhatsApp or email, or book a call. We reply within one working day.",
});

/** The hours saved in the admin. None are shown before that. */
async function hours(): Promise<string[]> {
  if (!backendOn()) return [];
  try {
    return describeHours(await weeklyHours());
  } catch (error) {
    console.error("The hours could not be read:", error instanceof Error ? error.name : error);
    return [];
  }
}

export default async function Contact() {
  const [{ phone, whatsapp }, open] = await Promise.all([publicContent(), hours()]);
  const email = confirmed(facts.email);
  const ways = [
    whatsapp && { name: "WhatsApp", text: readable(whatsapp), href: waLink(whatsapp, hello) },
    phone && { name: "Call", text: phone, href: telLink(phone) },
    email && { name: "Email", text: email, href: mailto("A website for my business") },
  ].filter((way) => way !== null && way !== "");
  return (
    <section data-ground-section="ink" className="ground-ink grain relative">
      <Trail to={[["Contact", "/contact"]]} />
      <div className="shell relative z-10 grid gap-x-10 gap-y-14 pb-20 pt-32 md:pb-32 md:pt-40 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="display max-w-[12ch] text-[clamp(2.25rem,6vw,4.25rem)]">Tell us about your business</h1>
          <p className="mt-6 max-w-[30rem] text-lg md:text-xl md:leading-normal">We reply within one working day. If you would rather talk, choose a time and we call you.</p>
          <Link href="/book" className="button button-quiet mt-8">
            Book a call
          </Link>
          <dl className="mt-12 max-w-[30rem] md:mt-16">
            {ways.map(({ name, text, href }) => (
              <div key={name} className="grid grid-cols-[6.5rem_1fr] items-baseline border-t-2 border-graphite py-2">
                <dt className="text-mist">{name}</dt>
                <dd className="min-w-0">
                  <a href={href} className="link break-all">
                    {text}
                  </a>
                </dd>
              </div>
            ))}
            {open.length > 0 && (
              <div className="grid grid-cols-[6.5rem_1fr] items-baseline border-t-2 border-graphite py-4">
                <dt className="text-mist">Hours</dt>
                <dd>
                  {open.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <p className="text-mist">Indian time</p>
                </dd>
              </div>
            )}
          </dl>
        </div>
        <div id="contact-card" className="lg:col-span-6 lg:pt-3">
          <EnquiryForm whatsapp={whatsapp} stored={backendOn()} title={null} />
        </div>
      </div>
    </section>
  );
}
