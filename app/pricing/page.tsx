import type { Metadata } from "next";
import { InnerPage, Row } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "Pricing",
  description: "A standard business website is ₹10,000. Shops, apps and dashboards get a fixed quote after one call.",
};

export default function Pricing() {
  return (
    <InnerPage
      title="One price, agreed before we start"
      lead="You know the full amount before any work begins. If something would change it, we talk about it first."
    >
      <Row title="Business website">
        <p className="text-3xl font-bold leading-none tabular-nums md:text-4xl">₹10,000</p>
        <p className="mt-4">A standard website for a clinic, gym, salon, shop or any local business.</p>
      </Row>
      <Row title="Online shops, apps and dashboards">
        <p>Fixed quote after one call.</p>
      </Row>
      <Row title="What changes the price">
        <p>Online payments, large product catalogues and custom features.</p>
      </Row>
    </InnerPage>
  );
}
