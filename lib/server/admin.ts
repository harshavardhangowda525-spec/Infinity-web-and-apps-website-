import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lt, ne, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { availability, blockedDates, bookings, enquiries, enquiryEvents, faqs, outbox, projects, settings, testimonials } from "@/db/schema";
import { digitsOf, phoneKey } from "@/lib/phone";
import type { WeeklyHours } from "@/lib/slots";
import type { BookingStatus, EnquiryStatus } from "@/lib/statuses";
import { addDays, fromIst, istDate } from "@/lib/time";
import { cancelCall, weeklyHours } from "./bookings";
import { ownerOnly } from "./owner";
import { retryFailed } from "./outbox";
import type { Settings } from "./settings";

/*
 * Everything the admin can read or change. Each function is wrapped in
 * ownerOnly, so none of them can run for a visitor, whichever page, action or
 * address it is reached through. tests/db/access.test.ts checks all of them.
 */

const closed: EnquiryStatus[] = ["won", "lost"];
const callFields = { booking: bookings, name: enquiries.name, phone: enquiries.phone, businessName: enquiries.businessName, need: enquiries.need };

export const today = ownerOnly(async (now: Date = new Date()) => {
  const start = fromIst(istDate(now));
  const end = fromIst(addDays(istDate(now), 1));
  const [fresh, calls, due, stuck] = await Promise.all([
    db().select().from(enquiries).where(eq(enquiries.status, "new")).orderBy(desc(enquiries.createdAt)).limit(50),
    db()
      .select(callFields)
      .from(bookings)
      .innerJoin(enquiries, eq(enquiries.id, bookings.enquiryId))
      .where(and(ne(bookings.status, "cancelled"), gte(bookings.startsAt, start), lt(bookings.startsAt, end)))
      .orderBy(asc(bookings.startsAt)),
    db()
      .select()
      .from(enquiries)
      .where(and(lt(enquiries.followUpAt, end), notInArray(enquiries.status, closed)))
      .orderBy(asc(enquiries.followUpAt)),
    db()
      .select({ kind: outbox.kind, status: outbox.status, count: sql<number>`count(*)::int`, lastError: sql<string | null>`max(${outbox.lastError})` })
      .from(outbox)
      .where(and(inArray(outbox.status, ["failed", "pending"]), sql`${outbox.lastError} is not null`))
      .groupBy(outbox.kind, outbox.status),
  ]);
  return { fresh, calls, due, stuck };
});

export const retryDeliveries = ownerOnly(async () => retryFailed());

export type EnquiryFilter = { q?: string; status?: string; source?: string };

function filtered({ q, status, source }: EnquiryFilter): SQL | undefined {
  const word = q?.trim();
  const like = word && `%${word.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const digits = word ? digitsOf(word) : "";
  return and(
    like
      ? or(
          ilike(enquiries.name, like),
          ilike(enquiries.businessName, like),
          ilike(enquiries.email, like),
          ilike(enquiries.message, like),
          ilike(enquiries.notes, like),
          digits.length >= 4 ? ilike(enquiries.phoneKey, `%${digits.slice(-10)}%`) : undefined,
        )
      : undefined,
    status ? eq(enquiries.status, status as EnquiryStatus) : undefined,
    source ? eq(enquiries.source, source) : undefined,
  );
}

export const PAGE = 40;

export const listEnquiries = ownerOnly(async (filter: EnquiryFilter, page: number = 1) => {
  const where = filtered(filter);
  const [rows, [total]] = await Promise.all([
    db().select().from(enquiries).where(where).orderBy(desc(enquiries.createdAt), asc(enquiries.id)).limit(PAGE).offset((page - 1) * PAGE),
    db().select({ count: sql<number>`count(*)::int` }).from(enquiries).where(where),
  ]);
  return { rows, total: total!.count };
});

export const exportEnquiries = ownerOnly(async (filter: EnquiryFilter) =>
  db().select().from(enquiries).where(filtered(filter)).orderBy(desc(enquiries.createdAt), asc(enquiries.id)),
);

export const usedSources = ownerOnly(async () =>
  (await db().selectDistinct({ source: enquiries.source }).from(enquiries).orderBy(asc(enquiries.source))).map(({ source }) => source),
);

export const readEnquiry = ownerOnly(async (id: string) => {
  const [enquiry] = await db().select().from(enquiries).where(eq(enquiries.id, id));
  if (!enquiry) return null;
  const [events, calls, others] = await Promise.all([
    db().select().from(enquiryEvents).where(eq(enquiryEvents.enquiryId, id)).orderBy(desc(enquiryEvents.createdAt)),
    db().select().from(bookings).where(eq(bookings.enquiryId, id)).orderBy(desc(bookings.startsAt)),
    db()
      .select({ id: enquiries.id, createdAt: enquiries.createdAt, need: enquiries.need, status: enquiries.status })
      .from(enquiries)
      .where(and(eq(enquiries.phoneKey, enquiry.phoneKey), ne(enquiries.id, id)))
      .orderBy(desc(enquiries.createdAt)),
  ]);
  return { enquiry, events, calls, others };
});

export const changeStatus = ownerOnly(async (id: string, status: EnquiryStatus) =>
  db().transaction(async (tx) => {
    const [before] = await tx.select({ status: enquiries.status }).from(enquiries).where(eq(enquiries.id, id)).for("update");
    if (!before || before.status === status) return;
    await tx.update(enquiries).set({ status }).where(eq(enquiries.id, id));
    await tx.insert(enquiryEvents).values({ enquiryId: id, type: "status_changed", data: { from: before.status, to: status } });
  }),
);

export const saveNotes = ownerOnly(async (id: string, notes: string) =>
  db().transaction(async (tx) => {
    const [changed] = await tx.update(enquiries).set({ notes }).where(and(eq(enquiries.id, id), ne(enquiries.notes, notes))).returning({ id: enquiries.id });
    if (changed) await tx.insert(enquiryEvents).values({ enquiryId: id, type: "note", data: { text: notes } });
  }),
);

/** The day to get back to someone, or null for none. */
export const setFollowUp = ownerOnly(async (id: string, day: string | null) => {
  await db().update(enquiries).set({ followUpAt: day ? fromIst(day, "09:00") : null }).where(eq(enquiries.id, id));
});

/** For people who phoned or wrote elsewhere. */
export const addEnquiry = ownerOnly(
  async (e: { name: string; phone: string; email: string; business: string; need: string; message: string; source: string }) =>
    db().transaction(async (tx) => {
      const [made] = await tx
        .insert(enquiries)
        .values({
          name: e.name, phone: e.phone, phoneKey: phoneKey(e.phone), email: e.email || null, businessName: e.business,
          need: e.need, message: e.message, source: e.source, notifyStatus: "none",
        })
        .returning({ id: enquiries.id });
      await tx.insert(enquiryEvents).values({ enquiryId: made!.id, type: "created", data: { by: "owner" } });
      return made!.id;
    }),
);

/** For a request to be forgotten. Takes the history, calls and unsent messages with it. */
export const deleteEnquiry = ownerOnly(async (id: string) => {
  await db().delete(enquiries).where(eq(enquiries.id, id));
});

/* Calendar ----------------------------------------------------------------- */

export const calendar = ownerOnly(async (now: Date = new Date()) => {
  const start = fromIst(istDate(now));
  const [ahead, before, hours, blocked] = await Promise.all([
    db().select(callFields).from(bookings).innerJoin(enquiries, eq(enquiries.id, bookings.enquiryId)).where(and(ne(bookings.status, "cancelled"), gte(bookings.startsAt, start))).orderBy(asc(bookings.startsAt)),
    db().select(callFields).from(bookings).innerJoin(enquiries, eq(enquiries.id, bookings.enquiryId)).where(lt(bookings.startsAt, start)).orderBy(desc(bookings.startsAt)).limit(20),
    weeklyHours(),
    db().select().from(blockedDates).where(gte(blockedDates.date, istDate(now))).orderBy(asc(blockedDates.date)),
  ]);
  return { ahead, before, hours, blocked };
});

export const saveHours = ownerOnly(async (hours: WeeklyHours[]) =>
  db().transaction(async (tx) => {
    await tx.delete(availability);
    if (hours.length) await tx.insert(availability).values(hours);
  }),
);

export const blockDate = ownerOnly(async (day: string, reason: string) => {
  await db().insert(blockedDates).values({ date: day, reason }).onConflictDoUpdate({ target: blockedDates.date, set: { reason } });
});
export const unblockDate = ownerOnly(async (day: string) => {
  await db().delete(blockedDates).where(eq(blockedDates.date, day));
});

export const ownerCancels = ownerOnly(async (id: string) => cancelCall(id));

export const markCall = ownerOnly(async (id: string, status: Extract<BookingStatus, "done" | "missed">) =>
  db().transaction(async (tx) => {
    const [call] = await tx.update(bookings).set({ status }).where(and(eq(bookings.id, id), ne(bookings.status, "cancelled"))).returning();
    if (call) await tx.insert(enquiryEvents).values({ enquiryId: call.enquiryId, type: "call", data: { what: status, startsAt: call.startsAt.toISOString() } });
    return call?.enquiryId;
  }),
);

/* Content ------------------------------------------------------------------ */

export const readSettings = ownerOnly(async (): Promise<Partial<Settings>> =>
  Object.fromEntries((await db().select().from(settings)).map(({ key, value }) => [key, value])),
);
export const saveSettings = ownerOnly(async (values: Settings) =>
  db().transaction(async (tx) => {
    for (const [key, value] of Object.entries(values)) {
      await tx.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
    }
  }),
);

export type ProjectInput = Omit<typeof projects.$inferInsert, "id">;
export type TestimonialInput = Omit<typeof testimonials.$inferInsert, "id">;
export type FaqInput = Omit<typeof faqs.$inferInsert, "id">;

export const listContent = ownerOnly(async () => {
  const [allProjects, allTestimonials, allFaqs] = await Promise.all([
    db().select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.clientName)),
    db().select().from(testimonials).orderBy(asc(testimonials.person)),
    db().select().from(faqs).orderBy(asc(faqs.page), asc(faqs.sortOrder)),
  ]);
  return { projects: allProjects, testimonials: allTestimonials, faqs: allFaqs };
});

export const saveProject = ownerOnly(async (id: string | null, values: ProjectInput) => {
  await (id ? db().update(projects).set(values).where(eq(projects.id, id)) : db().insert(projects).values(values));
});
export const saveTestimonial = ownerOnly(async (id: string | null, values: TestimonialInput) => {
  await (id ? db().update(testimonials).set(values).where(eq(testimonials.id, id)) : db().insert(testimonials).values(values));
});
export const saveFaq = ownerOnly(async (id: string | null, values: FaqInput) => {
  await (id ? db().update(faqs).set(values).where(eq(faqs.id, id)) : db().insert(faqs).values(values));
});
const contentTables = { projects, testimonials, faqs };
export type ContentKind = keyof typeof contentTables;
export const deleteContent = ownerOnly(async (kind: ContentKind, id: string) => {
  const table = contentTables[kind];
  await db().delete(table).where(eq(table.id, id));
});

/* Numbers ------------------------------------------------------------------ */

export const WEEKS = 12;

/** Counts by source, and by the week in which people first wrote. Weeks run Monday to Sunday in Indian time. */
export const numbers = ownerOnly(async (now: Date = new Date()) => {
  const counts = { enquiries: sql<number>`count(*)::int`, won: sql<number>`(count(*) filter (where ${enquiries.status} = 'won'))::int` };
  const day = istDate(now);
  const monday = addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
  const first = addDays(monday, -7 * (WEEKS - 1));
  const week = sql<string>`to_char(date_trunc('week', ${enquiries.createdAt} at time zone 'Asia/Kolkata'), 'YYYY-MM-DD')`;
  const [bySource, found] = await Promise.all([
    db().select({ source: enquiries.source, ...counts }).from(enquiries).groupBy(enquiries.source).orderBy(desc(counts.enquiries), asc(enquiries.source)),
    db().select({ week, ...counts }).from(enquiries).where(gte(enquiries.createdAt, fromIst(first))).groupBy(sql`1`),
  ]);
  const byWeek = Array.from({ length: WEEKS }, (_, i) => {
    const start = addDays(monday, -7 * i);
    return { enquiries: 0, won: 0, ...found.find((row) => row.week === start), week: start };
  });
  return { bySource, byWeek };
});
