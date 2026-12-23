import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { vi } from "vitest";
import { db } from "@/db";
import { availability } from "@/db/schema";
import { consent } from "@/lib/enquiry";
import { readForm, type FormInput } from "@/lib/server/input";

export const rawForm = (changes: Record<string, unknown> = {}) => ({
  submissionId: randomUUID(),
  name: "Asha Rao",
  phone: "+91 98765 43210",
  business: "Test Clinic",
  need: "Website",
  message: "Two branches.",
  email: "asha@example.com",
  consent: true,
  consentVersion: consent.version,
  website: "",
  took: 20_000,
  arrival: { ref: "clinic-12", landingPath: "/", referrer: "" },
  ...changes,
});

export function form(changes: Record<string, unknown> = {}): FormInput {
  const read = readForm(rawForm(changes));
  if (!read.ok) throw new Error(JSON.stringify(read));
  return read.form;
}

export async function wipe() {
  await db().execute(sql`truncate enquiries, enquiry_events, bookings, outbox, availability, blocked_dates, form_hits, projects, testimonials, "user", rate_limit, verification cascade`);
}

/** Monday 4 January 2027, 9 am in India. */
export const monday = new Date("2027-01-04T03:30:00Z");
export const ist = (day: string, time: string) => new Date(`${day}T${time}:00+05:30`);

/** Every day, 10 am to 1 pm. */
export const openEveryDay = () =>
  db().insert(availability).values(Array.from({ length: 7 }, (_, weekday) => ({ weekday, startTime: "10:00", endTime: "13:00" })));

export type Sent = { url: string; headers: Record<string, string>; body: Record<string, unknown> & { to?: string[]; subject?: string; html?: string; text?: string } };

/** Stands in for Resend and the CRM. `answer` decides what each one says. */
export function post(answer: (sent: Sent) => number | "no answer" = () => 200) {
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", async (url: string, init: { headers: Record<string, string>; body: string }) => {
    const one = { url: String(url), headers: init.headers, body: JSON.parse(init.body) as Sent["body"] };
    const status = answer(one);
    if (status === "no answer") throw new TypeError("fetch failed");
    if (status < 300) sent.push(one);
    return new Response("{}", { status });
  });
  return sent;
}
