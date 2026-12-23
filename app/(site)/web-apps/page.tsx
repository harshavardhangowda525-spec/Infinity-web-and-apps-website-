import type { Metadata } from "next";
import { InnerPage, Row } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "Web apps and dashboards",
  description: "Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing.",
};

export default function WebApps() {
  return (
    <InnerPage
      title="Web apps and dashboards"
      lead="Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing."
    >
      <Row title="Where to begin">
        <p>
          Bring the register or the spreadsheet you use today to the call. Whatever you copy by hand every week is
          usually the first thing worth building.
        </p>
      </Row>
      <Row title="What it costs">
        <p>You get a fixed quote after one call, before any work starts.</p>
      </Row>
    </InnerPage>
  );
}
