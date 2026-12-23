import type { NextRequest } from "next/server";
import { exportEnquiries } from "@/lib/server/admin";
import { csv } from "@/lib/csv";
import { owner } from "@/lib/server/owner";
import { enquiryStatuses, statusNames } from "@/lib/statuses";
import { istDate, istTime } from "@/lib/time";

export async function GET(request: NextRequest) {
  if (!(await owner())) return new Response("Not allowed", { status: 401 });
  const get = (name: string) => request.nextUrl.searchParams.get(name)?.slice(0, 100) || undefined;
  const status = get("status");
  const rows = await exportEnquiries({ q: get("q"), status: (enquiryStatuses as readonly string[]).includes(status ?? "") ? status : undefined, source: get("source") });
  const file = csv(
    ["Date", "Time (India)", "Name", "Phone", "Email", "Business", "Needs", "Message", "Status", "Source", "Ref", "Campaign", "First page", "Follow up", "Notes"],
    rows.map((e) => [
      istDate(e.createdAt), istTime(e.createdAt), e.name, e.phone, e.email, e.businessName, e.need, e.message, statusNames[e.status],
      e.source, e.ref, e.utm?.campaign, e.landingPath, e.followUpAt && istDate(e.followUpAt), e.notes,
    ]),
  );
  return new Response(file, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="enquiries-${istDate(new Date())}.csv"`,
      "cache-control": "no-store",
    },
  });
}
