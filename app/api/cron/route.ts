import { queueReminders } from "@/lib/server/bookings";
import { sameText } from "@/lib/server/crypto";
import { backendOn, env } from "@/lib/server/env";
import { forgetOldTurns } from "@/lib/server/limit";
import { deliverDue } from "@/lib/server/outbox";

export const maxDuration = 60;

/**
 * Every five minutes: writes down reminders that are due and delivers whatever
 * is waiting. Running it twice, or two at once, sends nothing twice.
 */
export async function GET(request: Request) {
  if (!backendOn() || !sameText(request.headers.get("authorization") ?? "", `Bearer ${env().cronSecret}`)) {
    return new Response("Not allowed", { status: 401 });
  }
  await queueReminders();
  await forgetOldTurns();
  return Response.json(await deliverDue());
}
