import type { Metadata } from "next";
import { InnerPage, Row } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "About",
  description: "Harshavardhan Gowda designs and builds every Infinity Web and Apps project himself, in Bengaluru.",
};

export default function About() {
  return (
    <InnerPage
      title="You talk to the person who builds it"
      lead="I'm Harshavardhan Gowda, founder of Infinity Web and Apps. I design it, I write the code and I pick up the phone. No account managers, no message passed along three people."
    >
      <Row title="What I won't do">
        <ul className="space-y-3">
          <li>Vanish after payment.</li>
          <li>Hide costs until the end.</li>
          <li>Promise you first place on Google. Nobody honestly can.</li>
        </ul>
      </Row>
    </InnerPage>
  );
}
