import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { CallLine, Reach, Status, Text } from "@/components/admin/parts";
import { readEnquiry } from "@/lib/server/admin";
import { enquiryStatuses, statusNames, type EnquiryStatus } from "@/lib/statuses";
import { istDate, istDay, istStamp, istTime } from "@/lib/time";
import { deleteEnquiryAction, saveNotesAction, setFollowUpAction, setStatusAction } from "../../../actions";

export const metadata: Metadata = { title: "Enquiry" };

const emails: Record<string, string> = {
  enquiry_visitor: "Confirmation sent to them",
  booking_visitor: "Call confirmation sent to them",
  moved_visitor: "New time sent to them",
  cancelled_visitor: "Cancellation sent to them",
  reminder_visitor: "Reminder sent to them",
};
const calls: Record<string, string> = { booked: "Booked a call for", moved: "Call moved to", cancelled: "Call cancelled:", done: "Spoke on the call of", missed: "No answer on the call of" };

function happened(type: string, data: Record<string, string>): string {
  const status = (value: string | undefined) => statusNames[value as EnquiryStatus] ?? value;
  if (type === "created") return data.by === "owner" ? "Added by you" : "Wrote to you";
  if (type === "status_changed") return `${status(data.from)} to ${status(data.to)}`;
  if (type === "note") return data.text ? `Notes changed: ${data.text}` : "Notes cleared";
  if (type === "email") return emails[data.kind ?? ""] ?? "Email sent";
  const at = data.startsAt ? new Date(data.startsAt) : null;
  return `${calls[data.what ?? ""] ?? "Call"} ${at ? `${istDay(at)}, ${istTime(at)}` : ""}`;
}

const notified = { pending: "The email to you is on its way.", notify_failed: "The email to you has not gone out yet. It is being tried again.", sent: "", none: "" };

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = z.uuid().safeParse(id).success ? await readEnquiry(id) : null;
  if (!found) notFound();
  const { enquiry: e, events, calls: booked, others } = found;
  const now = new Date();
  const facts: [string, string | null | undefined][] = [
    ["Phone", e.phone],
    ["Email", e.email],
    ["Needs", e.need],
    ...Object.entries(e.designChoices ?? {}),
    ["Came from", [e.source, e.ref && `ref ${e.ref}`, e.utm?.campaign && `campaign ${e.utm.campaign}`].filter(Boolean).join(", ")],
    ["First page", e.landingPath],
    ["Agreed to storing", e.consentAt && istStamp(e.consentAt)],
  ];
  return (
    <>
      <Link href="/admin/enquiries" className="link">
        All enquiries
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="break-words">{e.businessName}</h1>
        <Status status={e.status} />
      </div>
      <p className="mt-2 text-lg">
        {e.name}, {istStamp(e.createdAt)}
      </p>
      <div className="mt-5">
        <Reach name={e.name} phone={e.phone} email={e.email} />
      </div>
      {notified[e.notifyStatus] && <p className="mt-4 text-ink-soft">{notified[e.notifyStatus]}</p>}
      {e.message && <p className="mt-7 max-w-[40rem] whitespace-pre-line break-words border-l-4 border-marigold pl-4 text-lg">{e.message}</p>}

      <div className="mt-9 grid gap-x-14 gap-y-9 md:grid-cols-2">
        <div className="space-y-9">
          <ActionForm key={e.status} action={setStatusAction.bind(null, e.id)} submit="Save status" className="space-y-3">
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" defaultValue={e.status}>
                {enquiryStatuses.map((status) => (
                  <option key={status} value={status}>
                    {statusNames[status]}
                  </option>
                ))}
              </select>
            </div>
          </ActionForm>
          <ActionForm action={setFollowUpAction.bind(null, e.id)} submit="Save date" className="space-y-3">
            <Text name="day" label="Follow up on" type="date" value={e.followUpAt && istDate(e.followUpAt)} hint="It appears under Today on that day. Empty it to stop." />
          </ActionForm>
          <ActionForm action={saveNotesAction.bind(null, e.id)} submit="Save notes" className="space-y-3">
            <Text name="notes" label="Notes, only for you" area={5} value={e.notes} />
          </ActionForm>
        </div>
        <div className="space-y-9">
          {booked.length > 0 && (
            <section>
              <h2>Calls</h2>
              <ul className="admin-list mt-3">
                {booked.map((booking) => (
                  <CallLine key={booking.id} call={{ booking, name: e.name, phone: e.phone, businessName: e.businessName, need: e.need }} now={now} />
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>Details</h2>
            <dl className="mt-3">
              {facts.map(([label, value]) =>
                value ? (
                  <div key={label} className="grid grid-cols-[9rem_1fr] gap-3 border-t border-[#06070f33] py-2.5">
                    <dt className="text-ink-soft">{label}</dt>
                    <dd className="break-words">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          </section>
          {others.length > 0 && (
            <section>
              <h2>Also from this number</h2>
              <ul className="mt-2">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link href={`/admin/enquiries/${other.id}`} className="link">
                      {other.need}, {istStamp(other.createdAt)}, {statusNames[other.status].toLowerCase()}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>History</h2>
            <ol className="mt-3">
              {events.map((event) => (
                <li key={event.id} className="border-t border-[#06070f33] py-2.5">
                  <span className="line-clamp-3 break-words">{happened(event.type, event.data)}</span>
                  <span className="text-ink-soft">{istStamp(event.createdAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <div className="admin-section danger">
        <ActionForm action={deleteEnquiryAction.bind(null, e.id)} submit="Delete this person's details" quiet confirm={`Delete everything about ${e.name}, including calls and notes? This cannot be undone.`} />
      </div>
    </>
  );
}
