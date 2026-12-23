import { and, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { db, type Queryable } from "@/db";
import { bookings, enquiries, enquiryEvents, outbox } from "@/db/schema";
import { compose } from "./emails";
import { postToCrm } from "./crm";
import { sendEmail } from "./mailer";

export type Kind =
  | "enquiry_owner" | "enquiry_visitor" | "crm"
  | "booking_owner" | "booking_visitor"
  | "moved_owner" | "moved_visitor"
  | "cancelled_owner" | "cancelled_visitor"
  | "reminder_owner" | "reminder_visitor";

export type Message = { kind: Kind; dedupeKey: string; enquiryId: string; bookingId?: string; payload?: Record<string, string> };

export async function queue(at: Queryable, messages: Message[], now: Date) {
  if (messages.length === 0) return;
  await at
    .insert(outbox)
    .values(messages.map((message) => ({ ...message, nextAttemptAt: now })))
    .onConflictDoNothing({ target: outbox.dedupeKey });
}

const MINUTE = 60_000;
/** How long to wait after each failed attempt. After the last one the admin shows it. */
const emailWaits = [1, 5, 15, 60, 180, 360, 720, 1440].map((minutes) => minutes * MINUTE);
/** The CRM gets its first try and three more. */
const crmWaits = [1, 5, 15].map((minutes) => minutes * MINUTE);
/** Longer than any delivery can take; a worker that died is replaced after this. */
const LOCK = 2 * MINUTE;

type Row = typeof outbox.$inferSelect;

async function claim(now: Date, only?: { enquiryId: string }): Promise<Row | undefined> {
  const due = db()
    .select({ id: outbox.id })
    .from(outbox)
    .where(
      and(
        eq(outbox.status, "pending"),
        lte(outbox.nextAttemptAt, now),
        or(isNull(outbox.lockedUntil), lte(outbox.lockedUntil, now)),
        only ? eq(outbox.enquiryId, only.enquiryId) : undefined,
      ),
    )
    .orderBy(outbox.nextAttemptAt)
    .limit(1)
    .for("update", { skipLocked: true });
  const [row] = await db()
    .update(outbox)
    .set({ lockedUntil: new Date(now.getTime() + LOCK), attempts: sql`${outbox.attempts} + 1` })
    .where(eq(outbox.id, due))
    .returning();
  return row;
}

/** What the enquiry's own notify_status follows. */
const isOwnerNews = (kind: string) => kind.endsWith("_owner") && kind !== "reminder_owner";

async function deliver(row: Row, now: Date): Promise<"sent" | "skipped" | "waiting" | "failed"> {
  const [enquiry] = await db().select().from(enquiries).where(eq(enquiries.id, row.enquiryId!));
  const [booking] = row.bookingId ? await db().select().from(bookings).where(eq(bookings.id, row.bookingId)) : [];
  try {
    if (!enquiry) throw new Error("The enquiry is gone");
    if (row.kind === "crm") {
      await postToCrm(row.id, enquiry);
    } else {
      const email = compose(row.kind as Exclude<Kind, "crm">, { enquiry, booking, payload: row.payload, now });
      if (!email) {
        // The call was moved or cancelled before this went out, so it would now be wrong.
        await db().update(outbox).set({ status: "skipped", lockedUntil: null }).where(eq(outbox.id, row.id));
        return "skipped";
      }
      await sendEmail(email, row.id);
    }
  } catch (error) {
    const waits = row.kind === "crm" ? crmWaits : emailWaits;
    const wait = waits[row.attempts - 1];
    await db().transaction(async (tx) => {
      await tx
        .update(outbox)
        .set({
          status: wait === undefined ? "failed" : "pending",
          lockedUntil: null,
          nextAttemptAt: new Date(now.getTime() + (wait ?? 0)),
          lastError: error instanceof Error ? error.message.slice(0, 300) : "Unknown error",
        })
        .where(eq(outbox.id, row.id));
      if (isOwnerNews(row.kind)) await tx.update(enquiries).set({ notifyStatus: "notify_failed" }).where(eq(enquiries.id, row.enquiryId!));
    });
    console.error(`Outbox ${row.kind} ${row.id}: attempt ${row.attempts} failed`);
    return wait === undefined ? "failed" : "waiting";
  }
  await db().transaction(async (tx) => {
    await tx.update(outbox).set({ status: "sent", sentAt: now, lockedUntil: null, lastError: null }).where(eq(outbox.id, row.id));
    if (isOwnerNews(row.kind)) await tx.update(enquiries).set({ notifyStatus: "sent" }).where(eq(enquiries.id, row.enquiryId!));
    if (row.kind.startsWith("reminder") && row.bookingId) await tx.update(bookings).set({ reminderSentAt: now }).where(eq(bookings.id, row.bookingId));
    if (row.kind.endsWith("_visitor")) await tx.insert(enquiryEvents).values({ enquiryId: row.enquiryId!, type: "email", data: { kind: row.kind }, createdAt: now });
  });
  return "sent";
}

/** Delivers what is due, for one enquiry or for everyone, until nothing is left or time runs short. */
export async function deliverDue({ now = new Date(), enquiryId, budget = 40_000 }: { now?: Date; enquiryId?: string; budget?: number } = {}) {
  const tally = { sent: 0, skipped: 0, waiting: 0, failed: 0 };
  const stop = Date.now() + budget;
  while (Date.now() < stop) {
    const row = await claim(now, enquiryId ? { enquiryId } : undefined);
    if (!row) break;
    tally[await deliver(row, now)]++;
  }
  return tally;
}

/**
 * Makes everything that has failed so far due now. Messages that ran out of
 * attempts get a fresh start; one that is being sent at this moment is left alone.
 */
export async function retryFailed(now = new Date()) {
  await db()
    .update(outbox)
    .set({ status: "pending", nextAttemptAt: now, attempts: sql`case when ${outbox.status} = 'failed' then 0 else ${outbox.attempts} end` })
    .where(
      or(
        eq(outbox.status, "failed"),
        and(eq(outbox.status, "pending"), gt(outbox.attempts, 0), or(isNull(outbox.lockedUntil), lte(outbox.lockedUntil, now))),
      ),
    );
}
