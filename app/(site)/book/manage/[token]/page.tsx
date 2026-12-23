import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManageCall } from "@/components/booking/ManageCall";
import { InnerPage } from "@/components/InnerPage";
import { bookingOfToken, freeSlots } from "@/lib/server/bookings";
import { backendOn } from "@/lib/server/env";
import { istDay, istTime } from "@/lib/time";

export const metadata: Metadata = { title: "Your call", robots: { index: false, follow: false } };

export default async function Manage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = backendOn() ? await bookingOfToken(token) : null;
  if (!found) notFound();
  const { booking, phone } = found;
  const now = new Date();
  const ahead = booking.status === "booked" && booking.startsAt > now;
  const title = booking.status === "cancelled" ? "This call is cancelled" : ahead ? "Your call is booked" : "This call has passed";
  const again = (
    <Link href="/book" className="button">
      Book another call
    </Link>
  );
  return (
    <InnerPage
      title={title}
      lead={`${istDay(booking.startsAt)}, ${istTime(booking.startsAt)}, Indian time.${ahead ? ` We will call you on ${phone}.` : ""}`}
      actions={
        ahead ? (
          <a href={`/book/manage/${token}/call.ics`} download="call.ics" className="button button-quiet">
            Add to my calendar
          </a>
        ) : (
          again
        )
      }
    >
      {ahead && (
        <>
          <h2 className="text-2xl font-bold">Need a change?</h2>
          <ManageCall token={token} slots={(await freeSlots(now, booking.id)).filter((slot) => slot.getTime() !== booking.startsAt.getTime()).map((slot) => slot.toISOString())} />
        </>
      )}
    </InnerPage>
  );
}
