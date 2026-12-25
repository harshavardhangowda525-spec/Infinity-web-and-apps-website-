import type { Metadata } from "next";
import Link from "next/link";
import { Closing, Daylight, Lines, Row } from "@/components/InnerPage";
import { Dashboard } from "@/components/inner/Dashboard";
import { DeskFilm } from "@/components/inner/DeskFilm";
import { pageMetadata } from "@/lib/seo";
import { ServiceData, Trail } from "@/components/StructuredData";

const description = "Custom web apps and dashboards for businesses in Bangalore: one screen in place of the register, the spreadsheet and the WhatsApp groups. Try one yourself.";

export const metadata: Metadata = pageMetadata({
  path: "/web-apps",
  title: "Web app and dashboard development in Bangalore",
  description,
});

export default function WebApps() {
  return (
    <>
      <Trail to={[["Web apps and dashboards", "/web-apps"]]} />
      <ServiceData name="Web app and dashboard development" path="/web-apps" description={description} />
      <DeskFilm />
      <Daylight id="try">
        <Dashboard />
      </Daylight>
      <Daylight>
        <Row title="Where to begin">
          <p>Bring the register or the spreadsheet you use today to the call. Whatever you copy by hand every week is usually the first thing worth building.</p>
        </Row>
        <Row title="Worth replacing first">
          <Lines
            items={[
              "A register at the front desk that only one person can read at a time",
              "A spreadsheet with a formula nobody dares to touch",
              "A WhatsApp group where orders get lost between good-morning messages",
              "The monthly total, added up by hand on the last evening",
            ]}
          />
        </Row>
        <Row title="Where it runs">
          <p>In the browser, on the computer at the desk and on your phone. Nothing to install. Each person signs in and sees only what they should.</p>
        </Row>
        <Row title="Who builds it">
          <p>We build custom software, web apps and dashboards in Bengaluru (Bangalore) for small businesses. Two examples: the front desk of a gym, and the billing of a physiotherapy clinic.</p>
          <Link href="/work" className="link">
            See our work
          </Link>
        </Row>
        <Row title="What it costs">
          <p>You get a fixed quote after one call, before any work starts. It depends on how many people use it, what has to be moved over from your old records, and what it has to connect to.</p>
        </Row>
      </Daylight>
      <Closing title="Show us your spreadsheet" />
    </>
  );
}
