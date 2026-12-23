import type { Metadata } from "next";
import { InnerPage, Row } from "@/components/InnerPage";
import { publicContent } from "@/lib/server/content";

export async function generateMetadata(): Promise<Metadata> {
  const { websitePrice } = await publicContent();
  return {
    title: "Pricing",
    description: `A standard business website is ${websitePrice}. Shops, apps and dashboards get a fixed quote after one call.`,
  };
}

export default async function Pricing() {
  const { websitePrice, otherPrices, faqs } = await publicContent();
  return (
    <InnerPage
      title="One price, agreed before we start"
      lead="You know the full amount before any work begins. If something would change it, we talk about it first."
    >
      <Row title="Business website">
        <p className="text-3xl font-bold leading-none tabular-nums md:text-4xl">{websitePrice}</p>
        <p className="mt-4">A standard website for a clinic, gym, salon, shop or any local business.</p>
      </Row>
      <Row title="Online shops, apps and dashboards">
        <p className="whitespace-pre-line">{otherPrices ?? "Fixed quote after one call."}</p>
      </Row>
      <Row title="What changes the price">
        <p>Online payments, large product catalogues and custom features.</p>
      </Row>
      {faqs.pricing?.map(({ question, answer }) => (
        <Row key={question} title={question}>
          <p className="whitespace-pre-line">{answer}</p>
        </Row>
      ))}
    </InnerPage>
  );
}
