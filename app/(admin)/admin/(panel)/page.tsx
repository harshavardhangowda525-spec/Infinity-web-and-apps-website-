import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { CallLine, EnquiryLine, Nothing } from "@/components/admin/parts";
import { SignOut } from "@/components/admin/SignIn";
import { today } from "@/lib/server/admin";
import { istDay, istShort } from "@/lib/time";
import { retryDeliveriesAction } from "../actions";

export const metadata: Metadata = { title: "Today" };

export default async function Today() {
  const now = new Date();
  const { fresh, calls, due, stuck } = await today(now);
  const waiting = stuck.reduce((sum, { count }) => sum + count, 0);
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <h1>{istDay(now)}</h1>
        <SignOut />
      </div>
      {waiting > 0 && (
        <section className="mt-6 border-l-4 border-clay bg-[#c8472b1f] p-4">
          <h2>{waiting === 1 ? "1 message has not gone out" : `${waiting} messages have not gone out`}</h2>
          <p className="mb-3 mt-1">
            Every enquiry is safe here. The last answer was: {stuck.map(({ lastError }) => lastError).filter(Boolean)[0]}. It is tried again by itself for two days.
          </p>
          <ActionForm action={retryDeliveriesAction} submit="Try again now" />
        </section>
      )}
      <section className="admin-section">
        <h2>Calls today</h2>
        {calls.length ? (
          <ul className="admin-list">
            {calls.map((call) => (
              <CallLine key={call.booking.id} call={call} day={false} now={now} />
            ))}
          </ul>
        ) : (
          <Nothing>No calls today.</Nothing>
        )}
      </section>
      <section className="admin-section">
        <h2>New enquiries</h2>
        {fresh.length ? (
          <ul className="admin-list">
            {fresh.map((enquiry) => (
              <EnquiryLine key={enquiry.id} enquiry={enquiry} reach />
            ))}
          </ul>
        ) : (
          <Nothing>Everyone has been answered.</Nothing>
        )}
      </section>
      <section className="admin-section">
        <h2>Follow up</h2>
        {due.length ? (
          <ul className="admin-list">
            {due.map((enquiry) => (
              <EnquiryLine key={enquiry.id} enquiry={enquiry} reach extra={`Due ${istShort(enquiry.followUpAt!)}`} />
            ))}
          </ul>
        ) : (
          <Nothing>Nothing is due.</Nothing>
        )}
      </section>
      <p className="admin-section">
        <Link href="/admin/enquiries/new" className="button button-quiet">
          Add an enquiry by hand
        </Link>
      </p>
    </>
  );
}
