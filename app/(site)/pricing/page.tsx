import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Daylight, Lines, Opening, QuestionList, Row } from "@/components/InnerPage";
import { confirmed, facts, type Fact } from "@/content/facts";
import { pricingFaqs } from "@/content/faqs";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export async function generateMetadata(): Promise<Metadata> {
  const { websitePrice } = await publicContent();
  return pageMetadata({
    path: "/pricing",
    title: `Website cost in Bangalore: ${websitePrice}`,
    description: `What a website costs with us in Bangalore: ${websitePrice} for a standard business site. Shops, apps, dashboards and AI automations get a fixed quote after one call.`,
  });
}

/** Shown once the fact is confirmed. Until then only a developer sees where it will go. */
function When({ title, fact }: { title: string; fact: Fact<string> }) {
  const value = confirmed(fact);
  if (value) {
    return (
      <Row title={title}>
        <p className="whitespace-pre-line">{value}</p>
      </Row>
    );
  }
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <Row title={title} waiting>
      <p>Waiting for you: {fact.label}</p>
    </Row>
  );
}

export default async function Pricing() {
  const { websitePrice, websiteIncludes, otherPrices, faqs } = await publicContent();
  const others = [
    ["Online shop", "/online-shops", "A catalogue, a basket, online payment and orders that reach your phone."],
    ["Mobile app", "/apps", "One app for iPhone and Android, with everything the stores ask for."],
    ["Web app or dashboard", "/web-apps", "One screen in place of the register, the spreadsheet and the groups."],
    ["AI automation", "/automations", "One daily job that runs by itself, with the tools you already use."],
  ] as const;
  return (
    <>
      <Trail to={[["Pricing", "/pricing"]]} />
      <Opening title="One price, agreed before we start" lead="You know the full amount before any work begins. If something would change it, we talk about it first." />
      <Daylight>
        <div className="grid gap-x-10 gap-y-8 pb-16 lg:grid-cols-12 md:pb-28">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold leading-tight">Business website</h2>
            <p className="display mt-4 text-[clamp(3.5rem,12vw,8.5rem)] lg:text-[min(10vw,8.5rem)] tabular-nums">
              <span className="border-b-[0.07em] border-marigold">{websitePrice}</span>
            </p>
          </div>
          <div className="lg:col-span-5 lg:self-end">
            {websiteIncludes && <Lines items={websiteIncludes} />}
            <p className={`text-lg ${websiteIncludes ? "mt-5" : ""}`}>A standard website for a clinic, gym, salon, shop or any local business.</p>
            <Link href="/websites" className="link mt-2">
              See what you get, with your own name on it
            </Link>
          </div>
        </div>
        <h2 className="mb-8 text-2xl font-bold leading-tight">Everything else</h2>
        <dl className="mb-16 border-b-2 border-ink md:mb-28">
          {others.map(([name, href, text]) => (
            <div key={name} className="grid gap-x-10 gap-y-1 border-t-2 border-ink py-6 md:grid-cols-12 md:items-baseline">
              <dt className="text-xl font-bold md:col-span-4">
                <Link href={href} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2">
                  {name}
                </Link>
              </dt>
              <dd className="md:col-span-5">{text}</dd>
              {!otherPrices && <dd className="font-semibold md:col-span-3 md:text-right">Fixed quote after one call</dd>}
            </div>
          ))}
          {otherPrices && (
            <div className="border-t-2 border-ink py-6">
              <dt className="sr-only">Prices</dt>
              <dd className="whitespace-pre-line text-xl font-semibold leading-relaxed">{otherPrices}</dd>
            </div>
          )}
        </dl>
        <Row title="What changes the price">
          <Lines
            items={[
              "Online payments",
              "Large product catalogues",
              "Custom features: calendars that fill themselves, member accounts, anything built only for you",
            ]}
          />
          <p>If you need one of these, you get a fixed quote before we start.</p>
          <Link href="/guides/website-cost-bangalore" className="link">
            What decides the cost of a website
          </Link>
        </Row>
        <Row title="After it goes live">
          <p>
            Every website has two costs of its own: the name (your address on the web, renewed each year) and the place it is kept. A shop also pays its payment company a small share of each sale. We tell you these amounts before you say yes,
            so nothing arrives as a surprise a year later.
          </p>
        </Row>
        <When title="What it costs each year" fact={facts.yearlyCost} />
        <When title="How you pay" fact={facts.paymentTerms} />
        <When title="GST" fact={facts.gst} />
      </Daylight>
      <QuestionList questions={faqs.pricing ?? pricingFaqs} />
      <Closing title="Get your fixed price" />
    </>
  );
}
