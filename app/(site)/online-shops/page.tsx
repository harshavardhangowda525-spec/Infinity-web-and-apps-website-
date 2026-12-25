import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Daylight, Lines, Opening, QuestionList, Row } from "@/components/InnerPage";
import { ServiceData, Trail } from "@/components/StructuredData";
import { pageMetadata } from "@/lib/seo";

const description = "E-commerce websites for small businesses in Bangalore: a catalogue, a basket, online payment and orders that reach your phone. Fixed quote after one call.";

export const metadata: Metadata = pageMetadata({ path: "/online-shops", title: "E-commerce website development in Bangalore", description });

const questions = [
  { question: "How much does an online shop cost?", answer: "It depends on how many products you have and how you deliver, so there is no single price. You get a fixed quote after one call, before any work starts." },
  { question: "I have only ten products. Do I need a shop?", answer: "Perhaps not. A normal website with a WhatsApp button beside each product may be enough. You can add a basket and payment when the messages become too many." },
  { question: "Can you add a shop to the website I have?", answer: "Often, but it depends on how that site was made. Send us the address and we will tell you whether adding to it or starting again costs you less." },
  { question: "Who adds new products and changes prices?", answer: "You can, from a private page. We agree on the call what you want to change yourself." },
];

export default function OnlineShops() {
  return (
    <>
      <Trail to={[["Online shops", "/online-shops"]]} />
      <ServiceData name="E-commerce website development" path="/online-shops" description={description} />
      <Opening title="Online shops for small businesses" lead="We design and build e-commerce websites in Bangalore. Your customer finds the product, pays, and the order reaches your phone. Nobody has to ask “price please”." />
      <Daylight>
        <Row title="What your shop would have">
          <Lines
            items={[
              "A catalogue with your own photos, sizes and prices",
              "A basket that is easy to use with one thumb",
              "Online payment, such as UPI and cards, through a payment company",
              "Orders that reach your phone, with the address and what was paid",
              "A private page to change products, prices and stock",
            ]}
          />
        </Row>
        <Row title="Your own shop, or a marketplace">
          <p>A marketplace brings you visitors, and takes a share of what you sell. In your own shop the customer is yours, but you have to bring them there. Many sellers keep both: the marketplace for new buyers, their own shop for the ones who come back.</p>
        </Row>
        <Row title="What to have ready">
          <Lines items={["A list of products with prices", "Photos in daylight on a plain background; a phone is good enough", "Where you deliver, and what delivery costs", "What happens when someone wants to return something", "Your bank and business details, which the payment company will ask for"]} />
        </Row>
        <Row title="What changes the cost">
          <Lines items={["How many products you have, and whether they come in sizes and colours", "Delivery rules and connecting a courier", "Discount codes and customer accounts", "Connecting it to your billing or stock software"]} />
          <p>The payment company also keeps a small share of each sale. We tell you that before you say yes.</p>
          <Link href="/pricing" className="link">
            See pricing
          </Link>
        </Row>
      </Daylight>
      <QuestionList questions={questions} />
      <Closing title="Tell us what you sell" />
    </>
  );
}
