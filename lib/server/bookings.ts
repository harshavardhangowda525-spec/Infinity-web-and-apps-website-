import { and, asc, eq, gt, gte, lt, ne, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, pgCode, type Queryable, type Transaction } from "@/db";
import { availability, blockedDates, bookings, enquiries, enquiryEvents } from "@/db/schema";
import { CALL_MINUTES, openSlots, WINDOW_DAYS } from "@/lib/slots";
import { DAY, istDate } from "@/lib/time";
import { manageToken, sha256 } from "./crypto";
import { crmMessages, enquiryOfSubmission, enquiryRow } from "./enquiries";
import type { FormInput } from "./input";
import { queue, type Message } from "./outbox";

export type Booking = typeof bookings.$inferSelect;

export const weeklyHours = (at: Queryable = db()) =>
  at
    .select({ weekday: availability.weekday, startTime: availability.startTime, endTime: availability.endTime })
    .from(availability)
    .orderBy(asc(availability.weekday), asc(availability.startTime));

/** The start times a visitor may choose. `except` is the call being moved, which does not stand in its own way. */
export async function freeSlots(now = new Date(), except?: string): Promise<Date[]> {
  const [hours, blocked, busy] = await Promise.all([
    weeklyHours(),
    db().select({ date: blockedDates.date }).from(blockedDates).where(gte(blockedDates.date, istDate(now))),
    db()
      .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt })
      .from(bookings)
      .where(
        and(
          ne(bookings.status, "cancelled"),
          gt(bookings.endsAt, now),
          lt(bookings.startsAt, new Date(now.getTime() + (WINDOW_DAYS + 1) * DAY)),
          except ? ne(bookings.id, except) : undefined,
        ),
      ),
  ]);
  return openSlots({ hours, blocked: blocked.map(({ date }) => date), busy, now });
}

export type Outcome = { ok: true; id: string; enquiryId: string; startsAt: Date; token: string } | { ok: false; reason: "taken" };

/** Unique and overlap violations: someone else has the slot. Never decided by looking first. */
const isTaken = (error: unknown) => ["23505", "23P01"].includes(pgCode(error) ?? "");

const isFree = async (startsAt: Date, now: Date, except?: string) =>
  (await freeSlots(now, except)).some((slot) => slot.getTime() === startsAt.getTime());

const messagesFor = (what: "booking" | "moved" | "cancelled", booking: Booking, hasEmail: boolean): Message[] =>
  (hasEmail ? (["owner", "visitor"] as const) : (["owner"] as const)).map((who) => ({
    kind: `${what}_${who}` as const,
    dedupeKey: `${what}_${who}:${booking.id}:${booking.sequence}`,
    enquiryId: booking.enquiryId,
    bookingId: booking.id,
    payload: { startsAt: booking.startsAt.toISOString() },
  }));

export async function bookCall(form: FormInput, startsAt: Date, now = new Date()): Promise<Outcome> {
  const earlier = await enquiryOfSubmission(db(), form.submissionId);
  if (earlier) {
    // The first answer was lost on the way back. The call is already theirs.
    const [mine] = await db().select().from(bookings).where(eq(bookings.enquiryId, earlier));
    if (!mine) return { ok: false, reason: "taken" };
    return { ok: true, id: mine.id, enquiryId: earlier, startsAt: mine.startsAt, token: manageToken(mine.id) };
  }
  if (!(await isFree(startsAt, now))) return { ok: false, reason: "taken" };
  const id = randomUUID();
  const token = manageToken(id);
  try {
    const enquiryId = await db().transaction(async (tx) => {
      const [enquiry] = await tx.insert(enquiries).values(enquiryRow(form, "call_booked", now)).returning({ id: enquiries.id });
      const [booking] = await tx
        .insert(bookings)
        .values({
          id,
          enquiryId: enquiry!.id,
          startsAt,
          endsAt: new Date(startsAt.getTime() + CALL_MINUTES * 60_000),
          manageTokenHash: sha256(token),
          createdAt: now,
        })
        .returning();
      await tx.insert(enquiryEvents).values([
        { enquiryId: enquiry!.id, type: "created", createdAt: now },
        { enquiryId: enquiry!.id, type: "call", data: { what: "booked", startsAt: startsAt.toISOString() }, createdAt: now },
      ]);
      await queue(tx, [...messagesFor("booking", booking!, Boolean(form.email)), ...crmMessages(enquiry!.id)], now);
      return enquiry!.id;
    });
    return { ok: true, id, enquiryId, startsAt, token };
  } catch (error) {
    if (!isTaken(error)) throw error;
    // Two copies of the same submission can also meet here; the second finds the first.
    if (await enquiryOfSubmission(db(), form.submissionId)) return bookCall(form, startsAt, now);
    return { ok: false, reason: "taken" };
  }
}

export async function bookingOfToken(token: string) {
  if (!/^[\w-]{43}$/.test(token)) return null;
  const [row] = await db()
    .select({ booking: bookings, name: enquiries.name, phone: enquiries.phone, email: enquiries.email })
    .from(bookings)
    .innerJoin(enquiries, eq(enquiries.id, bookings.enquiryId))
    .where(eq(bookings.manageTokenHash, sha256(token)));
  return row ?? null;
}

const hasEmail = async (tx: Transaction, enquiryId: string) =>
  Boolean((await tx.select({ email: enquiries.email }).from(enquiries).where(eq(enquiries.id, enquiryId)))[0]?.email);

const stillAhead = (id: string, now: Date) => and(eq(bookings.id, id), eq(bookings.status, "booked"), gt(bookings.startsAt, now));

export async function moveCall(id: string, startsAt: Date, now = new Date()): Promise<{ ok: true } | { ok: false; reason: "taken" | "over" }> {
  if (!(await isFree(startsAt, now, id))) return { ok: false, reason: "taken" };
  try {
    return await db().transaction(async (tx) => {
      const [moved] = await tx
        .update(bookings)
        .set({
          startsAt,
          endsAt: new Date(startsAt.getTime() + CALL_MINUTES * 60_000),
          sequence: sql`${bookings.sequence} + 1`,
          reminderSentAt: null,
        })
        .where(and(stillAhead(id, now), ne(bookings.startsAt, startsAt)))
        .returning();
      if (!moved) return { ok: false, reason: "over" } as const;
      await tx.insert(enquiryEvents).values({ enquiryId: moved.enquiryId, type: "call", data: { what: "moved", startsAt: startsAt.toISOString() }, createdAt: now });
      await queue(tx, messagesFor("moved", moved, await hasEmail(tx, moved.enquiryId)), now);
      return { ok: true } as const;
    });
  } catch (error) {
    if (isTaken(error)) return { ok: false, reason: "taken" };
    throw error;
  }
}

/** Cancelling opens the slot again and puts the enquiry back where it needs an answer. */
export async function cancelCall(id: string, now = new Date()): Promise<boolean> {
  return db().transaction(async (tx) => {
    const [gone] = await tx
      .update(bookings)
      .set({ status: "cancelled", sequence: sql`${bookings.sequence} + 1` })
      .where(stillAhead(id, now))
      .returning();
    if (!gone) return false;
    await tx.insert(enquiryEvents).values({ enquiryId: gone.enquiryId, type: "call", data: { what: "cancelled", startsAt: gone.startsAt.toISOString() }, createdAt: now });
    const [reopened] = await tx
      .update(enquiries)
      .set({ status: "new" })
      .where(and(eq(enquiries.id, gone.enquiryId), eq(enquiries.status, "call_booked")))
      .returning({ id: enquiries.id });
    if (reopened) await tx.insert(enquiryEvents).values({ enquiryId: reopened.id, type: "status_changed", data: { from: "call_booked", to: "new" }, createdAt: now });
    await queue(tx, messagesFor("cancelled", gone, await hasEmail(tx, gone.enquiryId)), now);
    return true;
  });
}

const REMINDER_AHEAD = 2 * 3_600_000;

/** Writes down the reminders for calls in the next two hours. Running it twice writes them once. */
export async function queueReminders(now = new Date()) {
  const soon = await db()
    .select({ booking: bookings, email: enquiries.email })
    .from(bookings)
    .innerJoin(enquiries, eq(enquiries.id, bookings.enquiryId))
    .where(and(eq(bookings.status, "booked"), gt(bookings.startsAt, now), lt(bookings.startsAt, new Date(now.getTime() + REMINDER_AHEAD + 1))));
  await queue(
    db(),
    soon.flatMap(({ booking, email }) =>
      (email ? (["owner", "visitor"] as const) : (["owner"] as const)).map((who) => {
        const startsAt = booking.startsAt.toISOString();
        return { kind: `reminder_${who}` as const, dedupeKey: `reminder_${who}:${booking.id}:${startsAt}`, enquiryId: booking.enquiryId, bookingId: booking.id, payload: { startsAt } };
      }),
    ),
    now,
  );
}
