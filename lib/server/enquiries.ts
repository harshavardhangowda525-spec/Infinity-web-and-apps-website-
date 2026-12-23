import { eq } from "drizzle-orm";
import { db, type Queryable } from "@/db";
import { enquiries, enquiryEvents } from "@/db/schema";
import { phoneKey } from "@/lib/phone";
import { sourceOf } from "@/lib/source";
import type { EnquiryStatus } from "@/lib/statuses";
import { env } from "./env";
import type { FormInput } from "./input";
import { queue, type Message } from "./outbox";

/** The columns an enquiry form fills, whichever form it was. */
export function enquiryRow(form: FormInput, status: EnquiryStatus, now: Date) {
  return {
    submissionId: form.submissionId,
    name: form.name,
    phone: form.phone,
    phoneKey: phoneKey(form.phone),
    email: form.email || null,
    businessName: form.business,
    need: form.need,
    message: form.message,
    designChoices: form.designChoices ?? null,
    source: sourceOf(form.arrival),
    ref: form.arrival.ref ?? null,
    utm: form.arrival.utm ?? null,
    landingPath: form.arrival.landingPath ?? null,
    referrer: form.arrival.referrer ?? null,
    status,
    consentVersion: form.consentVersion,
    consentAt: now,
    createdAt: now,
  };
}

/** Hands a new enquiry to the CRM as well, if one is connected. */
export const crmMessages = (enquiryId: string): Message[] =>
  env().crm ? [{ kind: "crm", dedupeKey: `crm:${enquiryId}`, enquiryId }] : [];

/**
 * Saves first. The emails are only written down here, in the same
 * transaction; sending them happens afterwards and may fail without touching
 * what was saved.
 */
export async function saveEnquiry(form: FormInput, now = new Date()): Promise<{ id: string; again: boolean }> {
  return db().transaction(async (tx) => {
    const [made] = await tx
      .insert(enquiries)
      .values(enquiryRow(form, "new", now))
      .onConflictDoNothing({ target: enquiries.submissionId })
      .returning({ id: enquiries.id });
    if (!made) {
      const earlier = await enquiryOfSubmission(tx, form.submissionId);
      return { id: earlier!, again: true };
    }
    await tx.insert(enquiryEvents).values({ enquiryId: made.id, type: "created", createdAt: now });
    await queue(tx, [
      { kind: "enquiry_owner", dedupeKey: `enquiry_owner:${made.id}`, enquiryId: made.id },
      ...(form.email ? [{ kind: "enquiry_visitor" as const, dedupeKey: `enquiry_visitor:${made.id}`, enquiryId: made.id }] : []),
      ...crmMessages(made.id),
    ], now);
    return { id: made.id, again: false };
  });
}

export async function enquiryOfSubmission(at: Queryable, submissionId: string): Promise<string | undefined> {
  const [row] = await at.select({ id: enquiries.id }).from(enquiries).where(eq(enquiries.submissionId, submissionId));
  return row?.id;
}
