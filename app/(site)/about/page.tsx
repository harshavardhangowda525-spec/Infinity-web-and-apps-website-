import type { Metadata } from "next";
import { Closing, Daylight, Opening, Row } from "@/components/InnerPage";
import { confirmed, facts } from "@/content/facts";
import { pageMetadata } from "@/lib/seo";
import { FounderData, Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "Website developer in Bangalore: Harshavardhan Gowda",
  description: "Harshavardhan Gowda, website and app developer in Bangalore, designs and builds every Infinity Web and Apps project. You talk to the person who does the work.",
});

const promises = [
  ["Vanish after payment.", "The number you call before the site goes live is the number you call after."],
  ["Hide costs until the end.", "You hear every amount before we start, the yearly ones too."],
  ["Promise you first place on Google.", "Nobody honestly can. We make sure Google can read your site, and we tell you what that does and does not do."],
] as const;

export default function About() {
  const story = confirmed(facts.founderStory);
  return (
    <>
      <Trail to={[["About", "/about"]]} />
      <FounderData />
      <Opening
        title="You talk to the person who builds it"
        lead="I'm Harshavardhan Gowda, founder of Infinity Web and Apps. I design it, I write the code and I pick up the phone. No account managers, no message passed along three people."
      />
      <Daylight>
        {story && (
          <Row title="How this started">
            <p className="whitespace-pre-line text-lg">{story}</p>
          </Row>
        )}
        {!story && process.env.NODE_ENV === "development" && (
          <Row title="How this started" waiting>
            <p>Waiting for you: {facts.founderStory.label}</p>
          </Row>
        )}
        <Row title="I ask before I draw">
          <p>The first call is about your business: who comes to you, what they ask, what you repeat ten times a day. The design comes from those answers.</p>
        </Row>
        <Row title="You see it before I build it">
          <p>You look at the design on your own phone and tell me what is wrong with it. Changing a picture is quick; changing a finished site is not.</p>
        </Row>
        <Row title="You can watch it take shape">
          <p>While I build, you have a private link. You never have to ask how far it is.</p>
        </Row>
        <Row title="I write like people talk">
          <p>Your customers should understand your site on the first reading, on a small screen, in a hurry. If a word needs explaining, I look for another one.</p>
        </Row>
      </Daylight>
      <section data-ground-section="ink" className="ground-ink grain relative">
        <div className="shell relative z-10 py-24 md:py-40">
          <h2 className="display text-[clamp(2.1rem,6.2vw,5.4rem)]">What I won’t do</h2>
          <ul className="mt-12 md:mt-20">
            {promises.map(([title, text]) => (
              <li key={title} className="grid gap-x-10 gap-y-2 border-t-2 border-graphite py-8 md:grid-cols-12 md:py-12">
                <h3 className="text-2xl font-bold leading-tight md:col-span-6">{title}</h3>
                <p className="text-lg text-bone/85 md:col-span-6">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Closing title="Tell me about your business" />
    </>
  );
}
