import { and, eq, ne } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db, pgCode } from "@/db";
import { blockedDates, bookings, enquiries, enquiryEvents, outbox } from "@/db/schema";
import { bookCall, bookingOfToken, cancelCall, freeSlots, moveCall, queueReminders } from "@/lib/server/bookings";
import { deliverDue } from "@/lib/server/outbox";
import { form, ist, monday, openEveryDay, post, wipe } from "./helpers";

const tuesday = (time: string) => ist("2027-01-05", time);
const booked = async (startsAt: Date, changes = {}) => {
  const outcome = await bookCall(form(changes), startsAt, monday);
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome;
};
const active = () => db().select().from(bookings).where(ne(bookings.status, "cancelled"));

beforeEach(async () => {
  await wipe();
  await openEveryDay();
});
afterEach(() => vi.unstubAllGlobals());

describe("one slot, one call", () => {
  it("gives a slot to exactly one of twenty people who press at the same moment", async () => {
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) => bookCall(form({ name: `Person ${i}` }), tuesday("10:20"), monday)));
    expect(all.filter(({ ok }) => ok)).toHaveLength(1);
    expect(all.filter((o) => !o.ok && o.reason === "taken")).toHaveLength(19);
    expect(await active()).toHaveLength(1);
    // Those who lost keep their form open to choose again, so nothing half-made is left behind.
    expect(await db().select().from(enquiries)).toHaveLength(1);
  });

  it("is a promise of the database itself, not of the code in front of it", async () => {
    const { enquiryId } = await booked(tuesday("10:20"));
    const insert = (startsAt: Date, endsAt: Date, hash: string) =>
      db().insert(bookings).values({ enquiryId, startsAt, endsAt, manageTokenHash: hash }).then(() => null, pgCode);
    expect(await insert(tuesday("10:20"), tuesday("10:40"), "a")).toBe("23505");
    expect(await insert(tuesday("10:30"), tuesday("10:50"), "b")).toBe("23P01");
    expect(await insert(tuesday("10:40"), tuesday("11:00"), "c")).toBeNull();
  });

  it("holds when several people move their calls to the same slot at once", async () => {
    const calls = await Promise.all(["10:00", "10:20", "10:40", "11:00"].map((time) => booked(tuesday(time))));
    const moves = await Promise.all(calls.map(({ id }) => moveCall(id, tuesday("12:00"), monday)));
    expect(moves.filter(({ ok }) => ok)).toHaveLength(1);
    expect((await active()).filter(({ startsAt }) => startsAt.getTime() === tuesday("12:00").getTime())).toHaveLength(1);
    expect(await active()).toHaveLength(4);
  });

  it("opens the slot again after a cancellation", async () => {
    const { id } = await booked(tuesday("10:20"));
    expect(await cancelCall(id, monday)).toBe(true);
    expect((await bookCall(form(), tuesday("10:20"), monday)).ok).toBe(true);
  });

  it("answers a repeated submission with the call that person already has", async () => {
    const same = form();
    const [a, b] = await Promise.all([bookCall(same, tuesday("10:20"), monday), bookCall(same, tuesday("10:20"), monday)]);
    const c = await bookCall(same, tuesday("10:20"), monday);
    expect([a.ok, b.ok, c.ok]).toEqual([true, true, true]);
    expect(new Set([a, b, c].map((o) => o.ok && o.token)).size).toBe(1);
    expect(await active()).toHaveLength(1);
  });
});

describe("which times are offered", () => {
  it("refuses times nobody offered: in the past, too soon, off the grid, outside hours, too far ahead, on a blocked day", async () => {
    await db().insert(blockedDates).values({ date: "2027-01-06", reason: "Holiday" });
    const wrong = [ist("2027-01-03", "10:00"), ist("2027-01-04", "12:40"), tuesday("10:10"), tuesday("13:00"), ist("2027-01-25", "10:00"), ist("2027-01-06", "10:00")];
    for (const time of wrong) expect(await bookCall(form(), time, monday), time.toISOString()).toEqual({ ok: false, reason: "taken" });
    expect(await active()).toHaveLength(0);
  });
  it("stops offering a slot once it is booked, except to the person moving that call", async () => {
    const { id } = await booked(tuesday("10:20"));
    const has = (slots: Date[]) => slots.some((slot) => slot.getTime() === tuesday("10:20").getTime());
    expect(has(await freeSlots(monday))).toBe(false);
    expect(has(await freeSlots(monday, id))).toBe(true);
  });
});

describe("moving and cancelling", () => {
  it("finds a call by its private link only, and stores no usable link", async () => {
    const { token, id } = await booked(tuesday("10:20"));
    expect((await bookingOfToken(token))?.booking.id).toBe(id);
    const [row] = await db().select().from(bookings);
    expect(JSON.stringify(row)).not.toContain(token);
    expect(JSON.stringify(await db().select().from(outbox))).not.toContain(token);
    for (const guess of ["", id, row!.manageTokenHash, `${token.slice(0, -1)}${token.endsWith("A") ? "B" : "A"}`]) expect(await bookingOfToken(guess)).toBeNull();
  });
  it("changes nothing once the call has started", async () => {
    const { id } = await booked(tuesday("10:20"));
    expect(await cancelCall(id, tuesday("10:21"))).toBe(false);
    expect(await moveCall(id, ist("2027-01-07", "10:00"), tuesday("10:21"))).toEqual({ ok: false, reason: "over" });
  });
  it("puts the enquiry back among the new ones when a call is cancelled, and records it", async () => {
    const { id, enquiryId } = await booked(tuesday("10:20"));
    await cancelCall(id, monday);
    expect((await db().select().from(enquiries))[0]!.status).toBe("new");
    const events = await db().select().from(enquiryEvents).where(and(eq(enquiryEvents.enquiryId, enquiryId), eq(enquiryEvents.type, "status_changed")));
    expect(events[0]!.data).toEqual({ from: "call_booked", to: "new" });
  });
});

describe("messages about a call", () => {
  it("confirms with a calendar file and a working link, to the visitor and to the owner", async () => {
    const sent = post();
    const { token, enquiryId } = await booked(tuesday("10:20"));
    await deliverDue({ now: monday, enquiryId });
    const mails = sent.filter(({ url }) => url.includes("resend"));
    expect(mails.map(({ body }) => body.to![0]).sort()).toEqual(["asha@example.com", "owner@example.com"]);
    const visitor = mails.find(({ body }) => body.to![0] === "asha@example.com")!;
    expect(visitor.body.subject).toBe("Your call is booked: Tuesday 5 January, 10:20 am");
    expect(visitor.body.text).toContain(`http://localhost:3100/book/manage/${token}`);
    const file = Buffer.from((visitor.body.attachments as { content: string }[])[0]!.content, "base64").toString();
    expect(file).toContain("DTSTART:20270105T045000Z");
    expect(file).toContain("DTEND:20270105T051000Z");
  });

  it("reminds once, two hours before, however often the job runs and even when runs overlap", async () => {
    const sent = post();
    const { enquiryId } = await booked(tuesday("10:20"));
    await deliverDue({ now: monday, enquiryId });
    sent.length = 0;
    await queueReminders(tuesday("08:19"));
    expect(await deliverDue({ now: tuesday("08:19") })).toMatchObject({ sent: 0 });
    await Promise.all([1, 2, 3, 4].map(async () => {
      await queueReminders(tuesday("08:20"));
      await deliverDue({ now: tuesday("08:20") });
    }));
    await queueReminders(tuesday("08:25"));
    await deliverDue({ now: tuesday("08:25") });
    expect(sent.map(({ body }) => body.to![0]).sort()).toEqual(["asha@example.com", "owner@example.com"]);
    expect((await db().select().from(bookings))[0]!.reminderSentAt).not.toBeNull();
  });

  it("reminds again for the new time after a move, and never for a cancelled call", async () => {
    const sent = post();
    const moved = await booked(tuesday("10:20"), { email: "" });
    const dropped = await booked(tuesday("11:00"), { email: "" });
    await moveCall(moved.id, ist("2027-01-06", "10:00"), monday);
    await cancelCall(dropped.id, monday);
    await deliverDue({ now: monday });
    // The confirmation of the old time was still unsent, so only news that is true goes out.
    expect(sent.filter(({ url }) => url.includes("resend")).map(({ body }) => body.subject).sort()).toEqual(["Call cancelled: Test Clinic", "Call moved: Test Clinic, now Wednesday 6 January, 10:00 am"]);
    sent.length = 0;
    for (const time of [tuesday("08:30"), tuesday("09:30"), ist("2027-01-06", "08:00")]) {
      await queueReminders(time);
      await deliverDue({ now: time });
    }
    expect(sent.map(({ body }) => body.subject)).toEqual(["Call at 10:00 am: Test Clinic"]);
  });
});
