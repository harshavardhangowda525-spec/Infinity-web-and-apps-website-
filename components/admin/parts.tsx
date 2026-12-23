import Link from "next/link";
import type { ReactNode } from "react";
import { cancelCallAction, markCallAction } from "@/app/(admin)/admin/actions";
import type { bookings, enquiries } from "@/db/schema";
import { telLink, waLink } from "@/lib/phone";
import { bookingNames, statusNames, type EnquiryStatus } from "@/lib/statuses";
import { istDay, istStamp, istTime } from "@/lib/time";
import { ActionForm } from "./ActionForm";

export function Status({ status }: { status: EnquiryStatus }) {
  return (
    <span className="status" data-status={status}>
      {statusNames[status]}
    </span>
  );
}

/** One tap each. */
export function Reach({ name, phone, email }: { name: string; phone: string; email?: string | null }) {
  const greeting = `Hello ${name.split(/\s+/)[0]}, this is Harshavardhan from Infinity Web and Apps.`;
  return (
    <div className="flex flex-wrap gap-2">
      <a href={telLink(phone)} className="button" aria-label={`Call ${name}`}>
        Call
      </a>
      <a href={waLink(phone, greeting)} className="button button-quiet" aria-label={`WhatsApp ${name}`}>
        WhatsApp
      </a>
      {email && (
        <a href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`} className="button button-quiet" aria-label={`Email ${name}`}>
          Email
        </a>
      )}
    </div>
  );
}

export function EnquiryLine({ enquiry: e, extra, reach = false }: { enquiry: typeof enquiries.$inferSelect; extra?: ReactNode; reach?: boolean }) {
  return (
    <li>
      <Link href={`/admin/enquiries/${e.id}`} className="block">
        <span className="flex items-start justify-between gap-3">
          <strong className="text-lg leading-snug">{e.businessName}</strong>
          <Status status={e.status} />
        </span>
        <span className="mt-0.5 block text-ink-soft">
          {e.name}, {e.need.toLowerCase()}, {istStamp(e.createdAt)}
        </span>
        {extra && <span className="mt-0.5 block font-semibold">{extra}</span>}
      </Link>
      {reach && (
        <div className="mt-3">
          <Reach name={e.name} phone={e.phone} email={e.email} />
        </div>
      )}
    </li>
  );
}

export type Call = { booking: typeof bookings.$inferSelect; name: string; phone: string; businessName: string; need: string };

export function CallLine({ call: { booking, name, phone, businessName, need }, day = true, now }: { call: Call; day?: boolean; now: Date }) {
  const begun = booking.startsAt <= now;
  return (
    <li>
      <p className="text-lg font-bold tabular-nums">
        {day && `${istDay(booking.startsAt)}, `}
        {istTime(booking.startsAt)}
        {booking.status !== "booked" && <span className="font-normal text-ink-soft"> {bookingNames[booking.status]}</span>}
      </p>
      <p>
        <Link href={`/admin/enquiries/${booking.enquiryId}`} className="underline underline-offset-4">
          {name}, {businessName}
        </Link>
        , {need.toLowerCase()}
      </p>
      {booking.status === "booked" && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Reach name={name} phone={phone} />
          {begun ? (
            <>
              <ActionForm action={markCallAction.bind(null, booking.id)} submit="We spoke" quiet>
                <input type="hidden" name="status" value="done" />
              </ActionForm>
              <ActionForm action={markCallAction.bind(null, booking.id)} submit="No answer" quiet>
                <input type="hidden" name="status" value="missed" />
              </ActionForm>
            </>
          ) : (
            <ActionForm action={cancelCallAction.bind(null, booking.id)} submit="Cancel call" quiet confirm={`Cancel the call with ${name}? They are told by email if they gave an address.`} />
          )}
        </div>
      )}
    </li>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => <p className="text-ink-soft">{children}</p>;

export function Text({ name, label, value = "", hint, area, ...input }: { name: string; label: string; value?: string | number | null; hint?: string; area?: number } & Omit<React.ComponentProps<"input">, "value">) {
  const id = `${input.form ?? ""}${input.id ?? name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea id={id} name={name} rows={area} defaultValue={value ?? ""} /> : <input {...input} id={id} name={name} defaultValue={value ?? ""} />}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
