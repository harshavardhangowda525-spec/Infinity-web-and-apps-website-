import type { Metadata } from "next";
import { Closing, Daylight, Lines, Row } from "@/components/InnerPage";
import { Dashboard } from "@/components/inner/Dashboard";
import { DeskFilm } from "@/components/inner/DeskFilm";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/web-apps",
  title: "Web apps and dashboards",
  description: "Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing. Try the dashboard yourself.",
});

export default function WebApps() {
  return (
    <>
      <Trail to={[["Web apps and dashboards", "/web-apps"]]} />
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
        <Row title="What it costs">
          <p>You get a fixed quote after one call, before any work starts. It depends on how many people use it, what has to be moved over from your old records, and what it has to connect to.</p>
        </Row>
      </Daylight>
      <Closing title="Show us your spreadsheet" />
    </>
  );
}
