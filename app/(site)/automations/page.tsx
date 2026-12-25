import type { Metadata } from "next";
import { Closing, Daylight, Lines, Opening, Row } from "@/components/InnerPage";
import { Jobs } from "@/components/inner/Jobs";
import { ServiceData, Trail } from "@/components/StructuredData";
import { pageMetadata } from "@/lib/seo";

const description = "AI automation for small businesses in Bangalore: bills read into your accounts, enquiries sorted, the day summed up. Built around the tools you already use.";

export const metadata: Metadata = pageMetadata({
  path: "/automations",
  title: "AI automation for businesses in Bangalore",
  description,
});

export default function Automations() {
  return (
    <>
      <Trail to={[["AI automations", "/automations"]]} />
      <ServiceData name="AI automation" path="/automations" description={description} />
      <Opening title="Hand over the work you repeat every day" lead="We build AI automations for small businesses in Bangalore. They read, sort, fill in and remind, so you and your staff get those hours back." />
      <Daylight id="try">
        <Jobs />
      </Daylight>
      <Daylight>
        <Row title="Good jobs to hand over">
          <Lines
            items={[
              "Copying the same details from one place to another",
              "Reminding people about appointments, renewals and payments",
              "Sorting enquiries, so the urgent ones are seen first",
              "Turning bills, forms and photos into a tidy list",
              "Adding up the day, the week or the month",
            ]}
          />
        </Row>
        <Row title="Better left to you">
          <p>Anything that needs your judgement: advice to a patient, a discount, a complaint. AI also makes mistakes, so where one would matter, a person checks before anything goes out.</p>
        </Row>
        <Row title="How we begin">
          <p>With one job. Tell us what you or your staff do every single day, and we start with the one that takes the most time. Once it runs well, we look at the next.</p>
        </Row>
        <Row title="What it costs">
          <p>You get a fixed quote after one call, before any work starts. AI services also charge a running cost of their own. We tell you that amount before you say yes.</p>
        </Row>
      </Daylight>
      <Closing title="What do you do every day that you would rather not?" />
    </>
  );
}
