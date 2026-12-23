import { bookingOfToken } from "@/lib/server/bookings";
import { backendOn, env } from "@/lib/server/env";
import { calendarFile } from "@/lib/server/ics";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = backendOn() ? await bookingOfToken(token) : null;
  if (!found) return new Response("Not found", { status: 404 });
  const url = `${env().siteUrl}/book/manage/${token}`;
  return new Response(
    calendarFile(found.booking, { title: "Call with Infinity Web and Apps", details: `We will call you on ${found.phone}. Move or cancel: ${url}`, url }),
    { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="call.ics"', "cache-control": "no-store" } },
  );
}
